import {
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  type ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { PortfolioQueries } from '@data/portfolio.queries';
import { projectsToCode, yearAnchor } from '@domain/code/portfolio-code';
import { CodeViewComponent } from '@shared/code/code-view.component';
import { YearRailComponent } from './year-rail.component';

@Component({
  selector: 'ide-projects-page',
  imports: [CodeViewComponent, YearRailComponent, TranslatePipe],
  template: `
    <div #scroller class="code">
      <h1 class="visually-hidden">{{ 'projects.heading' | t }}</h1>
      <ide-code-view [lines]="lines()" [minLines]="20" [highlight]="fragment()" />
    </div>
    <ide-year-rail
      class="rail"
      [years]="years()"
      [withProjects]="yearsWithProjects()"
      [active]="activeYear()"
      (selected)="scrollToYear($event)"
    />
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) var(--year-rail-width);
      height: 100%;
    }
    .code {
      min-height: 0;
      overflow-y: auto;
      padding-block: 1rem 40vh;
      scroll-behavior: smooth;
    }
    @media (max-width: 767px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        grid-template-rows: auto minmax(0, 1fr);
      }
      .rail {
        grid-row: 1;
      }
    }
  `,
})
export default class ProjectsPage {
  private readonly queries = inject(PortfolioQueries);
  private readonly destroyRef = inject(DestroyRef);
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  protected readonly fragment = toSignal(inject(ActivatedRoute).fragment, { initialValue: null });

  protected readonly lines = computed(() =>
    projectsToCode(this.queries.projectsByYear(), this.queries.technologiesById(), this.queries.profile().handle),
  );

  protected readonly years = computed(() => {
    const span = this.queries.yearSpan();
    return span ? Array.from({ length: span.to - span.from + 1 }, (_, index) => span.to - index) : [];
  });

  protected readonly yearsWithProjects = computed(
    () => new Set(this.queries.projectsByYear().map((group) => group.year)),
  );

  protected readonly activeYear = signal<number | null>(this.queries.projectsByYear()[0]?.year ?? null);

  constructor() {
    afterRenderEffect(() => {
      const fragment = this.fragment();
      if (fragment) {
        this.scroller()
          .nativeElement.querySelector(`#${CSS.escape(fragment)}`)
          ?.scrollIntoView({ block: 'start' });
      }
    });

    let observer: IntersectionObserver | undefined;
    afterRenderEffect(() => {
      this.lines();
      observer?.disconnect();
      const root = this.scroller().nativeElement;
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.filter((entry) => entry.isIntersecting);
          const top = visible.sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
          const year = Number(top?.target.id.replace('year-', ''));
          if (year) {
            this.activeYear.set(year);
          }
        },
        { root, rootMargin: '0px 0px -65% 0px' },
      );
      for (const marker of root.querySelectorAll('[id^="year-"]')) {
        observer.observe(marker);
      }
    });
    this.destroyRef.onDestroy(() => observer?.disconnect());
  }

  protected scrollToYear(year: number): void {
    const target = [...this.yearsWithProjects()].sort((a, b) => b - a).find((candidate) => candidate <= year) ?? year;
    this.activeYear.set(target);
    this.scroller()
      .nativeElement.querySelector(`#${yearAnchor(target)}`)
      ?.scrollIntoView({ block: 'start' });
  }
}
