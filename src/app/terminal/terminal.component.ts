import { afterRenderEffect, Component, type ElementRef, inject, signal, untracked, viewChild } from '@angular/core';
import { Router } from '@angular/router';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { WorkbenchStore } from '@core/workbench/workbench.store';
import { isExternal } from './terminal.model';
import { TerminalStore } from './terminal.store';

let nextId = 0;

@Component({
  selector: 'ide-terminal',
  imports: [TranslatePipe],
  templateUrl: './terminal.component.html',
  styleUrl: './terminal.component.scss',
  host: { '(click)': 'focusFromClick()' },
})
export class TerminalComponent {
  protected readonly store = inject(TerminalStore);
  private readonly workbench = inject(WorkbenchStore);
  private readonly router = inject(Router);

  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  protected readonly inputId = `terminal-input-${nextId++}`;
  protected readonly draft = signal('');
  protected readonly isExternal = isExternal;

  private historyIndex: number | null = null;
  private savedDraft = '';
  private handledFocusRequests = 0;

  constructor() {
    afterRenderEffect(() => {
      this.store.lines();
      const element = this.scroller().nativeElement;
      element.scrollTop = element.scrollHeight;
    });

    afterRenderEffect(() => {
      const requests = this.workbench.terminalFocusRequests();
      if (requests > untracked(() => this.handledFocusRequests)) {
        this.handledFocusRequests = requests;
        this.input().nativeElement.focus();
      }
    });
  }

  protected async submit(event: Event): Promise<void> {
    event.preventDefault();
    const value = this.draft();
    this.draft.set('');
    this.historyIndex = null;
    await this.store.run(value);
    this.input().nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const history = this.store.history();
    switch (true) {
      case event.key === 'Tab': {
        event.preventDefault();
        const completion = this.store.complete(this.draft());
        this.draft.set(completion.value);
        if (completion.options.length > 0) {
          this.store.print({ kind: 'prompt', cwd: this.store.prompt(), input: this.draft() });
          this.store.print({ kind: 'columns', items: completion.options.map((option) => ({ text: option })) });
        }
        break;
      }
      case event.key === 'ArrowUp' && history.length > 0: {
        event.preventDefault();
        if (this.historyIndex === null) {
          this.savedDraft = this.draft();
          this.historyIndex = history.length;
        }
        this.historyIndex = Math.max(0, this.historyIndex - 1);
        this.draft.set(history[this.historyIndex] ?? '');
        break;
      }
      case event.key === 'ArrowDown' && this.historyIndex !== null: {
        event.preventDefault();
        this.historyIndex = (this.historyIndex ?? 0) + 1;
        if (this.historyIndex >= history.length) {
          this.historyIndex = null;
          this.draft.set(this.savedDraft);
        } else {
          this.draft.set(history[this.historyIndex] ?? '');
        }
        break;
      }
      case event.ctrlKey && event.key.toLowerCase() === 'l': {
        event.preventDefault();
        this.store.clear();
        break;
      }
      case event.ctrlKey && event.key.toLowerCase() === 'c' && !this.hasSelection(): {
        event.preventDefault();
        this.store.print({ kind: 'prompt', cwd: this.store.prompt(), input: `${this.draft()}^C` });
        this.draft.set('');
        this.historyIndex = null;
        break;
      }
      default:
        break;
    }
  }

  protected navigate(event: MouseEvent, url: string): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    void this.router.navigateByUrl(url);
  }

  protected focusFromClick(): void {
    if (!this.hasSelection()) {
      this.input().nativeElement.focus({ preventScroll: true });
    }
  }

  private hasSelection(): boolean {
    const selection = this.input().nativeElement.ownerDocument.getSelection();
    return selection !== null && selection.toString().length > 0;
  }
}
