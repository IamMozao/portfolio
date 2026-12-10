import { computed, inject, Service, signal } from '@angular/core';
import { validateContent } from '@domain/portfolio/content-validator';
import {
  calculateExperience,
  careerMonths,
  careerYearSpan,
  projectsByStartYear,
  type TechnologyExperience,
  technologyIndex,
} from '@domain/portfolio/experience';
import { monthsToYears } from '@domain/time/period';
import { CLOCK, PortfolioRepository } from './portfolio.repository';

@Service()
export class PortfolioQueries {
  private readonly repository = inject(PortfolioRepository);
  private readonly clock = inject(CLOCK);

  readonly now = signal(this.clock.now()).asReadonly();

  readonly profile = signal(this.repository.profile()).asReadonly();
  readonly projects = signal(this.repository.projects()).asReadonly();
  readonly technologies = signal(this.repository.technologies()).asReadonly();

  readonly technologiesById = computed(() => technologyIndex(this.technologies()));

  readonly experience = computed<readonly TechnologyExperience[]>(() =>
    calculateExperience({ projects: this.projects(), technologies: this.technologies() }, this.now()),
  );

  readonly experienceById = computed(
    () => new Map(this.experience().map((entry) => [entry.technology.id, entry] as const)),
  );

  readonly projectsByYear = computed(() => projectsByStartYear(this.projects()));

  readonly yearSpan = computed(() => careerYearSpan(this.projects(), this.now()));

  readonly careerYears = computed(() => monthsToYears(careerMonths(this.projects(), this.now())));

  readonly yearsSinceStart = computed(() => {
    const span = this.yearSpan();
    return span ? this.now().getFullYear() - span.from : 0;
  });

  readonly contentIssues = computed(() => validateContent(this.repository.content(), this.now()));
}
