import type { ActivatedRouteSnapshot } from '@angular/router';
import type { TranslationKey } from '../i18n/translations/en';
import type { IconName } from '../ui/icon-set';

export type PageId = 'welcome' | 'about' | 'projects' | 'technologies' | 'contact' | 'not-found';

export interface PageDescriptor {
  readonly id: PageId;
  readonly path: string;
  readonly file: string;
  readonly title: TranslationKey;
  readonly icon: IconName;
  readonly description: string;
  readonly pageTitle: string;
  readonly activityOrder: number | null;
}

export const PAGES: readonly PageDescriptor[] = [
  {
    id: 'welcome',
    path: '',
    file: 'welcome.page.mz',
    title: 'page.welcome',
    icon: 'book',
    description:
      'Senior front-end developer and Angular expert in Kraków, available for freelance work. My portfolio is a working code editor: open the terminal and type help.',
    pageTitle: 'Murilo Rosa · Senior Front-end Developer',
    activityOrder: 3,
  },
  {
    id: 'about',
    path: 'about',
    file: 'about.page.mz',
    title: 'page.about',
    icon: 'user',
    description: 'About Murilo Rosa: background, languages and experience.',
    pageTitle: 'About · Murilo Rosa',
    activityOrder: 0,
  },
  {
    id: 'projects',
    path: 'projects',
    file: 'projects.page.mz',
    title: 'page.projects',
    icon: 'folder',
    description: 'Projects Murilo Rosa has worked on, year by year, with the technologies used.',
    pageTitle: 'Projects · Murilo Rosa',
    activityOrder: 1,
  },
  {
    id: 'technologies',
    path: 'technologies',
    file: 'techs.page.mz',
    title: 'page.technologies',
    icon: 'git-branch',
    description: 'Technologies Murilo Rosa works with and years of experience in each.',
    pageTitle: 'Technologies · Murilo Rosa',
    activityOrder: 2,
  },
  {
    id: 'contact',
    path: 'contact',
    file: 'email.page.mz',
    title: 'page.contact',
    icon: 'mail',
    description: 'Send Murilo Rosa an email about your project, straight from the editor.',
    pageTitle: 'Contact · Murilo Rosa',
    activityOrder: 4,
  },
  {
    id: 'not-found',
    path: '**',
    file: 'ENOENT',
    title: 'page.notFound',
    icon: 'alert-circle',
    description: 'Page not found.',
    pageTitle: 'Page not found · Murilo Rosa',
    activityOrder: null,
  },
];

export const NAVIGABLE_PAGES = PAGES.filter((page) => page.id !== 'not-found');

export function pageById(id: PageId): PageDescriptor {
  const page = PAGES.find((candidate) => candidate.id === id);
  if (!page) {
    throw new Error(`Unknown page "${id}"`);
  }
  return page;
}

const isPageId = (value: unknown): value is PageId => PAGES.some((page) => page.id === value);

export function pageIdFromSnapshot(root: ActivatedRouteSnapshot): PageId {
  let route: ActivatedRouteSnapshot | null = root;
  let found: PageId = 'welcome';
  while (route) {
    const candidate: unknown = route.data['page'];
    if (isPageId(candidate)) {
      found = candidate;
    }
    route = route.firstChild;
  }
  return found;
}

export function deepestParam(root: ActivatedRouteSnapshot, name: string): string | undefined {
  let route: ActivatedRouteSnapshot | null = root;
  let value: string | undefined;
  while (route) {
    value = route.paramMap.get(name) ?? value;
    route = route.firstChild;
  }
  return value;
}
