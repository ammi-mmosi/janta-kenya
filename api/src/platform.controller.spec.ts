import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PlatformController } from './platform.controller.js';
import { PrismaService } from './prisma.service.js';
import { courseContent, courseVideos } from './course-content.js';

describe('PlatformController course learning', () => {
  const prismaMock = {
    enrollment: {
      findFirst: vi.fn(),
      findUnique: vi.fn(),
      findMany: vi.fn(),
      updateMany: vi.fn(),
    },
    opportunity: {
      findMany: vi.fn(),
    },
  };
  let controller: PlatformController;

  beforeEach(() => {
    vi.resetAllMocks();
    controller = new PlatformController(prismaMock as unknown as PrismaService);
  });

  it('provides structured lessons, quizzes, and three videos for every curated course', () => {
    for (const [courseId, modules] of Object.entries(courseContent)) {
      expect(modules.length).toBeGreaterThan(0);
      expect(modules.every(module => module.lessons.length >= 2 && module.quiz.length > 0)).toBe(true);
      expect(courseVideos[courseId]).toHaveLength(3);
    }
  });

  it('returns only the first lesson as a public preview', () => {
    const preview = controller.coursePreview('course-ai-engineering');
    expect(preview.modules[0].lessons[0].paragraphs).toBeDefined();
    expect(preview.modules[0].lessons[1]).not.toHaveProperty('paragraphs');
    expect(preview.modules[1].lessons[0]).not.toHaveProperty('paragraphs');
    expect(preview.modules[0]).not.toHaveProperty('quiz');
    expect(preview.videos).toHaveLength(1);
  });

  it('lists only verified, source-linked, non-expired public opportunities', async () => {
    prismaMock.opportunity.findMany.mockResolvedValue([]);
    await controller.publicOpportunities();
    const query = prismaMock.opportunity.findMany.mock.calls[0][0];
    expect(query.where).toMatchObject({
      verified: true,
      sourceName: { not: null },
      sourceUrl: { not: null },
    });
    expect(query.where.sourceCheckedAt.gte).toBeInstanceOf(Date);
    const checkedAtAge = Date.now() - query.where.sourceCheckedAt.gte.getTime();
    expect(checkedAtAge).toBeGreaterThan(30 * 24 * 60 * 60 * 1000 - 1000);
    expect(checkedAtAge).toBeLessThan(30 * 24 * 60 * 60 * 1000 + 1000);
    expect(query.where.OR).toHaveLength(2);
  });

  it('requires enrollment before returning full course content', async () => {
    prismaMock.enrollment.findUnique.mockResolvedValue(null);
    await expect(controller.courseContentForEnrollment({ user: { sub: 'user-1' } }, 'course-ai-engineering'))
      .rejects.toBeInstanceOf(ForbiddenException);
  });

  it('does not send quiz answer keys with enrolled content', async () => {
    prismaMock.enrollment.findUnique.mockResolvedValue({ id: 'enrollment-1' });
    const content = await controller.courseContentForEnrollment({ user: { sub: 'user-1' } }, 'course-ai-engineering');
    expect(JSON.stringify(content)).not.toContain('answerIndex');
    expect(JSON.stringify(content)).not.toContain('explanation');
    expect(content.modules[0].quiz?.[0]).toHaveProperty('options');
  });

  it('records only the next lesson in sequence', async () => {
    const lesson = courseContent['course-ai-engineering'][0].lessons[0];
    prismaMock.enrollment.findFirst.mockResolvedValue({
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 0,
      curriculumProgress: 0,
      completed: false,
    });
    prismaMock.enrollment.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.enrollment.findUnique.mockResolvedValue({
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 0,
      curriculumProgress: 11,
      completed: false,
    });

    await controller.completeCourseLesson({ user: { sub: 'user-1' } }, 'enrollment-1', lesson.id);
    expect(prismaMock.enrollment.updateMany).toHaveBeenCalledWith({
      where: { id: 'enrollment-1', userId: 'user-1', curriculumProgress: 0 },
      data: { curriculumProgress: 11, completed: false },
    });
  });

  it('does not interpret legacy video progress as completed curriculum units', async () => {
    const lesson = courseContent['course-digital-marketing'][0].lessons[0];
    prismaMock.enrollment.findFirst.mockResolvedValue({
      id: 'legacy-enrollment',
      courseId: 'course-digital-marketing',
      progress: 100,
      curriculumProgress: 0,
      completed: true,
    });
    prismaMock.enrollment.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.enrollment.findUnique.mockResolvedValue({
      id: 'legacy-enrollment',
      courseId: 'course-digital-marketing',
      progress: 100,
      curriculumProgress: 11,
      completed: false,
    });

    await controller.completeCourseLesson({ user: { sub: 'user-1' } }, 'legacy-enrollment', lesson.id);
    expect(prismaMock.enrollment.updateMany).toHaveBeenCalledWith({
      where: { id: 'legacy-enrollment', userId: 'user-1', curriculumProgress: 0 },
      data: { curriculumProgress: 11, completed: false },
    });
  });

  it('reports structured progress instead of legacy progress for existing enrollments', async () => {
    prismaMock.enrollment.findMany.mockResolvedValue([{
      id: 'legacy-enrollment',
      courseId: 'course-digital-marketing',
      progress: 80,
      curriculumProgress: 0,
      completed: true,
      course: { id: 'course-digital-marketing' },
    }]);

    const enrollments = await controller.enrollments({ user: { sub: 'user-1' } });

    expect(enrollments[0]).toMatchObject({ progress: 0, curriculumProgress: 0, completed: false });
  });

  it('grades quizzes on the server and advances only on a passing score', async () => {
    const module = courseContent['course-ai-engineering'][0];
    prismaMock.enrollment.findFirst.mockResolvedValue({
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 100,
      curriculumProgress: 22,
      completed: true,
    });
    prismaMock.enrollment.updateMany.mockResolvedValue({ count: 1 });
    prismaMock.enrollment.findUnique.mockResolvedValue({
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 100,
      curriculumProgress: 33,
      completed: false,
    });

    const result = await controller.submitCourseQuiz(
      { user: { sub: 'user-1' } },
      'enrollment-1',
      module.id,
      { answers: module.quiz.map(question => question.answerIndex) },
    );

    expect(result).toMatchObject({ passed: true, correctAnswers: 3, total: 3 });
    expect(prismaMock.enrollment.updateMany).toHaveBeenCalledWith({
      where: { id: 'enrollment-1', userId: 'user-1', curriculumProgress: 22 },
      data: { curriculumProgress: 33, completed: false },
    });
  });

  it('does not advance progress when the quiz score is below the passing threshold', async () => {
    const module = courseContent['course-ai-engineering'][0];
    const enrollment = {
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 100,
      curriculumProgress: 22,
      completed: true,
    };
    prismaMock.enrollment.findFirst.mockResolvedValue(enrollment);

    const result = await controller.submitCourseQuiz(
      { user: { sub: 'user-1' } },
      'enrollment-1',
      module.id,
      { answers: module.quiz.map(question => (question.answerIndex + 1) % question.options.length) },
    );

    expect(result).toMatchObject({
      passed: false,
      correctAnswers: 0,
      enrollment: { progress: 22, completed: false },
    });
    expect(prismaMock.enrollment.updateMany).not.toHaveBeenCalled();
  });

  it('rejects quiz submissions before required lessons are complete', async () => {
    const module = courseContent['course-ai-engineering'][0];
    prismaMock.enrollment.findFirst.mockResolvedValue({
      id: 'enrollment-1',
      courseId: 'course-ai-engineering',
      progress: 0,
      curriculumProgress: 0,
      completed: false,
    });

    await expect(controller.submitCourseQuiz(
      { user: { sub: 'user-1' } },
      'enrollment-1',
      module.id,
      { answers: module.quiz.map(question => question.answerIndex) },
    )).rejects.toBeInstanceOf(BadRequestException);
    expect(prismaMock.enrollment.updateMany).not.toHaveBeenCalled();
  });
});
