# 트럼프 1기·2기 나스닥 비교

취임일 직전 거래일 종가를 100으로 맞춰, 트럼프 1기(2017.01~2021.01)와 2기(2025.01~)의 나스닥 종합지수를
**취임 후 경과 월** 기준으로 겹쳐 비교하는 대시보드. (이 레포의 매매 시스템과는 무관한 별도 페이지입니다.)

## 기준

| 항목 | 정의 |
|---|---|
| 지수 | NASDAQ Composite (Nasdaq 표기 `COMP`, Yahoo 표기 `^IXIC`), 일별 종가 |
| 기준값 (0개월 = 100) | 취임일 직전 거래일 종가 — 1기 2017-01-19, 2기 2025-01-17 (2025-01-20은 휴장) |
| 경과 월 n | 취임 후 n번째 달력 월의 마지막 거래일 종가. 1 = 취임한 1월 말, 12 = 그해 12월 말, 48 = 4년차 12월 말 |
| 1기 끝 | 후임 취임 전날 2021-01-19 종가 (월말이 아니므로 48과 49 사이에 따로 표시) |
| 2기 끝 | 수집한 마지막 거래일. 끝나지 않은 달은 월말로 세지 않는다 |
| 급락 구간·MDD | 같은 출처의 일별 종가. 고점 대비 −10% 이상을 주요 급락으로 표시 |

보간·추정 값은 없다. 받지 못한 출처는 값을 채우지 않고 화면에 "확인 불가"로 적는다.

## 구조 — 수집 / 계산 / 화면 분리

```
scripts/fetch-data.ts      데이터 수집: Nasdaq 공식 API → 검증 → src/data/ixic-daily.json
scripts/lib/parse.ts       수집 단계의 순수 함수 (파서·검증·출처 간 대조)
src/data/ixic-daily.json   수집 결과 (두 임기 창의 일별 종가 + 출처 메타)
src/data/source-review.ts  출처 검토 기록 (사람이 적는 메모)
src/lib/series.ts          일별 종가 → 취임 기준 월 단위 시리즈
src/lib/metrics.ts         KPI · 낙폭 구간 · 연도별 집계
src/lib/model.ts           화면이 쓰는 계산 결과 한 벌
src/components/            차트·표 렌더링 (Recharts, Tailwind)
tests/data.test.ts         실제 데이터 기준값 + 계산 로직 + 파서 테스트
```

## 실행

```bash
npm install
npm run dev            # 개발 서버
npm test               # 테스트
npm run build          # 타입 검사 + 빌드 (dist/)
npm run fetch-data     # 최신 데이터로 갱신 (Nasdaq 공식)
npm run fetch-data -- --from-file <응답.json|다운로드.csv>   # 저장해 둔 파일로 갱신
npm run fetch-data -- --cross-check                          # Yahoo Finance 종가와 대조
npm run build:artifact # claude.ai 아티팩트 게시용 묶음 (artifact/)
```

데이터를 갱신하면 2기 선이 그날까지 늘어난다. 검증(필수 날짜, 중복, 주말, 하루 20% 초과 변동)에 실패하면 파일을 쓰지 않는다.

## 출처

- 사용: Nasdaq 공식 Historical Data — https://www.nasdaq.com/market-activity/index/comp/historical
- 2026-12-15 수집 시점에 Yahoo Finance(HTTP 429), Stooq(자동 접근 확인 페이지), FRED(연결 끊김)는 받지 못해 교차 검증은 하지 못했다.
