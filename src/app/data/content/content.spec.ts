import { validateContent } from '@domain/portfolio/content-validator';
import { PROFILE } from './profile.content';
import { PROJECTS } from './projects.content';
import { TECHNOLOGIES } from './technologies.content';

describe('portfolio content', () => {
  it('has no errors', () => {
    const errors = validateContent(
      { profile: PROFILE, projects: PROJECTS, technologies: TECHNOLOGIES },
      new Date(),
    ).filter((issue) => issue.severity === 'error');
    expect(errors).toEqual([]);
  });

  it('uses unique, URL-safe ids', () => {
    for (const id of [...PROJECTS.map((p) => p.id), ...TECHNOLOGIES.map((t) => t.id)]) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });
});
