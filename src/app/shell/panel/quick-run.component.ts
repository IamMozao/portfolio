import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { IconComponent } from '@shared/ui/icon.component';
import { TerminalStore } from '@terminal/terminal.store';

export const QUICK_RUN_COMMANDS: readonly string[] = [
  'help',
  'whoami',
  'ls',
  'cat about.ts',
  'projects',
  'projects --tech=angular',
  'techs',
  'techs angular',
  'open techs.page.mz',
  'neofetch',
  'theme light',
  'lang pt',
  'contact',
  'email',
  'download cv',
  'download print',
];

@Component({
  selector: 'ide-quick-run',
  imports: [IconComponent, TranslatePipe],
  template: `
    <p class="intro">{{ 'quickRun.intro' | t }}</p>
    <ul class="list">
      @for (command of commands; track command) {
        <li>
          <button type="button" class="command" (click)="run(command)">
            <ide-icon name="play" />
            <code>{{ command }}</code>
          </button>
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      overflow-y: auto;
      padding: 0.75rem 1.5rem;
    }
    .intro {
      margin: 0 0 0.75rem;
      color: var(--fg-muted);
      font-family: var(--font-ui);
    }
    .list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .command {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.35rem 0.75rem;
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm);
      background: var(--surface-editor);
      color: var(--fg);
      font-size: 0.75rem;
    }
    .command:hover {
      border-color: var(--accent);
      color: var(--accent);
    }
    code {
      font-family: var(--font-code);
      font-size: 1rem;
    }
  `,
})
export class QuickRunComponent {
  private readonly workbench = inject(WorkbenchStore);
  private readonly terminal = inject(TerminalStore);

  protected readonly commands = QUICK_RUN_COMMANDS;

  protected run(command: string): void {
    this.workbench.focusTerminal();
    void this.terminal.run(command);
  }
}
