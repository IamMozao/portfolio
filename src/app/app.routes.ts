import { inject } from '@angular/core';
import type { Route, Routes, UrlSegment } from '@angular/router';
import { pageById, type PageId } from '@core/workbench/pages';
import { PortfolioRepository } from '@data/portfolio.repository';

const page = (id: PageId): Pick<Route, 'title' | 'data'> => {
  const descriptor = pageById(id);
  return { title: descriptor.pageTitle, data: { page: id, description: descriptor.description } };
};

const knownTechnology = (_route: Route, segments: UrlSegment[]): boolean =>
  inject(PortfolioRepository).findTechnology(segments[1]?.path ?? '') !== undefined;

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    loadComponent: () => import('@features/landing/landing.page'),
    ...page('welcome'),
  },
  {
    path: 'about',
    loadComponent: () => import('@features/about/about.page'),
    ...page('about'),
  },
  {
    path: 'projects',
    loadComponent: () => import('@features/projects/projects.page'),
    ...page('projects'),
  },
  {
    path: 'technologies',
    loadComponent: () => import('@features/technologies/technologies.page'),
    ...page('technologies'),
  },
  {
    path: 'technologies/:slug',
    canMatch: [knownTechnology],
    loadComponent: () => import('@features/technologies/technologies.page'),
    ...page('technologies'),
  },
  {
    path: 'contact',
    loadComponent: () => import('@features/contact/contact.page'),
    ...page('contact'),
  },
  { path: 'skills', redirectTo: 'technologies' },
  { path: 'career', redirectTo: 'projects' },
  {
    path: '**',
    loadComponent: () => import('@features/not-found/not-found.page'),
    ...page('not-found'),
  },
];
