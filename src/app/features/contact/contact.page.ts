import {
  afterNextRender,
  Component,
  computed,
  type ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { EmailComposer } from '@core/email/email-composer';
import { TranslatePipe } from '@core/i18n/i18n.service';
import type { TranslationKey } from '@core/i18n/translations/en';
import { KEY_PLATFORM } from '@core/platform/platform';
import { PortfolioQueries } from '@data/portfolio.queries';
import { EMAIL_FIELD_LIMITS, type EmailField, type EmailIssues } from '@domain/email/email-draft';
import { formatChord, matchesChord, parseChord } from '@domain/keyboard/key-chord';
import { IconComponent } from '@shared/ui/icon.component';
import { KbdComponent } from '@shared/ui/kbd.component';

interface HeaderField {
  readonly id: Exclude<EmailField, 'message'>;
  readonly type: 'text' | 'email';
  readonly autocomplete: string;
  readonly label: TranslationKey;
  readonly hint: TranslationKey;
}

const HEADER_FIELDS: readonly HeaderField[] = [
  { id: 'name', type: 'text', autocomplete: 'name', label: 'contact.name', hint: 'contact.name.hint' },
  { id: 'email', type: 'email', autocomplete: 'email', label: 'contact.email', hint: 'contact.email.hint' },
  { id: 'subject', type: 'text', autocomplete: 'off', label: 'contact.subject', hint: 'contact.subject.hint' },
];

const SEND_CHORD = parseChord('Mod+Enter');
const MIN_MESSAGE_LINES = 8;

@Component({
  selector: 'ide-contact-page',
  imports: [IconComponent, KbdComponent, TranslatePipe],
  templateUrl: './contact.page.html',
  styleUrl: './contact.page.scss',
})
export default class ContactPage {
  private readonly injector = inject(Injector);
  private readonly platform = inject(KEY_PLATFORM);
  protected readonly composer = inject(EmailComposer);
  protected readonly recipient = inject(PortfolioQueries).profile().name;

  private readonly controls = viewChildren<ElementRef<HTMLInputElement | HTMLTextAreaElement>>('control');
  private readonly sentHeading = viewChild<ElementRef<HTMLElement>>('sentHeading');

  protected readonly fields = HEADER_FIELDS;
  protected readonly limits = EMAIL_FIELD_LIMITS;
  protected readonly sendKeys = formatChord(SEND_CHORD, this.platform);
  protected readonly firstMessageLine = HEADER_FIELDS.length + 3;

  private readonly attempted = signal(false);
  private readonly leftEmail = signal(false);

  protected readonly issues = computed<EmailIssues>(() => {
    const issues = this.composer.issues();
    if (this.attempted()) {
      return issues;
    }
    return this.leftEmail() && issues.email === 'invalid' ? { email: 'invalid' } : {};
  });

  protected readonly messageLines = computed(() => {
    const lines = this.composer.draft().message.split('\n');
    return [...lines, ...Array.from({ length: Math.max(0, MIN_MESSAGE_LINES - lines.length) }, () => '')];
  });

  protected errorFor(field: EmailField): TranslationKey | null {
    const issue = this.issues()[field];
    if (!issue || field === 'subject') {
      return null;
    }
    return issue === 'invalid' ? 'contact.error.invalidEmail' : `contact.error.${field}`;
  }

  protected onBlur(field: EmailField): void {
    if (field === 'email') {
      this.leftEmail.set(true);
    }
  }

  protected onKeydown(event: KeyboardEvent, honeypot: boolean): void {
    if (matchesChord(SEND_CHORD, event, this.platform)) {
      event.preventDefault();
      void this.send(honeypot);
    }
  }

  protected submit(event: Event, honeypot: boolean): void {
    event.preventDefault();
    void this.send(honeypot);
  }

  protected writeAnother(): void {
    this.composer.reset();
    this.attempted.set(false);
    this.leftEmail.set(false);
    this.focusAfterRender(() => this.controls()[0]?.nativeElement);
  }

  private async send(honeypot: boolean): Promise<void> {
    this.attempted.set(true);
    const firstIssue = (['name', 'email', 'message'] as const).find((field) => this.composer.issues()[field]);
    if (firstIssue) {
      this.controls()
        .find((control) => control.nativeElement.name === firstIssue)
        ?.nativeElement.focus();
      return;
    }
    await this.composer.send(honeypot);
    if (this.composer.status() === 'sent') {
      this.focusAfterRender(() => this.sentHeading()?.nativeElement);
    }
  }

  private focusAfterRender(target: () => HTMLElement | undefined): void {
    afterNextRender(() => target()?.focus(), { injector: this.injector });
  }
}
