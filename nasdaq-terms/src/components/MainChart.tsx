import { Brush, CartesianGrid, Line, LineChart, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { dot, idx, pct, pp, price, ymKo } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';
import type { ChartRow } from '../lib/series.ts';
import { TERMS, TERM_IDS, X_MAX } from '../lib/terms.ts';
import type { TermId, TermPoint } from '../lib/types.ts';
import { LineKey, Signed, TERM_COLOR } from './ui.tsx';

interface Props {
  model: Model;
  range: [number, number];
  onRange: (r: [number, number]) => void;
  visible: Record<TermId, boolean>;
  showBands: boolean;
  chartKey: number;
  narrow: boolean;
}

const EPS = 1e-6;

const fmtX = (v: number): string => String(Math.round(v * 10) / 10);

function xTicks(a: number, b: number): number[] {
  if (b - a > 30) return [0, 3, 6, 9, 12, 24, 36, 48].filter((t) => t >= a - EPS && t <= b + EPS);
  const step = b - a <= 13 ? 1 : 3;
  const out: number[] = [];
  for (let t = Math.ceil((a - EPS) / step) * step; t <= b + EPS; t += step) out.push(t);
  return out;
}

function yScale(values: number[]): { min: number; max: number; ticks: number[] } {
  const lo = values.length ? Math.min(...values) : 95;
  const hi = values.length ? Math.max(...values) : 105;
  const pad = Math.max(2, (hi - lo) * 0.05);
  const raw = (hi - lo + pad * 2) / 7;
  const step = [2, 5, 10, 20, 25, 50, 100].find((s) => s >= raw) ?? 100;
  const min = Math.floor((lo - pad) / step) * step;
  const max = Math.ceil((hi + pad) / step) * step;
  const ticks: number[] = [];
  for (let t = min; t <= max + EPS; t += step) ticks.push(t);
  return { min, max, ticks };
}

interface TickProps { x?: number; y?: number; payload?: { value: number } }

function XTick({ x = 0, y = 0, payload }: TickProps) {
  const v = payload?.value ?? 0;
  const sub = v === 0 ? '취임' : v % 12 === 0 ? `${v / 12}년차 말` : null;
  return (
    <g transform={`translate(${x},${y})`}>
      <text dy={14} textAnchor="middle" fontSize={11} fill="var(--color-ink-2)" className="num">{v}</text>
      {sub && <text dy={28} textAnchor="middle" fontSize={10} fill="var(--color-ink-3)">{sub}</text>}
    </g>
  );
}

interface LabelBox { viewBox?: { x: number; y: number; width: number; height: number } }

function EndLabel({ viewBox, text, below, alignEnd }: LabelBox & { text: string; below: boolean; alignEnd: boolean }) {
  if (!viewBox) return null;
  const cx = viewBox.x + viewBox.width / 2;
  const cy = viewBox.y + viewBox.height / 2;
  return (
    <text x={alignEnd ? cx + 5 : cx} y={below ? cy + 19 : cy - 10} textAnchor={alignEnd ? 'end' : 'middle'} fontSize={11} fontWeight={600}
      fill="var(--color-ink)" stroke="var(--color-surface)" strokeWidth={3} paintOrder="stroke" strokeLinejoin="round">
      {text}
    </text>
  );
}

function BandLabel({ viewBox, text, row }: LabelBox & { text: string; row: number }) {
  if (!viewBox) return null;
  return (
    <text x={viewBox.x + viewBox.width / 2} y={viewBox.y + 13 + row * 13} textAnchor="middle" fontSize={10} fill="var(--color-ink-2)" className="num"
      stroke="var(--color-surface)" strokeWidth={2.5} paintOrder="stroke" strokeLinejoin="round">
      {text}
    </text>
  );
}

function NoDataLabel({ viewBox, text }: LabelBox & { text: string }) {
  if (!viewBox || viewBox.width < 60) return null;
  return (
    <text x={viewBox.x + 8} y={viewBox.y + viewBox.height - 8} fontSize={10} fill="var(--color-ink-3)">{text}</text>
  );
}

function pointTitle(row: ChartRow): string {
  const p = row.p1 ?? row.p2;
  if (!p) return '';
  if (p.kind === 'base') return '기준 · 취임 직전 거래일 (지수 100)';
  if (row.p2?.kind === 'partial' && !row.p1) return `2기 최신 · ${row.p2.n}번째 달 진행 중`;
  if (row.p1?.kind === 'termEnd' && !row.p2) return '1기 임기 종료 · 후임 취임 전날';
  return `취임 후 ${p.n}번째 월말 · ${Number(p.ym.slice(5))}월 말`;
}

function TipRow({ id, p }: { id: TermId; p: TermPoint }) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-baseline justify-between gap-5">
        <span className="flex items-center gap-2 text-ink-2"><LineKey term={id} />{TERMS[id].short}</span>
        <span className="flex items-baseline gap-2">
          <span className="num text-[15px] font-semibold text-ink">{idx(p.index)}</span>
          <Signed v={p.cumRet} text={pct(p.cumRet)} className="text-xs" />
        </span>
      </div>
      <p className="num text-right text-[11px] text-ink-3">
        {dot(p.date)} · 종가 {price(p.close)}{p.daysSince >= 0 ? ` · ${p.daysSince}일차` : ''}
      </p>
    </div>
  );
}

