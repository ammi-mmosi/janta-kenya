import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const connectionString = process.env.SEED_DATABASE_URL ?? process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) throw new Error('SEED_DATABASE_URL, DIRECT_URL, or DATABASE_URL must be configured');

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  if (process.env.NODE_ENV !== 'production') {
    const demoPassword = await bcrypt.hash('Janta123!', 10);
    await prisma.user.upsert({
      where: { phone: '+254700000001' },
      update: {},
      create: {
        phone: '+254700000001',
        email: 'demo@janta.ke',
        passwordHash: demoPassword,
        name: 'Amina Wanjiku',
        age: 24,
        location: 'Nairobi',
        education: 'Diploma in ICT',
        employmentStatus: 'Seeking work',
        careerGoal: 'Frontend Developer',
        language: 'en',
        skills: ['HTML', 'CSS', 'JavaScript'],
      },
    });
  }

  const courses = [
    { id: 'course-digital-marketing', title: 'Digital Marketing Foundations', titleSw: 'Misingi ya Masoko ya Kidijitali', category: 'Digital Marketing', level: 'Beginner', description: 'Plan practical campaigns, create accessible content, and measure outcomes.', durationHours: 12 },
    { id: 'course-ai-engineering', title: 'AI Engineering Foundations', category: 'AI Engineering', level: 'Beginner', description: 'Build and evaluate dependable AI applications with privacy and safety in mind.', durationHours: 18 },
    { id: 'course-data-science', title: 'Data Science Foundations', category: 'Data Science', level: 'Beginner', description: 'Frame analysis questions, prepare data, evaluate evidence, and communicate findings.', durationHours: 16 },
    { id: 'course-cybersecurity', title: 'Cybersecurity Foundations', category: 'Cybersecurity', level: 'Beginner', description: 'Protect accounts and information, recognize common risks, and respond responsibly.', durationHours: 16 },
  ];

  for (const course of courses) {
    await prisma.course.upsert({
      where: { id: course.id },
      update: {
        title: course.title,
        titleSw: course.titleSw,
        category: course.category,
        level: course.level,
        description: course.description,
        durationHours: course.durationHours,
      },
      create: course,
    });
  }

  const checkedAt = new Date('2026-12-05T00:00:00.000Z');
  const publicOpportunities = [
    {
      id: 'opportunity-ai-automation-burn',
      title: 'AI & Automation Engineer',
      company: 'Burn',
      location: 'Nairobi',
      type: 'JOB' as const,
      description: 'Build and scale AI-enabled automation, data workflows, and governed AI systems across business operations.',
      skills: ['AI', 'Automation', 'Data Analytics', 'Machine Learning', 'Python'],
      sourceName: 'BrighterMonday Kenya',
      sourceUrl: 'https://www.brightermonday.co.ke/listings/ai-automation-engineer-6qkddp',
      postedAt: null,
      sourceCheckedAt: checkedAt,
      expiresAt: null,
      verified: true,
    },
    {
      id: 'opportunity-data-scientist-coop',
      title: 'Data Scientist',
      company: 'Co-operative Bank',
      location: 'Nairobi',
      type: 'JOB' as const,
      description: 'Develop and validate data science, machine-learning, and AI models for banking, risk, fraud, and customer use cases.',
      skills: ['Data Science', 'Machine Learning', 'Statistical Modeling', 'Python', 'Responsible AI'],
      sourceName: 'BrighterMonday Kenya',
      sourceUrl: 'https://www.brightermonday.co.ke/listings/data-scientist-d9wxrr',
      postedAt: null,
      sourceCheckedAt: checkedAt,
      expiresAt: null,
      verified: true,
    },
    {
      id: 'opportunity-soc-analyst-coop',
      title: 'ICT Security SOC Analyst',
      company: 'Co-operative Bank',
      location: 'Nairobi',
      type: 'JOB' as const,
      description: "Monitor security alerts, investigate threats, and support incident response for the bank's technology environment.",
      skills: ['Cybersecurity', 'SIEM', 'Threat Intelligence', 'Security Monitoring', 'Incident Response'],
      sourceName: 'BrighterMonday Kenya',
      sourceUrl: 'https://www.brightermonday.co.ke/listings/ict-security-soc-analyst-7j7n4e-v1',
      postedAt: null,
      sourceCheckedAt: checkedAt,
      expiresAt: null,
      verified: true,
    },
    {
      id: 'opportunity-digital-marketing-homelink',
      title: 'Digital Marketing & Shopify Specialist',
      company: 'Homelink Appliances Limited',
      location: 'Nairobi',
      type: 'JOB' as const,
      description: 'Manage an online Shopify store, creative, and paid Meta and TikTok campaigns for a Nairobi-based retailer.',
      skills: ['Digital Marketing', 'Shopify', 'Paid Media', 'Social Media', 'Conversion Tracking'],
      salary: 'KSh 35,000 gross/month',
      sourceName: 'BrighterMonday Kenya',
      sourceUrl: 'https://www.brightermonday.co.ke/listings/digital-marketing-shopify-specialist-erqqvd',
      postedAt: null,
      sourceCheckedAt: checkedAt,
      expiresAt: null,
      verified: true,
    },
  ];

  for (const opportunity of publicOpportunities) {
    await prisma.opportunity.upsert({
      where: { id: opportunity.id },
      update: opportunity,
      create: opportunity,
    });
  }

  await prisma.course.createMany({
    skipDuplicates: true,
    data: [
      { id: 'course-data-entry', title: 'Data Entry & Productivity', titleSw: 'Uingizaji wa Data', category: 'Data Entry', level: 'Beginner', description: 'Master spreadsheets, accuracy, and workplace productivity tools.', durationHours: 8 },
      { id: 'course-web', title: 'Web Development Essentials', titleSw: 'Misingi ya Utengenezaji wa Tovuti', category: 'Programming', level: 'Intermediate', description: 'Create accessible, responsive websites using modern web technologies.', durationHours: 24 },
      { id: 'course-entrepreneurship', title: 'Digital Entrepreneurship', titleSw: 'Ujasiriamali wa Kidijitali', category: 'Entrepreneurship', level: 'Beginner', description: 'Turn digital skills into a sustainable small business.', durationHours: 10 },
    ],
  });

  await prisma.opportunity.updateMany({
    where: {
      id: { in: ['opportunity-frontend', 'opportunity-marketing', 'opportunity-data', 'opportunity-gig'] },
      sourceUrl: null,
    },
    data: { verified: false },
  });
}

main().finally(() => prisma.$disconnect());
