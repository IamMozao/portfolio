export type TokenKind =
  | 'keyword'
  | 'storage'
  | 'class'
  | 'class-name'
  | 'function'
  | 'property'
  | 'string'
  | 'number'
  | 'comment'
  | 'module'
  | 'punctuation'
  | 'plain';

export interface CodeLink {
  readonly label: string;
  readonly commands?: readonly string[];
  readonly fragment?: string;
  readonly href?: string;
}

export interface CodeToken {
  readonly kind: TokenKind;
  readonly text: string;
  readonly link?: CodeLink;
}

export interface CodeLine {
  readonly indent: number;
  readonly tokens: readonly CodeToken[];
  readonly anchor?: string;
}

export class CodeLineBuilder {
  private readonly tokens: CodeToken[] = [];
  private anchorId: string | undefined;

  constructor(private readonly indent: number) {}

  private push(kind: TokenKind, text: string, link?: CodeLink): this {
    this.tokens.push(link ? { kind, text, link } : { kind, text });
    return this;
  }

  keyword(text: string): this {
    return this.push('keyword', text);
  }
  storage(text: string): this {
    return this.push('storage', text);
  }
  cls(text: string): this {
    return this.push('class', text);
  }
  type(text: string): this {
    return this.push('class-name', text);
  }
  fn(text: string): this {
    return this.push('function', text);
  }
  prop(text: string): this {
    return this.push('property', text);
  }
  str(value: string, link?: CodeLink): this {
    return this.push('string', quote(value), link);
  }
  module(path: string): this {
    return this.push('module', quote(path));
  }
  literal(text: string): this {
    return this.push('string', text);
  }
  num(value: number): this {
    return this.push('number', String(value));
  }
  comment(text: string): this {
    return this.push('comment', text);
  }
  punct(text: string): this {
    return this.push('punctuation', text);
  }
  text(text: string): this {
    return this.push('plain', text);
  }
  sp(): this {
    return this.push('plain', ' ');
  }
  anchor(id: string): this {
    this.anchorId = id;
    return this;
  }

  stringArray(items: readonly { value: string; link?: CodeLink }[]): this {
    this.punct('[');
    items.forEach((item, index) => {
      this.str(item.value, item.link);
      if (index < items.length - 1) {
        this.punct(', ');
      }
    });
    return this.punct(']');
  }

  build(): CodeLine {
    return this.anchorId === undefined
      ? { indent: this.indent, tokens: [...this.tokens] }
      : { indent: this.indent, tokens: [...this.tokens], anchor: this.anchorId };
  }
}

export const line = (indent = 0): CodeLineBuilder => new CodeLineBuilder(indent);

export const blank = (): CodeLine => ({ indent: 0, tokens: [] });

export const quote = (value: string): string => `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;

export function toIdentifier(id: string): string {
  const camel = id
    .toLowerCase()
    .replace(/[^a-z0-9]+(.)?/g, (_match: string, next: string | undefined) => (next ? next.toUpperCase() : ''));
  return /^[a-z_$]/i.test(camel) ? camel : `_${camel}`;
}

export const lineText = (codeLine: CodeLine): string =>
  '  '.repeat(codeLine.indent) + codeLine.tokens.map((token) => token.text).join('');
