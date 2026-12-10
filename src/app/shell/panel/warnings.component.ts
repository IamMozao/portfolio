import { Component, inject } from '@angular/core';
import { ProblemsStore } from '@core/errors/problems.store';
import { TranslatePipe } from '@core/i18n/i18n.service';
import type { IconName } from '@core/ui/icon-set';
import type { IssueSeverity } from '@domain/portfolio/content-validator';
import { IconComponent } from '@shared/ui/icon.component';

const ICON: Readonly<Record<IssueSeverity, IconName>> = {
  error: 'alert-circle',
  warning: 'alert-triangle',
  info: 'info',
};

@Component({
  selector: 'ide-warnings',
  imports: [IconComponent, TranslatePipe],
  template: `
    @if (problems.problems().length === 0) {
      <p class="empty">{{ 'warnings.empty' | t }}</p>
    } @else {
      <ul class="list">
        @for (problem of problems.problems(); track problem.id) {
          <li [class]="'problem problem--' + problem.severity">
            <ide-icon [name]="icon[problem.severity]" />
            <span class="message">{{ problem.message }}</span>
            <span class="source">[{{ problem.source }}]</span>
            <button
              type="button"
              class="icon-button"
              (click)="problems.dismiss(problem.id)"
              [attr.aria-label]="'dialog.close' | t"
            >
              <ide-icon name="x" />
            </button>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
      overflow-y: auto;
      padding: 0.5rem 1.5rem;
      font-family: var(--font-code);
    }
    .empty {
      color: var(--fg-muted);
    }
    .list {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .problem {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto auto;
      align-items: center;
      gap: 0.75rem;
      padding: 0.25rem 0;
    }
    .problem--error ide-icon {
      color: var(--danger);
    }
    .problem--warning ide-icon {
      color: var(--warning);
    }
    .problem--info ide-icon {
      color: var(--accent);
    }
    .source {
      color: var(--fg-muted);
    }
    .icon-button {
      font-size: 1rem;
    }
  `,
})
export class WarningsComponent {
  protected readonly problems = inject(ProblemsStore);
  protected readonly icon = ICON;
}
