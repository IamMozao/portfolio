import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { PortfolioQueries } from '@data/portfolio.queries';
import { projectAnchor } from '@domain/code/portfolio-code';
import { formatPeriod } from '@domain/time/period';
import { IconComponent } from '@shared/ui/icon.component';
import { ExperienceChartComponent } from './experience-chart.component';
import { TechTimelineComponent } from './tech-timeline.component';

@Component({
  selector: 'ide-technologies-page',
  imports: [RouterLink, IconComponent, ExperienceChartComponent, TechTimelineComponent, TranslatePipe],
  templateUrl: './technologies.page.html',
  styleUrl: './technologies.page.scss',
})
export default class TechnologiesPage {
  protected readonly queries = inject(PortfolioQueries);

  readonly slug = input<string>();

  protected readonly selected = computed(() => {
    const slug = this.slug();
    return slug ? (this.queries.experienceById().get(slug) ?? null) : null;
  });

  protected readonly projectAnchor = projectAnchor;
  protected readonly formatPeriod = formatPeriod;
}
