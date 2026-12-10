import {
  countMonths,
  formatPeriod,
  InvalidPeriodError,
  mergeRanges,
  monthsToYears,
  parseMonthStamp,
  resolvePeriod,
  yearsTouched,
} from './period';

describe('period', () => {
  const now = new Date(2026, 10, 26);

  it('parses a year as January when starting and December when ending', () => {
    expect(parseMonthStamp('2021', 'start')).toBe(2021 * 12);
    expect(parseMonthStamp('2021', 'end')).toBe(2021 * 12 + 11);
  });

  it('parses year-month stamps', () => {
    expect(parseMonthStamp('2021-03', 'start')).toBe(2021 * 12 + 2);
  });

  it('rejects malformed stamps and impossible months', () => {
    expect(() => parseMonthStamp('21', 'start')).toThrow(InvalidPeriodError);
    expect(() => parseMonthStamp('2021-13', 'start')).toThrow(InvalidPeriodError);
  });

  it('resolves ongoing periods to the current month', () => {
    expect(resolvePeriod({ start: '2026-01' }, now)).toEqual({ from: 2026 * 12, to: 2026 * 12 + 10 });
  });

  it('rejects periods that end before they start', () => {
    expect(() => resolvePeriod({ start: '2022', end: '2021' }, now)).toThrow(InvalidPeriodError);
  });

  it('merges overlapping and touching ranges', () => {
    const merged = mergeRanges([
      { from: 10, to: 20 },
      { from: 15, to: 30 },
      { from: 31, to: 35 },
      { from: 50, to: 60 },
    ]);
    expect(merged).toEqual([
      { from: 10, to: 35 },
      { from: 50, to: 60 },
    ]);
    expect(countMonths(merged)).toBe(26 + 11);
  });

  it('lists every year a range touches', () => {
    expect(yearsTouched([resolvePeriod({ start: '2019-11', end: '2021-02' }, now)])).toEqual([2019, 2020, 2021]);
  });

  it('converts months to years with one decimal', () => {
    expect(monthsToYears(30)).toBe(2.5);
    expect(monthsToYears(13)).toBe(1.1);
  });

  it('formats periods for display', () => {
    expect(formatPeriod({ start: '2024' })).toBe('2024 → present');
    expect(formatPeriod({ start: '2020-02', end: '2022-02' })).toBe('2020-02 → 2022-02');
  });
});
