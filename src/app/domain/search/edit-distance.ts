const segmenter = new Intl.Segmenter();

const graphemes = (value: string): string[] =>
  Array.from(segmenter.segment(value.toLowerCase()), ({ segment }) => segment);

export function editDistance(from: string, to: string): number {
  const source = graphemes(from);
  const target = graphemes(to);
  const width = target.length + 1;
  const table = new Array<number>((source.length + 1) * width).fill(0);
  const at = (row: number, column: number): number => table[row * width + column] ?? 0;

  for (let row = 0; row <= source.length; row++) {
    for (let column = 0; column <= target.length; column++) {
      if (row === 0 || column === 0) {
        table[row * width + column] = row + column;
        continue;
      }
      const substitution = source[row - 1] === target[column - 1] ? 0 : 1;
      let best = Math.min(at(row - 1, column) + 1, at(row, column - 1) + 1, at(row - 1, column - 1) + substitution);
      const swapped =
        row > 1 && column > 1 && source[row - 1] === target[column - 2] && source[row - 2] === target[column - 1];
      if (swapped) {
        best = Math.min(best, at(row - 2, column - 2) + 1);
      }
      table[row * width + column] = best;
    }
  }
  return at(source.length, target.length);
}

export function closestMatch<T>(
  items: readonly T[],
  query: string,
  keys: (item: T) => readonly string[],
): T | undefined {
  const needle = query.trim();
  if (needle.length === 0) {
    return undefined;
  }
  const tolerance = Math.max(1, Math.floor(needle.length / 3));
  let best: { readonly item: T; readonly distance: number } | undefined;
  for (const item of items) {
    for (const key of keys(item)) {
      const distance = editDistance(needle, key);
      if (distance <= tolerance && (!best || distance < best.distance)) {
        best = { item, distance };
      }
    }
  }
  return best?.item;
}
