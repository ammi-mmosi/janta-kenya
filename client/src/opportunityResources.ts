export type OpportunityResource = {
  name: string;
  category: 'Job board' | 'Community';
  description: string;
  url: string;
};

export const opportunityResources: OpportunityResource[] = [
  {
    name: 'LinkedIn · Digital Marketing jobs in Kenya',
    category: 'Job board',
    description: 'Search current local marketing and campaign roles.',
    url: 'https://www.linkedin.com/jobs/search/?keywords=Digital%20Marketing&location=Kenya',
  },
  {
    name: 'LinkedIn · AI Engineering jobs in Kenya',
    category: 'Job board',
    description: 'Search AI, machine-learning, and applied engineering roles.',
    url: 'https://www.linkedin.com/jobs/search/?keywords=AI%20Engineer&location=Kenya',
  },
  {
    name: 'LinkedIn · Data Science jobs in Kenya',
    category: 'Job board',
    description: 'Search data science and analytics roles.',
    url: 'https://www.linkedin.com/jobs/search/?keywords=Data%20Scientist&location=Kenya',
  },
  {
    name: 'LinkedIn · Cybersecurity jobs in Kenya',
    category: 'Job board',
    description: 'Search security analyst and cybersecurity roles.',
    url: 'https://www.linkedin.com/jobs/search/?keywords=Cybersecurity&location=Kenya',
  },
  {
    name: 'BrighterMonday Kenya',
    category: 'Job board',
    description: 'Browse employer-posted jobs and internships across Kenya.',
    url: 'https://www.brightermonday.co.ke/jobs',
  },
  {
    name: 'MyJobMag Kenya',
    category: 'Job board',
    description: 'Browse Kenyan vacancies and career resources.',
    url: 'https://www.myjobmag.co.ke/',
  },
  {
    name: 'r/Kenya',
    category: 'Community',
    description: 'Local discussions where members share career and opportunity leads.',
    url: 'https://www.reddit.com/r/Kenya/',
  },
  {
    name: 'r/forhire',
    category: 'Community',
    description: 'Freelance and contract-work discussions; verify each poster before responding.',
    url: 'https://www.reddit.com/r/forhire/',
  },
  {
    name: 'r/datascience',
    category: 'Community',
    description: 'Data science discussions, learning resources, and career advice.',
    url: 'https://www.reddit.com/r/datascience/',
  },
  {
    name: 'r/cybersecurity',
    category: 'Community',
    description: 'Cybersecurity discussions and professional development resources.',
    url: 'https://www.reddit.com/r/cybersecurity/',
  },
  {
    name: 'r/marketing',
    category: 'Community',
    description: 'Marketing discussions, campaign ideas, and career advice.',
    url: 'https://www.reddit.com/r/marketing/',
  },
  {
    name: 'SecCareers · Discord',
    category: 'Community',
    description: 'Public cybersecurity-careers community on Discord.',
    url: 'https://discord.com/invite/cybersecurity',
  },
  {
    name: 'Kaggle · Discord',
    category: 'Community',
    description: 'AI and data community for competitions, projects, and discussion.',
    url: 'https://discord.com/invite/kaggle',
  },
  {
    name: "The Programmer's Hangout · Discord",
    category: 'Community',
    description: 'Public programming community with peer support and career discussions.',
    url: 'https://discord.com/invite/programming',
  },
  {
    name: 'DataTalks.Club',
    category: 'Community',
    description: 'Public data and AI community with learning and career discussions.',
    url: 'https://datatalks.club/',
  },
];
