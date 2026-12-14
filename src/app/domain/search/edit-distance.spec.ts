import { closestMatch, editDistance } from './edit-distance';

interface Candidate {
  readonly name: string;
  readonly aliases: readonly string[];
}

const COMMANDS: readonly Candidate[] = [
  { name: 'help', aliases: ['man'] },
  { name: 'history', aliases: [] },
  { name: 'clear', aliases: ['cls'] },
];

const keys = (command: Candidate): readonly string[] => [command.name, ...command.aliases];

describe('editDistance', () => {
  it('counts insertions, deletions and substitutions', () => {
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('', 'abc')).toBe(3);
    expect(editDistance('same', 'same')).toBe(0);
  });

  it('counts two swapped neighbouring letters as a single typo', () => {
    expect(editDistance('hlep', 'help')).toBe(1);
    expect(editDistance('claer', 'clear')).toBe(1);
  });

  it('ignores case', () => {
    expect(editDistance('LS', 'ls')).toBe(0);
  });
});

describe('closestMatch', () => {
  it('suggests the nearest candidate within the typo tolerance', () => {
    expect(closestMatch(COMMANDS, 'hlep', keys)?.name).toBe('help');
    expect(closestMatch(COMMANDS, 'histroy', keys)?.name).toBe('history');
    expect(closestMatch(COMMANDS, 'clsa', keys)?.name).toBe('clear');
  });

  it('stays quiet when nothing is close enough', () => {
    expect(closestMatch(COMMANDS, 'kubectl', keys)).toBeUndefined();
    expect(closestMatch(COMMANDS, '   ', keys)).toBeUndefined();
  });
});
