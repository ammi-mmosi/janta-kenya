export type CourseVideo = {
  id: string;
  title: string;
};

export const courseVideos: Record<string, CourseVideo[]> = {
  'course-data-entry': [
    { id: 'LgXzzu68j7M', title: 'Excel Tutorial for Beginners' },
    { id: 'sE2_bpirBoU', title: 'How to Use Excel for Data Entry' },
    { id: 'XjiJCfuoU50', title: 'Excel Data Entry Tutorial' },
  ],
  'course-web': [
    { id: '_GTMOmRrqkU', title: 'HTML, CSS, and JavaScript in 30 Minutes' },
    { id: 'HGTJBPNC-Gw', title: 'HTML & CSS Full Course' },
    { id: 'W6NZfCO5SIk', title: 'JavaScript Course for Beginners' },
  ],
  'course-entrepreneurship': [
    { id: 'IP0cUBWTgpY', title: 'The Business Model Canvas: 9 Steps' },
    { id: 'zlrb_X6fYZ0', title: 'Business Plan Writing 101: Wharton Entrepreneurship Series' },
    { id: 'ZEMbKzy7FD8', title: 'How to Write a Business Plan' },
  ],
};
