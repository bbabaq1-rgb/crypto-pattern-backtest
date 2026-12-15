import { TERMS, TERM_IDS } from '../lib/terms.ts';
import type { TermId } from '../lib/types.ts';
import { LineKey } from './ui.tsx';

export interface Preset {
  id: string;
  label: string;
  range: [number, number];
}

interface Props {
  presets: Preset[];
  range: [number, number];
  onPreset: (p: Preset) => void;
  visible: Record<TermId, boolean>;
  onToggle: (id: TermId) => void;
  showBands: boolean;
  onBands: (v: boolean) => void;
}

const same = (a: [number, number], b: [number, number]) => Math.abs(a[0] - b[0]) < 0.01 && Math.abs(a[1] - b[1]) < 0.01;

const chip = (on: boolean) =>
  `inline-flex h-8 items-center gap-2 rounded-md border px-3 text-xs font-medium transition-colors ${
    on ? 'border-axis bg-raised text-ink' : 'border-line bg-transparent text-ink-2 hover:border-axis hover:text-ink'
  }`;

export function Controls({ presets, range, onPreset, visible, onToggle, showBands, onBands }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3" role="group" aria-label="표시 설정">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-3">기간</span>
        {presets.map((p) => (
          <button key={p.id} type="button" id={`preset-${p.id}`} className={chip(same(range, p.range))} aria-pressed={same(range, p.range)} onClick={() => onPreset(p)}>
            {p.label}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-3">임기</span>
        {TERM_IDS.map((id) => (
          <button key={id} type="button" id={`toggle-${id}`} className={chip(visible[id])} aria-pressed={visible[id]} onClick={() => onToggle(id)}
            title={visible[id] ? `${TERMS[id].name} 숨기기` : `${TERMS[id].name} 표시`}>
            <LineKey term={id} dim={!visible[id]} />
            <span className={visible[id] ? '' : 'line-through decoration-ink-3'}>{TERMS[id].name}</span>
          </button>
        ))}
      </div>
      <label htmlFor="toggle-bands" className="flex cursor-pointer items-center gap-2 text-xs text-ink-2">
        <input id="toggle-bands" type="checkbox" className="h-4 w-4 accent-[var(--color-t1)]" checked={showBands} onChange={(e) => onBands(e.target.checked)} />
        급락 구간 표시
      </label>
    </div>
  );
}
