import { type EnvironmentProviders, InjectionToken, makeEnvironmentProviders } from '@angular/core';
import type { PortfolioContent, Profile, Project, Technology } from '@domain/portfolio/portfolio.models';
import { type Clock, systemClock } from '@domain/time/clock';
import { PROFILE } from './content/profile.content';
import { PROJECTS } from './content/projects.content';
import { TECHNOLOGIES } from './content/technologies.content';

export abstract class PortfolioRepository {
  abstract profile(): Profile;
  abstract projects(): readonly Project[];
  abstract technologies(): readonly Technology[];

  content(): PortfolioContent {
    return { profile: this.profile(), projects: this.projects(), technologies: this.technologies() };
  }

  findTechnology(id: string): Technology | undefined {
    return this.technologies().find((technology) => technology.id === id.toLowerCase());
  }

  findProject(id: string): Project | undefined {
    return this.projects().find((project) => project.id === id.toLowerCase());
  }
}

export class StaticPortfolioRepository extends PortfolioRepository {
  profile(): Profile {
    return PROFILE;
  }
  projects(): readonly Project[] {
    return PROJECTS;
  }
  technologies(): readonly Technology[] {
    return TECHNOLOGIES;
  }
}

export const CLOCK = new InjectionToken<Clock>('CLOCK', { providedIn: 'root', factory: () => systemClock });

export function providePortfolioData(): EnvironmentProviders {
  return makeEnvironmentProviders([{ provide: PortfolioRepository, useClass: StaticPortfolioRepository }]);
}
