import { describe, expect, it } from 'vitest';
import raw from '../src/data/ixic-daily.json';
import { dailyAtDays, findDrawdowns, maxDrawdown, windowStats, yearlyStats } from '../src/lib/metrics.ts';
import { buildTermSeries, mergeRows, xOfDate } from '../src/lib/series.ts';
import { TERMS } from '../src/lib/terms.ts';
import type { DailyPoint, DailyRow, Dataset } from '../src/lib/types.ts';
import { compareSeries, parseNasdaqApi, parseNasdaqCsv, parseYahooChart, validateDaily } from '../scripts/lib/parse.ts';

const data = raw as unknown as Dataset;
const s1 = buildTermSeries(data.terms.t1, TERMS.t1);
const s2 = buildTermSeries(data.terms.t2, TERMS.t2);

describe('실제 데이터 — 기준값과 월말', () => {
  it('기준값은 취임일 직전 거래일 종가다', () => {
    expect(s1.base.date).toBe('2017-01-19');
    expect(s1.base.close).toBe(5540.08);
    // 2025-01-20 은 휴장(마틴 루터 킹 데이)이라 직전 거래일은 1월 17일(금)
    expect(s2.base.date).toBe('2025-01-17');
    expect(s2.base.close).toBe(19630.2);
    expect(s1.base.index).toBe(100);
    expect(s2.base.index).toBe(100);
  });

  it('n개월 = n번째 달력 월의 마지막 거래일', () => {
    const p = (n: number) => s1.points.find((x) => x.n === n && x.kind === 'monthEnd')!;
    expect(p(1).date).toBe('2017-01-31');
    expect(p(12).date).toBe('2017-12-29');
    expect(p(12).close).toBe(6903.39);
    expect(p(24).date).toBe('2018-12-31');
    expect(p(36).date).toBe('2019-12-31');
    expect(p(48).date).toBe('2020-12-31');
    expect(p(48).close).toBe(12888.28);
    expect(p(12).index).toBeCloseTo((6903.39 / 5540.08) * 100, 10);
    expect(s2.points.find((x) => x.n === 12)!.date).toBe('2025-12-31');
  });

  it('1기는 후임 취임 전날 종가에서 끝난다', () => {
    expect(s1.end.kind).toBe('termEnd');
    expect(s1.end.date).toBe('2021-01-19');
    expect(s1.end.close).toBe(13197.18);
    expect(s1.end.cumRet).toBeCloseTo(13197.18 / 5540.08 - 1, 12);
    expect(s1.lastCompleteN).toBe(48);
    expect(s1.end.x).toBeGreaterThan(48);
    expect(s1.end.x).toBeLessThan(49);
  });

  it('2기 마지막 점은 수집한 마지막 거래일이고, 끝나지 않은 달은 월말로 세지 않는다', () => {
    const last = data.terms.t2[data.terms.t2.length - 1];
    expect(s2.end.date).toBe(last[0]);
    expect(s2.end.close).toBe(last[1]);
    if (s2.end.kind === 'partial') expect(s2.lastCompleteN).toBe(s2.end.n - 1);
    else expect(s2.lastCompleteN).toBe(s2.end.n);
  });

  it('두 임기의 같은 n 은 같은 달력 월이다', () => {
    for (const p2 of s2.points.filter((p) => p.kind === 'monthEnd')) {
      const p1 = s1.points.find((p) => p.n === p2.n && p.kind === 'monthEnd')!;
      expect(p1.ym.slice(5)).toBe(p2.ym.slice(5));
    }
    const rows = mergeRows(s1, s2);
    expect(rows[0]).toMatchObject({ x: 0, t1: 100, t2: 100 });
    expect(rows.map((r) => r.x)).toEqual([...rows.map((r) => r.x)].sort((a, b) => a - b));
  });

  it('알려진 급락 구간을 일별 종가로 찾는다', () => {
    const e1 = findDrawdowns(s1.daily);
    const covid = e1.find((e) => e.trough.date === '2020-03-23')!;
    expect(covid.peak.date).toBe('2020-02-19');
    expect(covid.depth).toBeCloseTo(6860.67 / 9817.18 - 1, 12);
    const q4 = e1.find((e) => e.trough.date === '2018-12-24')!;
    expect(q4.peak.date).toBe('2018-08-29');
    const e2 = findDrawdowns(s2.daily);
    const apr = e2.find((e) => e.trough.date === '2025-04-08')!;
    expect(apr.peak.date).toBe('2025-02-19');
    expect(apr.depth).toBeCloseTo(15267.91 / 20056.25 - 1, 12);
    expect(windowStats(s1).mddDaily!.trough.date).toBe('2020-03-23');
  });

  it('같은 경과일 비교는 1기를 2기와 같은 달력 일수에서 자른다', () => {
    const days = s2.end.daysSince;
    const w = windowStats(s1, days);
    expect(w.end.daysSince).toBeLessThanOrEqual(days);
    expect(days - w.end.daysSince).toBeLessThanOrEqual(4);
    expect(dailyAtDays(s1, days)!.date).toBe(w.end.date);
    expect(w.bestMonthly.daysSince).toBeLessThanOrEqual(w.end.daysSince);
  });

  it('연도별: 1기는 4개 연도 + 2021년 1월 잔여 구간', () => {
    const y = yearlyStats(s1);
    expect(y.map((v) => v.calendarYear)).toEqual([2017, 2018, 2019, 2020, 2021]);
    expect(y[1].ret).toBeCloseTo(6635.28 / 6903.39 - 1, 12); // 2018년
    expect(y[2].ret).toBeCloseTo(8972.6 / 6635.28 - 1, 12); // 2019년
    expect(y[3].complete).toBe(true);
    expect(y[4].complete).toBe(false);
    const y2 = yearlyStats(s2);
    expect(y2[0].calendarYear).toBe(2025);
    expect(y2[0].ret).toBeCloseTo(23241.99 / 19630.2 - 1, 12);
  });
});

