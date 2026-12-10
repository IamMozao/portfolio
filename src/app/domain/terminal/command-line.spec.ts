import {
  CommandLineSyntaxError,
  commonPrefix,
  flag,
  parseCommandLine,
  splitForCompletion,
  tokenize,
} from './command-line';

describe('command line', () => {
  it('tokenizes words, quotes and escapes', () => {
    expect(tokenize(`echo "hello world" 'it''s' a\\ b`)).toEqual([
      { type: 'word', value: 'echo' },
      { type: 'word', value: 'hello world' },
      { type: 'word', value: 'its' },
      { type: 'word', value: 'a b' },
    ]);
  });

  it('keeps empty quoted strings as arguments', () => {
    expect(parseCommandLine(`echo ""`)[0]?.args).toEqual(['']);
  });

  it('parses long, valued and short flags', () => {
    const [command] = parseCommandLine('projects --tech=angular --verbose -la 2021 -- --not-a-flag');
    expect(command?.name).toBe('projects');
    expect(command?.flags).toEqual({ tech: 'angular', verbose: true, l: true, a: true });
    expect(command?.args).toEqual(['2021', '--not-a-flag']);
  });

  it('treats negative numbers as arguments', () => {
    expect(parseCommandLine('echo -1')[0]?.args).toEqual(['-1']);
  });

  it('lower-cases the command name only', () => {
    expect(parseCommandLine('OPEN About')[0]).toMatchObject({ name: 'open', args: ['About'] });
  });

  it('chains commands with &&', () => {
    expect(parseCommandLine('cd projects && ls').map((command) => command.name)).toEqual(['cd', 'ls']);
    expect(parseCommandLine('echo "a && b"')[0]?.args).toEqual(['a && b']);
  });

  it('reports syntax errors', () => {
    expect(() => parseCommandLine('echo "oops')).toThrow(CommandLineSyntaxError);
    expect(() => parseCommandLine('&& ls')).toThrow(CommandLineSyntaxError);
    expect(() => parseCommandLine('ls &&')).toThrow(CommandLineSyntaxError);
  });

  it('reads flags by any of their names', () => {
    const [command] = parseCommandLine('ls -a');
    expect(flag(command!, 'all', 'a')).toBe(true);
    expect(flag(command!, 'long', 'l')).toBeUndefined();
  });

  it('splits input for completion', () => {
    expect(splitForCompletion('cd proj')).toEqual({ head: 'cd ', current: 'proj', position: 1 });
    expect(splitForCompletion('he')).toEqual({ head: '', current: 'he', position: 0 });
  });

  it('finds the longest common prefix', () => {
    expect(commonPrefix(['projects/', 'profile.json'])).toBe('pro');
    expect(commonPrefix([])).toBe('');
  });
});
