import {
  afterNextRender,
  Component,
  type ElementRef,
  inject,
  Injector,
  input,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { CommandRegistry } from '@core/commands/command-registry';
import { ShortcutService } from '@core/shortcuts/shortcut.service';
import type { IconName } from '@core/ui/icon-set';
import { IconComponent } from '@shared/ui/icon.component';
import { KbdComponent } from '@shared/ui/kbd.component';

export interface MenuItem {
  readonly label: string;
  readonly commandId?: string;
  readonly action?: () => void;
  readonly separatorBefore?: boolean;
}

let nextMenuId = 0;

@Component({
  selector: 'ide-menu',
  imports: [IconComponent, KbdComponent],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.scss',
  host: {
    '(document:pointerdown)': 'onDocumentPointerDown($event)',
  },
})
export class MenuComponent {
  private readonly registry = inject(CommandRegistry);
  private readonly shortcuts = inject(ShortcutService);
  private readonly injector = inject(Injector);

  readonly label = input.required<string>();
  readonly items = input.required<readonly MenuItem[]>();
  readonly icon = input<IconName>();
  readonly align = input<'start' | 'end'>('start');
  readonly direction = input<'down' | 'up'>('down');

  protected readonly open = signal(false);
  protected readonly menuId = `menu-${nextMenuId++}`;

  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly host = viewChild.required<ElementRef<HTMLElement>>('root');
  private readonly menuItems = viewChildren<ElementRef<HTMLButtonElement>>('menuItem');

  protected keysFor(item: MenuItem): string[] | null {
    return item.commandId ? this.shortcuts.keysFor(item.commandId) : null;
  }

  protected toggle(focus: 'first' | 'last' | null = null): void {
    if (this.open()) {
      this.close(false);
      return;
    }
    this.open.set(true);
    if (focus) {
      afterNextRender(
        () => {
          this.focusAt(focus === 'first' ? 0 : -1);
        },
        { injector: this.injector },
      );
    }
  }

  protected close(returnFocus: boolean): void {
    this.open.set(false);
    if (returnFocus) {
      this.trigger().nativeElement.focus();
    }
  }

  protected run(item: MenuItem): void {
    this.close(true);
    if (item.commandId) {
      this.registry.execute(item.commandId);
    }
    item.action?.();
  }

  protected onTriggerKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (!this.open()) {
        this.toggle('first');
      } else {
        this.focusAt(0);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.toggle('last');
    }
  }

  protected onMenuKeydown(event: KeyboardEvent): void {
    const buttons = this.menuItems().map((ref) => ref.nativeElement);
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusAt((current + 1) % buttons.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusAt((current - 1 + buttons.length) % buttons.length);
        break;
      case 'Home':
        event.preventDefault();
        this.focusAt(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusAt(-1);
        break;
      case 'Escape':
        event.preventDefault();
        event.stopPropagation();
        this.close(true);
        break;
      case 'Tab':
        this.close(false);
        break;
      default:
        if (event.key.length === 1 && /\S/.test(event.key)) {
          const next = this.items().findIndex(
            (item, index) => index > current && item.label.toLowerCase().startsWith(event.key.toLowerCase()),
          );
          const wrapped =
            next === -1
              ? this.items().findIndex((item) => item.label.toLowerCase().startsWith(event.key.toLowerCase()))
              : next;
          if (wrapped !== -1) {
            this.focusAt(wrapped);
          }
        }
    }
  }

  protected onDocumentPointerDown(event: Event): void {
    if (this.open() && event.target instanceof Node && !this.host().nativeElement.contains(event.target)) {
      this.close(false);
    }
  }

  private focusAt(index: number): void {
    const buttons = this.menuItems();
    buttons.at(index)?.nativeElement.focus();
  }
}
