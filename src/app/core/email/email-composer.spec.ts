import { TestBed } from '@angular/core/testing';
import { PROFILE } from '@data/content/profile.content';
import { providePortfolioData } from '@data/portfolio.repository';
import { ProblemsStore } from '../errors/problems.store';
import { WINDOW } from '../platform/platform';
import { EmailComposer } from './email-composer';
import { EMAIL_ACCESS_KEY } from './email.config';

const reply = (status: number, body: unknown): Response => new Response(JSON.stringify(body), { status });

describe('EmailComposer', () => {
  const fetch = vi.fn<typeof globalThis.fetch>();
  const open = vi.fn<typeof window.open>();

  const compose = (accessKey: string): EmailComposer => {
    TestBed.configureTestingModule({
      providers: [
        providePortfolioData(),
        { provide: EMAIL_ACCESS_KEY, useValue: accessKey },
        { provide: WINDOW, useValue: { fetch, open } },
      ],
    });
    const composer = TestBed.inject(EmailComposer);
    composer.write('name', ' Ada ');
    composer.write('email', 'ada@engine.com');
    composer.write('message', 'Hello!');
    return composer;
  };

  beforeEach(() => {
    fetch.mockReset();
    open.mockReset();
  });

  it('posts the draft with the visitor as the return address', async () => {
    fetch.mockResolvedValue(reply(200, { success: true }));
    const composer = compose('key');
    await composer.send();

    expect(composer.status()).toBe('sent');
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe('https://api.web3forms.com/submit');
    expect(JSON.parse(init?.body as string)).toEqual({
      access_key: 'key',
      from_name: 'Ada',
      subject: 'Portfolio: message from Ada',
      name: 'Ada',
      email: 'ada@engine.com',
      message: 'Hello!',
      botcheck: false,
    });
  });

  it.each([
    ['a refusal', () => Promise.resolve(reply(400, { success: false }))],
    ['an unexpected answer', () => Promise.resolve(reply(200, { success: false }))],
    ['a page instead of JSON', () => Promise.resolve(new Response('<html>', { status: 200 }))],
    ['a network failure', () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('keeps the text after %s', async (_case, answer) => {
    fetch.mockImplementation(answer);
    const composer = compose('key');
    await composer.send();

    expect(composer.status()).toBe('failed');
    expect(composer.draft().message).toBe('Hello!');
    expect(TestBed.inject(ProblemsStore).count()).toBe(1);
  });

  it('clears the warning once a retry goes through', async () => {
    fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    fetch.mockResolvedValueOnce(reply(200, { success: true }));
    const composer = compose('key');
    await composer.send();
    await composer.send();

    expect(composer.status()).toBe('sent');
    expect(TestBed.inject(ProblemsStore).count()).toBe(0);
  });

  it('never sends an incomplete draft, or the same one twice', async () => {
    let answer: (response: Response) => void = () => undefined;
    fetch.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const composer = compose('key');

    composer.write('email', 'ada');
    await composer.send();
    expect(fetch).not.toHaveBeenCalled();

    composer.write('email', 'ada@engine.com');
    const first = composer.send();
    await composer.send();
    expect(composer.status()).toBe('sending');
    answer(reply(200, { success: true }));
    await first;
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('opens the email app while there is no access key', async () => {
    const composer = compose('');
    await composer.send();

    expect(fetch).not.toHaveBeenCalled();
    expect(open).toHaveBeenCalledWith(expect.stringContaining(`mailto:${PROFILE.contact.email ?? ''}?`), '_self');
    expect(composer.status()).toBe('editing');
  });
});
