/**
 * 데이터 수집 (차트 렌더링과 분리된 단계)
 *
 *  1차 출처 : Nasdaq 공식 Historical Data — COMP (NASDAQ Composite), 일별 Close/Last
 *  결과물   : src/data/ixic-daily.json  (두 임기 창의 일별 종가 + 출처 메타)
 *
 *  npm run fetch-data                              Nasdaq 공식 API 에서 받는다
 *  npm run fetch-data -- --from-file <경로>        저장해 둔 API 응답(.json) 또는 nasdaq.com 다운로드(.csv) 로 만든다
 *  npm run fetch-data -- --cross-check             Yahoo Finance(^IXIC) 종가와 대조한다 (못 받으면 '확인 불가'로 기록)
 *
 *  값을 만들어 넣지 않는다: 검증에 실패하면 파일을 쓰지 않고 끝낸다.
 *  프록시 환경에서는 NODE_USE_ENV_PROXY=1 을 붙여 실행한다.
 */
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { dirname, resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  compareSeries, parseNasdaqApi, parseNasdaqCsv, parseYahooChart, sliceRange, validateDaily,
  type CrossCheckSummary, type DailyRow,
} from './lib/parse.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = resolve(ROOT, 'src/data/ixic-daily.json');
const RAW_DIR = resolve(ROOT, 'data/raw');

/** 임기 창: 기준일(취임 직전 거래일)보다 조금 앞에서 시작해 후임 취임일까지 */
const WINDOWS = {
  t1: { from: '2017-01-03', to: '2021-01-20' as string | null },
  t2: { from: '2025-01-02', to: null as string | null },
};
/** 이 날짜들이 없으면 기준값을 잡을 수 없으므로 실패로 본다 */
const REQUIRED = ['2017-01-19', '2021-01-19', '2025-01-17'];

const UA = 'Mozilla/5.0 (compatible; nasdaq-terms-snapshot/1.0)';
const iso = (d: Date) => d.toISOString().slice(0, 10);

async function fetchNasdaq(): Promise<{ rows: DailyRow[]; raw: string; url: string }> {
  const url = `https://api.nasdaq.com/api/quote/COMP/historical?assetclass=index&fromdate=2016-12-01&todate=${iso(new Date())}&limit=9999`;
  const res = await fetch(url, {
    headers: { 'User-Agent': UA, Accept: 'application/json, text/plain, */*', 'Accept-Language': 'en-US,en;q=0.9' },
    signal: AbortSignal.timeout(40_000),
  });
  if (!res.ok) throw new Error(`Nasdaq API HTTP ${res.status}`);
  const raw = await res.text();
  return { rows: parseNasdaqApi(JSON.parse(raw)), raw, url };
}

async function crossCheckYahoo(primary: DailyRow[]): Promise<{ source: string; status: 'ok' | 'unavailable'; detail: string; checkedAt: string; summary?: CrossCheckSummary }> {
  const checkedAt = new Date().toISOString();
  const source = 'Yahoo Finance (^IXIC)';
  try {
    const p1 = Math.floor(Date.parse('2016-12-01T00:00:00Z') / 1000);
    const p2 = Math.floor(Date.now() / 1000);
    const res = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/%5EIXIC?period1=${p1}&period2=${p2}&interval=1d`, {
      headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(40_000),
    });
    if (!res.ok) return { source, status: 'unavailable', detail: `HTTP ${res.status}`, checkedAt };
    const summary = compareSeries(primary, parseYahooChart(await res.json()));
    return { source, status: 'ok', detail: `${summary.compared}거래일 대조, 불일치 ${summary.mismatches}건, 최대 차이 ${summary.maxAbsDiff}pt`, checkedAt, summary };
  } catch (e) {
    return { source, status: 'unavailable', detail: String((e as Error).message ?? e), checkedAt };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const fileIdx = args.indexOf('--from-file');
  const fromFile = fileIdx >= 0 ? args[fileIdx + 1] : null;
  const doCross = args.includes('--cross-check');

  let rows: DailyRow[];
  let input: 'api' | 'file';
  let fetchedAt: string;
  let requestUrl: string | null = null;

  if (fromFile) {
    const text = await readFile(fromFile, 'utf8');
    rows = extname(fromFile).toLowerCase() === '.csv' ? parseNasdaqCsv(text) : parseNasdaqApi(JSON.parse(text));
    input = 'file';
    fetchedAt = (await stat(fromFile)).mtime.toISOString(); // 파일을 받은 시각
  } else {
    const r = await fetchNasdaq();
    rows = r.rows; input = 'api'; requestUrl = r.url; fetchedAt = new Date().toISOString();
    await mkdir(RAW_DIR, { recursive: true });
    await writeFile(resolve(RAW_DIR, `nasdaq-comp-${iso(new Date())}.json`), r.raw); // 원본 응답 보관(커밋 대상 아님)
  }

  const v = validateDaily(rows, REQUIRED);
  v.warnings.forEach((w) => console.warn(`[경고] ${w}`));
  if (!v.ok) {
    v.errors.slice(0, 20).forEach((e) => console.error(`[오류] ${e}`));
    throw new Error('검증 실패 — 파일을 쓰지 않습니다');
  }

  const terms = {
    t1: sliceRange(rows, WINDOWS.t1.from, WINDOWS.t1.to),
    t2: sliceRange(rows, WINDOWS.t2.from, WINDOWS.t2.to),
  };
  const crossCheck = doCross ? await crossCheckYahoo([...terms.t1, ...terms.t2]) : null;

  const out = {
    meta: {
      index: 'NASDAQ Composite',
      symbol: 'COMP',
      aliases: ['^IXIC'],
      field: 'Close/Last (일별 종가)',
      source: {
        name: 'Nasdaq 공식 Historical Data',
        page: 'https://www.nasdaq.com/market-activity/index/comp/historical',
        api: 'https://api.nasdaq.com/api/quote/COMP/historical?assetclass=index',
        request: requestUrl,
      },
      input,
      fetchedAt,
      sourceFirstDate: rows[0][0],
      sourceLastDate: rows[rows.length - 1][0],
      sourceRows: rows.length,
      windows: WINDOWS,
      crossCheck,
    },
    terms,
  };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(out, null, 0).replace(/\],\[/g, '],\n[') + '\n');
  console.log(`저장: ${OUT}`);
  console.log(`  출처 ${rows[0][0]} ~ ${rows[rows.length - 1][0]} (${rows.length}거래일) · 1기 ${terms.t1.length}행 · 2기 ${terms.t2.length}행`);
  if (crossCheck) console.log(`  교차 검증: ${crossCheck.source} — ${crossCheck.status} (${crossCheck.detail})`);
}

main().catch((e) => { console.error(e.message ?? e); process.exit(1); });