interface TipProps { active?: boolean; payload?: { payload: ChartRow }[]; model: Model; visible: Record<TermId, boolean> }

function MainTooltip({ active, payload, model, visible }: TipProps) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  const p1 = visible.t1 ? row.p1 : undefined;
  const p2 = visible.t2 ? row.p2 : undefined;
  if (!p1 && !p2) return null;
  const both = p1 && p2 && p1.kind === p2.kind;
  const { d1, days } = model.sameDay;
  return (
    <div className="flex min-w-[220px] max-w-[280px] flex-col gap-2 rounded-lg border border-axis bg-raised p-3 text-xs shadow-xl shadow-black/40">
      <p className="font-medium text-ink">{pointTitle({ ...row, p1, p2 })}</p>
      {p1 && <TipRow id="t1" p={p1} />}
      {p2 && <TipRow id="t2" p={p2} />}
      {both && (
        <div className="flex items-baseline justify-between gap-5 border-t border-line pt-2">
          <span className="text-ink-2">차이 (2기 − 1기)</span>
          <Signed v={p2.cumRet - p1.cumRet} text={pp(p2.cumRet - p1.cumRet)} className="font-semibold" />
        </div>
      )}
      {p2?.kind === 'partial' && visible.t1 && (
        <p className="num border-t border-line pt-2 text-[11px] leading-relaxed text-ink-3">
          1기 같은 {days}일차 종가({dot(d1.date)}): 지수 {idx(d1.index)} · {pct(d1.cumRet)}
        </p>
      )}
      {p2 && !p1 && p2.kind === 'monthEnd' && <p className="text-[11px] text-ink-3">{ymKo(p2.ym)} 마지막 거래일</p>}
    </div>
  );
}

