import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, Service, signal } from '@angular/core';
import { formatChord, type KeyChord, matchesChord, parseChord, worksWhileTyping } from '@domain/keyboard/key-chord';
import { CommandRegistry } from '../commands/command-registry';
import { IS_BROWSER, KEY_PLATFORM } from '../platform/platform';

interface Binding {
  readonly chord: KeyChord;
  readonly commandId: string;
}

const isTypingTarget = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

@Service()
export class ShortcutService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = inject(IS_BROWSER);
  private readonly registry = inject(CommandRegistry);
  private readonly destroyRef = inject(DestroyRef);
  private readonly bindings = signal<readonly Binding[]>([]);
  private listening = false;

  readonly platform = inject(KEY_PLATFORM);

  bind(definition: string, commandId: string): void {
    this.bindings.update((current) => [...current, { chord: parseChord(definition), commandId }]);
  }

  keysFor(commandId: string): string[] | null {
    const binding = this.bindings().find((candidate) => candidate.commandId === commandId);
    return binding ? formatChord(binding.chord, this.platform) : null;
  }

  listen(): void {
    if (!this.isBrowser || this.listening) {
      return;
    }
    this.listening = true;
    const handler = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.isComposing) {
        return;
      }
      const typing = isTypingTarget(event.target);
      const binding = this.bindings().find(
        (candidate) =>
          (!typing || worksWhileTyping(candidate.chord)) && matchesChord(candidate.chord, event, this.platform),
      );
      if (binding && this.registry.execute(binding.commandId)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    this.document.addEventListener('keydown', handler, { capture: true });
    this.destroyRef.onDestroy(() => {
      this.document.removeEventListener('keydown', handler, { capture: true });
    });
  }
}
