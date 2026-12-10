import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import type { TechnologyExperience } from '@domain/portfolio/experience';

@Component({
  selector: 'ide-experience-chart',
  imports: [RouterLink, TranslatePipe],
  template: `
    <figure class="chart">
      <figcaption class="visually-hidden">{{ 'tech.tableCaption' | t }}</figcaption>
      <ol class="rows">
        @for (row of rows(); track row.id) {
          <li>
            <a
              class="row"
              [class.row--selected]="row.id === selectedId()"
              [routerLink]="['/technologies', row.id]"
              [attr.aria-current]="row.id === selectedId() ? 'true' : null"
              [style.--bar-color]="row.color"
            >
              <span class="label">{{ row.name }}</span>
              <span class="track" aria-hidden="true">
                <span class="bar" [style.--ratio]="row.ratio"></span>
              </span>
              <span class="value">{{ 'tech.years' | t: { years: row.years } }}</span>
            </a>
          </li>
        }
      </ol>
      <div class="axis" aria-hidden="true">
        @for (tick of ticks(); track tick) {
          <span [style.--position]="tick / max()">{{ tick }}</span>
        }
      </div>
    </figure>
  `,
  styleUrl: './experience-chart.component.scss',
})
export class ExperienceChartComponent {
  readonly experience = input.required<readonly TechnologyExperience[]>();
  readonly selectedId = input<string | null>(null);

  protected readonly max = computed(() =>
    Math.max(1, Math.ceil(Math.max(...this.experience().map((entry) => entry.years)))),
  );

  protected readonly rows = computed(() =>
    this.experience()
      .filter((entry) => entry.years > 0)
      .map((entry) => ({
        id: entry.technology.id,
        name: entry.technology.name,
        years: entry.years,
        color: entry.technology.color,
        ratio: entry.years / this.max(),
      })),
  );

  protected readonly ticks = computed(() => {
    const max = this.max();
    const step = max > 8 ? 2 : 1;
    return Array.from({ length: Math.floor(max / step) + 1 }, (_, index) => index * step);
  });
}
