import { InjectionToken, type Provider, type Signal, type Type } from '@angular/core';
import type { ParsedCommand } from '@domain/terminal/command-line';
import type { VirtualFileSystem } from '@domain/terminal/virtual-file-system';

export type Tone = 'default' | 'muted' | 'accent' | 'success' | 'warning' | 'error';

export interface ColumnItem {
  readonly text: string;
  readonly tone?: Tone;
  readonly route?: string;
}

export type TerminalLine =
  | { readonly kind: 'prompt'; readonly id: number; readonly cwd: string; readonly input: string }
  | { readonly kind: 'text'; readonly id: number; readonly text: string; readonly tone: Tone }
  | { readonly kind: 'pre'; readonly id: number; readonly text: string; readonly tone: Tone }
  | {
      readonly kind: 'link';
      readonly id: number;
      readonly label: string;
      readonly text: string;
      readonly url: string;
    }
  | { readonly kind: 'columns'; readonly id: number; readonly items: readonly ColumnItem[] }
  | {
      readonly kind: 'table';
      readonly id: number;
      readonly header: readonly string[];
      readonly rows: readonly (readonly ColumnItem[])[];
    }
  | {
      readonly kind: 'bar';
      readonly id: number;
      readonly label: string;
      readonly ratio: number;
      readonly caption: string;
      readonly color: string;
      readonly route: string;
    };

export const RENDERED_LINE_KINDS = [
  'prompt',
  'text',
  'pre',
  'link',
  'columns',
  'table',
  'bar',
] as const satisfies readonly TerminalLine['kind'][];
type UnrenderedKind = Exclude<TerminalLine['kind'], (typeof RENDERED_LINE_KINDS)[number]>;
export const EVERY_LINE_KIND_IS_RENDERED: [UnrenderedKind] extends [never] ? true : never = true;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

export type OutputLine = DistributiveOmit<TerminalLine, 'id'>;

export const text = (value: string, tone: Tone = 'default'): OutputLine => ({ kind: 'text', text: value, tone });
export const pre = (value: string, tone: Tone = 'default'): OutputLine => ({ kind: 'pre', text: value, tone });
export const error = (value: string): OutputLine => text(value, 'error');
export const link = (label: string, value: string, url: string): OutputLine => ({
  kind: 'link',
  label,
  text: value,
  url,
});

export const isExternal = (url: string): boolean => /^(https?:|mailto:)/.test(url);

export interface TerminalContext {
  readonly vfs: VirtualFileSystem;
  readonly cwd: Signal<string>;
  setCwd(absolutePath: string): void;
  print(...lines: OutputLine[]): void;
  clear(): void;
  history(): readonly string[];
  commands(): readonly TerminalCommand[];
  run(input: string): Promise<void>;
}

export type ExitCode = number | void;

export interface TerminalCommand {
  readonly name: string;
  readonly aliases?: readonly string[];
  readonly summary: string;
  readonly usage?: string;
  readonly hidden?: boolean;
  complete?(args: readonly string[], current: string, context: TerminalContext): readonly string[];
  run(command: ParsedCommand, context: TerminalContext): ExitCode | Promise<ExitCode>;
}

export const TERMINAL_COMMANDS = new InjectionToken<readonly TerminalCommand[]>('TERMINAL_COMMANDS');

export function provideTerminalCommands(...commands: Type<TerminalCommand>[]): Provider[] {
  return commands.map((command) => ({ provide: TERMINAL_COMMANDS, useClass: command, multi: true }));
}
