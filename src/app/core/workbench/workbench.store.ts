import { afterNextRender, computed, effect, inject, Service, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { IS_BROWSER, WINDOW } from '../platform/platform';
import { StorageService } from '../storage/storage.service';
import { deepestParam, NAVIGABLE_PAGES, pageById, type PageId, pageIdFromSnapshot } from './pages';

export type PanelTab = 'terminal' | 'quick-run' | 'warnings';
export type WorkbenchDialog = 'settings' | 'help' | null;

interface PanelState {
  readonly open: boolean;
  readonly height: number;
}

const DEFAULT_PANEL: PanelState = { open: true, height: 155 };
export const PANEL_MIN_HEIGHT = 120;

const isPanelState = (value: unknown): value is PanelState =>
  typeof value === 'object' &&
  value !== null &&
  typeof (value as PanelState).open === 'boolean' &&
  typeof (value as PanelState).height === 'number';

const isPageIdList = (value: unknown): value is PageId[] =>
  Array.isArray(value) && value.every((item) => NAVIGABLE_PAGES.some((page) => page.id === item));

@Service()
export class WorkbenchStore {
  private readonly router = inject(Router);
  private readonly storage = inject(StorageService);
  private readonly isBrowser = inject(IS_BROWSER);
  private readonly window = inject(WINDOW);

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  readonly activePage = computed<PageId>(() => {
    this.url();
    return pageIdFromSnapshot(this.router.routerState.snapshot.root);
  });

  readonly activeSlug = computed(() => {
    this.url();
    return deepestParam(this.router.routerState.snapshot.root, 'slug');
  });

  private readonly restored = signal(false);

  private readonly tabIds = signal<readonly PageId[]>(['welcome']);
  private readonly lastUrls = signal<Readonly<Partial<Record<PageId, string>>>>({});

  readonly tabs = computed(() => this.tabIds().map((id) => pageById(id)));

  private readonly panel = signal<PanelState>(DEFAULT_PANEL);
  readonly panelOpen = computed(() => this.panel().open);
  readonly panelHeight = computed(() => this.panel().height);
  readonly panelMaximized = signal(false);
  readonly panelTab = signal<PanelTab>('terminal');

  readonly terminalFocusRequests = signal(0);

  readonly paletteOpen = signal(false);
  readonly paletteSeed = signal('');
  readonly dialog = signal<WorkbenchDialog>(null);
  readonly exited = signal(false);
  readonly fullscreen = signal(false);

  constructor() {
    effect(() => {
      const page = this.activePage();
      const url = this.url();
      if (page === 'not-found') {
        return;
      }
      untracked(() => {
        this.lastUrls.update((current) => ({ ...current, [page]: url }));
        if (!this.tabIds().includes(page)) {
          this.tabIds.update((current) => [...current, page]);
        }
      });
    });

    afterNextRender(() => {
      const storedTabs = this.storage.read('tabs', isPageIdList);
      if (storedTabs) {
        const current = this.tabIds();
        this.tabIds.set([...storedTabs, ...current.filter((id) => !storedTabs.includes(id))]);
      }
      const storedPanel = this.storage.read('panel', isPanelState);
      if (storedPanel) {
        this.panel.set(storedPanel);
      } else if (this.window?.matchMedia('(max-width: 767px)').matches) {
        this.panel.update((current) => ({ ...current, open: false }));
      }
      this.restored.set(true);
    });

    effect(() => {
      const tabs = this.tabIds();
      const panel = this.panel();
      if (this.isBrowser && this.restored()) {
        this.storage.write('tabs', tabs);
        this.storage.write('panel', panel);
      }
    });
  }

  urlFor(page: PageId): string {
    const descriptor = pageById(page);
    return this.lastUrls()[page] ?? `/${descriptor.path}`;
  }

  open(page: PageId): Promise<boolean> {
    return this.router.navigateByUrl(this.urlFor(page));
  }

  closeTab(page: PageId): void {
    const tabs = this.tabIds();
    const index = tabs.indexOf(page);
    const remaining = tabs.filter((id) => id !== page);
    this.tabIds.set(remaining);
    this.lastUrls.update((current) => ({ ...current, [page]: undefined }));
    if (page === this.activePage()) {
      const neighbour = remaining[Math.min(index, remaining.length - 1)];
      void this.router.navigateByUrl(neighbour ? this.urlFor(neighbour) : '/');
    }
  }

  togglePanel(force?: boolean): void {
    this.panel.update((current) => ({ ...current, open: force ?? !current.open }));
    this.panelMaximized.set(false);
  }

  resizePanel(height: number, max: number): void {
    const clamped = Math.round(Math.min(Math.max(height, PANEL_MIN_HEIGHT), max));
    this.panel.update((current) => ({ ...current, height: clamped, open: true }));
  }

  showPanelTab(tab: PanelTab): void {
    this.togglePanel(true);
    this.panelTab.set(tab);
  }

  focusTerminal(): void {
    this.showPanelTab('terminal');
    this.terminalFocusRequests.update((count) => count + 1);
  }

  openPalette(seed = ''): void {
    this.dialog.set(null);
    this.paletteSeed.set(seed);
    this.paletteOpen.set(true);
  }

  closePalette(): void {
    this.paletteOpen.set(false);
  }

  openDialog(dialog: Exclude<WorkbenchDialog, null>): void {
    this.paletteOpen.set(false);
    this.dialog.set(dialog);
  }

  closeDialog(): void {
    this.dialog.set(null);
  }

  exit(): void {
    this.paletteOpen.set(false);
    this.dialog.set(null);
    this.exited.set(true);
  }

  reopen(): void {
    this.exited.set(false);
  }
}
