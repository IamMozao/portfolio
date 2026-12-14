import { inject, Injectable, injectAsync } from '@angular/core';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { flag, type ParsedCommand } from '@domain/terminal/command-line';
import { pre, type ExitCode, type TerminalCommand, type TerminalContext, text } from '../terminal.model';

@Injectable()
export class SudoCommand implements TerminalCommand {
  readonly name = 'sudo';
  readonly hidden = true;
  readonly summary = 'Nice try.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(text('visitor is not in the sudoers file. This incident will be reported.', 'error'));
    return 1;
  }
}

@Injectable()
export class RmCommand implements TerminalCommand {
  readonly name = 'rm';
  readonly hidden = true;
  readonly summary = 'Remove files.';

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    if (flag(command, 'r', 'recursive') && flag(command, 'f', 'force')) {
      context.print(text('rm: this portfolio is immutable. Every field is `readonly`. 🙂', 'warning'));
      return 1;
    }
    context.print(text(`rm: cannot remove '${command.args[0] ?? ''}': Read-only file system`, 'error'));
    return 1;
  }
}

@Injectable()
export class CoffeeCommand implements TerminalCommand {
  readonly name = 'coffee';
  readonly aliases = ['brew', 'cafe', 'kawa'];
  readonly hidden = true;
  readonly summary = 'Fuel.';

  run(_command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(
      pre("   ( (\n    ) )\n  ........\n  |      |]\n  \\      /\n   `----'"),
      text("418 I'm a teapot. But the developer runs on coffee.", 'muted'),
    );
    return 0;
  }
}

@Injectable()
export class VimCommand implements TerminalCommand {
  readonly name = 'vim';
  readonly aliases = ['vi', 'nano', 'emacs'];
  readonly hidden = true;
  readonly summary = 'Edit files.';

  run(command: ParsedCommand, context: TerminalContext): ExitCode {
    context.print(
      text(
        `${command.name}: you are now trapped forever. Just kidding: this workspace is read-only. Try \`cat\`.`,
        'warning',
      ),
    );
    return 0;
  }
}

@Injectable()
export class ExitCommand implements TerminalCommand {
  private readonly workbench = inject(WorkbenchStore);

  readonly name = 'exit';
  readonly aliases = ['logout', 'quit', ':q', ':wq'];
  readonly hidden = true;
  readonly summary = 'Close the IDE.';

  async run(_command: ParsedCommand, context: TerminalContext): Promise<ExitCode> {
    context.print(text('logout', 'muted'));
    await new Promise((resolve) => setTimeout(resolve, 400));
    this.workbench.exit();
    return 0;
  }
}

@Injectable()
export class MatrixCommand implements TerminalCommand {
  private readonly rain = injectAsync(() =>
    import('../easter-eggs/matrix-rain.service').then((m) => m.MatrixRainService),
  );

  readonly name = 'matrix';
  readonly hidden = true;
  readonly summary = 'Follow the white rabbit.';

  async run(_command: ParsedCommand, context: TerminalContext): Promise<ExitCode> {
    context.print(text('Wake up, visitor… (press any key to exit)', 'success'));
    const rain = await this.rain();
    rain.start();
    return 0;
  }
}
