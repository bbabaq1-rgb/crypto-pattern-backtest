/**
 * 빌드 결과(dist)를 claude.ai 아티팩트 게시용 묶음으로 바꾼다.
 *   artifact/index.html  — 문서 뼈대 없이 내용만 (제목·글꼴·스타일·루트·스크립트)
 *   artifact/app.js      — 번들 (같은 경로에 함께 게시)
 * 사용: npm run build:artifact
 */
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const css = await readFile(resolve(root, 'dist/assets/app.css'), 'utf8');
const out = resolve(root, 'artifact');
await mkdir(out, { recursive: true });
await copyFile(resolve(root, 'dist/assets/app.js'), resolve(out, 'app.js'));

const html = `<title>트럼프 1기·2기 나스닥 비교</title>
<meta name="claude:search" content="트럼프 1기와 2기 집권 기간의 나스닥 종합지수를 취임 직전 종가 100 기준으로 맞춰 경과 월별로 겹쳐 비교하는 대시보드입니다. 기간을 고르거나 확대하고, 임기별 선을 켜고 끄며, 월별·연도별 수익률과 급락 구간 표를 볼 수 있습니다. 어두운 바탕의 선 차트와 막대 차트, 비교표로 이루어져 있습니다.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=IBM+Plex+Sans+KR:wght@400;500;600;700&display=swap">
<style>
/* 레이아웃: 한 열 대시보드 — 요약 지표 → 한 줄 필터 → 겹친 선 차트 → 월별·연도별 → 표 → 기준 설명. 어두운 단일 테마. */
:root {
  color-scheme: dark;
  --color-bg: #0a0f18; --color-surface: #111926; --color-raised: #18233a;
  --color-line: #1f2b3f; --color-axis: #35465f;
  --color-ink: #e9eef6; --color-ink-2: #9dabc0; --color-ink-3: #7c8ba3;
  --color-t1: #338ced; --color-t2: #e76624; --color-up: #53c556; --color-down: #f07a7b;
}
body { background: var(--color-bg); color: var(--color-ink); }
</style>
<style>${css}</style>
<div id="root"></div>
<script type="module" src="app.js"></script>
`;
await writeFile(resolve(out, 'index.html'), html);
console.log(`artifact/index.html ${(html.length / 1024).toFixed(1)}KB · artifact/app.js`);
