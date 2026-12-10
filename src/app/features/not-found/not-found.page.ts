import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { blank, line } from '@domain/code/code-line';
import { CodeViewComponent } from '@shared/code/code-view.component';

@Component({
  selector: 'ide-not-found-page',
  imports: [CodeViewComponent, RouterLink, TranslatePipe],
  template: `
    <h1 class="visually-hidden">404 · {{ 'page.notFound' | t }}</h1>
    <ide-code-view [lines]="lines()" [minLines]="20" />
    <p class="actions">
      <a routerLink="/">{{ 'notFound.back' | t }}</a>
    </p>
  `,
  styles: `
    :host {
      display: block;
      padding-block: 1rem 3rem;
    }
    .actions {
      padding-inline-start: var(--gutter-width);
      font-family: var(--font-code);
    }
    a {
      color: var(--accent);
    }
  `,
})
export default class NotFoundPage {
  private readonly url = inject(Router).url;

  protected readonly lines = computed(() => [
    line().cls('Error').punct(': ').text(`ENOENT: no such file or directory, open '~${this.url}'`).build(),
    line(1).keyword('at').sp().fn('Router.navigateByUrl').text(' (router.ts:404:0)').build(),
    line(1).keyword('at').sp().fn('Visitor.curiosity').text(' (brain.ts:1:1)').build(),
    blank(),
    line().comment("// Try `ls` in the terminal below, or press Ctrl+K and search for what you're after.").build(),
  ]);
}
