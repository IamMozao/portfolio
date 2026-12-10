import {
  countMonths,
  isOngoing,
  type MonthRange,
  mergeRanges,
  monthsToYears,
  parseMonthStamp,
  resolvePeriod,
  yearOfMonthIndex,
  yearsTouched,
} from '../time/period';
import type { PortfolioContent, Project, Technology, TechnologyId } from './portfolio.models';

export interface TechnologyExperience {
  readonly technology: Technology;
  readonly months: number;
  readonly years: number;
  readonly firstYear: number | null;
  readonly lastYear: number | null;
  readonly activeYears: readonly number[];
  readonly projects: readonly Project[];
  readonly ongoing: boolean;
}

export function newestFirst(a: Project, b: Project): number {
  return (
    parseMonthStamp(b.period.start, 'start') - parseMonthStamp(a.period.start, 'start') || a.name.localeCompare(b.name)
  );
}

export function experienceFor(technology: Technology, projects: readonly Project[], now: Date): TechnologyExperience {
  const using = projects.filter((project) => project.technologies.includes(technology.id)).sort(newestFirst);
  const ranges = mergeRanges(using.map((project) => resolvePeriod(project.period, now)));
  const months = countMonths(ranges);
  const activeYears = yearsTouched(ranges);
  return {
    technology,
    months,
    years: technology.years ?? monthsToYears(months),
    firstYear: activeYears[0] ?? null,
    lastYear: activeYears.at(-1) ?? null,
    activeYears,
    projects: using,
    ongoing: using.some((project) => isOngoing(project.period)),
  };
}

export function calculateExperience(
  content: Pick<PortfolioContent, 'projects' | 'technologies'>,
  now: Date,
): TechnologyExperience[] {
  return content.technologies
    .map((technology) => experienceFor(technology, content.projects, now))
    .sort((a, b) => b.years - a.years || b.months - a.months || a.technology.name.localeCompare(b.technology.name));
}

export function careerMonths(projects: readonly Project[], now: Date): number {
  return countMonths(mergeRanges(projects.map((project) => resolvePeriod(project.period, now))));
}

export function careerYearSpan(projects: readonly Project[], now: Date): { from: number; to: number } | null {
  const ranges: MonthRange[] = projects.map((project) => resolvePeriod(project.period, now));
  if (ranges.length === 0) {
    return null;
  }
  return {
    from: yearOfMonthIndex(Math.min(...ranges.map((range) => range.from))),
    to: yearOfMonthIndex(Math.max(...ranges.map((range) => range.to))),
  };
}

export function projectsByStartYear(projects: readonly Project[]): { year: number; projects: Project[] }[] {
  const groups = new Map<number, Project[]>();
  for (const project of [...projects].sort(newestFirst)) {
    const year = yearOfMonthIndex(parseMonthStamp(project.period.start, 'start'));
    const group = groups.get(year) ?? [];
    group.push(project);
    groups.set(year, group);
  }
  return [...groups.entries()].sort(([a], [b]) => b - a).map(([year, items]) => ({ year, projects: items }));
}

export function technologyIndex(technologies: readonly Technology[]): ReadonlyMap<TechnologyId, Technology> {
  return new Map(technologies.map((technology) => [technology.id, technology]));
}
