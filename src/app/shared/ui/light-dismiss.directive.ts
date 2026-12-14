import { Directive, ElementRef, inject } from '@angular/core';

@Directive({
  selector: 'dialog[ideLightDismiss]',
  host: { '(click)': 'onClick($event)' },
})
export class LightDismissDirective {
  private readonly dialog = inject<ElementRef<HTMLDialogElement>>(ElementRef);

  protected onClick(event: MouseEvent): void {
    if (event.target === this.dialog.nativeElement) {
      this.dialog.nativeElement.close();
    }
  }
}
