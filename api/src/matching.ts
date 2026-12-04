export function calculateSkillMatch(userSkills: string[], requiredSkills: string[]): number {
  if (!requiredSkills.length) return 100;
  const user = new Set(userSkills.map((skill) => skill.trim().toLowerCase()).filter(Boolean));
  const matched = requiredSkills.filter((skill) => user.has(skill.trim().toLowerCase())).length;
  return Math.round((matched / requiredSkills.length) * 100);
}
