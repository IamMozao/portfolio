import { type ComponentFixture, TestBed } from '@angular/core/testing';
import { EMAIL_ACCESS_KEY } from '@core/email/email.config';
import { WINDOW } from '@core/platform/platform';
import { PROFILE } from '@data/content/profile.content';
import { providePortfolioData } from '@data/portfolio.repository';
import ContactPage from './contact.page';

describe('ContactPage', () => {
  const fetch = vi.fn<typeof globalThis.fetch>();
  let fixture: ComponentFixture<ContactPage>;
  let element: HTMLElement;

  const control = (name: string): HTMLInputElement => element.querySelector<HTMLInputElement>(`[name="${name}"]`)!;

  const type = async (values: Readonly<Record<string, string>>): Promise<void> => {
    for (const [name, value] of Object.entries(values)) {
      control(name).value = value;
      control(name).dispatchEvent(new Event('input'));
    }
    await fixture.whenStable();
  };

  const submit = async (): Promise<void> => {
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
  };

  beforeEach(async () => {
    localStorage.clear();
    fetch.mockReset();
    TestBed.configureTestingModule({
      providers: [
        providePortfolioData(),
        { provide: EMAIL_ACCESS_KEY, useValue: 'key' },
        { provide: WINDOW, useValue: { fetch, localStorage } },
      ],
    });
    fixture = TestBed.createComponent(ContactPage);
    element = fixture.nativeElement as HTMLElement;
    document.body.append(element);
    await fixture.whenStable();
  });

  it('is already addressed and asks for a name and a return address', () => {
    expect(element.querySelector('.recipient')?.textContent).toContain(PROFILE.name);
    expect(element.querySelector('.recipient')?.textContent).toContain(PROFILE.contact.email);
    expect(control('name').labels?.[0]?.textContent).toBe('Your name');
    expect(control('email').labels?.[0]?.textContent).toBe('Your email');
    expect(element.querySelectorAll('.error').length).toBe(0);
  });

  it('points at what is missing instead of sending', async () => {
    await type({ name: 'Ada', email: 'ada' });
    await submit();

    expect(fetch).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(control('email'));
    expect(control('name').getAttribute('aria-invalid')).toBe('false');
    expect(element.querySelector('#email-email-error')?.textContent).toContain("doesn't look right");
    expect(element.querySelector('#email-message-error')).not.toBeNull();
  });

  it('numbers the message like a file', async () => {
    await type({ message: Array.from({ length: 12 }, (_, index) => `line ${index}`).join('\n') });
    const numbers = [...element.querySelectorAll('.mirror .number')].map((number) => number.textContent);
    expect(numbers).toHaveLength(12);
    expect(numbers[0]).toBe('6');
  });

  it('sends, confirms and starts over', async () => {
    fetch.mockResolvedValue(new Response(JSON.stringify({ success: true })));
    await type({ name: 'Ada', email: 'ada@engine.com', message: 'Hello!' });
    await submit();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(element.querySelector('h1')?.textContent).toContain('Thanks, Ada!');
    });
    expect(element.textContent).toContain('ada@engine.com');

    element.querySelector<HTMLButtonElement>('.sent button')!.click();
    await fixture.whenStable();
    expect(control('message').value).toBe('');
  });

  it('keeps the text and offers the email app when sending fails', async () => {
    fetch.mockRejectedValue(new TypeError('Failed to fetch'));
    await type({ name: 'Ada', email: 'ada@engine.com', message: 'Hello!' });
    await submit();
    await vi.waitFor(async () => {
      await fixture.whenStable();
      expect(element.querySelector('.status a')?.getAttribute('href')).toContain('mailto:');
    });
    expect(control('message').value).toBe('Hello!');
  });
});
