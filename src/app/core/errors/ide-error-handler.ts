import { ErrorHandler, inject, Injectable, Injector } from '@angular/core';
import { ProblemsStore } from './problems.store';

@Injectable()
export class IdeErrorHandler implements ErrorHandler {
  private readonly injector = inject(Injector);

  handleError(error: unknown): void {
    console.error(error);
    const message = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    try {
      this.injector.get(ProblemsStore).report('error', 'runtime', message);
    } catch {}
  }
}
