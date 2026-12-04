import { BadRequestException, Body, Controller, Delete, Get, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { AuthGuard } from './auth.guard.js';
import { ApplicationDto, EnrollmentDto, ProgressDto, UpdateProfileDto } from './dto.js';
import { calculateSkillMatch } from './matching.js';

@Controller()
export class PlatformController {
  constructor(private prisma: PrismaService) {}

  @Patch('profile')
  @UseGuards(AuthGuard)
  updateProfile(@Req() req: any, @Body() dto: UpdateProfileDto) {
    return this.prisma.user.update({ where: { id: req.user.sub }, data: dto });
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

  @Post('enrollments')
  @UseGuards(AuthGuard)
  async enroll(@Req() req: any, @Body() dto: EnrollmentDto) {
    const count = await this.prisma.enrollment.count({ where: { userId: req.user.sub, completed: false } });
    if (count >= 3) throw new BadRequestException('Maximum of 3 active courses allowed');
    return this.prisma.enrollment.create({ data: { userId: req.user.sub, courseId: dto.courseId }, include: { course: true } });
  }

  @Get('enrollments')
  @UseGuards(AuthGuard)
  enrollments(@Req() req: any) {
    return this.prisma.enrollment.findMany({ where: { userId: req.user.sub }, include: { course: true }, orderBy: { updatedAt: 'desc' } });
  }

  @Patch('enrollments/:id/progress')
  @UseGuards(AuthGuard)
  progress(@Req() req: any, @Param('id') id: string, @Body() dto: ProgressDto) {
    return this.prisma.enrollment.updateMany({
      where: { id, userId: req.user.sub },
      data: { progress: dto.progress, completed: dto.progress >= 80 },
    }).then(async (result) => {
      if (!result.count) throw new BadRequestException('Enrollment not found');
      return this.prisma.enrollment.findUnique({ where: { id }, include: { course: true } });
    });
  }

  @Get('opportunities')
  @UseGuards(AuthGuard)
  async opportunities(@Req() req: any) {
    const user = await this.prisma.user.findUnique({ where: { id: req.user.sub } });
    const opportunities = await this.prisma.opportunity.findMany({ where: { verified: true }, orderBy: { createdAt: 'desc' } });
    return opportunities.map((opportunity) => {
      const score = calculateSkillMatch(user?.skills ?? [], opportunity.skills);
      return { ...opportunity, matchScore: score };
    }).filter((item) => item.matchScore >= 60).sort((a, b) => b.matchScore - a.matchScore);
  }

  @Post('applications')
  @UseGuards(AuthGuard)
  async apply(@Req() req: any, @Body() dto: ApplicationDto) {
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
}

