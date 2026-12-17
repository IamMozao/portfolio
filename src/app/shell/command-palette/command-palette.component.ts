import {
  afterRenderEffect,
  Component,
  computed,
  type ElementRef,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { CommandRegistry } from '@core/commands/command-registry';
import { I18n, TranslatePipe } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/translations/en';
import { ShortcutService } from '@core/shortcuts/shortcut.service';
import type { IconName } from '@core/ui/icon-set';
import { NAVIGABLE_PAGES } from '@core/workbench/pages';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { PortfolioQueries } from '@data/portfolio.queries';
import { projectAnchor } from '@domain/code/portfolio-code';
import { highlightSegments, rankByFuzzy } from '@domain/search/fuzzy-match';
import { IconComponent } from '@shared/ui/icon.component';
import { KbdComponent } from '@shared/ui/kbd.component';
import { LightDismissDirective } from '@shared/ui/light-dismiss.directive';

type EntryKind = 'page' | 'project' | 'technology' | 'command';

interface Entry {
  readonly id: string;
  readonly kind: EntryKind;
  readonly label: string;
  readonly detail: string;
  readonly icon: IconName;
  readonly keywords: readonly string[];
  readonly keys: readonly string[] | null;
  readonly run: () => void;
}

interface Row extends Entry {
  readonly index: number;
  readonly segments: { text: string; match: boolean }[];
}

const GROUP_ORDER: readonly EntryKind[] = ['page', 'project', 'technology', 'command'];
const GROUP_LABEL: Readonly<Record<EntryKind, TranslationKey>> = {
  page: 'palette.group.page',
  project: 'palette.group.project',
  technology: 'palette.group.technology',
  command: 'palette.group.command',
};

@Component({
  selector: 'ide-command-palette',
  imports: [IconComponent, KbdComponent, LightDismissDirective, TranslatePipe],
  templateUrl: './command-palette.component.html',
  styleUrl: './command-palette.component.scss',
})
export class CommandPaletteComponent {
  private readonly router = inject(Router);
  private readonly registry = inject(CommandRegistry);
  private readonly shortcuts = inject(ShortcutService);
  private readonly queries = inject(PortfolioQueries);
  private readonly i18n = inject(I18n);
  protected readonly workbench = inject(WorkbenchStore);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly query = signal('');
  protected readonly active = signal(0);

  private readonly entries = computed<Entry[]>(() => {
    const go = (url: string) => () => {
      void this.router.navigateByUrl(url);
    };
    return [
      ...NAVIGABLE_PAGES.map((page) => ({
        id: `page:${page.id}`,
        kind: 'page' as const,
        label: page.file,
        detail: this.i18n.t(page.title),
        icon: page.icon,
        keywords: [page.id, this.i18n.t(page.title)],
        keys: this.shortcuts.keysFor(`workbench.open.${page.id}`),
        run: go(`/${page.path}`),
      })),
      ...this.queries.projects().map((project) => ({
        id: `project:${project.id}`,
        kind: 'project' as const,
        label: project.name,
        detail: `${project.company} · ${project.period.start}`,
        icon: 'folder' as const,
        keywords: [project.id, project.company, ...project.technologies],
        keys: null,
        run: go(`/projects#${projectAnchor(project.id)}`),
      })),
      ...this.queries.experience().map((entry) => ({
        id: `technology:${entry.technology.id}`,
        kind: 'technology' as const,
        label: entry.technology.name,
        detail: this.i18n.t('tech.years', { years: entry.years }),
        icon: 'bar-chart' as const,
        keywords: [entry.technology.id, entry.technology.category],
        keys: null,
        run: go(`/technologies/${entry.technology.id}`),
      })),
      ...this.registry.all().map((command) => ({
        id: `command:${command.id}`,
        kind: 'command' as const,
        label: this.i18n.t(command.title, command.titleParams),
        detail: this.i18n.t(command.category),
        icon: command.icon ?? 'chevron-right',
        keywords: command.keywords ?? [],
        keys: this.shortcuts.keysFor(command.id),
        run: () => {
          this.registry.execute(command.id);
        },
      })),
    ];
  });

  private readonly ranked = computed(() => {
    const raw = this.query();
    const commandsOnly = raw.startsWith('>');
    const query = commandsOnly ? raw.slice(1) : raw;
    const pool = commandsOnly ? this.entries().filter((entry) => entry.kind === 'command') : this.entries();
    return rankByFuzzy(pool, query, (entry) => [entry.label, entry.detail, ...entry.keywords], 40);
  });

  protected readonly groups = computed(() => {
    const ranked = this.ranked();
    let index = 0;
    return GROUP_ORDER.map((kind) => {
      const results = ranked.filter((result) => result.item.kind === kind);
      return {
        kind,
        label: this.i18n.t(GROUP_LABEL[kind]),
        bestScore: results[0]?.score ?? -Infinity,
        rows: results.map((result): Row => ({
          ...result.item,
          index: 0,
          segments: highlightSegments(result.item.label, result.indexes),
        })),
      };
    })
      .filter((group) => group.rows.length > 0)
      .sort((a, b) => b.bestScore - a.bestScore)
      .map((group) => ({ ...group, rows: group.rows.map((row) => ({ ...row, index: index++ })) }));
  });

  private readonly rows = computed(() => this.groups().flatMap((group) => group.rows));
  protected readonly activeId = computed(() => (this.rows().length ? `palette-option-${this.active()}` : null));

  constructor() {
    afterRenderEffect(() => {
      const open = this.workbench.paletteOpen();
      const dialog = this.dialog().nativeElement;
      if (open && !dialog.open) {
        untracked(() => {
          this.query.set(this.workbench.paletteSeed());
          this.active.set(0);
        });
        dialog.showModal();
        this.input().nativeElement.focus();
      } else if (!open && dialog.open) {
        dialog.close();
      }
    });

    afterRenderEffect(() => {
      const id = this.activeId();
      if (id) {
        this.dialog().nativeElement.querySelector(`#${id}`)?.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  protected onInput(value: string): void {
    this.query.set(value);
    this.active.set(0);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.rows().length;
    if (event.key === 'ArrowDown' && count) {
      event.preventDefault();
      this.active.update((index) => (index + 1) % count);
    } else if (event.key === 'ArrowUp' && count) {
      event.preventDefault();
      this.active.update((index) => (index - 1 + count) % count);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const row = this.rows()[this.active()];
      if (row) {
        this.execute(row);
      }
    }
  }

  protected execute(row: Row): void {
    this.workbench.closePalette();
    row.run();
  }
}
