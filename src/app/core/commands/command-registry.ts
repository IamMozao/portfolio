import { computed, ErrorHandler, inject, Service, signal } from '@angular/core';
import type { TranslationKey } from '../i18n/translations/en';
import type { TranslationParams } from '../i18n/i18n.service';
import type { IconName } from '../ui/icon-set';

export interface IdeCommand {
  readonly id: string;
  readonly title: TranslationKey;
  readonly titleParams?: TranslationParams;
  readonly category: TranslationKey;
  readonly icon?: IconName;
  readonly keybindings?: readonly string[];
  readonly keywords?: readonly string[];
  readonly run: () => unknown;
}

@Service()
export class CommandRegistry {
  private readonly errorHandler = inject(ErrorHandler);
  private readonly commands = signal<ReadonlyMap<string, IdeCommand>>(new Map());

  readonly all = computed(() => [...this.commands().values()]);

  register(...commands: IdeCommand[]): void {
    this.commands.update((current) => {
      const next = new Map(current);
      for (const command of commands) {
        if (next.has(command.id)) {
          throw new Error(`Command "${command.id}" is already registered.`);
        }
        next.set(command.id, command);
      }
      return next;
    });
  }

  get(id: string): IdeCommand | undefined {
    return this.commands().get(id);
  }

  execute(id: string): boolean {
    const command = this.get(id);
    if (!command) {
      return false;
    }
    try {
      const result = command.run();
      if (result instanceof Promise) {
        result.catch((error: unknown) => {
          this.errorHandler.handleError(error);
        });
      }
      return true;
    } catch (error) {
      this.errorHandler.handleError(error);
      return false;
    }
  }
}
