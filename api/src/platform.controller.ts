import { BadRequestException, Body, Controller, Delete, ForbiddenException, Get, NotFoundException, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { AuthGuard } from './auth.guard.js';
import { ApplicationDto, EnrollmentDto, ProgressDto, QuizSubmissionDto, UpdateProfileDto } from './dto.js';
import { calculateSkillMatch } from './matching.js';
import { completedCourseUnits, courseContent, courseProgress, courseVideos, getCourseUnits } from './course-content.js';

@Controller()
export class PlatformController {
  constructor(private prisma: PrismaService) {}

  @Patch('profile')
  @UseGuards(AuthGuard)
  updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: req.user.sub },
      data: dto,
      select: {
        id: true,
        phone: true,
        email: true,
        name: true,
        age: true,
        location: true,
        education: true,
        employmentStatus: true,
        careerGoal: true,
        language: true,
        skills: true,
        role: true,
      },
    });
  }

  @Get('courses')
  courses(@Query('search') search?: string, @Query('category') category?: string) {
    return this.prisma.course.findMany({
      where: {
        AND: [
          search ? { OR: [{ title: { contains: search, mode: 'insensitive' } }, { category: { contains: search, mode: 'insensitive' } }] } : {},
          category ? { category: { equals: category, mode: 'insensitive' } } : {},
        ],
      },
      orderBy: { title: 'asc' },
    });
  }

  @Get('courses/:id/preview')
  coursePreview(@Param('id') id: string) {
    const modules = courseContent[id];
    if (!modules) throw new NotFoundException('Course content not found');
    return {
      modules: modules.map((module, moduleIndex) => ({
        id: module.id,
        title: module.title,
        summary: module.summary,
        quizQuestionCount: module.quiz.length,
        lessons: module.lessons.map((lesson, lessonIndex) => ({
          id: lesson.id,
          title: lesson.title,
          minutes: lesson.minutes,
          ...(moduleIndex === 0 && lessonIndex === 0
            ? { paragraphs: lesson.paragraphs, keyPoints: lesson.keyPoints }
            : {}),
        })),
      })),
      videos: courseVideos[id].slice(0, 1),
    };
  }

  @Get('courses/:id/content')
  @UseGuards(AuthGuard)
  async courseContentForEnrollment(@Req() req: any, @Param('id') id: string) {
    const modules = courseContent[id];
    if (!modules) throw new NotFoundException('Course content not found');
    const enrollment = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.user.sub, courseId: id } },
      select: { id: true },
    });
    if (!enrollment) throw new ForbiddenException('Enroll in this course to access the full content');
    return {
      modules: modules.map(module => ({
        id: module.id,
        title: module.title,
        summary: module.summary,
        quizQuestionCount: module.quiz.length,
        lessons: module.lessons,
        quiz: module.quiz.map(({ question, options }) => ({ question, options })),
      })),
      videos: courseVideos[id],
    };
  }

  @Post('enrollments')
  @UseGuards(AuthGuard)
  async enroll(@Req() req: any, @Body() dto: EnrollmentDto) {
    const userId = req.user.sub;
    const existing = await this.prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId: dto.courseId } },
      include: { course: true },
    });
    if (existing) return this.serializeEnrollment(existing);

    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId },
      select: { courseId: true, completed: true, curriculumProgress: true },
    });
    const count = enrollments.filter(enrollment =>
      courseContent[enrollment.courseId]
        ? enrollment.curriculumProgress < 100
        : !enrollment.completed,
    ).length;
    if (count >= 3) throw new BadRequestException('Maximum of 3 active courses allowed');
    const created = await this.prisma.enrollment.create({
      data: { userId, courseId: dto.courseId },
      include: { course: true },
    });
    return this.serializeEnrollment(created);
  }

  @Get('enrollments')
  @UseGuards(AuthGuard)
  async enrollments(@Req() req: any) {
    const enrollments = await this.prisma.enrollment.findMany({
      where: { userId: req.user.sub },
      include: { course: true },
      orderBy: { updatedAt: 'desc' },
    });
    return enrollments.map(enrollment => this.serializeEnrollment(enrollment));
  }

  @Get('opportunities/public')
  publicOpportunities() {
    return this.prisma.opportunity.findMany({
      where: this.activeVerifiedOpportunityFilter(),
      orderBy: { createdAt: 'desc' },
    });
  }

  @Patch('enrollments/:id/progress')
  @UseGuards(AuthGuard)
  async progress(@Req() req: any, @Param('id') id: string, @Body() dto: ProgressDto) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { id, userId: req.user.sub },
      select: { courseId: true },
    });
    if (!enrollment) throw new BadRequestException('Enrollment not found');
    if (courseContent[enrollment.courseId]) {
      throw new BadRequestException('Complete course lessons and pass quizzes to update progress');
    }
    return this.prisma.enrollment.updateMany({
      where: { id, userId: req.user.sub },
      data: { progress: dto.progress, completed: dto.progress >= 80 },
    }).then(async (result) => {
      if (!result.count) throw new BadRequestException('Enrollment not found');
      return this.prisma.enrollment.findUnique({ where: { id }, include: { course: true } });
    });
  }

  @Post('enrollments/:id/lessons/:lessonId/complete')
  @UseGuards(AuthGuard)
  async completeCourseLesson(@Req() req: any, @Param('id') id: string, @Param('lessonId') lessonId: string) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { id, userId: req.user.sub },
      include: { course: true },
    });
    if (!enrollment) throw new BadRequestException('Enrollment not found');
    const modules = courseContent[enrollment.courseId];
    if (!modules) throw new BadRequestException('Course does not support structured lesson progress');

    const units = getCourseUnits(modules);
    const currentUnits = completedCourseUnits(enrollment.curriculumProgress, units.length);
    const nextUnit = units[currentUnits];
    if (nextUnit?.type !== 'lesson' || nextUnit.lessonId !== lessonId) {
      throw new BadRequestException('Complete the next available lesson in order');
    }
    return this.saveCuratedProgress(id, req.user.sub, currentUnits + 1, units.length, enrollment.curriculumProgress);
  }

  @Post('enrollments/:id/quizzes/:moduleId/submit')
  @UseGuards(AuthGuard)
  async submitCourseQuiz(
    @Req() req: any,
    @Param('id') id: string,
    @Param('moduleId') moduleId: string,
    @Body() dto: QuizSubmissionDto,
  ) {
    const enrollment = await this.prisma.enrollment.findFirst({
      where: { id, userId: req.user.sub },
      include: { course: true },
    });
    if (!enrollment) throw new BadRequestException('Enrollment not found');
    const modules = courseContent[enrollment.courseId];
    if (!modules) throw new BadRequestException('Course does not support structured quizzes');
    const module = modules.find(item => item.id === moduleId);
    if (!module) throw new BadRequestException('Course quiz not found');

    const units = getCourseUnits(modules);
    const currentUnits = completedCourseUnits(enrollment.curriculumProgress, units.length);
    const nextUnit = units[currentUnits];
    if (nextUnit?.type !== 'quiz' || nextUnit.moduleId !== moduleId) {
      throw new BadRequestException('Complete this module lessons before submitting its quiz');
    }
    if (dto.answers.length !== module.quiz.length || dto.answers.some((answer, index) => answer < 0 || answer >= module.quiz[index].options.length)) {
      throw new BadRequestException('Quiz answers are invalid');
    }

    const correctAnswers = module.quiz.reduce((score, question, index) => score + Number(dto.answers[index] === question.answerIndex), 0);
    const passed = correctAnswers >= Math.ceil(module.quiz.length * 2 / 3);
    const updatedEnrollment = passed
      ? await this.saveCuratedProgress(id, req.user.sub, currentUnits + 1, units.length, enrollment.curriculumProgress)
      : this.serializeEnrollment(enrollment);
    return { passed, correctAnswers, total: module.quiz.length, enrollment: updatedEnrollment };
  }

  @Get('opportunities')
  @UseGuards(AuthGuard)
  async opportunities(@Req() req: any) {
    const user = await this.prisma.user.findUnique({ where: { id: req.user.sub } });
    const opportunities = await this.prisma.opportunity.findMany({
      where: this.activeVerifiedOpportunityFilter(),
      orderBy: { createdAt: 'desc' },
    });
    return opportunities.map((opportunity) => {
      const score = calculateSkillMatch(user?.skills ?? [], opportunity.skills);
      return { ...opportunity, matchScore: score };
    }).filter((item) => item.matchScore >= 60).sort((a, b) => b.matchScore - a.matchScore);
  }

  @Post('applications')
  @UseGuards(AuthGuard)
  async apply(@Req() req: any, @Body() dto: ApplicationDto) {
    const opportunity = await this.prisma.opportunity.findFirst({
      where: { id: dto.opportunityId, ...this.activeVerifiedOpportunityFilter() },
      select: { id: true },
    });
    if (!opportunity) throw new BadRequestException('Verified opportunity not found');

    const existing = await this.prisma.application.findUnique({
      where: { userId_opportunityId: { userId: req.user.sub, opportunityId: dto.opportunityId } },
      include: { opportunity: true },
    });
    if (existing) return existing;

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);
    const count = await this.prisma.application.count({ where: { userId: req.user.sub, createdAt: { gte: monthStart } } });
    if (count >= 10) throw new BadRequestException('Monthly application limit reached');
    return this.prisma.application.create({ data: { userId: req.user.sub, ...dto }, include: { opportunity: true } });
  }

  @Get('applications')
  @UseGuards(AuthGuard)
  applications(@Req() req: any) {
    return this.prisma.application.findMany({ where: { userId: req.user.sub }, include: { opportunity: true }, orderBy: { createdAt: 'desc' } });
  }

  @Delete('applications/:id')
  @UseGuards(AuthGuard)
  async withdraw(@Req() req: any, @Param('id') id: string) {
    const result = await this.prisma.application.deleteMany({ where: { id, userId: req.user.sub } });
    if (!result.count) throw new BadRequestException('Application not found');
    return { deleted: true };
  }

  private async saveCuratedProgress(
    id: string,
    userId: string,
    completedUnits: number,
    unitCount: number,
    expectedProgress: number,
  ) {
    const progress = courseProgress(completedUnits, unitCount);
    const result = await this.prisma.enrollment.updateMany({
      where: { id, userId, curriculumProgress: expectedProgress },
      data: { curriculumProgress: progress, completed: progress === 100 },
    });
    if (!result.count) throw new BadRequestException('Enrollment not found or course progress changed; refresh and try again');
    const enrollment = await this.prisma.enrollment.findUnique({ where: { id }, include: { course: true } });
    if (!enrollment) throw new BadRequestException('Enrollment not found');
    return this.serializeEnrollment(enrollment);
  }

  private serializeEnrollment<T extends {
    courseId: string;
    progress: number;
    curriculumProgress: number;
    completed: boolean;
  }>(enrollment: T) {
    return Object.assign(
      {},
      enrollment,
      courseContent[enrollment.courseId]
        ? { progress: enrollment.curriculumProgress, completed: enrollment.curriculumProgress === 100 }
        : {},
    );
  }

  private activeVerifiedOpportunityFilter() {
    const now = new Date();
    const checkedRecentlyAfter = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    return {
      verified: true,
      sourceUrl: { not: null },
      sourceName: { not: null },
      sourceCheckedAt: { gte: checkedRecentlyAfter },
      OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
    };
  }
}

