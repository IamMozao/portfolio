import { Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { PortfolioQueries } from '@data/portfolio.queries';
import { aboutToCode } from '@domain/code/portfolio-code';
import { CodeViewComponent } from '@shared/code/code-view.component';

@Component({
  selector: 'ide-about-page',
  imports: [CodeViewComponent, TranslatePipe],
  template: `
    <h1 class="visually-hidden">{{ 'page.about' | t }}: {{ queries.profile().name }}</h1>
    <ide-code-view [lines]="lines()" [minLines]="20" />
  `,
  styles: `
    :host {
      display: block;
      padding-block: 1rem 3rem;
    }
    ide-code-view {
      max-width: 62rem;
    }
  `,
})
export default class AboutPage {
  protected readonly queries = inject(PortfolioQueries);
  protected readonly lines = computed(() => aboutToCode(this.queries.profile(), this.queries.yearsSinceStart()));
}
