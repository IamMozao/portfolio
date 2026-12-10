import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { pageById } from '@core/workbench/pages';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { PortfolioQueries } from '@data/portfolio.queries';
import { IconComponent } from '@shared/ui/icon.component';

@Component({
  selector: 'ide-breadcrumbs',
  imports: [IconComponent, TranslatePipe],
  template: `
    <nav class="breadcrumbs" [attr.aria-label]="'breadcrumbs.label' | t">
      <ol>
        @for (segment of segments(); track $index; let last = $last) {
          <li [attr.aria-current]="last ? 'location' : null">
            <span>{{ segment }}</span>
            @if (!last) {
              <ide-icon name="chevron-right" />
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      z-index: 1;
      background: var(--surface-editor);
      box-shadow: var(--shadow);
    }
    ol {
      display: flex;
      align-items: center;
      height: var(--breadcrumbs-height);
      margin: 0;
      padding-inline: 1.8rem;
      list-style: none;
      overflow: hidden;
      white-space: nowrap;
    }
    li {
      display: flex;
      align-items: center;
      font-family: var(--font-ui);
      font-size: 0.875rem;
      font-weight: 100;
      color: var(--fg);
    }
    ide-icon {
      font-size: 1.25rem;
    }
  `,
})
export class BreadcrumbsComponent {
  private readonly workbench = inject(WorkbenchStore);
  private readonly handle = inject(PortfolioQueries).profile().handle;

  protected readonly segments = computed(() => {
    const page = pageById(this.workbench.activePage());
    const slug = this.workbench.activeSlug();
    return [this.handle, 'pages', page.file, ...(slug ? [slug] : [])];
  });
}
