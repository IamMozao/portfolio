import { formatPeriod } from '../time/period';
import type { Profile, Project, Technology, TechnologyId } from '../portfolio/portfolio.models';
import { blank, type CodeLine, line, toIdentifier } from './code-line';

export const projectAnchor = (id: string): string => `project-${id}`;
export const yearAnchor = (year: number): string => `year-${year}`;

export function aboutToCode(profile: Profile, yearsOfExperience: number): CodeLine[] {
  const imports = [
    'QuickSummary',
    ...(profile.experience.length ? ['Experience'] : []),
    ...(profile.funFacts.length ? ['FunFact'] : []),
    ...(profile.education.length ? ['Education'] : []),
  ];

  const lines: CodeLine[] = [
    line()
      .keyword('import')
      .sp()
      .punct('{')
      .sp()
      .prop(imports.join(', '))
      .sp()
      .punct('}')
      .sp()
      .keyword('from')
      .sp()
      .module(`@${profile.handle}/life`)
      .punct(';')
      .build(),
    blank(),
    line()
      .keyword('export')
      .sp()
      .storage('class')
      .sp()
      .cls('AboutMe')
      .sp()
      .storage('implements')
      .sp()
      .cls('QuickSummary')
      .text(' {')
      .build(),
    line(1).prop('title').punct(': ').storage('string').text(' = ').str('A little about myself').punct(';').build(),
    line(1).prop('name').punct(': ').storage('string').text(' = ').str(profile.name).punct(';').build(),
    line(1).prop('role').punct(': ').storage('string').text(' = ').str(profile.role).punct(';').build(),
    line(1).prop('location').punct(': ').storage('string').text(' = ').str(profile.location).punct(';').build(),
    line(1).prop('from').punct(': ').storage('string').text(' = ').str(profile.origin).punct(';').build(),
    line(1)
      .prop('yearsOfExperience')
      .punct(': ')
      .storage('number')
      .text(' = ')
      .num(yearsOfExperience)
      .punct(';')
      .build(),
    line(1)
      .prop('languages')
      .punct(': ')
      .storage('string')
      .punct('[]')
      .text(' = ')
      .stringArray(profile.spokenLanguages.map((value) => ({ value })))
      .punct(';')
      .build(),
    blank(),
    line(1).prop('textAboutMyself').punct(': ').type('string').text(' = ').literal('`').build(),
  ];

  profile.bio.forEach((paragraph, index) => {
    const isLast = index === profile.bio.length - 1;
    const escaped = paragraph.replace(/`/g, '\\`');
    lines.push(
      line(2)
        .literal(isLast ? `${escaped}\`` : escaped)
        .punct(isLast ? ';' : '')
        .build(),
    );
    if (!isLast) {
      lines.push(blank());
    }
  });

  if (profile.experience.length) {
    lines.push(blank(), line(1).prop('experience').punct(': ').type('Experience').punct('[]').text(' = [').build());
    for (const position of profile.experience) {
      lines.push(
        line(2)
          .text('{ ')
          .prop('company')
          .punct(': ')
          .str(position.company)
          .punct(', ')
          .prop('role')
          .punct(': ')
          .str(position.role)
          .punct(', ')
          .prop('period')
          .punct(': ')
          .str(formatPeriod(position.period))
          .text(' },')
          .build(),
      );
    }
    lines.push(line(1).text('];').build());
  }

  if (profile.funFacts.length) {
    lines.push(blank(), line(1).prop('funFacts').punct(': ').type('FunFact').punct('[]').text(' = [').build());
    for (const fact of profile.funFacts) {
      lines.push(line(2).str(fact).punct(',').build());
    }
    lines.push(line(1).text('];').build());
  }

  if (profile.education.length) {
    lines.push(blank(), line(1).prop('education').punct(': ').type('Education').punct('[]').text(' = [').build());
    for (const entry of profile.education) {
      lines.push(
        line(2)
          .text('{ ')
          .prop('degree')
          .punct(': ')
          .str(entry.degree)
          .punct(', ')
          .prop('at')
          .punct(': ')
          .str(entry.institution)
          .text(' },')
          .build(),
      );
    }
    lines.push(line(1).text('];').build());
  }

  lines.push(line().text('}').build());
  return lines;
}

export function projectToCode(project: Project, technologies: ReadonlyMap<TechnologyId, Technology>): CodeLine[] {
  const constant = (name: string, value: string): CodeLine =>
    line(1).keyword('const').sp().prop(name).text(' = ').str(value).punct(';').build();

  const used = project.technologies.map((id) => {
    const technology = technologies.get(id);
    return {
      value: technology?.name ?? id,
      link: { commands: ['/technologies', id], label: `${technology?.name ?? id}: years of experience` },
    };
  });

  const lines: CodeLine[] = [
    line()
      .storage('function')
      .sp()
      .fn(toIdentifier(project.id))
      .punct('()')
      .punct(': ')
      .type('Project')
      .text(' {')
      .anchor(projectAnchor(project.id))
      .build(),
    constant('projectName', project.name),
    constant('description', project.summary),
    constant('company', project.company),
  ];
  if (project.role) {
    lines.push(constant('role', project.role));
  }
  lines.push(constant('period', formatPeriod(project.period)));
  lines.push(line(1).keyword('const').sp().prop('usedTechnologies').text(' = ').stringArray(used).punct(';').build());
  if (project.highlights?.length) {
    lines.push(
      line(1)
        .keyword('const')
        .sp()
        .prop('highlights')
        .text(' = ')
        .stringArray(project.highlights.map((value) => ({ value })))
        .punct(';')
        .build(),
    );
  }
  if (project.links?.length) {
    lines.push(
      line(1)
        .keyword('const')
        .sp()
        .prop('links')
        .text(' = ')
        .stringArray(project.links.map((link) => ({ value: link.label, link: { href: link.url, label: link.label } })))
        .punct(';')
        .build(),
    );
  }
  lines.push(
    blank(),
    line(1).keyword('return').text(' { projectName, description, company, usedTechnologies };').build(),
    line().text('}').build(),
  );
  return lines;
}

export function projectsToCode(
  groups: readonly { year: number; projects: readonly Project[] }[],
  technologies: ReadonlyMap<TechnologyId, Technology>,
  handle: string,
): CodeLine[] {
  const lines: CodeLine[] = [
    line()
      .keyword('import')
      .sp()
      .punct('{')
      .sp()
      .prop('Project')
      .sp()
      .punct('}')
      .sp()
      .keyword('from')
      .sp()
      .module(`@${handle}/career`)
      .punct(';')
      .build(),
  ];
  for (const group of groups) {
    lines.push(blank(), line().comment(`// --- ${group.year}`).anchor(yearAnchor(group.year)).build(), blank());
    group.projects.forEach((project, index) => {
      lines.push(...projectToCode(project, technologies));
      if (index < group.projects.length - 1) {
        lines.push(blank());
      }
    });
  }
  return lines;
}
