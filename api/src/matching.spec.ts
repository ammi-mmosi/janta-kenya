import { describe, expect, it } from 'vitest';
import { calculateSkillMatch } from './matching.js';

describe('calculateSkillMatch', () => {
  it('returns 100 when no requirements are specified', () => {
    expect(calculateSkillMatch([], [])).toBe(100);
  });

  it('matches skills case-insensitively', () => {
    expect(calculateSkillMatch(['HTML', 'css', 'TypeScript'], ['HTML', 'CSS', 'React'])).toBe(67);
  });

  it('does not count duplicate or unknown skills', () => {
    expect(calculateSkillMatch(['React', 'React'], ['React', 'TypeScript'])).toBe(50);
  });
});
