import { formatChord, type KeyEventLike, matchesChord, parseChord, worksWhileTyping } from './key-chord';

const event = (overrides: Partial<KeyEventLike>): KeyEventLike => ({
  key: '',
  code: '',
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  ...overrides,
});

describe('key chords', () => {
  it('parses definitions', () => {
    expect(parseChord('Mod+Shift+P')).toEqual({ key: 'p', mod: true, shift: true, alt: false });
    expect(parseChord('F1')).toEqual({ key: 'f1', mod: false, shift: false, alt: false });
  });

  it('maps Mod to Ctrl on Windows/Linux and Cmd on macOS', () => {
    const chord = parseChord('Mod+K');
    expect(matchesChord(chord, event({ key: 'k', code: 'KeyK', ctrlKey: true }), 'other')).toBe(true);
    expect(matchesChord(chord, event({ key: 'k', code: 'KeyK', metaKey: true }), 'mac')).toBe(true);
    expect(matchesChord(chord, event({ key: 'k', code: 'KeyK', ctrlKey: true }), 'mac')).toBe(false);
  });

  it('requires exact modifiers', () => {
    const chord = parseChord('Mod+K');
    expect(matchesChord(chord, event({ key: 'K', code: 'KeyK', ctrlKey: true, shiftKey: true }), 'other')).toBe(false);
  });

  it('matches symbols by physical key', () => {
    const chord = parseChord('Mod+`');
    expect(matchesChord(chord, event({ key: 'Dead', code: 'Backquote', ctrlKey: true }), 'other')).toBe(true);
  });

  it('formats chords per platform', () => {
    expect(formatChord(parseChord('Mod+Shift+P'), 'other')).toEqual(['Ctrl', 'Shift', 'P']);
    expect(formatChord(parseChord('Mod+,'), 'mac')).toEqual(['⌘', ',']);
    expect(formatChord(parseChord('F1'), 'other')).toEqual(['F1']);
  });

  it('knows which chords may fire while typing', () => {
    expect(worksWhileTyping(parseChord('Mod+K'))).toBe(true);
    expect(worksWhileTyping(parseChord('F1'))).toBe(true);
    expect(worksWhileTyping(parseChord('?'))).toBe(false);
  });
});
