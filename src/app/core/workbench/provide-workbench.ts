import { DOCUMENT } from '@angular/common';
import {
  type EnvironmentProviders,
  inject,
  isDevMode,
  makeEnvironmentProviders,
  provideAppInitializer,
} from '@angular/core';
import { PortfolioQueries } from '@data/portfolio.queries';
import { PortfolioRepository } from '@data/portfolio.repository';
import { CommandRegistry, type IdeCommand } from '../commands/command-registry';
import { DownloadService } from '../downloads/download.service';
import { EMAIL_ACCESS_KEY } from '../email/email.config';
import { ProblemsStore } from '../errors/problems.store';
import { SettingsStore } from '../settings/settings.store';
import { ShortcutService } from '../shortcuts/shortcut.service';
import { NAVIGABLE_PAGES } from './pages';
import { WorkbenchStore } from './workbench.store';

function workbenchCommands(): IdeCommand[] {
  const workbench = inject(WorkbenchStore);
  const settings = inject(SettingsStore);
  const downloads = inject(DownloadService);
  const repository = inject(PortfolioRepository);
  const document = inject(DOCUMENT);

  const openPages = NAVIGABLE_PAGES.map((page, index): IdeCommand => ({
    id: `workbench.open.${page.id}`,
    title: page.id === 'contact' ? page.title : 'command.goTo',
    titleParams: { page: page.file },
    category: 'category.go',
    icon: page.icon,
    keybindings: [`Alt+${index + 1}`],
    keywords: [page.id, page.path, ...(page.id === 'contact' ? ['mail', 'message', 'hire'] : [])],
    run: () => workbench.open(page.id),
  }));

  return [
    ...openPages,
    {
      id: 'workbench.palette',
      title: 'command.palette',
      category: 'category.view',
      icon: 'search',
      keybindings: ['Mod+K', 'Mod+P', 'Mod+Shift+P'],
      keywords: ['search', 'find', 'quick open'],
      run: () => {
        workbench.openPalette();
      },
    },
    {
      id: 'workbench.terminal',
      title: 'command.terminal',
      category: 'category.view',
      icon: 'terminal',
      keybindings: ['Mod+`'],
      keywords: ['console', 'shell', 'command line'],
      run: () => {
        workbench.focusTerminal();
      },
    },
    {
      id: 'workbench.panel',
      title: 'command.panel',
      category: 'category.view',
      icon: 'minus',
      keybindings: ['Mod+J'],
      run: () => {
        workbench.togglePanel();
      },
    },
    {
      id: 'workbench.help',
      title: 'command.help',
      category: 'category.help',
      icon: 'help-circle',
      keybindings: ['Mod+H', 'F1'],
      keywords: ['shortcuts', 'keyboard'],
      run: () => {
        workbench.openDialog('help');
      },
    },
    {
      id: 'workbench.settings',
      title: 'command.settings',
      category: 'category.preferences',
      icon: 'settings',
      keybindings: ['Mod+,'],
      keywords: ['preferences', 'theme', 'language', 'font'],
      run: () => {
        workbench.openDialog('settings');
      },
    },
    {
      id: 'file.downloadCv',
      title: 'command.downloadCv',
      category: 'category.file',
      icon: 'download',
      keybindings: ['Mod+D'],
      keywords: ['resume', 'curriculum', 'pdf'],
      run: () => downloads.file(repository.profile().cv.regular, 'murilo-rosa-cv.pdf'),
    },
    {
      id: 'file.downloadCvPrint',
      title: 'command.downloadCvPrint',
      category: 'category.file',
      icon: 'download',
      keybindings: ['Mod+Shift+D'],
      keywords: ['resume', 'curriculum', 'pdf', 'print', 'printable'],
      run: () => downloads.file(repository.profile().cv.print, 'murilo-rosa-cv-print.pdf'),
    },
    {
      id: 'file.downloadContent',
      title: 'command.downloadContent',
      category: 'category.file',
      icon: 'file-text',
      keywords: ['json', 'export', 'data'],
      run: () => downloads.json(repository.content(), 'murilo-rosa-portfolio.json'),
    },
    {
      id: 'view.nextTheme',
      title: 'command.nextTheme',
      category: 'category.preferences',
      icon: 'settings',
      keybindings: ['Mod+Alt+T'],
      keywords: ['theme', 'dark', 'light', 'colors'],
      run: () => settings.cycleTheme(),
    },
    {
      id: 'view.fullscreen',
      title: 'command.fullscreen',
      category: 'category.view',
      icon: 'maximize-2',
      run: () =>
        document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(),
    },
    {
      id: 'workbench.exit',
      title: 'command.exit',
      category: 'category.file',
      icon: 'x',
      keywords: ['quit', 'close'],
      run: () => {
        workbench.exit();
      },
    },
  ];
}

export function provideWorkbench(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const registry = inject(CommandRegistry);
      const shortcuts = inject(ShortcutService);
      const problems = inject(ProblemsStore);
      const queries = inject(PortfolioQueries);
      const workbench = inject(WorkbenchStore);
      const document = inject(DOCUMENT);

      const commands = workbenchCommands();
      registry.register(...commands);
      for (const command of commands) {
        for (const keybinding of command.keybindings ?? []) {
          shortcuts.bind(keybinding, command.id);
        }
      }
      shortcuts.listen();

      document.addEventListener('fullscreenchange', () => {
        workbench.fullscreen.set(document.fullscreenElement !== null);
      });

      if (isDevMode()) {
        for (const issue of queries.contentIssues()) {
          problems.report(issue.severity, 'content', issue.message);
        }
        if (!inject(EMAIL_ACCESS_KEY)) {
          problems.report(
            'warning',
            'email',
            'WEB3FORMS_ACCESS_KEY is empty in email.config.ts, so "Send email" opens the visitor\'s email app.',
          );
        }
      }
      problems.report('info', 'murilo', 'Available for freelance work. Type `contact` in the terminal.');
    }),
  ]);
}
