const MINUS = '−';

/** 0.1234 → "+12.3%" */
export function pct(v: number | null | undefined, digits = 1, signed = true): string {
  if (v == null || !Number.isFinite(v)) return '–';
  const s = Math.abs(v * 100).toFixed(digits);
  if (Number(s) === 0) return `${s}%`;
  return `${v < 0 ? MINUS : signed ? '+' : ''}${s}%`;
}

/** 수익률 차이 (퍼센트포인트) */
export function pp(v: number | null | undefined, digits = 1): string {
  if (v == null || !Number.isFinite(v)) return '–';
  const s = Math.abs(v * 100).toFixed(digits);
  if (Number(s) === 0) return `${s}%p`;
  return `${v < 0 ? MINUS : '+'}${s}%p`;
}

export const price = (v: number): string => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const idx = (v: number): string => v.toFixed(1);

/** 2017-01-19 → 2017.01.19 */
export const dot = (d: string): string => d.replace(/-/g, '.');

/** 2017-03 → 2017년 3월 */
export const ymKo = (ym: string): string => `${ym.slice(0, 4)}년 ${Number(ym.slice(5, 7))}월`;

export const sign = (v: number | null | undefined): 'up' | 'down' | 'flat' =>
  v == null || Math.abs(v) < 1e-9 ? 'flat' : v > 0 ? 'up' : 'down';
