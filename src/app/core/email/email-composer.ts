import { computed, inject, Service, signal } from '@angular/core';
import { PortfolioRepository } from '@data/portfolio.repository';
import {
  EMPTY_EMAIL_DRAFT,
  type EmailDraft,
  type EmailField,
  findEmailIssues,
  isReadyToSend,
  mailtoUrl,
  subjectLine,
  trimDraft,
} from '@domain/email/email-draft';
import { ProblemsStore } from '../errors/problems.store';
import { WINDOW } from '../platform/platform';
import { isRecord } from '../storage/storage.service';
import { EMAIL_ACCESS_KEY } from './email.config';

export type EmailStatus = 'editing' | 'sending' | 'sent' | 'failed';

const ENDPOINT = 'https://api.web3forms.com/submit';
const TIMEOUT_MS = 20_000;

@Service()
export class EmailComposer {
  private readonly window = inject(WINDOW);
  private readonly problems = inject(ProblemsStore);
  private readonly accessKey = inject(EMAIL_ACCESS_KEY);
  private readonly state = signal<EmailStatus>('editing');
  private readonly text = signal<EmailDraft>(EMPTY_EMAIL_DRAFT);

  readonly recipient = inject(PortfolioRepository).profile().contact.email ?? '';
  readonly sendsDirectly = this.accessKey !== '';

  readonly draft = this.text.asReadonly();
  readonly status = this.state.asReadonly();
  readonly issues = computed(() => findEmailIssues(this.text()));
  readonly mailto = computed(() => mailtoUrl(this.recipient, this.text()));

  write(field: EmailField, value: string): void {
    this.text.update((current) => ({ ...current, [field]: value }));
  }

  reset(): void {
    this.text.set(EMPTY_EMAIL_DRAFT);
    this.state.set('editing');
  }

  async send(honeypot = false): Promise<void> {
    if (!this.window || this.state() === 'sending' || !isReadyToSend(this.text())) {
      return;
    }
    if (!this.sendsDirectly) {
      this.window.open(this.mailto(), '_self');
      return;
    }
    this.state.set('sending');
    try {
      await this.deliver(this.window, honeypot);
      this.forgetFailures();
      this.state.set('sent');
    } catch (error) {
      this.problems.report('warning', 'email', error instanceof Error ? error.message : String(error));
      this.state.set('failed');
    }
  }

  private forgetFailures(): void {
    for (const problem of this.problems.problems()) {
      if (problem.source === 'email') {
        this.problems.dismiss(problem.id);
      }
    }
  }

  private async deliver(window: Window, honeypot: boolean): Promise<void> {
    const draft = trimDraft(this.text());
    const response = await window.fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: this.accessKey,
        from_name: draft.name,
        subject: subjectLine(draft),
        name: draft.name,
        email: draft.email,
        message: draft.message,
        botcheck: honeypot,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result: unknown = await response.json().catch(() => null);
    if (!response.ok || !isRecord(result) || result['success'] !== true) {
      throw new Error(`Web3Forms did not accept the email (HTTP ${response.status}).`);
    }
  }
}
