export interface Period {
  readonly start: string;
  readonly end?: string;
}

export interface MonthRange {
  readonly from: number;
  readonly to: number;
}

const MONTH_STAMP = /^(\d{4})(?:-(\d{2}))?$/;

export class InvalidPeriodError extends Error {
  override readonly name = 'InvalidPeriodError';
}

export function parseMonthStamp(stamp: string, edge: 'start' | 'end'): number {
  const match = MONTH_STAMP.exec(stamp.trim());
  const yearText = match?.[1];
  if (!match || yearText === undefined) {
    throw new InvalidPeriodError(`Invalid month stamp "${stamp}". Expected YYYY or YYYY-MM.`);
  }
  const monthText = match[2];
  const month = monthText === undefined ? (edge === 'start' ? 1 : 12) : Number(monthText);
  if (month < 1 || month > 12) {
    throw new InvalidPeriodError(`Invalid month in "${stamp}".`);
  }
  return Number(yearText) * 12 + (month - 1);
}

export const monthIndexOf = (date: Date): number => date.getFullYear() * 12 + date.getMonth();

export const yearOfMonthIndex = (monthIndex: number): number => Math.floor(monthIndex / 12);

export function resolvePeriod(period: Period, now: Date): MonthRange {
  const from = parseMonthStamp(period.start, 'start');
  const to = period.end === undefined ? monthIndexOf(now) : parseMonthStamp(period.end, 'end');
  if (to < from) {
    throw new InvalidPeriodError(`Period ends (${period.end ?? 'now'}) before it starts (${period.start}).`);
  }
  return { from, to };
}

export function mergeRanges(ranges: readonly MonthRange[]): MonthRange[] {
  const sorted = [...ranges].sort((a, b) => a.from - b.from || a.to - b.to);
  const merged: MonthRange[] = [];
  for (const range of sorted) {
    const last = merged.at(-1);
    if (last && range.from <= last.to + 1) {
      merged[merged.length - 1] = { from: last.from, to: Math.max(last.to, range.to) };
    } else {
      merged.push(range);
    }
  }
  return merged;
}

export const countMonths = (ranges: readonly MonthRange[]): number =>
  ranges.reduce((total, range) => total + (range.to - range.from + 1), 0);

export function yearsTouched(ranges: readonly MonthRange[]): number[] {
  const years = new Set<number>();
  for (const range of ranges) {
    for (let year = yearOfMonthIndex(range.from); year <= yearOfMonthIndex(range.to); year++) {
      years.add(year);
    }
  }
  return [...years].sort((a, b) => a - b);
}

export const monthsToYears = (months: number): number => Math.round((months / 12) * 10) / 10;

export const isOngoing = (period: Period): boolean => period.end === undefined;

export function formatPeriod(period: Period, presentLabel = 'present'): string {
  return `${period.start} → ${period.end ?? presentLabel}`;
}
