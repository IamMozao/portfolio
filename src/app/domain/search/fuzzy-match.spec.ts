import { fuzzyMatch, highlightSegments, rankByFuzzy } from './fuzzy-match';

describe('fuzzyMatch', () => {
  it('matches characters in order, case-insensitively', () => {
    expect(fuzzyMatch('ang', 'Angular')?.indexes).toEqual([0, 1, 2]);
    expect(fuzzyMatch('ngr', 'NgRx')).not.toBeNull();
    expect(fuzzyMatch('xyz', 'Angular')).toBeNull();
  });

  it('treats an empty query as a neutral match', () => {
    expect(fuzzyMatch('   ', 'anything')).toEqual({ score: 0, indexes: [] });
  });

  it('prefers prefixes, word starts and consecutive characters', () => {
    const prefix = fuzzyMatch('pro', 'projects.page.mz')!.score;
    const scattered = fuzzyMatch('pro', 'open playground room')!.score;
    expect(prefix).toBeGreaterThan(scattered);
  });

  it('ranks items and keeps highlight indexes on the label', () => {
    const items = [
      { label: 'Open Settings', aliases: ['preferences'] },
      { label: 'Open Projects', aliases: [] },
      { label: 'Toggle Terminal', aliases: ['console'] },
    ];
    const ranked = rankByFuzzy(items, 'proj', (item) => [item.label, ...item.aliases]);
    expect(ranked[0]?.item.label).toBe('Open Projects');
    expect(ranked).toHaveLength(1);

    const byAlias = rankByFuzzy(items, 'console', (item) => [item.label, ...item.aliases]);
    expect(byAlias[0]?.item.label).toBe('Toggle Terminal');
  });

  it('splits labels into highlighted segments', () => {
    expect(highlightSegments('Angular', [0, 1, 2])).toEqual([
      { text: 'Ang', match: true },
      { text: 'ular', match: false },
    ]);
  });
});
