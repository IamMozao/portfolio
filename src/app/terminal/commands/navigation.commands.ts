import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { PortfolioRepository } from '@data/portfolio.repository';
import { flag, type ParsedCommand } from '@domain/terminal/command-line';
import type { VfsNode } from '@domain/terminal/virtual-file-system';
import { NAVIGABLE_PAGES } from '@core/workbench/pages';
import { error, pre, type ExitCode, type TerminalCommand, type TerminalContext, text } from '../terminal.model';

const isFile = (node: VfsNode): boolean => node.kind === 'file';

@Injectable()
export class LsCommand implements TerminalCommand {
  readonly name = 'ls';
  readonly aliases = ['dir'];
  readonly summary = 'List files. Click a file to open it.';
  readonly usage = 'ls [-a] [path]';

  complete(_args: readonly string[], current: string, context: TerminalContext): readonly string[] {
    return context.vfs.complete(current, context.cwd(), () => false);
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const target = context.vfs.resolve(command.args[0] ?? '.', context.cwd());
    const node = context.vfs.stat(target);
    if (!node) {
      context.print(error(`ls: cannot access '${command.args[0] ?? ''}': No such file or directory`));
      return 1;
    }
    const entries = node.kind === 'dir' ? (context.vfs.list(target, flag(command, 'all', 'a') === true) ?? []) : [node];
    context.print({
      kind: 'columns',
      items: entries.map((entry) =>
        entry.kind === 'dir'
          ? { text: `${entry.name}/`, tone: 'accent' as const }
          : entry.route === undefined
            ? { text: entry.name }
            : { text: entry.name, route: entry.route },
      ),
    });
    return 0;
  }
}

@Injectable()
export class CdCommand implements TerminalCommand {
  readonly name = 'cd';
  readonly summary = 'Change directory. `cd ..`, `cd ~`, `cd projects`.';
  readonly usage = 'cd [path]';

  complete(_args: readonly string[], current: string, context: TerminalContext): readonly string[] {
    return context.vfs.complete(current, context.cwd(), () => false);
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const target = context.vfs.resolve(command.args[0] ?? '~', context.cwd());
    const node = context.vfs.stat(target);
    if (!node) {
      context.print(error(`cd: ${command.args[0] ?? ''}: No such file or directory`));
      return 1;
    }
    if (node.kind !== 'dir') {
      context.print(error(`cd: ${command.args[0] ?? ''}: Not a directory`));
      return 1;
    }
    context.setCwd(target);
    return 0;
  }
}

@Injectable()
export class PwdCommand implements TerminalCommand {
  readonly name = 'pwd';
  readonly summary = 'Print the working directory.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(text(context.cwd()));
    return 0;
  }
}

@Injectable()
export class CatCommand implements TerminalCommand {
  readonly name = 'cat';
  readonly summary = 'Print a file. Try `cat about.ts` or `cat techs/angular.json`.';
  readonly usage = 'cat <file>...';

  complete(_args: readonly string[], current: string, context: TerminalContext): readonly string[] {
    return context.vfs.complete(current, context.cwd(), isFile);
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    if (command.args.length === 0) {
      context.print(error('cat: missing file operand'));
      return 1;
    }
    let status = 0;
    for (const argument of command.args) {
      const node = context.vfs.stat(context.vfs.resolve(argument, context.cwd()));
      if (!node) {
        context.print(error(`cat: ${argument}: No such file or directory`));
        status = 1;
      } else if (node.kind === 'dir') {
        context.print(error(`cat: ${argument}: Is a directory`));
        status = 1;
      } else {
        context.print(pre(node.content));
      }
    }
    return status;
  }
}

@Injectable()
export class TreeCommand implements TerminalCommand {
  readonly name = 'tree';
  readonly summary = 'Show the directory tree.';

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const root = context.vfs.resolve(command.args[0] ?? '.', context.cwd());
    const rows = [...context.vfs.walk(root)].map(({ node, depth }) =>
      depth === 0
        ? context.vfs.display(root)
        : `${'│   '.repeat(depth - 1)}├── ${node.name}${node.kind === 'dir' ? '/' : ''}`,
    );
    context.print(pre(rows.join('\n')));
    return 0;
  }
}

@Injectable()
export class OpenCommand implements TerminalCommand {
  private readonly router = inject(Router);
  private readonly repository = inject(PortfolioRepository);

  readonly name = 'open';
  readonly aliases = ['code', 'start'];
  readonly summary = 'Open a page, project or technology in the editor.';
  readonly usage = 'open <page | file | technology | project>';

  private targets(): string[] {
    return [
      ...NAVIGABLE_PAGES.flatMap((page) => [page.id, page.file]),
      ...this.repository.technologies().map((technology) => technology.id),
      ...this.repository.projects().map((project) => project.id),
    ];
  }

  complete(_args: readonly string[], current: string, context: TerminalContext): readonly string[] {
    return [
      ...this.targets().filter((target) => target.startsWith(current.toLowerCase())),
      ...context.vfs.complete(current, context.cwd(), (node) => node.kind === 'file' && node.route !== undefined),
    ];
  }

  async run(command: ParsedCommand, context: TerminalContext): Promise<ExitCode> {
    const target = command.args[0];
    if (!target) {
      context.print(error('open: missing operand. Try `open about`.'));
      return 1;
    }
    const url = this.resolve(target, context);
    if (!url) {
      context.print(error(`open: ${target}: nothing to open`));
      return 1;
    }
    context.print(text(`Opening ${url}…`, 'muted'));
    await this.router.navigateByUrl(url);
    return 0;
  }

  private resolve(target: string, context: TerminalContext): string | undefined {
    const key = target.toLowerCase();
    const page = NAVIGABLE_PAGES.find(
      (candidate) => candidate.id === key || candidate.file === key || candidate.path === key,
    );
    if (page) {
      return `/${page.path}`;
    }
    if (key === 'techs' || key === 'tech') {
      return '/technologies';
    }
    if (this.repository.findTechnology(key)) {
      return `/technologies/${key}`;
    }
    if (this.repository.findProject(key)) {
      return `/projects#project-${key}`;
    }
    const node = context.vfs.stat(context.vfs.resolve(target, context.cwd()));
    return node?.kind === 'file' ? node.route : undefined;
  }
}
