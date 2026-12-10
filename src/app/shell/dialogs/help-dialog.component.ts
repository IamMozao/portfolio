import { Component, computed, inject } from '@angular/core';
import { CommandRegistry } from '@core/commands/command-registry';
import { I18n, TranslatePipe } from '@core/i18n/i18n.service';
import { ShortcutService } from '@core/shortcuts/shortcut.service';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { KbdComponent } from '@shared/ui/kbd.component';
import { TerminalStore } from '@terminal/terminal.store';
import { QUICK_RUN_COMMANDS } from '../panel/quick-run.component';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'ide-help-dialog',
  imports: [ModalComponent, KbdComponent, TranslatePipe],
  template: `
    <ide-modal
      [open]="workbench.dialog() === 'help'"
      [heading]="'help.title' | t"
      [closeLabel]="'dialog.close' | t"
      (closed)="workbench.closeDialog()"
    >
      <h3>{{ 'help.shortcuts' | t }}</h3>
      <table class="shortcuts">
        <tbody>
          @for (row of shortcuts(); track row.id) {
            <tr>
              <th scope="row">{{ row.title }}</th>
              <td><ide-kbd [keys]="row.keys" /></td>
            </tr>
          }
        </tbody>
      </table>

      <h3>{{ 'help.terminal' | t }}</h3>
      <ul class="commands">
        @for (command of examples; track command) {
          <li>
            <button type="button" (click)="run(command)">
              <code>{{ command }}</code>
            </button>
          </li>
        }
      </ul>
    </ide-modal>
  `,
  styles: `
    h3 {
      margin: 0 0 0.75rem;
      color: var(--fg-muted);
      font-family: var(--font-label);
      font-size: 0.8rem;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
    h3:not(:first-child) {
      margin-top: 1.5rem;
    }
    .shortcuts {
      width: 100%;
      border-collapse: collapse;
    }
    th {
      padding: 0.35rem 0;
      font-weight: 400;
      text-align: start;
    }
    td {
      text-align: end;
    }
    .commands {
      display: flex;
      flex-wrap: wrap;
      gap: 0.4rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .commands button {
      padding: 0.25rem 0.6rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: transparent;
    }
    .commands button:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    code {
      font-family: var(--font-code);
    }
  `,
})
export class HelpDialogComponent {
  private readonly registry = inject(CommandRegistry);
  private readonly shortcutService = inject(ShortcutService);
  private readonly i18n = inject(I18n);
  private readonly terminal = inject(TerminalStore);
  protected readonly workbench = inject(WorkbenchStore);

  protected readonly examples = QUICK_RUN_COMMANDS.slice(0, 10);

  protected readonly shortcuts = computed(() =>
    this.registry
      .all()
      .map((command) => ({
        id: command.id,
        title: this.i18n.t(command.title, command.titleParams),
        keys: this.shortcutService.keysFor(command.id),
      }))
      .filter((row): row is { id: string; title: string; keys: string[] } => row.keys !== null),
  );

  protected run(command: string): void {
    this.workbench.closeDialog();
    this.workbench.focusTerminal();
    void this.terminal.run(command);
  }
}
