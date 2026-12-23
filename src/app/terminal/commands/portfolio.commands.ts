import { inject, Injectable } from '@angular/core';
import { CommandRegistry } from '@core/commands/command-registry';
import { PortfolioQueries } from '@data/portfolio.queries';
import { projectAnchor } from '@domain/code/portfolio-code';
import { parseMonthStamp, yearOfMonthIndex } from '@domain/time/period';
import { flag, type ParsedCommand } from '@domain/terminal/command-line';
import { error, link, type ExitCode, type TerminalCommand, type TerminalContext, text } from '../terminal.model';

@Injectable()
export class WhoamiCommand implements TerminalCommand {
  private readonly queries = inject(PortfolioQueries);

  readonly name = 'whoami';
  readonly summary = 'Who is behind this terminal.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    const profile = this.queries.profile();
    context.print(
      text(profile.name, 'accent'),
      text(`${profile.role} · ${profile.location} · from ${profile.origin}`),
      text(`${this.queries.yearsSinceStart()} years writing software. ${profile.headline}.`, 'muted'),
    );
    return 0;
  }
}

@Injectable()
export class ProjectsCommand implements TerminalCommand {
  private readonly queries = inject(PortfolioQueries);

  readonly name = 'projects';
  readonly summary = 'List projects. Filter with --tech=angular or --year=2021.';
  readonly usage = 'projects [--tech=<id>] [--year=<yyyy>]';

  complete(): readonly string[] {
    return ['--tech=', '--year='];
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const tech = flag(command, 'tech', 't');
    const year = flag(command, 'year', 'y');
    const projects = this.queries.projects().filter((project) => {
      const start = yearOfMonthIndex(parseMonthStamp(project.period.start, 'start'));
      const end = project.period.end ? yearOfMonthIndex(parseMonthStamp(project.period.end, 'end')) : Infinity;
      return (
        (typeof tech !== 'string' || project.technologies.includes(tech.toLowerCase())) &&
        (typeof year !== 'string' || (Number(year) >= start && Number(year) <= end))
      );
    });
    if (projects.length === 0) {
      context.print(text('No projects match those filters.', 'muted'));
      return 0;
    }
    const names = this.queries.technologiesById();
    context.print({
      kind: 'table',
      header: ['PERIOD', 'PROJECT', 'COMPANY', 'STACK'],
      rows: projects.map((project) => [
        { text: `${project.period.start}–${project.period.end ?? 'now'}`, tone: 'muted' as const },
        { text: project.name, tone: 'accent' as const, route: `/projects#${projectAnchor(project.id)}` },
        { text: project.company },
        { text: project.technologies.map((id) => names.get(id)?.name ?? id).join(', '), tone: 'muted' as const },
      ]),
    });
    return 0;
  }
}

@Injectable()
export class TechsCommand implements TerminalCommand {
  private readonly queries = inject(PortfolioQueries);

  readonly name = 'techs';
  readonly aliases = ['skills', 'stack'];
  readonly summary = 'Years of experience per technology, as a chart.';
  readonly usage = 'techs [technology]';

  complete(_args: readonly string[], current: string): readonly string[] {
    return this.queries
      .technologies()
      .map((technology) => technology.id)
      .filter((id) => id.startsWith(current.toLowerCase()));
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const id = command.args[0]?.toLowerCase();
    if (id) {
      return this.details(id, context);
    }
    const experience = this.queries.experience().filter((entry) => entry.years > 0);
    const max = Math.max(...experience.map((entry) => entry.years), 1);
    context.print(
      ...experience.map((entry) => ({
        kind: 'bar' as const,
        label: entry.technology.name,
        ratio: entry.years / max,
        caption: `${entry.years} yrs`,
        color: entry.technology.color,
        route: `/technologies/${entry.technology.id}`,
      })),
      text('Tip: `techs angular` or click a bar to open its chart.', 'muted'),
    );
    return 0;
  }

  private details(id: string, context: TerminalContext): ExitCode {
    const entry = this.queries.experienceById().get(id);
    if (!entry) {
      context.print(error(`techs: unknown technology "${id}". Run \`techs\` to list them.`));
      return 1;
    }
    context.print(
      text(`${entry.technology.name} · ${entry.technology.category}`, 'accent'),
      text(entry.technology.description),
      text(
        entry.years === 0
          ? 'Not used in a listed project yet.'
          : `${entry.years} years${entry.activeYears.length ? ` · active in ${entry.activeYears.join(', ')}` : ''}${entry.ongoing ? ' · still using it' : ''}`,
      ),
      ...entry.projects.map((project) =>
        link(project.name, `  ↳ ${project.name}`, `/projects#${projectAnchor(project.id)}`),
      ),
      link(`${entry.technology.name} chart`, 'Open the chart →', `/technologies/${entry.technology.id}`),
    );
    return 0;
  }
}

@Injectable()
export class ContactCommand implements TerminalCommand {
  private readonly queries = inject(PortfolioQueries);

  readonly name = 'contact';
  readonly aliases = ['hire'];
  readonly summary = 'How to reach me (yes, I am available for freelance work).';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    const { email, linkedin, github, website } = this.queries.profile().contact;
    context.print(text("Let's build something. Reach me at:", 'accent'));
    context.print(link('Send an email', '  write me right here →', '/contact'));
    if (email) {
      context.print(link('Email', `  email     ${email}`, `mailto:${email}`));
    }
    if (linkedin) {
      context.print(link('LinkedIn', `  linkedin  ${linkedin}`, linkedin));
    }
    if (github) {
      context.print(link('GitHub', `  github    ${github}`, github));
    }
    if (website) {
      context.print(link('Website', `  web       ${website}`, website));
    }
    return 0;
  }
}

@Injectable()
export class EmailCommand implements TerminalCommand {
  private readonly registry = inject(CommandRegistry);

  readonly name = 'email';
  readonly aliases = ['mail', 'sendmail'];
  readonly summary = 'Write me an email without leaving the site.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    this.registry.execute('workbench.open.contact');
    context.print(text('Opening email.page.mz…', 'muted'));
    return 0;
  }
}

@Injectable()
export class DownloadCommand implements TerminalCommand {
  private readonly registry = inject(CommandRegistry);

  readonly name = 'download';
  readonly aliases = ['wget', 'curl'];
  readonly summary =
    'Download my CV (`download cv`), its print version (`download print`) or this portfolio as JSON (`download json`).';
  readonly usage = 'download <cv | print | json>';

  complete(_args: readonly string[], current: string): readonly string[] {
    return ['cv', 'print', 'json'].filter((option) => option.startsWith(current));
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const what = command.args[0] ?? 'cv';
    const ids: Readonly<Record<string, string>> = {
      cv: 'file.downloadCv',
      print: 'file.downloadCvPrint',
      json: 'file.downloadContent',
    };
    const commandId = ids[what];
    if (!commandId) {
      context.print(error(`download: unknown file "${what}". Use cv, print or json.`));
      return 1;
    }
    this.registry.execute(commandId);
    context.print(text(`Downloading ${what}… (check the WARNINGS tab if nothing happens)`, 'muted'));
    return 0;
  }
}
