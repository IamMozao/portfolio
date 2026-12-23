import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { providePortfolioData } from '@data/portfolio.repository';
import { provideTerminal } from './provide-terminal';
import type { TerminalLine } from './terminal.model';
import { TerminalStore } from './terminal.store';

const texts = (lines: readonly TerminalLine[]): string[] =>
  lines.flatMap((line) => ('text' in line ? [line.text] : line.kind === 'prompt' ? [line.input] : []));

describe('TerminalStore', () => {
  let terminal: TerminalStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', children: [] }]), providePortfolioData(), provideTerminal()],
    });
    terminal = TestBed.inject(TerminalStore);
    terminal.clear();
  });

  it('runs chained commands and keeps a working directory', async () => {
    await terminal.run('cd projects && pwd');
    expect(texts(terminal.lines())).toContain('/home/murilo/projects');
    expect(terminal.prompt()).toBe('murilo@portfolio:~/projects$');
  });

  it('stops a chain at the first failing command', async () => {
    await terminal.run('cd nowhere && pwd');
    expect(texts(terminal.lines()).some((text) => text.includes('No such file or directory'))).toBe(true);
    expect(texts(terminal.lines())).not.toContain('/home/murilo');
  });

  it('suggests the closest command on typos', async () => {
    await terminal.run('hlep');
    expect(texts(terminal.lines())).toContain('command not found: hlep');
    expect(texts(terminal.lines())).toContain('Did you mean `help`?');
  });

  it('records history without consecutive duplicates', async () => {
    await terminal.run('whoami');
    await terminal.run('whoami');
    await terminal.run('date');
    expect(terminal.history()).toEqual(['whoami', 'date']);
  });

  it('completes commands, then paths', () => {
    expect(terminal.complete('whoa').value).toBe('whoami ');
    expect(terminal.complete('cd proj').value).toBe('cd projects/');
    expect(terminal.complete('t').options.length).toBeGreaterThan(1);
  });

  it('hides easter eggs from completion but still runs them', async () => {
    expect(terminal.complete('sud').options).toEqual([]);
    await terminal.run('sudo make me a sandwich');
    expect(texts(terminal.lines()).some((text) => text.includes('sudoers'))).toBe(true);
  });

  it('navigates with open', async () => {
    const router = TestBed.inject(Router);
    await terminal.run('open angular');
    expect(router.url).toBe('/technologies/angular');
  });

  it('opens the email page from its file name', async () => {
    const router = TestBed.inject(Router);
    await terminal.run('open email.page.mz');
    expect(router.url).toBe('/contact');
  });

  it('reports syntax errors instead of throwing', async () => {
    await terminal.run('echo "unterminated');
    expect(texts(terminal.lines()).some((text) => text.startsWith('bash:'))).toBe(true);
  });
});
