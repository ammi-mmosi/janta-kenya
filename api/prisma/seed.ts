import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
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

  await prisma.course.createMany({
    skipDuplicates: true,
    data: [
      { id: 'course-digital-marketing', title: 'Digital Marketing Foundations', titleSw: 'Misingi ya Masoko ya Kidijitali', category: 'Digital Marketing', level: 'Beginner', description: 'Build practical campaigns, measure audiences, and grow brands online.', durationHours: 12 },
      { id: 'course-data-entry', title: 'Data Entry & Productivity', titleSw: 'Uingizaji wa Data', category: 'Data Entry', level: 'Beginner', description: 'Master spreadsheets, accuracy, and workplace productivity tools.', durationHours: 8 },
      { id: 'course-web', title: 'Web Development Essentials', titleSw: 'Misingi ya Utengenezaji wa Tovuti', category: 'Programming', level: 'Intermediate', description: 'Create accessible, responsive websites using modern web technologies.', durationHours: 24 },
      { id: 'course-entrepreneurship', title: 'Digital Entrepreneurship', titleSw: 'Ujasiriamali wa Kidijitali', category: 'Entrepreneurship', level: 'Beginner', description: 'Turn digital skills into a sustainable small business.', durationHours: 10 },
    ],
  });

  await prisma.opportunity.createMany({
    skipDuplicates: true,
    data: [
      { id: 'opportunity-frontend', title: 'Junior Frontend Developer', company: 'Savannah Labs', location: 'Nairobi', type: 'INTERNSHIP', description: 'Build accessible React interfaces with an experienced product team.', skills: ['HTML', 'CSS', 'JavaScript', 'React'], salary: 'KES 35,000', verified: true },
      { id: 'opportunity-marketing', title: 'Digital Marketing Assistant', company: 'Pamoja Digital', location: 'Mombasa', type: 'JOB', description: 'Plan campaigns and report on digital channel performance.', skills: ['Social Media', 'Analytics', 'Content'], salary: 'KES 28,000', verified: true },
      { id: 'opportunity-data', title: 'Remote Data Quality Intern', company: 'Nakuru Analytics', location: 'Remote Kenya', type: 'INTERNSHIP', description: 'Clean and validate datasets for community impact projects.', skills: ['Excel', 'Data Entry', 'Attention to Detail'], salary: 'KES 20,000', verified: true },
      { id: 'opportunity-gig', title: 'WordPress Website Freelancer', company: 'Kenya SMEs Network', location: 'Remote Kenya', type: 'GIG', description: 'Create and maintain simple business websites.', skills: ['WordPress', 'HTML', 'CSS'], salary: 'KES 15,000 project', verified: true },
    ],
  });
}

main().finally(() => prisma.$disconnect());
