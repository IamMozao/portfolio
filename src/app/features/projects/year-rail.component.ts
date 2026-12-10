import { Component, computed, input, output } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';

@Component({
  selector: 'ide-year-rail',
  imports: [TranslatePipe],
  template: `
    <nav class="rail" [attr.aria-label]="'projects.rail' | t">
      <ol>
        @for (item of items(); track item.year) {
          <li>
            <button
              type="button"
              [class]="'year year--d' + item.distance"
              [attr.aria-current]="item.distance === 0 ? 'true' : null"
              (click)="selected.emit(item.year)"
            >
              {{ item.year }}
            </button>
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    :host {
      display: block;
      background: var(--surface-rail);
    }
    .rail {
      height: 100%;
      overflow-y: auto;
      scrollbar-width: none;
    }
    ol {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1.3rem;
      margin: 0;
      padding: 6rem 2rem 2rem 0;
      list-style: none;
    }
    .year {
      padding: 0.1rem 0.25rem;
      border: 0;
      border-radius: var(--radius-sm);
      background: transparent;
      font-family: var(--font-label);
      font-variant-numeric: tabular-nums;
      line-height: 1.2;
      transition:
        font-size var(--duration) var(--ease-out),
        color var(--duration) var(--ease-out);
    }
    .year:hover {
      color: var(--accent);
    }
    .year--d0 {
      color: var(--fg);
      font-size: 1.5rem;
      font-weight: 700;
    }
    .year--d1 {
      color: var(--ide-minus-90);
      font-size: 1.25rem;
      font-weight: 400;
    }
    .year--d2 {
      color: var(--ide-minus-80);
      font-size: 1rem;
      font-weight: 300;
    }
    .year--d3 {
      color: var(--ide-minus-70);
      font-size: 1rem;
      font-weight: 300;
    }
    @media (max-width: 767px) {
      ol {
        flex-direction: row;
        align-items: center;
        gap: 1rem;
        padding: 0.5rem 1rem;
        overflow-x: auto;
      }
    }
  `,
})
export class YearRailComponent {
  readonly years = input.required<readonly number[]>();
  readonly withProjects = input.required<ReadonlySet<number>>();
  readonly active = input.required<number | null>();
  readonly selected = output<number>();

  protected readonly items = computed(() => {
    const active = this.active();
    return this.years().map((year) => ({
      year,
      hasProjects: this.withProjects().has(year),
      distance: active === null ? 3 : Math.min(Math.abs(year - active), 3),
    }));
  });
}
