import { calculateExperience, careerMonths, careerYearSpan, experienceFor, projectsByStartYear } from './experience';
import type { Project, Technology } from './portfolio.models';

const tech = (id: string): Technology => ({
  id,
  name: id.toUpperCase(),
  category: 'framework',
  color: '#000',
  monogram: id.slice(0, 2),
  description: '',
});

const project = (id: string, start: string, end: string | undefined, technologies: string[]): Project => ({
  id,
  name: id,
  summary: '',
  company: 'ACME',
  period: end === undefined ? { start } : { start, end },
  technologies,
});

describe('experience', () => {
  const now = new Date(2026, 11, 15);
  const angular = tech('angular');
  const react = tech('react');
  const unused = tech('cobol');
  const projects = [
    project('a', '2020-01', '2020-12', ['angular']),
    project('b', '2020-07', '2021-06', ['angular', 'react']),
    project('c', '2026-01', undefined, ['angular']),
  ];

  it('does not double count overlapping projects', () => {
    const experience = experienceFor(angular, projects, now);
    expect(experience.months).toBe(18 + 12);
    expect(experience.years).toBe(2.5);
  });

  it('knows the active years and whether the technology is still in use', () => {
    const experience = experienceFor(angular, projects, now);
    expect(experience.activeYears).toEqual([2020, 2021, 2026]);
    expect(experience.firstYear).toBe(2020);
    expect(experience.lastYear).toBe(2026);
    expect(experience.ongoing).toBe(true);
    expect(experienceFor(react, projects, now).ongoing).toBe(false);
  });

  it('lists the projects that used a technology, newest first', () => {
    expect(experienceFor(angular, projects, now).projects.map((p) => p.id)).toEqual(['c', 'b', 'a']);
  });

  it('prefers declared years over years computed from projects', () => {
    const declared = experienceFor({ ...angular, years: 9 }, projects, now);
    expect(declared.years).toBe(9);
    expect(declared.months).toBe(18 + 12);
    expect(experienceFor({ ...unused, years: 3 }, projects, now).years).toBe(3);
  });

  it('ranks declared years alongside computed ones', () => {
    const ranked = calculateExperience({ projects, technologies: [angular, { ...unused, years: 9 }] }, now);
    expect(ranked.map((entry) => entry.technology.id)).toEqual(['cobol', 'angular']);
  });

  it('handles technologies without projects', () => {
    const experience = experienceFor(unused, projects, now);
    expect(experience.months).toBe(0);
    expect(experience.firstYear).toBeNull();
    expect(experience.projects).toHaveLength(0);
  });

  it('sorts technologies by experience', () => {
    const ranked = calculateExperience({ projects, technologies: [unused, react, angular] }, now);
    expect(ranked.map((entry) => entry.technology.id)).toEqual(['angular', 'react', 'cobol']);
  });

  it('computes the career length and span from all projects', () => {
    expect(careerMonths(projects, now)).toBe(18 + 12);
    expect(careerYearSpan(projects, now)).toEqual({ from: 2020, to: 2026 });
    expect(careerYearSpan([], now)).toBeNull();
  });

  it('groups projects by start year, newest year first', () => {
    expect(projectsByStartYear(projects).map((group) => group.year)).toEqual([2026, 2020]);
    expect(projectsByStartYear(projects)[1]?.projects.map((p) => p.id)).toEqual(['b', 'a']);
  });
});
