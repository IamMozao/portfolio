import { InvalidPeriodError, resolvePeriod } from '../time/period';
import type { PortfolioContent } from './portfolio.models';

export type IssueSeverity = 'error' | 'warning' | 'info';

export interface ContentIssue {
  readonly severity: IssueSeverity;
  readonly code: string;
  readonly message: string;
}

const PLACEHOLDER_HINTS = ['example.com', 'your-handle', 'TODO'];

export function validateContent(content: PortfolioContent, now: Date): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const technologyIds = new Set<string>();

  for (const technology of content.technologies) {
    if (technology.years !== undefined && !(technology.years >= 0 && technology.years <= 60)) {
      issues.push({
        severity: 'error',
        code: 'invalid-years',
        message: `Technology "${technology.id}" has an invalid number of years (${technology.years}).`,
      });
    }
    if (technologyIds.has(technology.id)) {
      issues.push({
        severity: 'error',
        code: 'duplicate-technology',
        message: `Technology "${technology.id}" is declared twice.`,
      });
    }
    technologyIds.add(technology.id);
  }

  const projectIds = new Set<string>();
  const usedTechnologies = new Set<string>();

  for (const project of content.projects) {
    if (projectIds.has(project.id)) {
      issues.push({
        severity: 'error',
        code: 'duplicate-project',
        message: `Project "${project.id}" is declared twice.`,
      });
    }
    projectIds.add(project.id);

    try {
      resolvePeriod(project.period, now);
    } catch (error) {
      if (!(error instanceof InvalidPeriodError)) {
        throw error;
      }
      issues.push({ severity: 'error', code: 'invalid-period', message: `Project "${project.id}": ${error.message}` });
    }

    for (const technologyId of project.technologies) {
      usedTechnologies.add(technologyId);
      if (!technologyIds.has(technologyId)) {
        issues.push({
          severity: 'error',
          code: 'unknown-technology',
          message: `Project "${project.id}" uses unknown technology "${technologyId}".`,
        });
      }
    }

    if (project.sample) {
      issues.push({
        severity: 'warning',
        code: 'sample-project',
        message: `Project "${project.name}" is sample content. Replace it in projects.content.ts.`,
      });
    }
  }

  for (const technology of content.technologies) {
    if (!usedTechnologies.has(technology.id) && technology.years === undefined) {
      issues.push({
        severity: 'info',
        code: 'unused-technology',
        message: `Technology "${technology.name}" is not used by any project, so it shows 0 years.`,
      });
    }
  }

  for (const [channel, value] of Object.entries(content.profile.contact)) {
    if (typeof value === 'string' && PLACEHOLDER_HINTS.some((hint) => value.includes(hint))) {
      issues.push({
        severity: 'warning',
        code: 'placeholder-contact',
        message: `Contact "${channel}" still has a placeholder value (${value}).`,
      });
    }
  }

  return issues;
}
