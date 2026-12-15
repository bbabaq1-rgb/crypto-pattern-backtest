import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dot, pct, ymKo } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';
import { TERMS, TERM_IDS } from '../lib/terms.ts';
import type { TermId, TermPoint } from '../lib/types.ts';
import { LineKey, Signed, TERM_COLOR } from './ui.tsx';

export interface MonthRow {
  n: number;
  t1?: number;
  t2?: number;
  p1?: TermPoint;
  p2?: TermPoint;
}

/** n번째 달 행들 (구간 필터 적용). 값은 % 단위 */
export function monthRows(model: Model, range: [number, number]): MonthRow[] {
  const by = (id: TermId) => new Map(model.series[id].points.filter((p) => p.n > 0).map((p) => [p.n, p]));
  const m1 = by('t1');
  const m2 = by('t2');
  const from = Math.max(1, Math.floor(range[0] + 1e-6) + 1);
  const to = Math.ceil(range[1] - 1e-6);
  const out: MonthRow[] = [];
  for (let n = from; n <= to; n++) {
    const p1 = m1.get(n);
    const p2 = m2.get(n);
    if (!p1 && !p2) continue;
    out.push({ n, p1, p2, t1: p1?.periodRet != null ? p1.periodRet * 100 : undefined, t2: p2?.periodRet != null ? p2.periodRet * 100 : undefined });
  }
  return out;
}

/** 한 달을 다 채우지 못한 구간인가 (취임한 달 · 진행 중인 달 · 임기가 끝난 달) */
export const isPartialMonth = (p?: TermPoint): boolean => !!p && (p.n === 1 || p.kind !== 'monthEnd');

export function partialNote(p: TermPoint): string {
  if (p.kind === 'partial') return `진행 중 · ${dot(p.date)}까지`;
  if (p.kind === 'termEnd') return `임기 종료 · ${dot(p.date)}까지`;
  if (p.n === 1) return '취임 직전 종가 → 1월 말';
  return '';
}

interface TipProps { active?: boolean; payload?: { payload: MonthRow }[]; visible: Record<TermId, boolean> }

function MonthTip({ active, payload, visible }: TipProps) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="flex min-w-[200px] flex-col gap-2 rounded-lg border border-axis bg-raised p-3 text-xs shadow-xl shadow-black/40">
      <p className="font-medium text-ink">취임 후 {row.n}번째 달</p>
      {TERM_IDS.filter((id) => visible[id]).map((id) => {
        const p = id === 't1' ? row.p1 : row.p2;
        if (!p || p.periodRet == null) return null;
        return (
          <div key={id} className="flex flex-col gap-0.5">
            <div className="flex items-baseline justify-between gap-5">
              <span className="flex items-center gap-2 text-ink-2"><LineKey term={id} />{TERMS[id].short} · {ymKo(p.ym)}</span>
              <Signed v={p.periodRet} text={pct(p.periodRet, 2)} className="text-[14px] font-semibold" />
            </div>
            {isPartialMonth(p) && <p className="text-right text-[11px] text-ink-3">{partialNote(p)}</p>}
          </div>
        );
      })}
    </div>
  );
}

export function MonthlyChart({ model, range, visible, narrow }: { model: Model; range: [number, number]; visible: Record<TermId, boolean>; narrow: boolean }) {
  const rows = monthRows(model, range);
  const shown = TERM_IDS.filter((id) => visible[id]);
  const perGroup = shown.length * 9 + 8;
  const dense = rows.length > 16;
  const scrolls = narrow && rows.length * perGroup > 330;
  return (
    <div className="flex flex-col gap-2">
    {scrolls && <p className="text-[11px] text-ink-3">옆으로 밀면 나머지 달이 나옵니다 ({rows[0]?.n}–{rows[rows.length - 1]?.n}번째 달)</p>}
    <div className="overflow-x-auto" tabIndex={scrolls ? 0 : undefined} role={scrolls ? 'region' : undefined} aria-label={scrolls ? '월별 수익률 차트 (가로로 넘길 수 있습니다)' : undefined}>
      <div style={{ height: narrow ? 230 : 270, minWidth: narrow ? rows.length * perGroup : undefined }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: narrow ? 8 : 24, bottom: 0, left: 0 }} barGap={2} barCategoryGap="24%">
            <CartesianGrid stroke="var(--color-line)" vertical={false} />
            <XAxis dataKey="n" interval={0} tickLine={false} axisLine={false} height={26}
              tick={{ fill: 'var(--color-ink-2)', fontSize: 11, fontFamily: 'var(--font-mono)' }}
              tickFormatter={(n: number) => (!dense || n % 3 === 0 ? String(n) : '')} />
            <YAxis width={40} tickLine={false} axisLine={false} tickFormatter={(v: number) => `${v}%`}
              tick={{ fill: 'var(--color-ink-2)', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
            <ReferenceLine y={0} stroke="var(--color-axis)" />
            <Tooltip content={<MonthTip visible={visible} />} cursor={{ fill: 'var(--color-ink)', fillOpacity: 0.06 }} isAnimationActive={false} />
            {shown.map((id) => (
              <Bar key={id} dataKey={id} name={TERMS[id].name} fill={TERM_COLOR[id]} radius={[3, 3, 0, 0]} maxBarSize={16} isAnimationActive={false}>
                {rows.map((r) => (
                  <Cell key={r.n} fillOpacity={isPartialMonth(id === 't1' ? r.p1 : r.p2) ? 0.45 : 1} />
                ))}
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    </div>
  );
}
