import { Component, input } from '@angular/core';

@Component({
  selector: 'ide-kbd',
  template: `
    <kbd class="combo">
      @for (key of keys(); track $index; let last = $last) {
        <kbd class="key">{{ key }}</kbd>
        @if (!last) {
          <span class="plus" aria-hidden="true">+</span>
        }
      }
    </kbd>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
    .combo {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font: inherit;
    }
    .key {
      display: inline-grid;
      place-items: center;
      min-width: 1.0625rem;
      height: 1.0625rem;
      padding: 0 0.25rem;
      border-radius: 4px;
      border-bottom: 1px solid var(--ide-20);
      background: var(--ide-minus-10);
      box-shadow: 0 1px 0 0 var(--ide-minus-10);
      color: var(--fg);
      font-family: var(--font-ui);
      font-size: 0.75rem;
      font-weight: 200;
      line-height: 1;
    }
    .plus {
      font-family: var(--font-ui);
      font-size: 0.75rem;
      font-weight: 200;
    }
  `,
})
export class KbdComponent {
  readonly keys = input.required<readonly string[]>();
}
