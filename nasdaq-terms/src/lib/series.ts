/**
 * 일별 종가 → 취임 기준 월 단위 시리즈.
 *
 * 정의
 *  · 기준값(0개월) = 취임일 직전 거래일 종가 → 지수 100
 *  · n개월(n ≥ 1) = 취임 후 n번째 달력 월의 마지막 거래일 종가 (1 = 취임한 1월 말, 12 = 그해 12월 말)
 *  · 두 임기 모두 1월 20일 취임이라 같은 n 은 같은 달력 위치다.
 *  · 아직 끝나지 않은 달(2기 최신)과 임기가 끝난 달(1기 2021년 1월)은 월말이 아니므로
 *    kind 를 partial / termEnd 로 따로 표시하고 x 를 월 중간에 둔다.
 */
import { dayOf, daysBetween, daysInMonth, lastWeekdayOfMonth, ymOf } from './dates.ts';
import type { DailyPoint, DailyRow, TermDef, TermPoint, TermSeries } from './types.ts';

/** 취임한 해 1월 = 1 */
export function monthIndex(term: TermDef, date: string): number {
  const y0 = Number(term.inauguration.slice(0, 4));
  return (Number(date.slice(0, 4)) - y0) * 12 + Number(date.slice(5, 7));
}

/** 임의의 날짜를 차트 x 좌표로 (급락 구간 표시용). 월말은 정확히 n 이 된다. */
export function xOfDate(term: TermDef, date: string): number {
  const n = monthIndex(term, date);
  const day = dayOf(date);
  const dim = daysInMonth(ymOf(date));
  if (n <= 0) return 0;
  if (n === 1) {
    const d0 = dayOf(term.inauguration) - 1; // 취임 전날을 0 으로
    return Math.max(0, (day - d0) / (dim - d0));
  }
  return n - 1 + day / dim;
}

export function buildTermSeries(rows: DailyRow[], term: TermDef): TermSeries {
  const before = rows.filter(([d]) => d < term.inauguration);
  if (before.length === 0) throw new Error(`${term.name}: 취임일 이전 거래일 데이터가 없습니다`);
  const [baseDate, baseClose] = before[before.length - 1];
  if (daysBetween(baseDate, term.inauguration) > 5) {
    throw new Error(`${term.name}: 기준일(${baseDate})이 취임일에서 너무 멉니다`);
  }
  const inTerm = rows.filter(([d]) => d >= term.inauguration && d < term.nextInauguration);
  if (inTerm.length === 0) throw new Error(`${term.name}: 임기 안 데이터가 없습니다`);

  const mk = (date: string, close: number) => ({
    date,
    close,
    index: (close / baseClose) * 100,
    cumRet: close / baseClose - 1,
    daysSince: daysBetween(term.inauguration, date),
  });

  const base: TermPoint = { ...mk(baseDate, baseClose), n: 0, x: 0, kind: 'base', periodRet: null, ym: ymOf(baseDate) };

  // 달력 월별 마지막 거래일
  const lastOfMonth = new Map<string, DailyRow>();
  for (const r of inTerm) lastOfMonth.set(ymOf(r[0]), r);
  const months = [...lastOfMonth.keys()].sort();
  const lastYm = months[months.length - 1];

  const points: TermPoint[] = [base];
  let lastCompleteN = 0;
  for (const ym of months) {
    const [date, close] = lastOfMonth.get(ym)!;
    const n = monthIndex(term, date);
    let kind: TermPoint['kind'] = 'monthEnd';
    if (ym === lastYm) {
      if (ymOf(term.nextInauguration) === ym) kind = 'termEnd'; // 임기가 이 달 중간에 끝남
      else if (date < lastWeekdayOfMonth(ym)) kind = 'partial'; // 아직 끝나지 않은 달
    }
    const prev = points[points.length - 1];
    const x = kind === 'monthEnd' ? n : n - 1 + dayOf(date) / daysInMonth(ym);
    points.push({ ...mk(date, close), n, x, kind, periodRet: close / prev.close - 1, ym });
    if (kind === 'monthEnd') lastCompleteN = n;
  }

  const daily: DailyPoint[] = [[baseDate, baseClose] as DailyRow, ...inTerm].map(([date, close]) => ({
    ...mk(date, close),
    x: date === baseDate ? 0 : xOfDate(term, date),
  }));

  return { term, base, points, daily, lastCompleteN, end: points[points.length - 1] };
}

/** 두 임기를 x 로 맞춘 차트용 행 */
export interface ChartRow {
  x: number;
  t1?: number;
  t2?: number;
  p1?: TermPoint;
  p2?: TermPoint;
}

export function mergeRows(s1: TermSeries, s2: TermSeries): ChartRow[] {
  const map = new Map<string, ChartRow>();
  const key = (x: number) => x.toFixed(4);
  for (const p of s1.points) {
    const r = map.get(key(p.x)) ?? { x: p.x };
    r.t1 = p.index; r.p1 = p; map.set(key(p.x), r);
  }
  for (const p of s2.points) {
    const r = map.get(key(p.x)) ?? { x: p.x };
    r.t2 = p.index; r.p2 = p; map.set(key(p.x), r);
  }
  return [...map.values()].sort((a, b) => a.x - b.x);
}
