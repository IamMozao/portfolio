import { inject, Service } from '@angular/core';
import { PortfolioQueries } from '@data/portfolio.queries';
import { lineText } from '@domain/code/code-line';
import { aboutToCode, projectAnchor, projectToCode } from '@domain/code/portfolio-code';
import { formatPeriod } from '@domain/time/period';
import { dir, file, VirtualFileSystem } from '@domain/terminal/virtual-file-system';
import { NAVIGABLE_PAGES } from '@core/workbench/pages';

export const HOME = '/home/murilo';

@Service()
export class WorkspaceFs {
  private readonly queries = inject(PortfolioQueries);

  readonly vfs = this.build();

  private build(): VirtualFileSystem {
    const profile = this.queries.profile();
    const technologies = this.queries.technologiesById();

    const readme = [
      `# ${profile.name}`,
      '',
      profile.headline,
      '',
      `${profile.role} · ${profile.location}`,
      '',
      'Try: ls, cd projects, cat about.ts, open techs/angular.json, techs, neofetch',
    ].join('\n');

    const projects = this.queries
      .projects()
      .map((project) =>
        file(
          `${project.id}.ts`,
          projectToCode(project, technologies).map(lineText).join('\n'),
          `/projects#${projectAnchor(project.id)}`,
        ),
      );

    const techs = this.queries.experience().map((entry) =>
      file(
        `${entry.technology.id}.json`,
        JSON.stringify(
          {
            name: entry.technology.name,
            category: entry.technology.category,
            years: entry.years,
            activeYears: entry.activeYears,
            stillUsing: entry.ongoing,
            projects: entry.projects.map((project) => `${project.name} (${formatPeriod(project.period)})`),
          },
          null,
          2,
        ),
        `/technologies/${entry.technology.id}`,
      ),
    );

    const pages = NAVIGABLE_PAGES.map((page) =>
      file(page.file, `${page.description}\n\nRun \`open ${page.file}\` to view it.`, `/${page.path}`),
    );

    const home = dir('murilo', [
      file('README.md', readme, '/'),
      file('about.ts', aboutToCode(profile, this.queries.yearsSinceStart()).map(lineText).join('\n'), '/about'),
      file('contact.json', JSON.stringify(profile.contact, null, 2)),
      file('.secrets', 'Nice try. The only secret here is that this site has 0 runtime dependencies besides Angular.'),
      dir('pages', pages),
      dir('projects', projects),
      dir('techs', techs),
    ]);

    return new VirtualFileSystem(dir('', [dir('home', [home])]), HOME);
  }
}
