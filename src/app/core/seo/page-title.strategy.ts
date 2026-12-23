import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { type ActivatedRouteSnapshot, type RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { PortfolioQueries } from '@data/portfolio.queries';
import { PortfolioRepository } from '@data/portfolio.repository';

export const SITE_URL = 'https://iammozao.github.io/portfolio';

@Injectable()
export class PageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);
  private readonly profile = inject(PortfolioRepository).profile();
  private readonly queries = inject(PortfolioQueries);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const technology = this.technologyPage(snapshot);
    const title = technology?.title ?? this.buildTitle(snapshot) ?? `${this.profile.name} · ${this.profile.role}`;
    const description = technology?.description ?? this.routeData(snapshot, 'description') ?? this.profile.headline;
    const path = snapshot.url.replace(/[?#].*$/, '').replace(/\/$/, '');
    const url = `${SITE_URL}${path}/`;

    this.title.setTitle(title);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:title', content: title });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ name: 'twitter:title', content: title });
    this.meta.updateTag({ name: 'twitter:description', content: description });
    this.canonical(url);
  }

  private technologyPage(snapshot: RouterStateSnapshot): { title: string; description: string } | undefined {
    const slug: unknown = this.leaf(snapshot).params['slug'];
    const entry = typeof slug === 'string' ? this.queries.experienceById().get(slug) : undefined;
    if (!entry) {
      return undefined;
    }
    const { name } = entry.technology;
    const experience = entry.years === 1 ? '1 year of experience' : `${entry.years} years of experience`;
    return {
      title: entry.years > 0 ? `${name} · ${experience} · ${this.profile.name}` : `${name} · ${this.profile.name}`,
      description: `How long ${this.profile.name} has worked with ${name}, and the projects that used it.`,
    };
  }

  private leaf(snapshot: RouterStateSnapshot): ActivatedRouteSnapshot {
    let route = snapshot.root;
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route;
  }

  private routeData(snapshot: RouterStateSnapshot, key: 'description'): string | undefined {
    let route: ActivatedRouteSnapshot | null = snapshot.root;
    let found: string | undefined;
    while (route) {
      const value: unknown = route.data[key];
      if (typeof value === 'string') {
        found = value;
      }
      route = route.firstChild;
    }
    return found;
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
