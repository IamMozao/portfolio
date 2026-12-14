import { Component, computed, inject } from '@angular/core';
import { ProblemsStore } from '@core/errors/problems.store';
import { I18n, TranslatePipe } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/translations/en';
import { WINDOW } from '@core/platform/platform';
import { PANEL_MIN_HEIGHT, type PanelTab, WorkbenchStore } from '@core/workbench/workbench.store';
import { TerminalComponent } from '@terminal/terminal.component';
import { TerminalStore } from '@terminal/terminal.store';
import { type MenuItem, MenuComponent } from '../menu/menu.component';
import { QuickRunComponent } from './quick-run.component';
import { WarningsComponent } from './warnings.component';

const TABS: readonly { id: PanelTab; label: TranslationKey }[] = [
  { id: 'terminal', label: 'panel.terminal' },
  { id: 'quick-run', label: 'panel.quickRun' },
  { id: 'warnings', label: 'panel.warnings' },
];

@Component({
  selector: 'ide-panel',
  imports: [TerminalComponent, QuickRunComponent, WarningsComponent, MenuComponent, TranslatePipe],
  templateUrl: './panel.component.html',
  styleUrl: './panel.component.scss',
})
export class PanelComponent {
  private readonly i18n = inject(I18n);
  private readonly terminal = inject(TerminalStore);
  private readonly window = inject(WINDOW);
  protected readonly workbench = inject(WorkbenchStore);
  protected readonly problems = inject(ProblemsStore);

  protected readonly tabs = TABS;
  protected readonly minHeight = PANEL_MIN_HEIGHT;

  protected readonly options = computed<MenuItem[]>(() => [
    {
      label: this.i18n.t('panel.clear'),
      action: () => {
        this.terminal.clear();
      },
    },
    {
      label: this.i18n.t(this.workbench.panelMaximized() ? 'panel.restore' : 'panel.maximize'),
      action: () => {
        this.workbench.panelMaximized.update((value) => !value);
      },
    },
    { label: this.i18n.t('panel.hide'), commandId: 'workbench.panel' },
  ]);

  protected maxHeight(): number {
    return Math.round((this.window?.innerHeight ?? 1000) * 0.75);
  }

  protected selectTab(tab: PanelTab): void {
    this.workbench.panelTab.set(tab);
    if (tab === 'terminal') {
      this.workbench.focusTerminal();
    }
  }

  protected onTabKeydown(event: KeyboardEvent, index: number): void {
    const delta = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    const target =
      event.key === 'Home' ? 0 : event.key === 'End' ? TABS.length - 1 : (index + delta + TABS.length) % TABS.length;
    if (delta === 0 && event.key !== 'Home' && event.key !== 'End') {
      return;
    }
    event.preventDefault();
    const tab = TABS[target];
    if (tab) {
      this.workbench.panelTab.set(tab.id);
      const tabs = (event.currentTarget as HTMLElement).parentElement?.querySelectorAll<HTMLElement>('[role="tab"]');
      tabs?.item(target).focus();
    }
  }

  protected startResize(event: PointerEvent): void {
    const handle = event.currentTarget as HTMLElement;
    const startY = event.clientY;
    const startHeight = this.workbench.panelHeight();
    handle.setPointerCapture(event.pointerId);
    const move = (moveEvent: PointerEvent): void => {
      this.workbench.resizePanel(startHeight + (startY - moveEvent.clientY), this.maxHeight());
    };
    const stop = (): void => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', stop);
      handle.removeEventListener('pointercancel', stop);
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', stop);
    handle.addEventListener('pointercancel', stop);
  }

  protected onResizeKeydown(event: KeyboardEvent): void {
    const step = event.shiftKey ? 64 : 16;
    const height = this.workbench.panelHeight();
    const next: Record<string, number> = {
      ArrowUp: height + step,
      ArrowDown: height - step,
      Home: this.maxHeight(),
      End: PANEL_MIN_HEIGHT,
    };
    const value = next[event.key];
    if (value !== undefined) {
      event.preventDefault();
      this.workbench.resizePanel(value, this.maxHeight());
    }
  }
}
