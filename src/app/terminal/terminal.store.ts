import { computed, ErrorHandler, inject, Service, signal } from '@angular/core';
import { I18n } from '@core/i18n/i18n.service';
import { rankByFuzzy } from '@domain/search/fuzzy-match';
import {
  CommandLineSyntaxError,
  commonPrefix,
  parseCommandLine,
  type ParsedCommand,
  splitForCompletion,
} from '@domain/terminal/command-line';
import {
  error,
  type OutputLine,
  TERMINAL_COMMANDS,
  type TerminalCommand,
  type TerminalContext,
  type TerminalLine,
  text,
} from './terminal.model';
import { WorkspaceFs } from './workspace-fs';

const MAX_LINES = 500;
const MAX_HISTORY = 100;

export interface Completion {
  readonly value: string;
  readonly options: readonly string[];
}

@Service()
export class TerminalStore {
  private readonly registered = inject(TERMINAL_COMMANDS);
  private readonly errorHandler = inject(ErrorHandler);
  private readonly i18n = inject(I18n);
  private readonly fs = inject(WorkspaceFs);
  private nextId = 1;

  private readonly scrollback = signal<readonly TerminalLine[]>([]);
  private readonly historyEntries = signal<readonly string[]>([]);
  private readonly workingDirectory = signal(this.fs.vfs.home);

  readonly lines = this.scrollback.asReadonly();
  readonly history = this.historyEntries.asReadonly();
  readonly cwd = this.workingDirectory.asReadonly();
  readonly prompt = computed(() => `murilo@portfolio:${this.fs.vfs.display(this.cwd())}$`);
  readonly running = signal(false);

  readonly commands = computed(() =>
    [...this.registered].filter((command) => !command.hidden).sort((a, b) => a.name.localeCompare(b.name)),
  );

  private readonly context: TerminalContext = {
    vfs: this.fs.vfs,
    cwd: this.cwd,
    setCwd: (path) => {
      this.workingDirectory.set(path);
    },
    print: (...lines) => {
      this.print(...lines);
    },
    clear: () => {
      this.clear();
    },
    history: () => this.history(),
    commands: () => this.commands(),
    run: (input) => this.run(input),
  };

  constructor() {
    this.print(text(this.i18n.t('terminal.greeting'), 'muted'));
  }

  print(...lines: OutputLine[]): void {
    const stamped = lines.map((line) => ({ ...line, id: this.nextId++ }) as TerminalLine);
    this.scrollback.update((current) => [...current, ...stamped].slice(-MAX_LINES));
  }

  clear(): void {
    this.scrollback.set([]);
  }

  async run(input: string): Promise<void> {
    const trimmed = input.trim();
    this.print({ kind: 'prompt', cwd: this.prompt(), input });
    if (!trimmed) {
      return;
    }
    this.historyEntries.update((current) =>
      (current.at(-1) === trimmed ? current : [...current, trimmed]).slice(-MAX_HISTORY),
    );

    let parsed: ParsedCommand[];
    try {
      parsed = parseCommandLine(trimmed);
    } catch (caught) {
      if (caught instanceof CommandLineSyntaxError) {
        this.print(error(`bash: ${caught.message}`));
        return;
      }
      throw caught;
    }

    this.running.set(true);
    try {
      for (const command of parsed) {
        if (!(await this.execute(command))) {
          break;
        }
      }
    } finally {
      this.running.set(false);
    }
  }

  private find(name: string): TerminalCommand | undefined {
    return this.registered.find((command) => command.name === name || command.aliases?.includes(name));
  }

  private async execute(parsed: ParsedCommand): Promise<boolean> {
    const command = this.find(parsed.name);
    if (!command) {
      const [suggestion] = rankByFuzzy(this.commands(), parsed.name, (candidate) => [candidate.name]);
      this.print(error(`command not found: ${parsed.name}`));
      if (suggestion && suggestion.score > 5) {
        this.print(text(`Did you mean \`${suggestion.item.name}\`?`, 'muted'));
      }
      return false;
    }
    try {
      const status = await command.run(parsed, this.context);
      return status === undefined || status === 0;
    } catch (caught) {
      this.print(error(`${parsed.name}: ${caught instanceof Error ? caught.message : String(caught)}`));
      this.errorHandler.handleError(caught);
      return false;
    }
  }

  complete(input: string): Completion {
    const { head, current, position } = splitForCompletion(input);
    let candidates: readonly string[];
    if (position === 0) {
      candidates = this.commands()
        .flatMap((command) => [command.name, ...(command.aliases ?? [])])
        .filter((name) => name.startsWith(current.toLowerCase()));
    } else {
      const [name = '', ...args] = head.trim().split(/\s+/);
      candidates = this.find(name.toLowerCase())?.complete?.(args, current, this.context) ?? [];
    }
    const unique = [...new Set(candidates)].sort();
    if (unique.length === 0) {
      return { value: input, options: [] };
    }
    if (unique.length === 1) {
      const [only = ''] = unique;
      return { value: `${head}${only}${only.endsWith('/') ? '' : ' '}`, options: [] };
    }
    const prefix = commonPrefix(unique);
    return { value: `${head}${prefix.length > current.length ? prefix : current}`, options: unique };
  }
}