describe('계산 로직 — 합성 데이터', () => {
  const dp = (i: number, close: number): DailyPoint => ({ date: `2000-01-${String(i + 1).padStart(2, '0')}`, close, index: close, cumRet: close / 100 - 1, daysSince: i, x: i });

  it('낙폭 구간: 고점 → 저점 → 회복, 마지막 미회복 구간', () => {
    const d = [100, 110, 99, 88, 105, 111, 120, 108, 114].map((c, i) => dp(i, c));
    const e = findDrawdowns(d);
    expect(e).toHaveLength(2);
    expect(e[0]).toMatchObject({ depth: 88 / 110 - 1, daysDown: 2, daysToRecover: 2 });
    expect(e[0].recovery!.close).toBe(111);
    expect(e[0].rebound).toBeCloseTo(111 / 88 - 1, 12);
    expect(e[1].recovery).toBeNull();
    expect(e[1].rebound).toBeCloseTo(114 / 108 - 1, 12);
    expect(maxDrawdown(d)!.depth).toBeCloseTo(88 / 110 - 1, 12);
    expect(maxDrawdown([dp(0, 1), dp(1, 2)])).toBeNull();
  });

  it('끝나지 않은 달은 partial 로 표시된다', () => {
    const rows: DailyRow[] = [['2025-01-17', 100], ['2025-01-21', 101], ['2025-01-31', 102], ['2025-02-14', 104]];
    const s = buildTermSeries(rows, TERMS.t2);
    expect(s.points.map((p) => p.kind)).toEqual(['base', 'monthEnd', 'partial']);
    expect(s.lastCompleteN).toBe(1);
    expect(s.end.x).toBeCloseTo(1 + 14 / 28, 12);
    expect(s.end.periodRet).toBeCloseTo(104 / 102 - 1, 12);
  });

  it('x 좌표: 월말은 정확히 n', () => {
    expect(xOfDate(TERMS.t1, '2017-01-19')).toBe(0);
    expect(xOfDate(TERMS.t1, '2017-01-31')).toBe(1);
    expect(xOfDate(TERMS.t1, '2017-02-28')).toBe(2);
    expect(xOfDate(TERMS.t1, '2020-02-29')).toBe(38);
    expect(xOfDate(TERMS.t1, '2020-03-23')).toBeCloseTo(38 + 23 / 31, 12);
  });

  it('취임일 이전 데이터가 없으면 오류', () => {
    expect(() => buildTermSeries([['2025-01-21', 1]], TERMS.t2)).toThrow();
  });
});

