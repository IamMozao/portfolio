import {
  EMPTY_EMAIL_DRAFT,
  type EmailDraft,
  findEmailIssues,
  isReadyToSend,
  mailtoUrl,
  subjectLine,
} from './email-draft';

const draft: EmailDraft = {
  name: 'Ada Lovelace',
  email: 'ada@analytical.engine',
  subject: 'A new project',
  message: 'Hi Murilo,\nare you free in March?',
};

describe('email draft', () => {
  it('needs a name, an address and a message, but not a subject', () => {
    expect(findEmailIssues(EMPTY_EMAIL_DRAFT)).toEqual({ name: 'required', email: 'required', message: 'required' });
    expect(isReadyToSend({ ...draft, subject: '' })).toBe(true);
  });

  it('treats blank text as missing', () => {
    expect(findEmailIssues({ ...draft, name: '  ', message: '\n \n' })).toEqual({
      name: 'required',
      message: 'required',
    });
  });

  it.each(['ada', 'ada@', 'ada@engine', 'ada@engine.', 'a da@engine.com', 'ada@x.com, bob@x.com'])(
    'rejects %s as a return address',
    (email) => {
      expect(findEmailIssues({ ...draft, email })).toEqual({ email: 'invalid' });
    },
  );

  it.each(['ada@engine.com', ' ada@engine.com ', 'ada.l+work@mail.engine.co.uk', 'zażółć@przykład.pl'])(
    'accepts %s as a return address',
    (email) => {
      expect(findEmailIssues({ ...draft, email })).toEqual({});
    },
  );

  it('writes a subject when there is none', () => {
    expect(subjectLine(draft)).toBe('A new project');
    expect(subjectLine({ ...draft, subject: ' ' })).toBe('Portfolio: message from Ada Lovelace');
    expect(subjectLine(EMPTY_EMAIL_DRAFT)).toBe('Portfolio: new message');
  });

  it('carries the whole draft over to an email app', () => {
    const url = new URL(mailtoUrl('me@real.dev', { ...draft, subject: 'Design & build?' }));
    expect(url.pathname).toBe('me@real.dev');
    expect(url.searchParams.get('subject')).toBe('Design & build?');
    expect(url.searchParams.get('body')).toBe(
      'Hi Murilo,\r\nare you free in March?\r\n\r\nAda Lovelace\r\nada@analytical.engine',
    );
  });
});
