export interface EmailDraft {
  readonly name: string;
  readonly email: string;
  readonly subject: string;
  readonly message: string;
}

export type EmailField = keyof EmailDraft;
export type EmailIssue = 'required' | 'invalid';
export type EmailIssues = Readonly<Partial<Record<EmailField, EmailIssue>>>;

export const EMPTY_EMAIL_DRAFT: EmailDraft = { name: '', email: '', subject: '', message: '' };

export const EMAIL_FIELD_LIMITS: Readonly<Record<EmailField, number>> = {
  name: 100,
  email: 254,
  subject: 150,
  message: 5000,
};

const EMAIL_ADDRESS = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;.]{2,}$/;

export function trimDraft(draft: EmailDraft): EmailDraft {
  return {
    name: draft.name.trim(),
    email: draft.email.trim(),
    subject: draft.subject.trim(),
    message: draft.message.trim(),
  };
}

export function findEmailIssues(draft: EmailDraft): EmailIssues {
  const { name, email, message } = trimDraft(draft);
  return {
    ...(name ? {} : { name: 'required' as const }),
    ...(email ? (EMAIL_ADDRESS.test(email) ? {} : { email: 'invalid' as const }) : { email: 'required' as const }),
    ...(message ? {} : { message: 'required' as const }),
  };
}

export const isReadyToSend = (draft: EmailDraft): boolean => Object.keys(findEmailIssues(draft)).length === 0;

export function subjectLine(draft: EmailDraft): string {
  const { name, subject } = trimDraft(draft);
  return subject || (name ? `Portfolio: message from ${name}` : 'Portfolio: new message');
}

export function mailtoUrl(to: string, draft: EmailDraft): string {
  const { name, email, message } = trimDraft(draft);
  const signature = [name, email].filter(Boolean).join('\n');
  const body = [message, signature].filter(Boolean).join('\n\n').replace(/\r?\n/g, '\r\n');
  return `mailto:${to}?subject=${encodeURIComponent(subjectLine(draft))}&body=${encodeURIComponent(body)}`;
}
