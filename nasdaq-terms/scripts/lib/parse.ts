/**
 * 데이터 수집 단계의 순수 함수들 (네트워크 없음 — 테스트 가능).
 * 차트 렌더링 코드는 이 파일을 import 하지 않는다.
 */

/** [날짜 YYYY-MM-DD, 종가] */
export type DailyRow = [string, number];

const num = (s: unknown): number => Number(String(s).replace(/[$,\s]/g, ''));

/** "12/14/2026" → "2026-12-14" */
export function usDateToIso(s: string): string {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s.trim());
  if (!m) throw new Error(`날짜 형식을 읽을 수 없습니다: ${s}`);
  return `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
}

/** Nasdaq 공식 Historical Data API 응답(JSON) → 날짜 오름차순 일별 종가 */
export function parseNasdaqApi(json: unknown): DailyRow[] {
  const j = json as { data?: { symbol?: string; tradesTable?: { rows?: { date: string; close: string }[] } } };
  const rows = j?.data?.tradesTable?.rows;
  if (!Array.isArray(rows) || rows.length === 0) throw new Error('Nasdaq 응답에 tradesTable.rows 가 없습니다');
  if (j.data?.symbol && j.data.symbol !== 'COMP') throw new Error(`COMP 가 아닌 응답입니다: ${j.data.symbol}`);
  return sortRows(rows.map((r) => [usDateToIso(r.date), num(r.close)] as DailyRow));
}

/** nasdaq.com Historical Data 화면의 다운로드 CSV (Date,Close/Last,Open,High,Low) */
export function parseNasdaqCsv(text: string): DailyRow[] {
  const lines = text.trim().split(/\r?\n/);
  const head = lines[0].split(',').map((h) => h.trim().toLowerCase());
  const di = head.indexOf('date');
  const ci = head.findIndex((h) => h === 'close/last' || h === 'close');
  if (di < 0 || ci < 0) throw new Error('CSV 머리글에 Date / Close/Last 열이 없습니다');
  return sortRows(
    lines.slice(1).filter(Boolean).map((l) => {
      const c = l.split(',');
      return [usDateToIso(c[di]), num(c[ci])] as DailyRow;
    }),
  );
}

/** Yahoo Finance chart API 응답 → 일별 종가 (교차 검증용) */
export function parseYahooChart(json: unknown): DailyRow[] {
  const r = (json as { chart?: { result?: { timestamp?: number[]; meta?: { gmtoffset?: number }; indicators?: { quote?: { close?: (number | null)[] }[] } }[] } })
    ?.chart?.result?.[0];
  const ts = r?.timestamp;
  const cl = r?.indicators?.quote?.[0]?.close;
  if (!ts || !cl) throw new Error('Yahoo 응답에 timestamp/close 가 없습니다');
  const off = r?.meta?.gmtoffset ?? -18000;
  const out: DailyRow[] = [];
  ts.forEach((t, i) => {
    const c = cl[i];
    if (c == null || !Number.isFinite(c)) return;
    out.push([new Date((t + off) * 1000).toISOString().slice(0, 10), c]);
  });
  return sortRows(out);
}

function sortRows(rows: DailyRow[]): DailyRow[] {
  return [...rows].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
}

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

/** 수집한 일별 종가가 쓸 수 있는 상태인지 확인한다. 오류가 하나라도 있으면 파일을 쓰지 않는다. */
export function validateDaily(rows: DailyRow[], requiredDates: string[]): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  if (rows.length < 200) errors.push(`행 수가 너무 적습니다: ${rows.length}`);
  const byDate = new Map(rows);
  if (byDate.size !== rows.length) errors.push('같은 날짜가 두 번 이상 있습니다');
  for (let i = 0; i < rows.length; i++) {
    const [d, c] = rows[i];
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) errors.push(`날짜 형식 오류: ${d}`);
    if (!Number.isFinite(c) || c <= 0) errors.push(`종가 오류: ${d} ${c}`);
    const wd = new Date(`${d}T00:00:00Z`).getUTCDay();
    if (wd === 0 || wd === 6) errors.push(`주말 날짜가 섞여 있습니다: ${d}`);
    if (i > 0) {
      const [pd, pc] = rows[i - 1];
      const gap = (Date.parse(`${d}T00:00:00Z`) - Date.parse(`${pd}T00:00:00Z`)) / 86_400_000;
      if (gap > 5) warnings.push(`거래일 간격 ${gap}일: ${pd} → ${d}`);
      const chg = c / pc - 1;
      if (Math.abs(chg) > 0.2) errors.push(`하루 변동이 20%를 넘습니다: ${d} ${(chg * 100).toFixed(1)}%`);
    }
  }
  for (const d of requiredDates) if (!byDate.has(d)) errors.push(`필수 날짜가 없습니다: ${d}`);
  return { ok: errors.length === 0, errors, warnings };
}

export interface CrossCheckSummary {
  compared: number;
  missingInOther: number;
  maxAbsDiff: number;
  maxRelDiffPct: number;
  worstDate: string | null;
  mismatches: number;
}

/** 두 출처의 같은 날짜 종가를 비교한다 (허용 오차 기본 0.02pt — 반올림 차이). */
export function compareSeries(primary: DailyRow[], other: DailyRow[], tol = 0.02): CrossCheckSummary {
  const o = new Map(other);
  let compared = 0, missing = 0, maxAbs = 0, maxRel = 0, mism = 0;
  let worst: string | null = null;
  for (const [d, c] of primary) {
    const v = o.get(d);
    if (v == null) { missing++; continue; }
    compared++;
    const diff = Math.abs(c - v);
    if (diff > tol) mism++;
    if (diff > maxAbs) { maxAbs = diff; maxRel = (diff / c) * 100; worst = d; }
  }
  return { compared, missingInOther: missing, maxAbsDiff: +maxAbs.toFixed(4), maxRelDiffPct: +maxRel.toFixed(5), worstDate: worst, mismatches: mism };
}

/** 날짜 구간(양끝 포함)만 남긴다. */
export function sliceRange(rows: DailyRow[], from: string, to: string | null): DailyRow[] {
  return rows.filter(([d]) => d >= from && (to == null || d <= to));
}
