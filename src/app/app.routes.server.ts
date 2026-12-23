import { inject } from '@angular/core';
import { RenderMode, type ServerRoute } from '@angular/ssr';
import { PortfolioRepository } from '@data/portfolio.repository';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'about', renderMode: RenderMode.Prerender },
  { path: 'projects', renderMode: RenderMode.Prerender },
  { path: 'technologies', renderMode: RenderMode.Prerender },
  {
    path: 'technologies/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      Promise.resolve(
        inject(PortfolioRepository)
          .technologies()
          .map((technology) => ({ slug: technology.id })),
      ),
  },
  { path: 'contact', renderMode: RenderMode.Prerender },
  { path: '**', renderMode: RenderMode.Client },
];
