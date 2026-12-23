import { Component, computed, inject } from '@angular/core';
import { CommandRegistry } from '@core/commands/command-registry';
import { I18n, TranslatePipe } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/translations/en';
import { ShortcutService } from '@core/shortcuts/shortcut.service';
import { PortfolioQueries } from '@data/portfolio.queries';
import { KbdComponent } from '@shared/ui/kbd.component';
import { LogoComponent } from '@shared/ui/logo.component';

const SHORTCUTS: readonly { commandId: string; label: TranslationKey }[] = [
  { commandId: 'workbench.help', label: 'command.help' },
  { commandId: 'workbench.terminal', label: 'command.terminal' },
  { commandId: 'file.downloadCv', label: 'command.downloadCv' },
  { commandId: 'workbench.open.contact', label: 'page.contact' },
  { commandId: 'workbench.settings', label: 'command.settings' },
  { commandId: 'workbench.palette', label: 'command.palette' },
];

@Component({
  selector: 'ide-landing-page',
  imports: [LogoComponent, KbdComponent, TranslatePipe],
  templateUrl: './landing.page.html',
  styleUrl: './landing.page.scss',
})
export default class LandingPage {
  private readonly registry = inject(CommandRegistry);
  private readonly shortcutService = inject(ShortcutService);
  private readonly i18n = inject(I18n);
  protected readonly profile = inject(PortfolioQueries).profile;

  protected readonly title = computed(() => this.i18n.t('landing.title'));

  protected readonly shortcuts = computed(() =>
    SHORTCUTS.map((shortcut) => ({ ...shortcut, keys: this.shortcutService.keysFor(shortcut.commandId) ?? [] })),
  );

  protected run(commandId: string): void {
    this.registry.execute(commandId);
  }
}
