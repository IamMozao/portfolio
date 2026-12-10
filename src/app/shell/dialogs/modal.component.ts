import { afterRenderEffect, Component, type ElementRef, input, output, viewChild } from '@angular/core';
import { IconComponent } from '@shared/ui/icon.component';

let nextModalId = 0;

@Component({
  selector: 'ide-modal',
  imports: [IconComponent],
  template: `
    <dialog #dialog class="modal" [attr.aria-labelledby]="titleId" (close)="closed.emit()" (click)="onClick($event)">
      <header class="header">
        <h2 class="title" [id]="titleId">{{ heading() }}</h2>
        <button type="button" class="icon-button" (click)="dialog.close()" [attr.aria-label]="closeLabel()">
          <ide-icon name="x" />
        </button>
      </header>
      <div class="body">
        <ng-content />
      </div>
    </dialog>
  `,
  styles: `
    .modal {
      width: min(36rem, calc(100vw - 2rem));
      max-height: calc(100dvh - 4rem);
      font-family: var(--font-ui);
    }
    .modal[open] {
      display: flex;
      flex-direction: column;
      animation: modal-in var(--duration) var(--ease-out);
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.25rem;
      border-bottom: 1px solid var(--border);
    }
    .title {
      margin: 0;
      font-family: var(--font-label);
      font-size: 1.25rem;
      font-weight: 500;
    }
    .body {
      overflow-y: auto;
      padding: 1.25rem;
    }
    @keyframes modal-in {
      from {
        opacity: 0;
        transform: translateY(8px);
      }
    }
  `,
})
export class ModalComponent {
  readonly open = input.required<boolean>();
  readonly heading = input.required<string>();
  readonly closeLabel = input('Close');
  readonly closed = output();

  protected readonly titleId = `modal-title-${nextModalId++}`;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    afterRenderEffect(() => {
      const element = this.dialog().nativeElement;
      if (this.open() && !element.open) {
        element.showModal();
      } else if (!this.open() && element.open) {
        element.close();
      }
    });
  }

  protected onClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) {
      this.dialog().nativeElement.close();
    }
  }
}
