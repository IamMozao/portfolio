import { inject, Service } from '@angular/core';
import { WINDOW } from '../platform/platform';

export type Guard<T> = (value: unknown) => value is T;

@Service()
export class StorageService {
  private static readonly VERSION = 1;
  private readonly window = inject(WINDOW);

  private key(name: string): string {
    return `ide.v${StorageService.VERSION}.${name}`;
  }

  private get storage(): Storage | null {
    try {
      return this.window?.localStorage ?? null;
    } catch {
      return null;
    }
  }

  read<T>(name: string, guard: Guard<T>): T | undefined {
    const raw = this.storage?.getItem(this.key(name));
    if (raw == null) {
      return undefined;
    }
    try {
      const parsed: unknown = JSON.parse(raw);
      return guard(parsed) ? parsed : undefined;
    } catch {
      return undefined;
    }
  }

  write(name: string, value: unknown): void {
    try {
      this.storage?.setItem(this.key(name), JSON.stringify(value));
    } catch {}
  }

  remove(name: string): void {
    this.storage?.removeItem(this.key(name));
  }
}

export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

export const isOneOf =
  <const T extends readonly string[]>(options: T) =>
  (value: unknown): value is T[number] =>
    typeof value === 'string' && options.includes(value);
