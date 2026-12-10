export interface FuzzyMatch {
  readonly score: number;
  readonly indexes: readonly number[];
}

const WORD_SEPARATOR = /[\s\-_./:@]/;

const isWordStart = (target: string, index: number): boolean => {
  if (index === 0) {
    return true;
  }
  const previous = target.charAt(index - 1);
  const current = target.charAt(index);
  return WORD_SEPARATOR.test(previous) || (previous === previous.toLowerCase() && current !== current.toLowerCase());
};

export function fuzzyMatch(query: string, target: string): FuzzyMatch | null {
  const needle = query.trim().toLowerCase();
  if (needle.length === 0) {
    return { score: 0, indexes: [] };
  }
  const haystack = target.toLowerCase();
  const indexes: number[] = [];
  let score = 0;
  let cursor = 0;
  let previousIndex = -2;

  for (const char of needle) {
    if (char === ' ') {
      continue;
    }
    const index = haystack.indexOf(char, cursor);
    if (index === -1) {
      return null;
    }
    score += 1;
    if (index === previousIndex + 1) {
      score += 5;
    }
    if (isWordStart(target, index)) {
      score += 8;
    }
    if (index === 0) {
      score += 10;
    }
    score -= Math.min(index - cursor, 5) * 0.5;
    indexes.push(index);
    previousIndex = index;
    cursor = index + 1;
  }

  if (haystack.includes(needle)) {
    score += 20;
  }
  if (haystack.startsWith(needle)) {
    score += 15;
  }
  if (haystack === needle) {
    score += 30;
  }
  return { score, indexes };
}

export interface Ranked<T> {
  readonly item: T;
  readonly score: number;
  readonly indexes: readonly number[];
}

export function rankByFuzzy<T>(
  items: readonly T[],
  query: string,
  keys: (item: T) => readonly string[],
  limit = 50,
): Ranked<T>[] {
  const ranked: Ranked<T>[] = [];
  for (const item of items) {
    const [label = '', ...aliases] = keys(item);
    const labelMatch = fuzzyMatch(query, label);
    const aliasScore = Math.max(-Infinity, ...aliases.map((alias) => fuzzyMatch(query, alias)?.score ?? -Infinity));
    const score = Math.max(labelMatch?.score ?? -Infinity, aliasScore - 1);
    if (score === -Infinity) {
      continue;
    }
    ranked.push({ item, score, indexes: labelMatch?.indexes ?? [] });
  }
  return ranked.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function highlightSegments(label: string, indexes: readonly number[]): { text: string; match: boolean }[] {
  const marked = new Set(indexes);
  const segments: { text: string; match: boolean }[] = [];
  for (let index = 0; index < label.length; index++) {
    const match = marked.has(index);
    const last = segments.at(-1);
    if (last?.match === match) {
      segments[segments.length - 1] = { text: last.text + label.charAt(index), match };
    } else {
      segments.push({ text: label.charAt(index), match });
    }
  }
  return segments;
}
