import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { projectAnchor } from '@domain/code/portfolio-code';
import type { TechnologyExperience } from '@domain/portfolio/experience';
import { formatPeriod, monthIndexOf, parseMonthStamp } from '@domain/time/period';

@Component({
  selector: 'ide-tech-timeline',
  imports: [RouterLink, TranslatePipe],
  template: `
    <section class="timeline" [style.--color]="entry().technology.color">
      <h3 class="heading">{{ 'tech.timeline' | t }}</h3>
      <div class="years" aria-hidden="true">
        @for (year of years(); track year.value) {
          <span class="year" [class.year--active]="year.active">{{ year.label }}</span>
        }
      </div>
      <ol class="bars">
        @for (bar of bars(); track bar.id) {
          <li class="bar-row">
            <a
              class="bar"
              [class.bar--late]="bar.start > 0.6"
              [routerLink]="['/projects']"
              [fragment]="bar.anchor"
              [style.--start]="bar.start"
              [style.--width]="bar.width"
              [attr.aria-label]="bar.name + ', ' + bar.period"
            >
              <span class="bar-label">{{ bar.name }}</span>
            </a>
          </li>
        }
      </ol>
    </section>
  `,
  styleUrl: './tech-timeline.component.scss',
})
export class TechTimelineComponent {
  readonly entry = input.required<TechnologyExperience>();
  readonly span = input.required<{ from: number; to: number }>();
  readonly now = input.required<Date>();

  private readonly axis = computed(() => {
    const { from, to } = this.span();
    return { start: from * 12, months: (to - from + 1) * 12 };
  });

  protected readonly years = computed(() => {
    const { from, to } = this.span();
    const active = new Set(this.entry().activeYears);
    return Array.from({ length: to - from + 1 }, (_, index) => {
      const value = from + index;
      return { value, label: `'${String(value).slice(2)}`, active: active.has(value) };
    });
  });

  protected readonly bars = computed(() => {
    const { start, months } = this.axis();
    const nowIndex = monthIndexOf(this.now());
    return this.entry().projects.map((project) => {
      const from = parseMonthStamp(project.period.start, 'start');
      const to = project.period.end ? parseMonthStamp(project.period.end, 'end') : nowIndex;
      return {
        id: project.id,
        name: project.name,
        anchor: projectAnchor(project.id),
        period: formatPeriod(project.period),
        start: (from - start) / months,
        width: Math.max(to - from + 1, 1) / months,
      };
    });
  });
}
