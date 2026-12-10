import type { Profile, Project, Technology } from '../portfolio/portfolio.models';
import { lineText } from './code-line';
import { aboutToCode, projectsToCode, projectToCode, yearAnchor } from './portfolio-code';

const profile: Profile = {
  name: 'Murilo Rosa',
  handle: 'murilo-rosa',
  role: 'Engineer',
  headline: '',
  location: 'Kraków',
  origin: 'Brazil',
  spokenLanguages: ['English'],
  bio: ['First paragraph.', 'Second paragraph with `code`.'],
  funFacts: [],
  education: [],
  experience: [],
  contact: {},
  cv: { regular: '/cv.pdf', print: '/cv-print.pdf' },
};

const angular: Technology = {
  id: 'angular',
  name: 'Angular',
  category: 'framework',
  color: '#f00',
  monogram: 'Ng',
  description: '',
};
const project: Project = {
  id: 'ide-portfolio',
  name: 'Portfolio IDE',
  summary: "It's an IDE",
  company: 'Me',
  period: { start: '2026-11' },
  technologies: ['angular', 'mystery'],
};

describe('portfolio code', () => {
  it('renders the About page as a balanced TypeScript class', () => {
    const text = aboutToCode(profile, 9).map(lineText);
    expect(text[0]).toBe("import { QuickSummary } from '@murilo-rosa/life';");
    expect(
      lineText(
        aboutToCode({ ...profile, experience: [{ company: 'X', role: 'Y', period: { start: '2024' } }] }, 9)[0]!,
      ),
    ).toBe("import { QuickSummary, Experience } from '@murilo-rosa/life';");
    expect(text).toContain('export class AboutMe implements QuickSummary {');
    expect(text).toContain('  yearsOfExperience: number = 9;');
    expect(text.at(-1)).toBe('}');
    const source = text.join('\n');
    expect((source.match(/\{/g) ?? []).length).toBe((source.match(/\}/g) ?? []).length);
    expect(source).toContain('Second paragraph with \\`code\\`.`;');
  });

  it('renders a project with linked technologies, falling back to ids', () => {
    const lines = projectToCode(project, new Map([['angular', angular]]));
    expect(lineText(lines[0]!)).toBe('function idePortfolio(): Project {');
    expect(lines[0]?.anchor).toBe('project-ide-portfolio');
    const techLine = lines.find((codeLine) => lineText(codeLine).includes('usedTechnologies'))!;
    expect(lineText(techLine)).toBe("  const usedTechnologies = ['Angular', 'mystery'];");
    expect(techLine.tokens.filter((token) => token.link).map((token) => token.link?.commands)).toEqual([
      ['/technologies', 'angular'],
      ['/technologies', 'mystery'],
    ]);
    expect(lines.map(lineText)).toContain("  const description = 'It\\'s an IDE';");
  });

  it('adds year markers with anchors', () => {
    const lines = projectsToCode([{ year: 2026, projects: [project] }], new Map(), 'murilo-rosa');
    const marker = lines.find((codeLine) => codeLine.anchor === yearAnchor(2026));
    expect(marker && lineText(marker)).toBe('// --- 2026');
  });
});