export function MainChart({ model, range, onRange, visible, showBands, chartKey, narrow }: Props) {
  const { rows, series, episodes, commonXMax } = model;
  const [a, b] = range;
  let startIndex = rows.findIndex((r) => r.x >= a - EPS);
  if (startIndex < 0) startIndex = 0;
  let endIndex = rows.length - 1;
  while (endIndex > startIndex && rows[endIndex].x > b + EPS) endIndex--;

  const shown = rows.slice(startIndex, endIndex + 1);
  const values = shown.flatMap((r) => [visible.t1 ? r.t1 : undefined, visible.t2 ? r.t2 : undefined]).filter((v): v is number => v != null);
  const y = yScale(values);

  // 선 끝 표시: 보이는 구간 안의 마지막 관측점
  const ends = TERM_IDS.filter((id) => visible[id]).flatMap((id) => {
    const pts = series[id].points.filter((p) => p.x >= a - EPS && p.x <= b + EPS);
    const last = pts[pts.length - 1];
    return last ? [{ id, p: last }] : [];
  });
  const below = (id: TermId, p: TermPoint): boolean => {
    const other = id === 't1' ? 't2' : 't1';
    if (!visible[other]) return false;
    const near = series[other].points.reduce((m, q) => (Math.abs(q.x - p.x) < Math.abs(m.x - p.x) ? q : m));
    return Math.abs(near.x - p.x) < 1.5 && p.index < near.index;
  };

  return (
    <figure className="flex flex-col gap-2" aria-label="취임 후 경과 월별 정규화 나스닥 종합지수. 1기와 2기를 겹쳐 그린 선 차트이며, 같은 값은 아래 비교표에 있습니다.">
      <div style={{ height: narrow ? 360 : 470 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart key={chartKey} data={rows} margin={{ top: 10, right: narrow ? 22 : 26, bottom: 4, left: 0 }}>
            <CartesianGrid stroke="var(--color-line)" vertical={false} />
            <XAxis dataKey="x" type="number" domain={[a, b]} ticks={xTicks(a, b)} interval={0} allowDataOverflow tick={<XTick />} tickLine={false}
              axisLine={{ stroke: 'var(--color-axis)' }} height={42} />
            <YAxis domain={[y.min, y.max]} ticks={y.ticks} allowDataOverflow width={38} tickLine={false} axisLine={false}
              tick={{ fill: 'var(--color-ink-2)', fontSize: 11, fontFamily: 'var(--font-mono)' }} />

            {b > commonXMax + 0.5 && (
              <ReferenceArea x1={Math.max(a, commonXMax)} x2={Math.min(b, X_MAX)} fill="var(--color-ink)" fillOpacity={0.03} ifOverflow="hidden"
                label={<NoDataLabel text={narrow ? '1기만 (2기 데이터 없음)' : '여기부터 1기만 — 2기 데이터 없음'} />} />
            )}

            {showBands && TERM_IDS.filter((id) => visible[id]).flatMap((id, row) =>
              episodes[id].filter((e) => e.trough.x > a && e.peak.x < b).map((e) => (
                <ReferenceArea key={`${id}-${e.peak.date}`} x1={Math.max(a, e.peak.x)} x2={Math.min(b, e.trough.x)} fill={TERM_COLOR[id]} fillOpacity={0.13}
                  ifOverflow="hidden" label={<BandLabel row={row} text={narrow ? pct(e.depth, 0) : `${TERMS[id].short} ${pct(e.depth)}`} />} />
              )),
            )}

            {y.min <= 100 && (
              <ReferenceLine y={100} stroke="var(--color-ink-3)" strokeWidth={1.5} strokeDasharray="6 4" ifOverflow="hidden"
                label={{ value: '기준 100', position: 'insideBottomRight', fill: 'var(--color-ink-3)', fontSize: 10 }} />
            )}

            <Tooltip content={<MainTooltip model={model} visible={visible} />} cursor={{ stroke: 'var(--color-axis)', strokeWidth: 1 }} isAnimationActive={false} />

            {TERM_IDS.filter((id) => visible[id]).map((id) => (
              <Line key={id} dataKey={id} name={TERMS[id].name} type="linear" stroke={TERM_COLOR[id]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                dot={false} connectNulls isAnimationActive={false}
                activeDot={{ r: 4.5, fill: TERM_COLOR[id], stroke: 'var(--color-surface)', strokeWidth: 2 }} />
            ))}

            {ends.map(({ id, p }) => (
              <ReferenceDot key={`end-${id}`} x={p.x} y={p.index} r={4} fill={TERM_COLOR[id]} stroke="var(--color-surface)" strokeWidth={2} ifOverflow="visible" isFront
                label={<EndLabel text={`${TERMS[id].short} ${idx(p.index)}`} below={below(id, p)} alignEnd={p.x > b - (b - a) * 0.07} />} />
            ))}

            <Brush dataKey="x" height={36} travellerWidth={narrow ? 14 : 10} startIndex={startIndex} endIndex={endIndex} stroke="var(--color-axis)" fill="var(--color-bg)"
              tickFormatter={(v: number) => `${Math.round(v)}`}
              onChange={(r) => {
                if (r.startIndex == null || r.endIndex == null || r.endIndex <= r.startIndex) return;
                onRange([rows[r.startIndex].x, rows[r.endIndex].x]);
              }}>
              <LineChart data={rows}>
                {TERM_IDS.filter((id) => visible[id]).map((id) => (
                  <Line key={id} dataKey={id} type="linear" stroke={TERM_COLOR[id]} strokeWidth={1} dot={false} connectNulls isAnimationActive={false} />
                ))}
              </LineChart>
            </Brush>
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 text-[11px] text-ink-3">
        <span>가로축: 취임 후 경과 월 (n = n번째 월말, 1 = 취임한 1월 말) · 세로축: 취임 직전 종가 = 100</span>
        <span>표시 구간 <span className="num text-ink-2">{fmtX(a)}–{fmtX(b)}</span>개월 · 아래 막대의 양 끝을 끌어 확대합니다</span>
      </figcaption>
    </figure>
  );
}
