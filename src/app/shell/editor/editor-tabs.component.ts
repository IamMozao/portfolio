import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import type { PageId } from '@core/workbench/pages';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { IconComponent } from '@shared/ui/icon.component';

@Component({
  selector: 'ide-editor-tabs',
  imports: [RouterLink, IconComponent, TranslatePipe],
  template: `
    <nav class="tabs" [attr.aria-label]="'tabs.label' | t">
      @for (tab of workbench.tabs(); track tab.id) {
        @let active = workbench.activePage() === tab.id;
        <div class="tab" [class.tab--active]="active" (auxclick)="onAuxClick($event, tab.id)">
          <a class="tab-link" [routerLink]="workbench.urlFor(tab.id)" [attr.aria-current]="active ? 'page' : null">
            {{ tab.file }}
          </a>
          @if (workbench.tabs().length > 1) {
            <button
              type="button"
              class="tab-close"
              (click)="workbench.closeTab(tab.id)"
              [attr.aria-label]="'tabs.close' | t: { name: tab.file }"
            >
              <ide-icon name="x" />
            </button>
          }
        </div>
      }
    </nav>
  `,
  styles: `
    :host {
      display: block;
      background: var(--surface-tabs);
    }
    .tabs {
      display: flex;
      height: var(--tabs-height);
      overflow-x: auto;
      scrollbar-width: none;
    }
    .tab {
      display: flex;
      flex: none;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      width: var(--tab-width);
      min-width: 9rem;
      padding-inline: 1.8rem 1rem;
      border-inline-end: 1px solid var(--border);
      color: var(--fg-soft);
    }
    .tab--active {
      background: var(--surface-editor);
      color: var(--fg);
    }
    .tab-link {
      flex: 1;
      overflow: hidden;
      font-family: var(--font-ui);
      font-size: 1.25rem;
      font-weight: 200;
      text-decoration: none;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tab-close {
      display: grid;
      place-items: center;
      padding: 0.125rem;
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      color: inherit;
      font-size: 1.5rem;
      opacity: 0.7;
    }
    .tab-close:hover {
      background: var(--line-highlight);
      opacity: 1;
    }
    @media (max-width: 767px) {
      .tab {
        padding-inline: 1rem 0.5rem;
      }
      .tab-link {
        font-size: 1rem;
      }
    }
  `,
})
export class EditorTabsComponent {
  protected readonly workbench = inject(WorkbenchStore);

  protected onAuxClick(event: MouseEvent, id: PageId): void {
    if (event.button === 1) {
      event.preventDefault();
      this.workbench.closeTab(id);
    }
  }
}