describe('수집 단계 파서와 검증', () => {
  const api = { data: { symbol: 'COMP', tradesTable: { rows: [
    { date: '01/20/2017', close: '5,555.33' }, { date: '01/19/2017', close: '5,540.08' },
  ] } } };

  it('Nasdaq API 응답을 날짜 오름차순으로 읽는다', () => {
    expect(parseNasdaqApi(api)).toEqual([['2017-01-19', 5540.08], ['2017-01-20', 5555.33]]);
    expect(() => parseNasdaqApi({ data: { symbol: 'NDX', tradesTable: { rows: api.data.tradesTable.rows } } })).toThrow();
    expect(() => parseNasdaqApi({ data: null })).toThrow();
  });

  it('nasdaq.com 다운로드 CSV 를 읽는다', () => {
    const csv = 'Date,Close/Last,Open,High,Low\n01/20/2017,5555.33,5552.72,5567.53,5536.82\n01/19/2017,5540.08,5558.10,5565.71,5535.62\n';
    expect(parseNasdaqCsv(csv)).toEqual([['2017-01-19', 5540.08], ['2017-01-20', 5555.33]]);
  });

  it('Yahoo chart 응답을 거래소 시간대 날짜로 읽는다', () => {
    const y = { chart: { result: [{ meta: { gmtoffset: -18000 }, timestamp: [1484836200, 1484922600], indicators: { quote: [{ close: [5540.08, null] }] } }] } };
    expect(parseYahooChart(y)).toEqual([['2017-01-19', 5540.08]]);
  });

  it('검증: 필수 날짜 누락·중복·이상 변동을 잡는다', () => {
    const ok: DailyRow[] = Array.from({ length: 300 }, (_, i) => {
      const d = new Date(Date.UTC(2017, 0, 2 + i + Math.floor(i / 5) * 2));
      return [d.toISOString().slice(0, 10), 100 + i] as DailyRow;
    });
    expect(validateDaily(ok, [ok[0][0]]).ok).toBe(true);
    expect(validateDaily(ok, ['1999-01-01']).ok).toBe(false);
    const bad = ok.map((r) => [...r] as DailyRow); bad[10][1] = 500;
    expect(validateDaily(bad, []).ok).toBe(false);
    expect(validateDaily([...ok, ok[5]], []).ok).toBe(false);
  });

  it('실제 수집본은 검증을 통과한다', () => {
    expect(validateDaily(data.terms.t1, ['2017-01-19', '2021-01-19']).errors).toEqual([]);
    expect(validateDaily(data.terms.t2, ['2025-01-17']).errors).toEqual([]);
  });

  it('두 출처 비교', () => {
    const a: DailyRow[] = [['2017-01-19', 5540.08], ['2017-01-20', 5555.33], ['2017-01-23', 5552.94]];
    const b: DailyRow[] = [['2017-01-19', 5540.08], ['2017-01-20', 5555.83]];
    expect(compareSeries(a, b)).toMatchObject({ compared: 2, missingInOther: 1, mismatches: 1, maxAbsDiff: 0.5, worstDate: '2017-01-20' });
  });
});
