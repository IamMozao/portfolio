export interface ParsedCommand {
  readonly name: string;
  readonly args: readonly string[];
  readonly flags: Readonly<Record<string, string | true>>;
  readonly raw: string;
}

export class CommandLineSyntaxError extends Error {
  override readonly name = 'CommandLineSyntaxError';
}

type Token = { readonly type: 'word'; readonly value: string } | { readonly type: 'and' };

export function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let current = '';
  let hasWord = false;
  let quote: '"' | "'" | null = null;

  const flush = (): void => {
    if (hasWord) {
      tokens.push({ type: 'word', value: current });
    }
    current = '';
    hasWord = false;
  };

  for (let index = 0; index < input.length; index++) {
    const char = input.charAt(index);

    if (quote) {
      if (char === quote) {
        quote = null;
      } else if (char === '\\' && quote === '"' && index + 1 < input.length) {
        current += input.charAt(++index);
      } else {
        current += char;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      hasWord = true;
    } else if (char === '\\' && index + 1 < input.length) {
      current += input.charAt(++index);
      hasWord = true;
    } else if (/\s/.test(char)) {
      flush();
    } else if (char === '&' && input.charAt(index + 1) === '&') {
      flush();
      tokens.push({ type: 'and' });
      index++;
    } else {
      current += char;
      hasWord = true;
    }
  }

  if (quote) {
    throw new CommandLineSyntaxError(`unexpected end of input: missing closing ${quote}`);
  }
  flush();
  return tokens;
}

function toCommand(words: readonly string[], raw: string): ParsedCommand {
  const [name = '', ...rest] = words;
  const args: string[] = [];
  const flags: Record<string, string | true> = {};
  let flagsEnded = false;

  for (const word of rest) {
    if (flagsEnded || word === '-' || /^-\d/.test(word) || !word.startsWith('-')) {
      args.push(word);
    } else if (word === '--') {
      flagsEnded = true;
    } else if (word.startsWith('--')) {
      const [key = '', ...value] = word.slice(2).split('=');
      flags[key] = value.length > 0 ? value.join('=') : true;
    } else {
      for (const short of word.slice(1)) {
        flags[short] = true;
      }
    }
  }
  return { name: name.toLowerCase(), args, flags, raw };
}

export function parseCommandLine(input: string): ParsedCommand[] {
  const tokens = tokenize(input);
  const commands: ParsedCommand[] = [];
  let words: string[] = [];

  const push = (): void => {
    if (words.length > 0) {
      commands.push(toCommand(words, words.join(' ')));
    }
    words = [];
  };

  for (const token of tokens) {
    if (token.type === 'and') {
      if (words.length === 0) {
        throw new CommandLineSyntaxError("syntax error near unexpected token '&&'");
      }
      push();
    } else {
      words.push(token.value);
    }
  }
  if (tokens.at(-1)?.type === 'and') {
    throw new CommandLineSyntaxError("syntax error: unexpected end of input after '&&'");
  }
  push();
  return commands;
}

export function flag(command: ParsedCommand, ...names: string[]): string | true | undefined {
  for (const name of names) {
    const value = command.flags[name];
    if (value !== undefined) {
      return value;
    }
  }
  return undefined;
}

export function splitForCompletion(input: string): { head: string; current: string; position: number } {
  const lastSpace = input.lastIndexOf(' ');
  const head = input.slice(0, lastSpace + 1);
  const words = head.trim().length === 0 ? [] : head.trim().split(/\s+/);
  return { head, current: input.slice(lastSpace + 1), position: words.length };
}

export function commonPrefix(values: readonly string[]): string {
  const [first, ...rest] = values;
  if (first === undefined) {
    return '';
  }
  let prefix = first;
  for (const value of rest) {
    while (!value.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}
