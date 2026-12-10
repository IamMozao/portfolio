import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { NAVIGABLE_PAGES } from '@core/workbench/pages';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { IconComponent } from '@shared/ui/icon.component';

@Component({
  selector: 'ide-activity-bar',
  imports: [RouterLink, IconComponent, TranslatePipe],
  template: `
    <nav class="activity-bar" [attr.aria-label]="'activity.label' | t">
      <ul class="group">
        @for (page of pages; track page.id) {
          @let active = workbench.activePage() === page.id;
          <li>
            <a
              class="item"
              [class.item--active]="active"
              [routerLink]="workbench.urlFor(page.id)"
              [attr.aria-current]="active ? 'page' : null"
              [attr.aria-label]="page.title | t"
              [title]="page.title | t"
            >
              <ide-icon [name]="page.icon" [strokeWidth]="1.5" />
            </a>
          </li>
        }
      </ul>
      <div class="group group--bottom">
        <button
          type="button"
          class="item"
          (click)="workbench.openDialog('help')"
          [attr.aria-label]="'activity.help' | t"
          [title]="'activity.help' | t"
        >
          <ide-icon name="help-circle" [strokeWidth]="1.5" />
        </button>
        <button
          type="button"
          class="item"
          (click)="workbench.openDialog('settings')"
          [attr.aria-label]="'activity.settings' | t"
          [title]="'activity.settings' | t"
        >
          <ide-icon name="settings" [strokeWidth]="1.5" />
        </button>
      </div>
    </nav>
  `,
  styleUrl: './activity-bar.component.scss',
})
export class ActivityBarComponent {
  protected readonly workbench = inject(WorkbenchStore);
  protected readonly pages = [...NAVIGABLE_PAGES]
    .filter((page) => page.activityOrder !== null)
    .sort((a, b) => (a.activityOrder ?? 0) - (b.activityOrder ?? 0));
}
