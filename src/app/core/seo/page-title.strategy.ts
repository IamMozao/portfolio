import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { PortfolioRepository } from '@data/portfolio.repository';

export const SITE_URL = 'https://iammozao.github.io/portfolio';

@Injectable()
export class PageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly profile = inject(PortfolioRepository).profile();

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const file = this.buildTitle(snapshot);
    const fullTitle = file ? `${file} · ${this.profile.name}` : `${this.profile.name} · ${this.profile.headline}`;
    const description = this.description(snapshot) ?? this.profile.headline;
    const path = snapshot.url.replace(/[?#].*$/, '').replace(/\/$/, '');
    const url = `${SITE_URL}${path}/`;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.canonical(url);
  }

  private description(snapshot: RouterStateSnapshot): string | undefined {
    let route = snapshot.root;
    let description: string | undefined;
    for (;;) {
      const value: unknown = route.data['description'];
      if (typeof value === 'string') {
        description = value;
      }
      if (!route.firstChild) {
        return description;
      }
      route = route.firstChild;
    }
  }

  private canonical(url: string): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      this.document.head.appendChild(link);
    }
    link.href = url;
  }
}
