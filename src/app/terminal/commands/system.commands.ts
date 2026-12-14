import { inject, Injectable, VERSION } from '@angular/core';
import { CommandRegistry } from '@core/commands/command-registry';
import { WINDOW } from '@core/platform/platform';
import { LANGUAGES, type Language, SettingsStore, THEMES, type ThemeId } from '@core/settings/settings.store';
import { PortfolioQueries } from '@data/portfolio.queries';
import type { ParsedCommand } from '@domain/terminal/command-line';
import { error, pre, type ExitCode, type TerminalCommand, type TerminalContext, text } from '../terminal.model';

@Injectable()
export class HelpCommand implements TerminalCommand {
  readonly name = 'help';
  readonly aliases = ['man', '?'];
  readonly summary = 'List commands, or show how to use one: `help open`.';
  readonly usage = 'help [command]';

  complete(_args: readonly string[], current: string, context: TerminalContext): readonly string[] {
    return context
      .commands()
      .map((command) => command.name)
      .filter((name) => name.startsWith(current));
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const name = command.args[0];
    if (name) {
      const found = context
        .commands()
        .find((candidate) => candidate.name === name || candidate.aliases?.includes(name));
      if (!found) {
        context.print(error(`help: no help topics match "${name}"`));
        return 1;
      }
      context.print(
        text(found.usage ?? found.name, 'accent'),
        text(found.summary),
        ...(found.aliases?.length ? [text(`aliases: ${found.aliases.join(', ')}`, 'muted')] : []),
      );
      return 0;
    }
    context.print({
      kind: 'table',
      header: ['COMMAND', 'DESCRIPTION'],
      rows: context
        .commands()
        .map((candidate) => [{ text: candidate.name, tone: 'accent' as const }, { text: candidate.summary }]),
    });
    context.print(text('Tab completes, ↑/↓ browse history, Ctrl+L clears. Some commands are hidden… 👀', 'muted'));
    return 0;
  }
}

@Injectable()
export class ClearCommand implements TerminalCommand {
  readonly name = 'clear';
  readonly aliases = ['cls'];
  readonly summary = 'Clear the terminal (Ctrl+L).';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.clear();
    return 0;
  }
}

@Injectable()
export class HistoryCommand implements TerminalCommand {
  readonly name = 'history';
  readonly summary = 'Show the commands you ran.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(
      pre(
        context
          .history()
          .map((entry, index) => `${String(index + 1).padStart(4)}  ${entry}`)
          .join('\n'),
      ),
    );
    return 0;
  }
}

@Injectable()
export class EchoCommand implements TerminalCommand {
  readonly name = 'echo';
  readonly summary = 'Print text.';

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(text(command.args.join(' ')));
    return 0;
  }
}

@Injectable()
export class DateCommand implements TerminalCommand {
  readonly name = 'date';
  readonly summary = 'Print the current date and time.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(text(new Date().toString()));
    return 0;
  }
}

@Injectable()
export class ThemeCommand implements TerminalCommand {
  private readonly settings = inject(SettingsStore);

  readonly name = 'theme';
  readonly summary = `Switch color theme: ${THEMES.join(', ')}.`;
  readonly usage = 'theme [name]';

  complete(_args: readonly string[], current: string): readonly string[] {
    return THEMES.filter((theme) => theme.startsWith(current));
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const requested = command.args[0];
    if (!requested) {
      context.print({
        kind: 'columns',
        items: THEMES.map((theme) => ({
          text: theme,
          tone: theme === this.settings.theme() ? ('accent' as const) : ('default' as const),
        })),
      });
      return 0;
    }
    if (!(THEMES as readonly string[]).includes(requested)) {
      context.print(error(`theme: unknown theme "${requested}"`));
      return 1;
    }
    this.settings.update({ theme: requested as ThemeId });
    context.print(text(`Theme set to ${requested}.`, 'success'));
    return 0;
  }
}

@Injectable()
export class LangCommand implements TerminalCommand {
  private readonly settings = inject(SettingsStore);

  readonly name = 'lang';
  readonly summary = 'Change the interface language: en, pt, pl.';
  readonly usage = 'lang [en | pt | pl]';

  complete(_args: readonly string[], current: string): readonly string[] {
    return LANGUAGES.filter((language) => language.startsWith(current));
  }

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    const requested = command.args[0];
    if (!requested) {
      context.print(text(`Current language: ${this.settings.language()}. Available: ${LANGUAGES.join(', ')}.`));
      return 0;
    }
    if (!(LANGUAGES as readonly string[]).includes(requested)) {
      context.print(error(`lang: unsupported language "${requested}"`));
      return 1;
    }
    this.settings.update({ language: requested as Language });
    context.print(
      text(
        { en: 'Language set to English.', pt: 'Idioma alterado para português.', pl: 'Zmieniono język na polski.' }[
          requested as Language
        ],
        'success',
      ),
    );
    return 0;
  }
}

@Injectable()
export class SettingsCommand implements TerminalCommand {
  private readonly registry = inject(CommandRegistry);

  readonly name = 'settings';
  readonly aliases = ['preferences', 'config'];
  readonly summary = 'Open the settings (Ctrl+,).';

  run(): ExitCode {
    this.registry.execute('workbench.settings');
    return 0;
  }
}

@Injectable()
export class NeofetchCommand implements TerminalCommand {
  private readonly queries = inject(PortfolioQueries);
  private readonly settings = inject(SettingsStore);
  private readonly window = inject(WINDOW);

  readonly name = 'neofetch';
  readonly aliases = ['fastfetch'];
  readonly summary = 'System information, the way Linux people like it.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    const profile = this.queries.profile();
    const uptimeMinutes = Math.floor((this.window?.performance.now() ?? 0) / 60_000);
    const browser = /firefox/i.test(this.window?.navigator.userAgent ?? '')
      ? 'Firefox'
      : /safari/i.test(this.window?.navigator.userAgent ?? '') &&
          !/chrome/i.test(this.window?.navigator.userAgent ?? '')
        ? 'Safari'
        : 'Chromium';
    const logo = [
      '      ██      ██      ',
      '    ██          ██    ',
      '  ██      ██      ██  ',
      '██       ██        ██ ',
      '  ██    ██       ██   ',
      '    ██ ██      ██     ',
      '      ██      ██      ',
    ];
    const info = [
      `${profile.handle}@portfolio`,
      '──────────────────────',
      `OS:         ${browser} (yes, the browser is the OS)`,
      `Host:       ${profile.location}`,
      `Kernel:     Angular ${VERSION.full} (zoneless, signals)`,
      `Uptime:     ${uptimeMinutes} min`,
      `Shell:      ide-sh 1.0`,
      `Theme:      ${this.settings.theme()}`,
      `Projects:   ${this.queries.projects().length}`,
      `Stack:      ${this.queries.technologies().length} technologies`,
      `Experience: ${this.queries.yearsSinceStart()} years`,
    ];
    const rows = Math.max(logo.length, info.length);
    const art = Array.from({ length: rows }, (_, index) => `${logo[index] ?? ' '.repeat(22)}   ${info[index] ?? ''}`);
    context.print(pre(art.join('\n'), 'accent'));
    return 0;
  }
}
