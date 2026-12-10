import { validateContent } from './content-validator';
import type { PortfolioContent } from './portfolio.models';

const base: PortfolioContent = {
  profile: {
    name: 'Test',
    handle: 'test',
    role: 'Dev',
    headline: '',
    location: '',
    origin: '',
    spokenLanguages: [],
    bio: [],
    funFacts: [],
    education: [],
    experience: [],
    contact: { email: 'me@real.dev' },
    cv: { regular: '/cv.pdf', print: '/cv-print.pdf' },
  },
  technologies: [
    { id: 'angular', name: 'Angular', category: 'framework', color: '#f00', monogram: 'Ng', description: '' },
  ],
  projects: [{ id: 'p1', name: 'P1', summary: '', company: 'X', period: { start: '2020' }, technologies: ['angular'] }],
};

describe('validateContent', () => {
  const now = new Date(2026, 0, 1);

  it('accepts valid content', () => {
    expect(validateContent(base, now)).toEqual([]);
  });

  it('reports unknown technologies, bad periods and duplicates as errors', () => {
    const issues = validateContent(
      {
        ...base,
        projects: [
          ...base.projects,
          {
            id: 'p1',
            name: 'Dup',
            summary: '',
            company: 'X',
            period: { start: '2022', end: '2021' },
            technologies: ['vue'],
          },
        ],
      },
      now,
    );
    expect(issues.map((issue) => issue.code).sort()).toEqual([
      'duplicate-project',
      'invalid-period',
      'unknown-technology',
    ]);
    expect(issues.every((issue) => issue.severity === 'error')).toBe(true);
  });

  it('warns about sample projects and placeholder contacts, and notes unused technologies', () => {
    const issues = validateContent(
      {
        ...base,
        profile: { ...base.profile, contact: { github: 'https://github.com/your-handle' } },
        technologies: [
          ...base.technologies,
          { id: 'cobol', name: 'COBOL', category: 'language', color: '#000', monogram: 'Co', description: '' },
        ],
        projects: [{ ...base.projects[0]!, sample: true }],
      },
      now,
    );
    expect(issues.map((issue) => `${issue.severity}:${issue.code}`).sort()).toEqual([
      'info:unused-technology',
      'warning:placeholder-contact',
      'warning:sample-project',
    ]);
  });
});
