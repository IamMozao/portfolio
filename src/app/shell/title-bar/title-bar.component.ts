import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CommandRegistry } from '@core/commands/command-registry';
import { I18n, TranslatePipe } from '@core/i18n/i18n.service';
import { ShortcutService } from '@core/shortcuts/shortcut.service';
import { NAVIGABLE_PAGES } from '@core/workbench/pages';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { IconComponent } from '@shared/ui/icon.component';
import { KbdComponent } from '@shared/ui/kbd.component';
import { LogoComponent } from '@shared/ui/logo.component';
import { TerminalStore } from '@terminal/terminal.store';
import { type MenuItem, MenuComponent } from '../menu/menu.component';

@Component({
  selector: 'ide-title-bar',
  imports: [RouterLink, MenuComponent, IconComponent, KbdComponent, LogoComponent, TranslatePipe],
  templateUrl: './title-bar.component.html',
  styleUrl: './title-bar.component.scss',
})
export class TitleBarComponent {
  private readonly i18n = inject(I18n);
  private readonly registry = inject(CommandRegistry);
  private readonly shortcuts = inject(ShortcutService);
  private readonly terminal = inject(TerminalStore);
  protected readonly workbench = inject(WorkbenchStore);

  protected readonly paletteKeys = computed(() => this.shortcuts.keysFor('workbench.palette') ?? []);

  protected readonly fileMenu = computed<MenuItem[]>(() => [
    ...NAVIGABLE_PAGES.filter((page) => page.id !== 'contact').map((page) => ({
      label: this.i18n.t('menu.open', { page: this.i18n.t(page.title) }),
      commandId: `workbench.open.${page.id}`,
    })),
    { label: this.i18n.t('page.contact'), commandId: 'workbench.open.contact', separatorBefore: true },
    { label: this.i18n.t('command.settings'), commandId: 'workbench.settings', separatorBefore: true },
    { label: this.i18n.t('command.exit'), commandId: 'workbench.exit', separatorBefore: true },
  ]);

  protected readonly downloadMenu = computed<MenuItem[]>(() => [
    { label: this.i18n.t('command.downloadCv'), commandId: 'file.downloadCv' },
    { label: this.i18n.t('command.downloadCvPrint'), commandId: 'file.downloadCvPrint' },
    { label: this.i18n.t('command.downloadContent'), commandId: 'file.downloadContent' },
  ]);

  protected readonly helpMenu = computed<MenuItem[]>(() => [
    { label: this.i18n.t('help.shortcuts'), commandId: 'workbench.help' },
    { label: this.i18n.t('command.palette'), commandId: 'workbench.palette' },
    {
      label: this.i18n.t('menu.terminalCommands'),
      action: () => {
        this.workbench.focusTerminal();
        void this.terminal.run('help');
      },
    },
  ]);

  protected run(commandId: string): void {
    this.registry.execute(commandId);
  }
}
