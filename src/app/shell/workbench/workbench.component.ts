import { DOCUMENT } from '@angular/common';
import { afterRenderEffect, Component, type ElementRef, inject, viewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { TerminalStore } from '@terminal/terminal.store';
import { ActivityBarComponent } from '../activity-bar/activity-bar.component';
import { CommandPaletteComponent } from '../command-palette/command-palette.component';
import { HelpDialogComponent } from '../dialogs/help-dialog.component';
import { SettingsDialogComponent } from '../dialogs/settings-dialog.component';
import { BreadcrumbsComponent } from '../editor/breadcrumbs.component';
import { EditorTabsComponent } from '../editor/editor-tabs.component';
import { GoodbyeComponent } from '../goodbye/goodbye.component';
import { PanelComponent } from '../panel/panel.component';
import { TitleBarComponent } from '../title-bar/title-bar.component';

const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

@Component({
  selector: 'ide-workbench',
  imports: [
    RouterOutlet,
    TitleBarComponent,
    ActivityBarComponent,
    EditorTabsComponent,
    BreadcrumbsComponent,
    PanelComponent,
    CommandPaletteComponent,
    SettingsDialogComponent,
    HelpDialogComponent,
    GoodbyeComponent,
    TranslatePipe,
  ],
  templateUrl: './workbench.component.html',
  styleUrl: './workbench.component.scss',
  host: { '(document:keydown)': 'trackKonami($event)' },
})
export class WorkbenchComponent {
  protected readonly workbench = inject(WorkbenchStore);
  private readonly terminal = inject(TerminalStore);
  private readonly document = inject(DOCUMENT);
  private readonly content = viewChild<ElementRef<HTMLElement>>('content');
  private konamiProgress = 0;

  constructor() {
    afterRenderEffect(() => {
      this.workbench.activePage();
      const element = this.content()?.nativeElement;
      if (element && !this.document.location.hash) {
        element.scrollTop = 0;
      }
    });
  }

  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.content()?.nativeElement.focus();
  }

  protected trackKonami(event: Event): void {
    if (!(event instanceof KeyboardEvent)) {
      return;
    }
    const expected = KONAMI[this.konamiProgress];
    this.konamiProgress = event.key === expected ? this.konamiProgress + 1 : event.key === KONAMI[0] ? 1 : 0;
    if (this.konamiProgress === KONAMI.length) {
      this.konamiProgress = 0;
      this.workbench.focusTerminal();
      void this.terminal.run('matrix');
    }
  }
}
