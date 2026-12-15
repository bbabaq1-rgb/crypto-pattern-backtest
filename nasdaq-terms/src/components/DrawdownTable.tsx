import { dot, pct, price } from '../lib/format.ts';
import type { Model } from '../lib/model.ts';
import { TERMS, TERM_IDS } from '../lib/terms.ts';
import type { TermId } from '../lib/types.ts';
import { LineKey, Signed } from './ui.tsx';

export function DrawdownTable({ model, range, visible }: { model: Model; range: [number, number]; visible: Record<TermId, boolean> }) {
  const items = TERM_IDS.filter((id) => visible[id]).flatMap((id) =>
    model.episodes[id].filter((e) => e.trough.x > range[0] && e.peak.x < range[1]).map((e) => ({ id, e })),
  );
  if (items.length === 0) return <p className="text-xs text-ink-3">선택한 구간에는 일별 종가 기준 −10% 이상 하락이 없습니다.</p>;
  return (
    <div className="overflow-x-auto rounded-lg border border-line" tabIndex={0} role="region" aria-label="주요 급락·반등 구간 표 (가로로 넘길 수 있습니다)">
      <table className="data-table text-xs">
        <thead>
          <tr>
            <th className="sticky-col text-left">임기</th>
            <th className="text-left">고점 (일별 종가)</th>
            <th className="text-left">저점</th>
            <th className="text-right">낙폭</th>
            <th className="text-right">하락 기간</th>
            <th className="text-left">전고점 회복</th>
            <th className="text-right">저점 뒤 반등</th>
          </tr>
        </thead>
        <tbody>
          {items.map(({ id, e }) => (
            <tr key={`${id}-${e.peak.date}`}>
              <td className="sticky-col"><span className="inline-flex items-center gap-2"><LineKey term={id} />{TERMS[id].short}</span></td>
              <td className="num">{dot(e.peak.date)} <span className="text-ink-3">· {price(e.peak.close)} · {e.peak.daysSince}일차</span></td>
              <td className="num">{dot(e.trough.date)} <span className="text-ink-3">· {price(e.trough.close)}</span></td>
              <td className="text-right"><Signed v={e.depth} text={pct(e.depth)} className="font-semibold" /></td>
              <td className="num text-right">{e.daysDown}일</td>
              <td className="num">
                {e.recovery
                  ? <>{dot(e.recovery.date)} <span className="text-ink-3">· 저점 뒤 {e.daysToRecover}일</span></>
                  : <span className="text-ink-2">미회복 <span className="text-ink-3">· {dot(e.last.date)} 기준</span></span>}
              </td>
              <td className="text-right">
                <Signed v={e.rebound} text={pct(e.rebound)} />
                <span className="ml-1.5 text-ink-3">{e.recovery ? '회복일까지' : '현재까지'}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
