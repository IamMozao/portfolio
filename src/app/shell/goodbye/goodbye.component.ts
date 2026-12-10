import { afterNextRender, Component, type ElementRef, inject, viewChild } from '@angular/core';
import { TranslatePipe } from '@core/i18n/i18n.service';
import { WorkbenchStore } from '@core/workbench/workbench.store';

@Component({
  selector: 'ide-goodbye',
  imports: [TranslatePipe],
  template: `
    <main class="goodbye">
      <pre class="log" aria-hidden="true">[process exited]</pre>
      <h1>{{ 'goodbye.title' | t }}</h1>
      <p>{{ 'goodbye.body' | t }}</p>
      <button #reopen type="button" (click)="workbench.reopen()">{{ 'goodbye.reopen' | t }}</button>
    </main>
  `,
  styles: `
    .goodbye {
      display: grid;
      place-content: center;
      gap: 1rem;
      height: 100dvh;
      padding: 2rem;
      background: var(--surface-titlebar);
      font-family: var(--font-code);
      text-align: center;
    }
    .log {
      margin: 0;
      color: var(--fg-muted);
    }
    h1 {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(1.75rem, 4vw, 3rem);
      font-weight: 400;
      color: var(--fg-soft);
    }
    p {
      margin: 0;
    }
    button {
      justify-self: center;
      padding: 0.6rem 1.25rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--accent);
      font-family: var(--font-ui);
      font-size: 1.125rem;
    }
    button:hover {
      background: var(--accent);
      color: var(--accent-contrast);
    }
  `,
})
export class GoodbyeComponent {
  protected readonly workbench = inject(WorkbenchStore);
  private readonly reopen = viewChild.required<ElementRef<HTMLButtonElement>>('reopen');

  constructor() {
    afterNextRender(() => {
      this.reopen().nativeElement.focus();
    });
  }
}
