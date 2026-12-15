import { useEffect, useState, type ReactNode } from 'react';
import { sign } from '../lib/format.ts';
import type { TermId } from '../lib/types.ts';

export const TERM_COLOR: Record<TermId, string> = { t1: 'var(--color-t1)', t2: 'var(--color-t2)' };

export function Card({ title, sub, children, id }: { title: string; sub?: ReactNode; children: ReactNode; id?: string }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-h` : undefined} className="min-w-0 rounded-xl border border-line bg-surface">
      <header className="flex flex-col gap-1 px-4 pt-4 sm:px-5 sm:pt-5">
        <h2 id={id ? `${id}-h` : undefined} className="text-[15px] font-semibold leading-snug">{title}</h2>
        {sub && <p className="max-w-[80ch] text-xs leading-relaxed text-ink-2">{sub}</p>}
      </header>
      <div className="p-4 sm:p-5">{children}</div>
    </section>
  );
}

/** 선 모양 범례 키 — 글자는 본문 색, 정체성은 옆의 색 표시가 맡는다 */
export function LineKey({ term, dim = false }: { term: TermId; dim?: boolean }) {
  return (
    <span
      aria-hidden
      className="inline-block h-[3px] w-4 shrink-0 rounded-full"
      style={{ background: TERM_COLOR[term], opacity: dim ? 0.3 : 1 }}
    />
  );
}

/** 부호와 색을 함께 써서 방향을 표시한다 (색만으로 구분하지 않는다) */
export function Signed({ v, text, className = '' }: { v: number | null | undefined; text: string; className?: string }) {
  const s = sign(v);
  const color = s === 'up' ? 'text-up' : s === 'down' ? 'text-down' : 'text-ink-2';
  return <span className={`num ${color} ${className}`}>{text}</span>;
}

export function useIsNarrow(query = '(max-width: 639px)'): boolean {
  const [narrow, setNarrow] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(query).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return narrow;
}
