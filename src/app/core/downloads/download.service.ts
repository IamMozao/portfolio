import { DOCUMENT } from '@angular/common';
import { inject, Service } from '@angular/core';
import { ProblemsStore } from '../errors/problems.store';
import { I18n } from '../i18n/i18n.service';
import { WINDOW } from '../platform/platform';

@Service()
export class DownloadService {
  private readonly window = inject(WINDOW);
  private readonly document = inject(DOCUMENT);
  private readonly problems = inject(ProblemsStore);
  private readonly i18n = inject(I18n);

  async file(url: string, filename: string): Promise<boolean> {
    if (!this.window) {
      return false;
    }
    try {
      const response = await this.window.fetch(url, { method: 'HEAD' });
      const type = response.headers.get('content-type') ?? '';
      if (!response.ok || type.includes('text/html')) {
        this.problems.report('warning', 'download', this.i18n.t('download.cvMissing'));
        return false;
      }
    } catch {}
    this.trigger(url, filename);
    return true;
  }

  json(data: unknown, filename: string): boolean {
    if (!this.window) {
      return false;
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    this.trigger(url, filename);
    this.window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
    return true;
  }

  private trigger(href: string, filename: string): void {
    const anchor = this.document.createElement('a');
    anchor.href = href;
    anchor.download = filename;
    anchor.rel = 'noopener';
    anchor.click();
  }
}
