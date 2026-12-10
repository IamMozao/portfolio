export type KeyPlatform = 'mac' | 'other';

export interface KeyChord {
  readonly key: string;
  readonly mod: boolean;
  readonly shift: boolean;
  readonly alt: boolean;
}

export interface KeyEventLike {
  readonly key: string;
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  readonly altKey: boolean;
}

const CODES: Readonly<Record<string, string>> = {
  '`': 'Backquote',
  ',': 'Comma',
  '.': 'Period',
  '/': 'Slash',
  ';': 'Semicolon',
};

export function parseChord(definition: string): KeyChord {
  const parts = definition.split('+').map((part) => part.trim());
  const key = parts.pop();
  if (!key) {
    throw new Error(`Invalid key chord "${definition}"`);
  }
  const modifiers = new Set(parts.map((part) => part.toLowerCase()));
  return {
    key: key.toLowerCase(),
    mod: modifiers.has('mod'),
    shift: modifiers.has('shift'),
    alt: modifiers.has('alt'),
  };
}

export function matchesChord(chord: KeyChord, event: KeyEventLike, platform: KeyPlatform): boolean {
  const modPressed = platform === 'mac' ? event.metaKey : event.ctrlKey;
  const otherModPressed = platform === 'mac' ? event.ctrlKey : event.metaKey;
  if (modPressed !== chord.mod || otherModPressed || event.shiftKey !== chord.shift || event.altKey !== chord.alt) {
    return false;
  }
  const code = CODES[chord.key];
  if (code !== undefined && event.code === code) {
    return true;
  }
  if (chord.key.length === 1 && /[a-z]/.test(chord.key) && event.code === `Key${chord.key.toUpperCase()}`) {
    return true;
  }
  if (/^\d$/.test(chord.key) && event.code === `Digit${chord.key}`) {
    return true;
  }
  return event.key.toLowerCase() === chord.key;
}

const MAC_SYMBOLS: Readonly<Record<string, string>> = { mod: '⌘', shift: '⇧', alt: '⌥' };
const PC_LABELS: Readonly<Record<string, string>> = { mod: 'Ctrl', shift: 'Shift', alt: 'Alt' };

export function formatChord(chord: KeyChord, platform: KeyPlatform): string[] {
  const labels = platform === 'mac' ? MAC_SYMBOLS : PC_LABELS;
  const parts: string[] = [];
  if (chord.mod) {
    parts.push(labels['mod'] ?? 'Mod');
  }
  if (chord.shift) {
    parts.push(labels['shift'] ?? 'Shift');
  }
  if (chord.alt) {
    parts.push(labels['alt'] ?? 'Alt');
  }
  parts.push(chord.key.length === 1 ? chord.key.toUpperCase() : chord.key.charAt(0).toUpperCase() + chord.key.slice(1));
  return parts;
}

export const worksWhileTyping = (chord: KeyChord): boolean => chord.mod || chord.alt || /^f\d{1,2}$/.test(chord.key);
