# crypto-pattern-backtest

## 프로젝트 목적
암호화폐 차트 패턴 자동 감지 → 백테스트 → 자동매매 시스템

## 현재 상태 (2026-06-29)
- 검증 완료 패턴: engulfing(validated), fvg(passed), inverted_hammer(passed), marubozu(passed)
- 하모닉 패턴: gartley/bat/butterfly 4h + bat_1h/butterfly_1h **등재 정지(2026-09-03, 룩어헤드)** —
  아래 '전체 점검' 참조. crab/shark/cypher 보류(표본부족/mean<eff)
- **신규 4h 패턴**: three_soldiers_4h PASSED (n=908, mean=+1.04%, OOS 3/4, p<0.0001)
  - bull_btc/bull_altseason → 롱 전용, bear/sideways 스킵
  - 나머지 6종 기각 (three_crows/breakout_retest/equal_highs_lows/vwap_rev)
- **신규 1h 패턴**: bat_1h PASSED (n=108, mean=+1.46%, OOS 4/4, boot_p=0.034)
- **triple_bottom_1w 등재 정지 (2026-09-03, 룩어헤드 재검증 REJECT)** — 아래 '전체 점검' 참조. 종전 기록:
- **신규 1w 패턴**: triple_bottom_1w PASSED (2026-08-29 2차 연장검증, n=141,
  mean=+7.72%, median=+10.19%, boot_p=0.023, OOS 2/4) — 사용자 지정 패턴
  (차트 5장) 데이터화. 1d 5년 리샘플, 레짐 무관 롱, detlib가 1w/1M 리샘플 지원.
  **4h는 1차(130일 bear 단일구간) 통과였으나 2차(3년, n=1875)에서 median
  음수/boot_p 0.32로 번복·철회** — 단일 레짐 아티팩트 교훈. 15m/1h/1d/1M 및
  거울상 triple_top 전 셀 기각(1d는 median -4.8% 복권형, 1h는 n=2765로 확정
  기각, 1M은 mean 음수). report_triple_pattern.md
- **신규 1h 패턴**: butterfly_1h PASSED (n=161, mean=+1.59%, OOS 4/4, boot_p=0.024)
  - 레짐 무관 전 구간 양수 (bear Q4도 양수), 스케줄러 all regimes 탐지
  - 나머지 10종 기각 (gartley_1h boot_p=0.092 경계 탈락 포함)
- 레짐 스위치: bull_btc→롱, bear/altseason→숏 (실제 표 direction_switch.json — bull_btc 롱/롱,
  bull_altseason engulfing 숏·fvg 롱, bear engulfing 롱·fvg 숏, sideways FLAT. 2026-06-24 고정 표,
  regime_switch.json by_pattern 의 n≥20·mean>0 만 본 것 — **median/boot_p/OOS 게이트는 미적용**.
  registry 의 engulfing_short/fvg_short 는 무조건부 표본에서 rejected. 2026-09-03 점검에서 확인, 사용자 판단 보류)
- 청산 로직: 방식A(±10%) / 방식D(-8% 손절+조건부 익절) 병행
- 방식D 게이트: Calmar 기반 — engulfing/fvg/engulfing_short → D 채택, fvg_short → A 유지
- **청산 방식 E·F 기각** (2026-07-03): E(Chandelier ATR22×3) vs D 0/3 전패(MDD -71.5%),
  F(50%익절+본전+트레일) pooled 0/3 (fvg_short만 2/3) — 페이퍼 병행 등재 안 함 (method_e/f.py, report.md)
- **고정 익절(방식T) 5수준 전부 기각** (2026-09-01): 방식D + 진입가 +k% 익절
  (k=10/15/20/25/30%) — 패턴 7종 x arm 6개 35셀. 최대표본 fvg(n=446)에서 전 수준
  **t=-3.4~-4.2 강한 유의 열세**(CAGR 27.0%→10.0%). 최선인 T25도 짝지음 2/7·CAGR 3/7.
  · **방법**: 실거래 자본 분할 대신 **같은 신호에 두 규칙 동시 적용(짝지음)** — 가격 경로가
    동일해 종목·시점 교란이 상쇄, 분할 대비 검정력 수십 배. '+k% 익절'은 가격의 결정론적
    함수라 백테스트로 정확히 재현되므로 실거래 분할이 불필요.
  · **자산곡선 병기**: 건당 평균은 자본 회전율(복리)을 못 본다 → 실사이징(잔고20%/12포지션/2x)
    시간순 시뮬레이션으로 CAGR/MDD/Calmar 측정. 회전율 2배로 빨라져도 복리 이득이
    잘라낸 큰 승자를 보상 못함.
  · **기전**: 익절은 승률·중앙값을 올리고 평균을 낮춘다(engulfing 승률 44%→56%,
    중앙 -5.30%→+9.80%, 평균 +4.64%→+2.16%) — 오른쪽 꼬리 절단.
  · 재시험 후보 2건: fvg_short 한정 T25/T30(t=2.12/2.79, 다중검정 미보정),
    inverted_hammer 한정 T10(Calmar 0.10→0.46이나 짝지음 t=0.17·비단조).
  · **익절 규칙 다섯 번째 기각**(E·F·G·H에 이어). 실거래 청산 규칙 변경 없음(방식D 유지).
    method_t.py / test_method_t.py / report_take_profit.md
- **청산 방식 G·H 기각** (2026-07-06): G(복합스코어 60/80점) pooled 0/3 — 단
  **inverted_hammer에서 2/3 우위(+8.32% vs +4.04%, Calmar 2배)** → 데이터 누적 후
  '해당 패턴 한정 G' 재검토 가치. H(HH 3봉실패) 전 패턴 0/3(조기청산). 참고: 손절 공유
  방식은 MDD 동률이라 3축 전승 구조적 불가 (method_g/h.py, report.md)
- **≤1h 단타 5축 전수 기각** (2026-08-29): 횡단면반전/펀딩극단/청산캐스케이드/
  시간대/거래량쇼크 15셀 전부 REJECTED. **선행 발견: 하위 TF 기존 판정은 측정
  오류** — 동결 라벨(±10%/20봉)이 1h에서 배리어 도달률 0%(전부 시간초과)라
  측정값이 '랜덤−수수료'로 수렴. 무엣지 랜덤워크 mean −0.218% ≈ 실측 15m −0.234%.
  하위TF 전용 프레임 신설(intraday_lab.py: ±1.5ATR 배리어, TF별 보유한도,
  수수료마진 게이트). 재측정 후에도 5축 전부 베이스라인(−0.25%)과 구분 불가.
  유일 실마리였던 cascade_fade_long_1h는 **2차 사전등록 재시험(1h 3년)에서
  통과** — n=312, mean +2.43%, median +1.17%, boot_p 0.000, OOS 3/4,
  절사평균 +1.87%(상위5거래 기여 10.8%). 고변동성 조건은 불필요(신호 79%가
  이미 고변동 국면). **단 배포 불가 — registry는 passed_not_deployed**:
  스케줄러 4h 주기·Actions 지연 10~90분으로 진입시점 이탈, eval_D/eval_A의
  ±8~10% 손절·30/20봉 보유가 검증치(±1.5ATR/12h)와 5~10배 불일치.
  실행 인프라(상시 서버 + 하위TF 청산 경로) 선결. report_intraday.md
- **하위 TF 청산 경로 구축** (2026-08-30): registry `exit_spec` 이 있는 패턴만
  ATR 배리어로 청산하는 별도 경로 신설 — 기존 1d/4h/1w/1h 등재 패턴의 청산
  동작은 불변(exit_spec 없음 → eval_D/eval_A 그대로).
  · `paper_executor.eval_I` — 진입 시 확정된 ±1.5×ATR14 배리어 + 12봉 시간청산.
    검증 프레임 `intraday_lab.outcome_atr` 과 수익률 완전 일치(테스트로 고정).
  · **거래소측 OCO 브래킷** — 진입 시 손절+익절을 OKX algo(ordType=oco)로 동시
    등록. ±1.5ATR(≈0.75~1.5%)는 스케줄러 4h 주기 안에 양방향 다 지나가므로
    엔진이 봉을 읽어 청산하는 방식으로는 집행 불가 → 거래소에 미리 걸어둔다.
    엔진이 담당하는 건 시간청산(12봉)뿐.
  · `ensure_stop_orders(stop_map=)` — 재등록 시 **포지션에 기록된 손절가** 사용
    (종전 ±8% 고정은 ATR 패턴에서 검증치와 5~10배 어긋남). oco 주문도 pending
    조회에 포함(중복 등록·고아 오인 방지), algoId 중복 제거.
  · **봉 식별 date→ts 교정** — `load_ohlcv` 에 ts 병기, 신호·포지션에 ts 기록.
    1h는 하루 24행이 같은 date 라 기존 `_date_idx` 가 그날 **첫 봉**을 진입봉으로
    잡던 문제(배포된 bat_1h/butterfly_1h에도 해당) 해소. 구 포지션은 date 폴백.
  · `MAX_HOLD_BY_TF` 는 **의도적으로 계속 미사용** — eval_D에 꽂으면 배포된
    4h/1h 패턴의 청산 규칙이 검증 당시와 달라진다. test_intraday_exit.py (42+7건)
- **매시 크론 전환 + cascade_fade_long_1h 실거래 배포** (2026-09-01, 사용자 승인):
  크론 `0 */4 * * *` → `0 * * * *` (24회/일). **배포된 패턴의 탐지 시각 집합은 불변.**
  · **느린 TF 게이팅** — `scheduler.SLOW_TICK_HOURS=(0,4,8,12,16,20)`. 1d FOCUS /
    adopted(1d·4h·1w) / 4h전용 / 하모닉 블록은 이 6틱에서만 돈다. 이유: scheduler 는
    `rows[last]`(형성 중인 봉)에서 탐지하고 중복 방어 키가 날짜 단위라, 실행을
    6→24회로 늘리면 '하루 1회 진입'이 **더 이른 시각·덜 형성된 봉**에서 잡혀
    진입 분포가 검증 당시와 달라진다.
  · **bat_1h/butterfly_1h 도 6틱 유지** — exit_spec 이 없어 진입 지연 민감도가
    측정된 적이 없다. 매시 도는 것은 **exit_spec 보유 패턴뿐**(현재 cascade 하나).
  · **닫힌 봉 탐지**(`_closed_idx`) — exit_spec 패턴은 형성 중인 마지막 행이 아니라
    `rows[-2]`(닫힌 봉)에서 탐지. CSV 마지막 행은 거래소가 주는 미완성 봉인데
    (fetch_data 가 걸러내지 않음) 검증은 닫힌 봉 종가 기준이라, 그냥 두면 검증과
    **다른 신호 집합**으로 실거래가 돈다. 합성 봉 기능 테스트로 고정.
  · **체결가 기준 배리어 재정렬** — 실체결가가 신호봉 종가와 다르면(시장가라 수십 분
    뒤 체결) ±k×ATR 을 **체결가 기준으로 재계산**하고 OCO 를 재등록한다.
    검증(`outcome_atr`)이 배리어를 진입가 기준으로 잡기 때문. 안 하면 체결가로부터의
    거리가 ±1.5ATR 이 아니게 된다.
  · **사이징·레버리지 규칙 신설 — sizing.py (2026-09-02, 기본 legacy)**: 현행 '가용잔고 x20%,
    2x 고정'은 **진입 순서**가 크기를 정하고(POL $96 → ARB $77 → ADA $31, 전부 free x0.2 로
    재현) 등급·확증 배수는 **페이퍼 기록에만** 곱해졌다(`[사이징]` 로그가 실주문과 2배 어긋남).
    · risk-based: 건당 위험 = equity x RISK_FRAC, 명목가 = 위험/손절거리, 레버리지 =
      floor(1/(2x손절+MMR)) 상한 LEV_CAP — **청산가가 손절가의 2배 밖**. 8% 손절이면 최대 5x.
      레버리지는 명목가를 바꾸지 않고 증거금만 줄여 동시 포지션 수를 늘린다(핵심 사실).
    · **연구 결과(2026-09-02, 1,093건·부트스트랩 300회)**: 사전 기준(MDD중앙≥−35%, P(ruin)<5%)을
      만족하는 건 **위험 0.5%/2x 뿐** — 현행 legacy 는 MDD중앙 **−59.9%**(p10 −77%)로 기준 밖.
      즉 **'작다'는 전제 기각, 현행이 오히려 크다.** 레버리지는 같은 위험에서 2→5x 올려도
      CAGR 43→36% / MDD −67→−76% — 명목가 불변, 동시 노출만 증가. 위험 1%에선 2x=3x 완전 동일.
      권고 규칙은 equity<$320(C등급 $457)에서 최소증거금 미달로 스킵 → **현 계좌($285)엔 작동
      불가**. 선택지 4개는 report_sizing.md.
    · **채택: risk 1%/2x (2026-09-02 사용자 결정 ③, 실거래 반영)** — `SIZING_MODE="risk"`,
      `RISK_FRAC=0.01`. 권고 0.5%가 현 계좌에서 주문이 안 나가 실사용 불가라, **지금 쓸 수 있는
      가장 큰 개선**을 택했다. legacy 대비 CAGR +39.3%→+38.8%(사실상 동일)인데 boot MDD중앙은
      −59.9%→**−43.1%**(p10 −77.1%→−60.7%). 문턱 equity $160. **사전 기준(MDD중앙≥−35%)은
      여전히 미충족** — 통과하는 건 0.5%뿐이므로 equity가 $320을 넘으면 0.5% 하향을 재검토.
    · **낙폭이 줄어드는 기전은 '항상 더 작아짐'이 아니다** — legacy 는 free×20%라 진입 순서가
      크기를 정해 첫 진입이 크고 뒤로 갈수록 잘게 쪼개진다($95.96→$76.83→$31.45). risk 는
      equity 기준이라 몇 번째든 같다. MDD 는 '큰 초기 진입들이 동시에 물릴 때' 생기므로
      잘리는 쪽은 초기 대형 진입이고, free 가 낮은 상태에선 risk 가 오히려 크다
      (현 계좌 실측: risk $17.83 > legacy $14.73). test_sizing.py 가 이 성질을 고정한다.
  · `paper_executor.SIZING_MODE` — 2026-09-02 "risk" 전환 완료(그 전 기본은 legacy). `sizing_study.py`
      (7패턴 방식D 거래 전부를 한 포트폴리오로 시간순 시뮬 + 블록부트스트랩 300회)가
      "boot MDD중앙 >= -35% AND P(ruin)<5% 중 Calmar 최대" 기준으로 RISK_FRAC/LEV_CAP 을
      정한 뒤 사용자가 "risk" 로 전환. 단일자산 Kelly 는 참고만(알트 상관으로 과대).
    · `exchange.place_swap_entry(leverage=)` 주문별 레버리지, 미지정 시 2x 폴백.
      test_sizing.py 34건 (legacy 가 실거래 로그 3건을 정확히 재현하는지 포함).
  · **스케줄 누락률 실측 + 워크플로 분리 (2026-09-02)**: 스케줄 실행 428건 전수.
    **발화율** 매시(6/29~7/02) 81% / **4h(7/02~9/01) 99%** / **매시(9/01 10:30~) 27%**
    (15틱 중 4: 15:24·19:16·22:27·00:52). 정시 매시 크론은 이 레포에서 반복 불안정 —
    GitHub 문서상 매 정시가 부하 피크. **캐스케이드 검증(실측 지연 100건)은 발화된
    실행만 표본이라 누락을 반영하지 않았다.** 현 상태로는 d<=1 81% 전제 미충족.
    · **게이팅 회귀**: `is_slow_tick(now.hour)` 는 큐 지연이 정각을 넘기면 느린틱을
      놓친다 — 4h 시대 364건 중 **27%**, 8/05·8/06·8/27 은 **6틱 전부**. 머지 후 9/1
      오후 1d/4h 탐지가 기대 4회 중 **1회**(00:52)만 돌았다.
    · **수정**: 메인 `daily_scheduler.yml` 을 `0 */4 * * *` 로 복귀 + **항상 --slow**;
      신설 `fast_scheduler.yml` 매시 **`7 * * * *`(정시 회피) + 항상 --fast**(exit_spec
      패턴 진입 + 청산/손절점검만). 같은 concurrency 그룹으로 직렬화. `scheduler._tick_flag`.
      시간 판정은 플래그 없을 때 폴백으로만. 기존 패턴 케이던스 **원상복구**.
    · **오프셋 매시 크론도 실패 → 외부 트리거 전환 (2026-09-02, 사용자 결정 ①)**: 워크플로
      분리 머지(01:52) 후 fast `:07` 5틱(02~06시) **0/5**, daily 04:00 틱도 **미발화**
      (06:46 기준 166분 경과 — 4h 시대 368건 분포의 p99가 188분이라 사실상 유실).
      4h 크론까지 멈춘 건 워크플로 수정 직후라
      재등록 지연 가능성 있으나, 어느 쪽이든 GitHub schedule 만으로는 '1h 이내 진입' 전제를
      못 지킨다. **Supabase pg_cron → GitHub `workflow_dispatch` API** 로 러너를 깨운다
      (`supabase_external_trigger.sql`, 사용자가 Supabase SQL Editor 에서 실행). fast 매시
      :03 / daily 00:00 oncefull + 04·08·12·16·20:00 oncequick — **발화 시각 집합은 GitHub
      크론과 동일**(SLOW_TICK_HOURS).
    · **작동 확인 (2026-09-02)**: fast 09:03/10:03/11:03/12:03 전부 :03:01 정시 발화,
      러너 시작 지연 0초. daily 12:00:01 발화 + `실행 모드: oncequick --slow` 확인.
      두 달간 25분~3시간씩 밀리던 GitHub 크론과 질적으로 다르다.
    · **fast 의 GitHub schedule 폴백 제거 (2026-09-02)**: 폴백을 남기면 daily 와 공유하는
      concurrency 그룹에서 **먼저 대기 중이던 실행이 취소된다** — GitHub 는 같은 그룹에 새
      실행이 큐에 들어오면 pending 을 취소한다(`cancel-in-progress: false` 여도 그렇다).
      실측: 12:03 외부 트리거 실행이 12:04:30 폴백 진입으로 **cancelled**(이번엔 폴백이
      대신 돌아 손실 없음). 거울상으로 daily 가 pending 인 사이 fast 가 큐에 들어오면
      **daily 가 취소되어 느린TF 탐지를 4시간 통째로 잃는다.** 발화율 0~27% 짜리 폴백을
      위해 감수할 위험이 아니라 제거했다. daily 폴백은 유지(4h 간격이라 겹칠 창이 좁고
      두 달 99% 실적). 외부 트리거가 멈추면 로그 401 로 드러나며 수동 dispatch 로 메운다.
      PAT(fine-grained, Actions write 만, 1년 만료)는 Vault `github_pat_dispatch`, 발화·응답은
      `gh_dispatch_log`(204 정상/401 만료/404 권한/422 inputs). **발화율 측정은 이제
      `workflow_dispatch` 이벤트도 세야 한다.** 남은 위험: PAT 만료 시 조용히 멈춤(로그 401),
      Supabase 무료 플랜 프로젝트 일시정지(러너가 매 실행 DB 쓰므로 비활성 아님).
      04:00 누락분은 05:40 수동 dispatch 로 대체 실행(예외 없음, 신호 0, equity $281.73).
      test_external_trigger.py (31건) 가 SQL 의 워크플로명·mode·시각을 레포와 맞춘다.
    · OKX 감사(9/2 01:09): 실포지션 4(ADA/ARB/POL/UNI, 손절 4건 전부 live), uPnL +$24,
      8/30 이후 실현 −$2.81. **equity $502→$271 은 사용자 자금 이동으로 확인**(매매 아님,
      2026-09-02 확인 — 이상징후로 재조사 말 것). **POL 숏 절반 9/1 10:31 청산도 사용자
      수동 청산으로 확인.** 그 결과 POL 손절 algo 가 원수량(sz 213) vs 실포지션 107 로
      남았으나 **reduceOnly=True 라 위험 없음**(진입 로그에 폴백 경고 없음 → OKX 가
      포지션 크기로 제한). 단 `ensure_stop_orders` 는 손절 '존재'만 보고 **수량을 비교하지
      않는다** — 수동 개입 시 장부 수량이 어긋난 채 유지된다(기록 정확도 갭, 별도 과제).
      trades 테이블에도 live_mode/pnl_usd 컬럼 없음(pnl $200 가정 재구성 → daily_summary 왜곡).
    · **2026-09-03 22:04~23:03 KST equity $318→$262·free $107→$55 급감은 사용자 출금으로 확인**
      (2026-09-04 확인. OKX 감사: 포지션 3건·손절 4건 불변, 청산 이력 없음 — 이상징후 아님).
  · **entry_ts 유실 — 배포 직후 실측으로 발견(2026-09-01)**: Supabase `positions` 에
    `entry_ts`/`target`/`live_mode` 컬럼이 없어 insert 시 `insert_tolerant` 가 자동
    제외한다(실행 로그 '스키마 미존재 컬럼 제외'). 러너는 파일시스템이 매번 비어
    DB 가 유일한 원천이므로 **2026-08-30 의 ts 교정이 실거래에선 무효였다.**
    복원된 1h 포지션은 `_bar_idx` 가 date 폴백 → 그날 첫 봉을 진입봉으로 잡아,
    eval_I 가 **진입 이전 봉**을 스캔해 있지도 않은 청산을 만들고 수익률까지 오염된다.
    · `target` 은 `barriers_of` 대칭 복원으로 이미 방어됨, `live_mode` 는 method 의
      LIVE 인코딩으로 폴백됨 — **실제 미방어는 `entry_ts` 하나.**
    · 임시 방어: exit_spec 패턴이 entry_ts 없이 복원되면 **엔진 청산을 보류**하고
      거래소 OCO 에 맡긴다(없는 청산을 만드는 것보다 안전). test_intraday_exit.py.
    · **근본 해결은 DB 컬럼 추가** — `positions.entry_ts`(bigint) 추가 시 분기는
      자동 소멸. 추가 전까지 캐스케이드는 시간청산(12봉)이 돌지 않는다.
  · **미해소 gap(의도적)**: 형성 중인 봉 탐지는 exit_spec 패턴에서만 고쳤다. 기존
    배포 패턴은 여전히 `rows[-1]` 에서 탐지한다 — 종전 동작을 바꾸지 않기 위해
    그대로 뒀다. **별도 과제로 재검토 필요**(레포 전반에 걸친 검증-실행 불일치).
  · test_cron_split.py (30건) / test_cascade_detector.py 8절이 크론 문자열·틱 시각·
    배포 상태를 고정 — 크론이 4h 로 돌아가면 테스트가 깨진다
  · **tests.yml 신설** — 종전에는 테스트를 도는 CI 가 아예 없어서 위 고정 장치가
    로컬 실행에만 의존했다(= 아무것도 못 막음). 이제 push/PR 마다 7종을 돌린다.
  · **스케줄 크론은 기본 브랜치 기준** — Actions schedule 은 default branch 의
    워크플로만 실행한다. 즉 크론 변경도 캐스케이드 배포도 **master 병합 시점에**
    발효된다(둘이 같은 커밋이라 원자적 — 매시 크론 없이 캐스케이드만 도는 구간 없음)
- **캐스케이드 1h 크론 재평가 — 서버 불필요 결론** (2026-09-01): 실측 Actions 지연
  분포 + 마찰 민감도. **1시간 크론만으로 게이트 통과 → 상시 서버 투자 불필요**(비용 0).
  · **실측 지연 100건**(daily_scheduler schedule 실행): 중앙 25.1분 / 평균 40.7분 /
    p75 37.5 / p90 91.5 / p95 188.3 / 최대 231.5 / **60분 이내 82%**. 고정값이 아니라
    신호마다 부트스트랩 추출(시드 고정)해 씌운다 — 1차 지연시험은 고정값이었다.
  · **크론 비교**: 4h(현행) mean +0.58% / **median -0.37%** REJECTED (d<=1 비율 12%)
    vs 1h(제안) mean **+1.54%** / median **+0.31%** / boot_p 0.000 / OOS 2/4
    **PASSED** (d<=1 비율 **81%**). 결정적 차이는 d<=1 비율 12%→81%.
  · **서버 기여분은 '꼬리 제거'뿐**: `1h+서버` 행이 `이상 d=1` 과 수치가 완전히 같다
    (+1.88%) — 동결 라벨이 1h 봉보다 잘게 못 봐서 지연 1분과 59분이 같은 칸이다.
    즉 이 프레임은 한 시간 안쪽을 분해하지 못한다. d=0(+2.43%)=서버 상한,
    d=1(+1.88%)=60분 내 모든 지연의 하한, 실제는 그 사이. 측정 가능한 서버 가치는
    건당 +0.34%p(꼬리 제거), 상한까지 보면 +0.34~+0.89%p. **크론만으로 통과하므로
    배포에 서버는 불필요.**
  · **마찰 내성 왕복 0.4%** (동결 가정 0.2%의 2배, OKX taker 실비 0.1%). 0.6%부터
    중앙값 음수로 기각. 무너지는 건 항상 중앙값 — 평균은 0.8%에서도 +0.94% 양수라
    소수 대박 의존형으로 변질되고 게이트가 이를 잡는다. lab.evaluate 의 fee_ok 가
    동결 0.2% 고정 잣대라 스윕 arm 은 verdict_at_fee 로 재판정.
  · **지연 통계 정정**: 세션 중 median 16.0 / p90 172.9 로 잘못 보고했던 값을 실행
    로그에서 재계산해 정정(실제 25.1 / 91.5). 결론 불변이나 꼬리가 더 얇다.
  · **남은 blocker는 크론 분리 하나**: 크론을 `0 * * * *` 로 바꾸는 것만으로는 안 된다.
    scheduler 는 `rows[last]`(형성 중인 봉)에서 탐지하고 중복 방어 키가 날짜 단위라,
    매시 실행은 **1d/4h 배포 패턴의 탐지 기회를 6→24회로 늘려** '하루 1회 진입'이 더
    이른 시각·덜 형성된 봉에서 잡히게 만든다 = 배포된 engulfing/fvg/ih/marubozu/
    하모닉4h/bat_1h/butterfly_1h 의 진입 분포가 검증 당시와 달라진다. **권장 방안(A)**:
    크론은 매시로 바꾸되 UTC 00/04/08/12/16/20 이 아니면 1d/4h 탐지 블록을 스킵.
    청산·ensure_stop_orders 는 매시 돌아 오히려 개선.
  · **여유는 크지 않다**: median 이 문턱 위 +0.31%p(d=0 의 27%), OOS 2/4 는 최소 기준
    정확히 걸침, Q4 약세(n=27 mean -0.26%)를 1차와 공유. registry status
    **passed_not_deployed 유지** — 크론 분리 선행 + 실거래 활성화는 사용자 판단.
    validate_cascade_realistic.py / test_cascade_realistic.py / report_cascade_deployment.md
- **캐스케이드 진입 지연 민감도** (2026-09-01): cascade_fade_long_1h 배포 선결조건 측정.
  신호는 고정하고 진입 봉만 뒤로 밀어(배리어·보유한도 모두 진입시점 재계산) 감쇠를 측정.
  d=0 이 1차 검증(n=312 +2.43%)을 정확히 재현 — 정합성 확인.
  · **엣지가 시간당 약 25% 감쇠**: d0 +2.43%(PASSED) / d1 +1.88%(PASSED) /
    d2 +1.09%(기각) / d3 +0.07% / d12 **-1.53%**(부호 역전, boot_p 1.000)
  · **현행 4h 주기(평균 지연 2.6~3.6h)는 전 조건 기각** — mean 은 +0.59~0.78%로
    boot_p 0.001~0.007(여전히 유의)이나 **중앙값이 음수**(-0.24~-0.37%)라 게이트 미달.
    지연되면 소수 대박 의존 형태로 변질(1차의 '상위5거래 10.8%' 건전 분포가 무너짐).
  · **판정 DELAY_SENSITIVE** — 엣지는 실재하나 **1시간 이내 진입이 배포 필수조건**.
    이제 기술 문제가 아니라 투자 판단. 단 d=1 자체가 23% 감쇠값이라 여유 작음.
    validate_cascade_delay.py / test_cascade_delay.py / report_followup_2026_09.md
- **inverted_hammer 한정 청산(G/T10) 기각** (2026-09-01): 방식G(2026-07-06)와
  방식T10(2026-09-01)이 IH 에서만 방식D를 이겨 반복적으로 보였으나, **사후 선택된 셀**이라
  '특별하다'를 반증하는 3종 시험을 설계. 결과 **T10 1/3, G 0/3 → NOISE, 추격 중단**.
  · 시간분할: T10 전반 -0.33%/후반 +0.72%, G 전반 +2.39%/후반 -1.00% (둘 다 부호 역전)
  · 부트스트랩 CI: T10 [-2.19%,+2.34%], G [-1.99%,+4.03%] — 둘 다 0 포함
  · 대조군: T10 은 IH 1위지만 +0.2%로 2위와 동률, G 는 triple_bottom(+18.3%)이 IH(+0.7%) 압도
  · 짝지음으로 재면 IH 우위가 +0.20~0.68%p 에 불과. 2026-07-06 의 'G +8.32% vs D +4.04%'는
    현 데이터·프레임에서 재현 안 됨 — '두 규칙이 같은 패턴에서 신호' 관찰 자체가 착시.
    validate_ih_exit.py / report_followup_2026_09.md
- **방향 인지 레짐 청산(방식R) 기각** (2026-09-03): 현행 eval_D 의 레짐 청산은
  `regmap[j] != entry_reg` 로 **방향을 안 본다** — bear 에서 잡은 롱이 bull 로 유리하게
  바뀌는 순간 청산된다(사용자 관찰). 방식R = '불리 국면으로 들어가는 전환'에만 청산.
  7패턴 n=1,091 짝지음: 합산 +0.597%p, t 1.58, 패턴재표본 boot_p 0.006, 짝지음우위 6/7,
  CAGR우위 4/7 — 그러나 **분기 거래 285건 중 R 승률 44%** 로 사전기준 ④ 탈락 → REJECT.
  · **롱은 맞고 숏은 틀리다**: bear 진입 fvg 롱 n=134 는 +2.39→+5.29% (boot_p 0.006)로
    사용자 직관대로. 그런데 bull 진입 fvg 숏 n=188 은 −2.05→−2.58% (boot_p 0.975)로 손해.
    대칭 규칙이 안 맞는다.
  · **건당은 올라도 CAGR 은 반토막(fvg 22.9→12.3%)**: 보유 10.5→14.5봉으로 회전율 하락 +
    손절이 진입가 고정이라 버티는 동안 번 걸 −8% 까지 반납(stop 206→244, 중앙값 −8.2%).
  · R1(sideways 중립)≡R2(sideways 불리) 전 패턴 동일 — 표본에 sideways 전환 0건.
  · **2차 후속 가설 3개도 전부 REJECT** (2026-09-03, 사용자 지시, 기준 ⑤ 전후반 양수 추가):
    RL(롱만 R1) +0.548%p CAGR우위 3/7 분기승률 46% / RB(R1+유리전환시 본전이동) +0.536%p
    분기승률 43% 후반 −0.11 / RLB +0.490%p. **본전 이동은 1,091건 중 12건만 발동**하고 R1 대비
    미세 악화. 해석 정정: fvg 롱 분기 161건 중 bull 진입 ≈124건은 D 가 **bull_btc↔bull_altseason
    라벨 전환**에서 청산하던 것을 R 이 '유리→유리'로 보고 버티다 −8% 에 걸린 것. 즉 D 의
    라벨 전환 청산이 bull 진입 알트 롱의 조기 출구 역할을 하고 있었고, 본전 이동은 '유리로
    들어가는' 순간에만 걸려 이미 bull 에서 진입한 거래엔 무효. **확실한 건 하나** — bear 진입
    롱을 bull 전환에 청산하지 않는 것은 옳다(fvg n=134 +2.9%p boot_p 0.006, 4 arm 동일).
  · **3차 RA(altseason 인지)+홀드아웃도 REJECT** (2026-09-03, 사용자 지시): 마지막 365일
    (n=233) 홀드아웃, train n=858. RA +0.387%p(비유의) CAGR우위 2/7 분기 40% — **RL(+0.744%p)
    보다 나쁨**. altseason→btc 불리 규칙이 triple_bottom(+21.3→−1.0)·IH 의 출구를 막았다 —
    R1 의 triple_bottom 대박은 정확히 그 전환을 버텨서 난 것. 2차 해석은 fvg 한 패턴에서만
    성립. **홀드아웃(bear 지배 해)**: RL 분기 6건 0승 7패, RA 는 D 와 분기 0건(발동 상황 없음).
  · **세 라운드 종합 — 여기서 멈춤(4번째 변형은 과적합)**. 불변 사실: bear 진입 롱의 bull 전환
    유지는 매번 재현(train fvg n=73 +5.3~5.5%p boot_p≤0.004). 그러나 규칙화하면 부작용이 상쇄 —
    분기 거래 승률이 한 번도 50% 를 못 넘음(44/46/43/44/47/40%). 남은 경로는 **실거래 병행
    기록**(A/D 처럼 R-롱한정을 3번째 장부로, 주문은 D 그대로) — 사용자 승인 사항.
  · **방식R 그림자 장부 배포** (2026-09-03, 사용자 승인): `paper_executor.eval_R`(RL 규칙,
    test_shadow_r 가 method_r.outcome_r("RL") 과 400 시나리오 완전 일치로 고정) +
    `shadow_r_records` — **R_SHADOW_SINCE(2026-09-03) 이후 진입한 방식D 롱 거래**(exit_spec
    패턴 제외, 숏은 RL≡D 라 미기록)를 매 실행 봉 데이터로 재평가해 해소되면 method="R"
    행 추가(live_mode=False). **주문·포지션 수명·live 집계 무변경** — 롱에서 R 청산은 항상
    D 와 같거나 늦으므로 포지션이 아니라 **D 거래 기록**에서 재평가한다(D 청산 뒤에도 R 은
    미결일 수 있음). 진입봉은 같은 실행이면 entry_ts, DB 복원분이면 date 폴백(D 와 동일).
    tf 는 universe.json adopted 목록 우선(`_pattern_tf`, triple_bottom→1w). daily_summary 는
    A/D 만 합산하므로 무영향, paper_summary 에 R 블록 추가. 현 오픈 3건(ARB/ADA/UNI, 9/3
    이전 진입)은 대상 아님. **판정 시점: 분기 거래 n≥50** — 그 전엔 기록만.
  · 실거래 주문 규칙 무변경(D 유지). method_r.py / test_method_r.py(65건) /
    test_shadow_r.py(26건) / report_regime_exit.md
- **전체 로직 점검 → 수정 (2026-09-03, 사용자 지시 "최적의 형태로 진행")**: report_audit_2026_09.md
  · **하모닉 5종 룩어헤드 — 등재 정지**: detect_harmonic 이 D 피벗 봉을 신호로 찍는데 피벗 확정에
    이후 3봉이 필요해 마지막 봉은 절대 신호가 못 됐다(합성 300회 0/300, **배포 이래 진입 0건**).
    백테스트는 미래 3봉을 보고 D 를 골라 등재 수치가 낙관 편향. 신호를 확정 봉(D+PIVOT_WINDOW)으로
    고치고(confirm=True) gartley/bat/butterfly 4h·bat_1h/butterfly_1h 를 suspended_lookahead 로.
    복귀는 validate_confirm_bar.py(new/old 두 판) PASSED 셀만, 사용자 결정. triple_bottom 도 L3
    미확정 돌파를 세고 있었음 → causal 판(실거래 집합 불변, 수치만 재검증). test_confirm_bar.py
  · **실행 엔진**: 진입·손절·청산가 8자리(4자리는 SHIB/BONK 진입가를 0 으로 → 0 나누기로 run()
    전체 중단 경로) · DB 복원 tf 를 universe 기준으로(triple_bottom 1w 가 1d 로 복원돼 UNI 가 30일
    만기·일봉 레짐으로 평가되고 있었음) · reconcile 이 엔진 D 청산 포지션을 다시 기록해 원래 행을
    덮어쓰던 것 차단 · 킬스위치 fail-closed(잔고 조회 실패 → 진입 보류) · 같은 종목·방향 실포지션
    (거래소 실측+장부) 중복 진입 스킵 · 실체결가는 주문 재조회(종전은 주문 직전 시세) · 체결가 기준
    배리어 재정렬이 '손절 있음'으로 건너뛰어 무효였던 것을 replace= 로 교체 · 실거래 손익
    pnl_live_usd 기록. test_executor_safety.py
  · **사이징**: '위험 1%' 가 실제로는 0.5~0.7% 였다 — 앙상블 등급(백테스트 근거 없음)이 실주문에
    곱해져 단독 1d=C(x0.7), 단독 4h/1h=D(x0.5). 사이징 연구는 등급 없이 돌렸음. 실주문은 등급·TF확증
    배수 없이 equity x 1%(레짐 오버레이만 유지), 등급·확증은 페이퍼 장부·표기 전용.
  · **레짐 결정성**: 형성 중인 오늘 일봉과 실시간 BTC.D 로 오늘 라벨을 만들어 하루 안에 뒤집힐 수
    있었고 eval_D 가 그걸 전환으로 읽을 수 있었다 → 닫힌 봉만 + 오늘=마지막 닫힌 봉 라벨. 진입
    시 raw 레짐을 positions.entry_regime 에 기록해 청산 판정이 맵 재조회에 의존하지 않게. BTC.D
    fetch 실패 시 만료 캐시 우선(프록시 전환 금지). 온체인 레짐 조정은 미검증이라 표시 전용.
    test_regime_determinism.py
  · **재검증 결과(2026-09-03, validate_confirm_bar #1)**: 인과 판 **7셀 전부 REJECT**. gartley_4h +1.48%
    bp.109 / bat_4h −0.26% / butterfly_4h −0.33% / gartley_1h +0.45% med −0.01% / bat_1h −0.82% /
    butterfly_1h −0.36% / **triple_bottom_1w +3.07% med −11.36% bp.164**. old(룩어헤드) 판은 등재 수치를
    재현(부풀림 +0.9~+4.7%p). triple_bottom 은 L3 미확정 돌파 38건(평균 ≈+20%)이 엣지 전부였고 실거래가
    잡을 수 있는 104건은 게이트 미달 → **triple_bottom_1w 도 suspended_lookahead**(신규 진입 정지, 열린 UNI
    는 D 규칙대로). 복귀 후보 없음. `_pattern_tf` 는 suspended 목록도 읽어 UNI 청산 tf(1w) 유지.
    후속 가설(미검증): 미확정 돌파 셋업을 L3+3 에서 '지각 진입' — 별도 사전등록 필요.
  · **DB 스키마 패치 필요(사용자 실행)**: supabase_schema_patch_2026_09.sql — positions.entry_ts/
    target/live_mode/tf/regime/entry_regime, trades.live_mode/pnl_usd/pnl_live_usd/regime/
    entry_regime. 실행 전까지 해당 값은 복원 시 유실(코드는 폴백으로 동작).
  · **손대지 않은 것(판단 보류·후속)**: 숏 라우팅(위 레짐 스위치 항목) · 방식D 가 1d engulfing/fvg
    외 TF 에서 미검증(ih/marubozu/three_soldiers/1h/1w 는 ±10%/20봉 라벨로만 통과) · 기존 패턴
    형성 중인 봉 탐지(별도 과제 유지) · 유니버스 드리프트 · fvg/ih/marubozu 워크포워드 실패 플래그
- **레짐 스케일 연구 기각** (2026-09-03, 사용자 가설 "기각된 규칙이 레짐 문제일 수도"): 현행 일봉 레짐
  (200일선 20일 기울기)에 주봉(slow: 30주선 4주) / 4h(fast: 200봉 20봉) 스케일을 같은 3-신호 구조로
  만들어 청산 소스 교체(D_slow/D_fast, RL_slow/RL_fast)와 진입 필터(F_slow/F_fast)로 짝지음 시험.
  5년 창(n=470)과 최대 창(1d 2019~, n=570) **둘 다 7 arm 전부 REJECT**, 결론 불변.
  · 주봉 레짐 청산 D_slow −2.4~−2.7%p(t −2~−3): 전환이 늦어 번 걸 반납. 4h 레짐 D_fast −5~−6.6%p
    (t −4.4~−4.8, CAGR 우위 0/7): 너무 자주 바뀌어 조기 청산. 진입 필터 F_slow −2.2~−2.8%p: **bear
    진입 롱이 가장 수익 좋은 부분집합**이라 막으면 손해(방식R 불변 사실과 일치). F_fast −0.3%p.
  · 방식R 은 **일봉 스케일에서 가장 좋다**(RL +0.95~+1.66%p, max 창 train 통과 · holdout −0.18 탈락 —
    method_r 결론 그대로). RL_slow/RL_fast 는 RL 보다 나쁨. 층화: slow 계열은 bear 진입에서만 양수
    (단일 레짐 의존), 2024 상승장에서 slow/fast 전부 크게 음수. **레짐 스케일은 원인이 아니다.**
  · regime_multi.py / method_m.py / test_method_m.py(20건) / method_m.yml / report_regime_scale.md
- **유니버스 확대 검토 — OKX 무기한 거래대금 기준** (2026-09-04, 사용자 지시): report_universe_okx.md.
  OKX 무기한 452 중 500봉 이상 101(현 67 + 신규 34). **롱 엣지는 거래대금 1~20위에만**(engulfing top20 PASS
  +3.65%, 21위 이하 전부 기각 — 7월 코호트와 동일). 확대의 실효는 '순위 기준을 무기한 캔들로' 바꾸는 것
  (top20 의 6/20 교체: HYPE/ENA/BICO/BCH/ONDO/TAO 진입). engulfing 숏은 31~101위·현 유니버스에서 통과.
  **fvg 는 900일 창 전 코호트 기각**(마모 플래그 일치, 별도 판정 필요). 전 종목 확대는 근거 없음(81위 이하
  무통과, 틱 4배). 제안 N=80(무기한 30일 거래대금, 토큰화 자산 제외, 500봉 이상).
  · **N=80 적용 (2026-09-04, 사용자 결정 "유니버스 80 적용")**: trading_universe 67 → **80**
    (스캔 #4 순위 1~80). 추가 24(BICO/BCH/ONDO/TAO/CRV/OKB/ORDI/FARTCOIN/JTO/VIRTUAL/LDO/GRASS/
    TRB/MORPHO/BIO/STRK/MERL/CORE/AR/SUSHI/APE/LPT/SSV/KSM) / 제외 11(ICX/PENDLE/IOST/NEO/GRT/GLM/
    1INCH/QTUM/CELO/API3/ZRX — 81위 이하, 데이터 문제 아님). HYPE/ENA/KAITO 는 500봉 미만이라 후보 제외.
    근거·목록은 universe.json `universe_basis_2026_09_04`. 오픈 포지션 ADA(7위)/ARB(11위)/UNI(6위) 전부
    잔류. 신규 종목 1d/4h/1h CSV 는 다음 oncefull 에서 처음 수집(900/130/40일) — 4h/1h 블록은
    data/*_4h.csv 존재 종목을 돌므로 자동 편입. **4단계(캐스케이드 1h 재검증)는 미실행** — 새 종목
    1h 365일 수집 뒤 별도. 분기마다 universe_okx_scan 재실행으로 갱신.
- **게이트 v2 재실행 → triple_bottom_4h(전 레짐)·equal_lows_4h(bear) 배포 (2026-09-05, 자율 반영)**: report_revival.md §7.
  사용자 결정으로 분포 조건 `중앙값>0` → `승률≥35%`(gate.py v2, 핵심 원칙 참조) 후 revival/regime_split_all/
  routing_gate/intraday 재실행. **revival CONFIRMED 3 / 배포 2**:
  · **triple_bottom_4h · ALL 롱 · top30** — n=646 +1.79% med −0.52% 승률 48% bp .000 OOS 3/4, holdout n=212 +1.62%,
    train CAGR +65.9% MDD −13.7% **Calmar 4.83**, 4년 전부 양수. v1 에서는 중앙값 하나로 기각됐던 셀.
  · **equal_lows_4h · bear 롱 · top30** — n=469 +0.97% med −0.01% 승률 50% bp .001, holdout n=406 +1.17%, CAGR +4.0%
    MDD −8.4% Calmar 0.48. **기대값 작음** — '수익이 발생할 수 있으면 진행' 기준 배포. bear 에서만 돌아 지금은 대기.
  · vwap_rev_short_4h · bear 는 여전히 Calmar 0.06 경계값 → 미배포(사용자가 켜면 한 줄).
  · 1d 후보(triple_bottom_1d/double_bottom_1d/donchian20)는 승률이 아니라 **holdout 음수**로 탈락 — v2 로도 안 살아남.
  · **배포 경로**: `adopted_4h_patterns` 항목별 `cohort`("top30" = `_volume_ranked()[:30]`, 검증 turnover_rank 와 같은 정의)
    + `detect_on_closed_bar`(`_closed_idx`) — `scheduler._cohort_symbols`. three_soldiers_4h 는 두 필드 없음 → 불변.
    청산은 eval_D 그대로(OPP 매핑 없음 → 검증 opp_set=∅ 와 일치). 중복 키가 날짜 단위라 종목·일 1회 진입(검증보다 적음).
  · regime_split_all: PASSED 31→39 / STRICT 8→10. 신규 STRICT breakout_retest_4h·ALL / vol_awakening_4h·ALL 을
    CANDIDATES 에 추가(다음 revival 실행에서 확인). routing_gate 18셀·intraday 15셀 판정 불변(기각 셀은 평균 음수).
- **4h 자산곡선(C3) 프레임 정정 → vol_awakening_4h(전 레짐)·equal_lows_4h(bear→전 레짐) 추가 배포 (2026-09-05 저녁, 자율 반영)**:
  report_revival.md §8. method_x.equity_curve 가 거래 시각을 날짜 정수로 받아 **같은 날 진입·청산 거래(4h 6봉 미만, 주로 손절)를
  버리고 진입만 남겨 슬롯·증거금을 영구 잠갔다**. 봉 ts 분수 일수 정렬로 정정(`_tnum`). 정정 후 4h C3: triple_bottom_4h
  Calmar **4.83→2.79**(유지) / equal_lows bear 0.48→1.11 / vwap_rev_short bear 0.06→0.18(경계 유지) / **vol_awakening_4h ALL
  −0.24→1.38 CONFIRMED** / **equal_lows_4h ALL −0.47→0.45 CONFIRMED**. **1d 는 무영향**(보유≥1일). run 33961032437.
  · vol_awakening_4h · ALL 롱 · top30: n=4992 +1.21% 승률 44% bp .000 OOS 3/4, holdout n=1477 **+0.12%**(얇음), CAGR +99.8%
    MDD −72% 단독. **연 약 1,900건 고빈도** — 슬롯 12 를 채워 engulfing/fvg 진입을 밀어낼 수 있다(패턴 단독 프레임의 한계).
    MAX_POS 격자에서 16 이 Calmar 동일·슬롯 스킵 462→47 → 이 배포와 MAX_POS 16 상향은 한 쌍(사용자 결정).
  · **MAX_POS 격자 결과** (quant_batch1 33961480251, risk 1.5%/lev 3): 8 Calmar 1.59 MDD −55.6% / **12 1.84 −58.4%** / 16 1.85 −60.4%
    (슬롯스킵 462→47) / 20 1.83 −60.4% / 24 1.83 −60.4%(스킵 0). 동결 기준(MDD중앙≥−35%) 통과 셀 없음 — 위험 1.5% 자체가 기준 밖.
    16 이상은 증거금 스킵이 대신 늘어(125→498) 계좌 크기에 막힌다.
  · **1h 8셀(새 채점표) 0 CONFIRMED** — bull_btc 3셀은 holdout 90일(2026 bear)에 거래 0 으로 판정 불가, 나머지 C3 음수.
    rsi_extreme_short_1h bull_btc 는 train Calmar 3.96 — bull 국면 holdout 생기면 첫 후보.
  · **코호트 스캔 v2 결론 불변** — engulfing 1~20위 PASSED, 21~30위 boot_p .132 기각(중앙값 아님). fvg 전 코호트 기각.
- **중복 진입 방어 키 date → 봉 ts (2026-09-05, 사용자 결정 "봉 시각 기준으로, 앞으로 모든 규칙은 다 이렇게")**:
  `paper_executor._entry_key/_record_keys/_is_dup_entry`. 종전 (symbol,pattern,direction,**date**) 키는 4h/1h 를
  '심볼·패턴당 하루 1회'로 묶어 검증(봉마다 진입 가능)보다 거래가 적었다. 이제 봉 ts 가 있으면 ts 로 대조(같은 봉만
  중복), ts 없는 구 기록은 date 로 보수 대조. 1d 는 봉=날짜라 동작 동일. 같은 종목·방향 실포지션 중복 방어(live_dir_keys)
  는 그대로. **원칙**: 검증 프레임과 실거래 규칙이 다르면 실거래를 검증에 맞춘다. test_executor_safety 8건.
- **1h 채점표 신설 (2026-09-05, 사용자 지시)**: validate_revival 의 C3(자산곡선)이 1h 에서 계산 불가였던 원인은 거래
  시각을 날짜 문자열로 넘겨 같은 날 진입·청산이 청산→진입 순으로 정렬돼 거래가 통째로 빠진 것. `_tnum`(봉 ts →
  분수 일수) + `method_x._tnum`(숫자 그대로) 로 고침. TF 별 holdout `HOLDOUT_DAYS_BY_TF`(1h 90일 — 데이터 365일).
  1h PASSED 8셀(engulfing/engulfing_short/vwap_rev_long·short/bb_zscore_short/rsi_extreme·short)을 CANDIDATES 에 추가.
  1h 통과 셀 배포는 exit_spec(ATR 배리어)+adopted_1h_patterns+매시 fast 경로가 필요 — cascade 와 같은 길.
- **bear fvg 숏 ON (2026-09-05, 사용자 결정 "bear fvg 숏 키고")**: `direction_switch.ROUTING_OVERRIDES` 의
  (bear, fvg) FLAT 제거 → decide() 그대로 short. 9/4 OFF 의 근거 '엣지 −0.96%p' 는 k=30 베이스라인 시절 값이었고,
  k=n 재실행(routing_gate 33955072569)에서 top20·bear 셀 PASSED(n=356 +0.81% med +3.28% 엣지 +1.58%p bp .014),
  top30 bp .072, all bp .397. **유의**: 수익이 2026 bear 단일 해(+5%)에서 나오고 2022·2024 bear 는 음수 —
  실거래 fvg 는 top30 코호트라 경계 셀이다. 현 레짐 bull_altseason 에서는 즉시 변화 없음. test_direction_switch 갱신.
  · **같은 날 저녁 다시 OFF (사용자 결정 "이건 꺼주고")** — 잣대: "2026년 한 해만 이익인 규칙은 적용하지 않는다"(vwap_rev_short_4h
    미배포와 동일). bear 국면 연도별 top20 2022 −2.4% / 2024 −7.6% / 2025 −10.8% / 2026 +5.1%. 켜져 있던 약 3시간 동안 실주문 0.
    `ROUTING_OVERRIDES` {(bear, fvg): FLAT} 복원. **원칙 기록**: 단일 해(특히 현재 진행 중인 해) 의존 셀은 게이트를 넘어도 켜지 않는다.
- **MAX_POS 슬롯 격자 사전 등록 (2026-09-05, 사용자 지시 "맥스포스 12 시험")**: `sizing_vol.py --routing --slots`
  — MAX_POS {8,12,16,20,24}, risk 1.5%/lev 3/vol_matched 고정, 동결 기준(boot MDD중앙≥−35% AND P(ruin)<5% 중
  Calmar 최대). 슬롯 상한은 레버리지와 달리 동시 노출을 직접 키우므로 MDD·P(ruin) 이 먼저. **채택은 사용자 결정.**
- **beta_slope 오버레이 2단계(method_b) 기각 (2026-09-05)**: report_beta_overlay.md. B_skip(롱·하위 3분위 스킵)
  6/7, B_size(×0.5) 5/7 — 둘 다 **기준 ①(걸러진 거래가 음수)** 에서 탈락. 걸러진 n=991 의 방식D 수익
  **+2.15%**(나머지 +4.43%, p .02) — 덜 벌지만 번다. ②~⑦ 통과는 **D 기준선이 CAGR −47%/MDD −92%(7패턴
  무조건부 × 80종목, 스킵 7,141건)** 인 슬롯 범람 프레임에서 '거래를 빼면 뭐든 좋아지는' 아티팩트.
  · **설계 결함**: 오버레이 시험을 실거래 라우팅 복제 프레임(sizing_vol ROUTING_MODE)에서 돌려야 했다.
    sizing_vol 이 이미 배운 교훈 반복. 다음 오버레이 시험부터 필수.
  · beta_slope 는 필터가 아니라 **우선순위** 정보(더 좋은 vs 덜 좋은). 패턴별로 전혀 달라 engulfing 은 효과
    0, inverted_hammer·triple_bottom 은 하위 음수(−1.17/−2.91%) — **IH 한정은 사후 선택 셀**, validate_ih_exit
    교훈대로 사전 등록+반증 3종 없이는 추격 금지. 레짐 축 연구 종료.
  · method_x.equity_curve 에 선택 8번째 원소 size_mult(기본 1.0, 7-튜플 불변) 추가.
- **살릴 후보 확인 시험 + bear fvg 롱 + 신규 진입 후보 4종 + beta_slope 독립성 (2026-09-05, 사용자 지시
  "살릴 만한 것 / 스스로 찾아서 실거래에서 통과될 것")**: report_revival.md. **실거래 반영 없음.**
  · **선별 → 확인 2단계**: 베이스라인 수정 커밋이 validate_regime_split_all 을 자동 재실행(run 33947910532)
    → 기각·정지 55패턴 440셀 **PASSED 0→31 / STRICT 0→8**(우연 ≈22). STRICT 8 을 `validate_revival.py`
    가 **실거래 프레임**(방식D 청산·레짐 조건부 진입·같은 청산 규칙의 k=n 베이스라인·실거래 사이징
    자산곡선)으로 다시 잼. 기준 = 동결 5 + C1 두 코호트 + C2 holdout 365일 + C3 Calmar>0.
  · **결과 8 중 7 기각 — 1d 후보 전 셀 중앙값 −8.20%(= −8% 손절+수수료)**. 방식D 에서 거래 절반 이상이
    손절(triple_bottom 62%, double_bottom 53%). 선별 라벨(±10% 대칭)은 이 성질을 못 본다. 평균은 크게
    양수(triple_bottom_1d bull_btc top30 **+8.22%** 엣지 +6.03%p Calmar 1.18)지만 복권형 — **동결 게이트
    median>0 이 정확히 거르는 것**. 가장 가까운 기각: triple_bottom_4h ALL(holdout +1.62% Calmar 4.83,
    중앙값 −0.52%).
  · **vwap_rev_short_4h · bear — 경계 통과, 미반영**: C1~C3 문자상 통과이나 **Calmar 0.06(CAGR +1.65%)**,
    표본 92% 가 holdout 창(train n≈118, 2025 −0.9%), 2026 bear 단일 해 아티팩트 위험. 자율 반영 조항의
    '경계값 제외' 첫 적용. registry passed_boundary_not_deployed — 사용자가 켤 수 있으나 기대값 연 1.65%.
  · **설계 결함**: C2 가 holdout n≥10 만 요구해 train 이 비어도 통과. 다음 설계부터 train 자체 게이트 통과
    요구(사후 변경 금지로 이번엔 미적용 — 적용해도 판정 동일).
  · **three_soldiers_4h 재판정**: top30 bull_btc PASSED(n=84 +2.92% med +0.98% bp .011) / all REJECTED
    (med −0.49%). 배포 유지(원 프레임 근거 불변). 실거래는 all 코호트에서 돎 → **top30 축소 사전 등록 후속**.
  · **bear fvg 롱 단일 셀(route_bfl) 기각**: 셀 n=538 +1.63% 는 맞으나 CAGR 103→90% / Calmar 2.29→1.77 /
    holdout −43→**−66%**(2026 bear 에 추가 거래 273건 몰림) / 부트 우위 31%. 건당 +1.6% 거래가 슬롯·증거금을
    차지해 건당 +7.3% 자리를 빼앗는다. **어제 FLAT 결정 옳음.** 새 arm 은 기준 ③ 셀별 부호 규칙(PER_CELL_ARMS).
  · **신규 진입 후보 4종 40셀 0 확인**: ibs_low(bull_btc 엣지 **−1.58%p** 역신호) / rsi2_low / down_streak3 /
    donchian20(bull_btc +5.85% 인데 med −8.20%, holdout −7.84%). 전 셀 중앙값 음수, 자산곡선 MDD −85~−92%.
    **캔들 가족에 이어 일봉 평균회귀 지표·Donchian 추세추종도 방식D 프레임에서 닫힘.**
  · **beta_slope vs avg_cap — 독립 축 확인**: Pearson 0.139 / Spearman 0.089, cap 하위·중간 3분위 안에서
    beta 스프레드 **+5.89 / +8.43%p**(p .000), 상위에선 −1.35(p .129). 사전 규칙 충족 → **2단계 method_b
    사전 등록** (D / D+beta 하위 스킵 / D+beta 사이징, method_r 7기준). 레짐 축 연구의 유일한 생존 축.
  · **배포 경로 준비**: `scheduler.adopted_regime_ok` — adopted 항목별 `regimes`(없음=종전 · "all" · [레짐]).
    현 배포 3항목 동작 불변(test_adopted_regimes 14건). 4h 항목 방향·숏 손절 방향 처리.
  validate_revival.py / test_revival.py(46) / test_adopted_regimes.py(14) / revival.yml / report_revival.md
- **라우팅 게이트 — boot_p 베이스라인 버그 수정 + 진입 방향 arm 시험 (2026-09-05, 사용자 지시
  "레짐이 매매를 막을 수도 있는 것 아닌가")**: report_routing_gate.md. **실거래 무변경.**
  · **`gate_cell` 베이스라인이 30 표본에 묶여 있었다** — `k = min(max(10, min(30,n)), len(pool))`.
    셀이 n=75 여도 베이스라인은 30 개만 뽑아 평균의 표준오차가 sqrt(30) 에 고정되고, 분포가
    넓어진 만큼 **boot_p 가 부풀려졌다(보수적)**. engulfing 숏 altseason 의 `.045 ↔ .055` 진동은
    데이터가 아니라 이 추정량 탓이었다. **k=n 으로 수정 — 게이트 문턱은 불변**이고 한쪽으로
    느슨해지는 변경도 아니다(엣지 양수 셀은 내려가고 음수 셀은 올라간다, 테스트가 양방향 고정).
    validate_regime_split_all.py:166 의 복사본도 함께.
  · **재실행: 통과 셀 2개 → 18개.** engulfing 롱 bull_btc(3코호트)+ALL(2) / **engulfing_short
    bull_altseason 3코호트 전부** / fvg 롱 bull_btc(3) / fvg_short top20:bear / IH bear(3)+ALL(2) /
    marubozu all:ALL. **종전 "72셀 중 2셀 통과"는 상당 부분 측정 결함이었다.**
  · **진입 방향 arm 시험 (validate_routing.py, 사전 등록 7기준)** — 청산은 세 arm 모두 방식D 동일,
    다른 건 진입 방향뿐. route(현행 복제) / uncond(레짐 미사용, 둘 다 롱) / gated(분리 게이트 통과
    셀만). **uncond·gated 둘 다 현행 유지.** train CAGR route +103.2% / uncond +82.3% / gated +71.0%,
    Calmar 2.29 / 1.63 / 1.65, 부트 Calmar 우위 uncond 31% · gated 7%.
  · **사용자 질문 직답 — bull_altseason engulfing: route 숏 n=53 +0.32% vs uncond 롱 n=11 −2.77%.**
    그 레짐의 롱은 11건뿐이고 음수다. 숏이 낫고, 레짐 분리 게이트도 그 숏 셀을 통과시킨다.
  · **3단계 제안(라우팅에 동결 게이트 적용)은 시험했고 기각** — gated arm 이 정확히 그것이었다.
    꺼지는 셀이 bear engulfing 롱(n=47 **+2.41%**)과 altseason fvg 롱(n=146 +0.02%)인데 앞의 것이
    수익 셀이다. **레짐별로 쪼갠 셀은 표본이 작아 게이트를 못 넘을 뿐 엣지가 없다는 뜻이 아니다** —
    게이트를 라우팅 계층에 옮기면 '표본 부족'을 '엣지 없음'으로 오독한다.
  · route 와 gated 는 8셀 중 **6셀이 동일**하고, 방향을 두고 충돌하는 셀은 **하나도 없다**
    (다른 2셀은 게이트가 아무것도 통과 못 시킨 자리에서 route 가 거래하는 경우).
  · **방법 결함 자체 발견·수정**: equity_curve 가 CAGR 을 **arm 자신의 거래 간격**으로 연율화해
    arm 마다 분모가 달랐다. 1차에서 gated holdout 이 **MDD −36.6% 인데 CAGR −92.2%** 로 찍혔다.
    `equity_curve(trades, span_days=None)` 추가(기본값은 종전 동작 = method_x 수치 불변), 분할
    공통 창으로 통일. 수정 후 −35.7% 로 기준 ⑦ 이 뒤집혔으나 **판정은 불변**. 전반/후반 mid 도
    arm 별 중앙값 → 달력 중점으로 통일.
  · **기준 ③은 엉뚱한 이유로 통과** — uncond 분기 우위(+1.54% vs +0.32%)가 전부 bear fvg 롱
    538건에서 나왔고 정작 altseason engulfing 셀에서는 크게 졌다. 분기 표본을 셀 구분 없이 합친
    설계 한계. **사후 기준 변경은 사전등록 위반이라 판정은 그대로 두고**, 다음 설계에 '분기 평균은
    셀별 부호 요구'를 넣는다(validate_short_exit 대조군의 부호 조건 누락과 같은 종류).
  · **종전 리포트 boot_p 는 전부 보수 편향분** — report_regime_split(_all).md 재해석 대상,
    `_all` 의 "440셀 PASSED 0" 도 재실행 필요.
  validate_routing.py / test_routing.py(47건) / routing_gate.yml / report_routing_gate.md
- **레짐별 분리 게이트** (2026-09-04, 사용자 제안 "레짐 나눠서 테스트해야 맞다"): report_regime_split.md.
  1d 패턴 6종 x 진입레짐 4 x 코호트 3 = 72셀. boot_p 베이스라인을 **같은 레짐·코호트 무작위 진입**으로
  잡아 "상승장이라 오른 것"을 엣지로 오인하지 않게 함(test_regime_split 이 성질 고정).
  · **통과 2셀**: engulfing 롱 top20 **bull_btc**(n=52 +4.84% med+10.14% bp.049) /
    engulfing 숏 top30 **bull_altseason**(n=75 +5.70% med+10.28% bp.045 OOS4/4).
  · **사용자 가설 확인** — 같은 패턴 레짐 간 최대 13%p 차(engulfing 롱 bull_btc +1.78% vs
    altseason −6.97%). 전체 기간 하나로 재면 상쇄돼 전부 기각으로 보인다.
  · **레짐 자체 수익 vs 패턴 엣지 분리 (재실행, 사용자 의문 제기 후)**: 셀마다 같은 레짐·코호트
    무작위 진입 평균을 함께 출력. **bull_altseason 의 무작위 롱은 20봉 −3.04%** — 라벨이 후행
    지표라 국면 끝자락에 몰리기 때문. 5년 중 173일뿐인 짧은 국면.
  · **첫 보고의 '라우팅 부호 반대 2건' 중 altseason fvg 롱은 오진 — 철회.** 그 셀 엣지는
    **+0.92~+1.95%p 양수**이고 절대 수익이 음수인 것은 레짐 탓이다. 엣지 기준으로 보면
    **현재 라우팅 6셀 중 5셀이 맞다.** 유일한 불일치는 **bear 의 fvg 숏**(롱 엣지 +1.34 vs 숏 −0.96).
  · **fvg 롱은 세 레짐 모두 엣지 양수**(+2.39/+0.92/+1.34), **fvg 숏은 세 레짐 모두 엣지 음수**
    (−1.40/−1.25/−0.96) — 숏은 레짐 문제가 아니라 패턴 문제.
  · 주의: boot_p 베이스라인이 30건 표본이라 n 큰 셀에 보수적 — 표본 수 정합 후속 필요.
    재실행에서 engulfing 숏 altseason 이 bp .045→.055 로 경계 이탈(엣지 +3.59%p 유지).
  · **기각·정지 55종 전수 레짐 재시험 (2026-09-04)**: report_regime_split_all.md. 440셀 **PASSED 0 / STRICT 0**
    (우연 기대 22). 레짐을 나눠도 기각 패턴은 살아나지 않음 — 재시험 종료. 가까운 셀은 boot_p .06~.13
    (order_block_short altseason n=39, triple_bottom_4h altseason, triple_bottom_1w top30 n=35 +6.2%).
    후속 후보 하나: **triple_bottom top30** 데이터 누적 후 사전 등록. **three_soldiers_4h 주의** — 레짐
    베이스라인으로 재면 bull_btc 셀 bp .165(ALL +0.52% bp .284), 원 등재는 무조건부 베이스라인. 배포
    유지 근거 약화, 별도 판정 필요. 1h 셀은 1년치(bear 77%)라 '기각 유지'로만 읽을 것.
    validate_regime_split_all.py / test_regime_split_all.py(34건)
  · **레짐 청산 소거 시험 — 레짐 청산 유지 확정 (2026-09-04, 사용자 질문 "레짐이 방향도 모르는데
    그걸 근거로 청산하는 게 이상하지 않나")**: report_regime_exit_ablation.md. **모순 아님** —
    라벨 품질은 라벨의 **수준**을 예측기로 쟀고(적중 <50%), eval_D 는 라벨의 **변화**만 본다.
    다만 레짐 청산을 아예 뺀 판은 한 번도 재본 적이 없었다(method_d 묶음비교/method_r 좁힘/
    method_m·q 소스교체). 4 arm 짝지음(메이저 7종목, 2,780일, train n=729, 홀드아웃 365일):
    · **D_shuffle 19/20 패배 (합산 −2.58%p, t −3.40)** — 라벨별 일수·런 길이·**전환 수까지 정확히
      보존**하고 정렬만 파괴한 라벨이 20 draw 중 19 개에서 D 에 짐(중앙 −0.72%, 유일 예외 +0.018%p
      로 사실상 동률). **청산 시점에 정보가 실재.**
    · **D_time −3.62%p (t −4.80, CAGR우위 1/7)** — D 의 실측 평균 보유를 그대로 상한으로 줘도
      무너짐. '레짐 청산은 그냥 시계'라는 해석 기각.
    · **D_norg — 메이저 −0.045%p(t −0.14, 구분 불가) 이나 유니버스 80 에서 −1.788%p(t −12.83)**.
      **정정: '순기여가 작다'는 표본 부족 탓이었다.** 80종목 train n=4,136 에서 분기 거래 1,126건
      중 D 가 76% 승리, 패턴별 승률 21~24% 로 일관. 즉 제때 나가면 이득, 엉뚱하게 나가면 손해,
      **안 나가면 손해**.
    · **유니버스 80 재확인 (2026-09-04, 사용자 지시)**: 판정 A 동일, 모든 지표가 더 강함 —
      셔플 20/20(중앙 −1.70%p, 20 draw 전부 음수), D_time −3.30%p, D_shuffle −3.15%p.
      **홀드아웃(2025-09~2026-09)은 판별력 없음** — 2026 이 bear 247일 단일이라 레짐 전환이
      거의 없어 arm 이 안 갈라진다(D_norg 분기 1,126→약 96건). 숏 2셀만 홀드아웃에서 D_norg
      우세(engulfing_short +0.93%p t2.19, fvg_short +0.26%p t3.19) — 방식R 의 '롱·숏 비대칭'과
      같은 방향, n 작아 후속 과제. 주의: --universe 는 모든 패턴을 80종목에 돌려 실거래 라우팅
      (engulfing→top30 등)의 복제가 아니라 표본 크기 강건성 확인.
    · 청산 사유에서 레짐 전환은 fvg 의 약 1/3(134/366)을 담당하는 주 출구. 빼면 손절·만기가 대체.
    · 방법 정정: 1차 무제약 셔플은 전환 수가 97→43~61 로 줄어(같은 라벨 런 병합) 청산이 절반이
      되며 D_norg 쪽으로 끌려갔다 → `_sequence_no_adjacent` 로 전환 수 정확 보존(2차). 편향이
      결론에 불리하게 작용했음이 확인 — 격차가 −0.98%p(1차) → −2.58%p(2차) 로 벌어짐.
    · **판정 A_상태정보_실재. 실거래 무변경(방식D 유지).** method_s.py / test_method_s.py(41건) / method_s.yml
  · **퀀트 카탈로그 1차 묶음 (2026-09-04, 사용자 지시)**: report_quant_batch1.md. 학술 A등급 중
    레포 미시험 2건을 사전 등록해 시험.
    · **변동성 타겟팅 사이징 — 채택·실거래 반영 완료(2026-09-04 사용자 결정).** 현행은 risk 1%/손절 8%
      고정이라 명목가가 자산 변동성과 무관한데, 진입 시점 20봉 실현변동성이 중앙 연율 86%·10~90분위
      49~144% 로 3배 차이. arm risk/vol_raw/vol_matched(노출 정합, 주 판정), 거래 6,640건 부트 300회.
      **4조건 전부 통과** — boot Calmar 0.18 vs −0.00 / boot MDD −73.0% vs −81.8% /
      **P(ruin) 14.3% vs 37.7%** / 노출 0.98배. 가장 큰 변화는 수익이 아니라 파산 확률.
      유보: 6,640건 중 5,227건이 슬롯·증거금 스킵. 반영하려면 sizing.risk_based_size 에 σ 스케일
      인자 + 진입 시점 변동성 전달 경로 필요.
      · **실거래 라우팅 복제 판 (2026-09-04 사용자 지시, `--routing`)**: 스케줄러 진입 조건 세 겹
        (패턴별 유니버스 / 레짐→방향 라우팅 — FOCUS 한정, ih·marubozu 는 무게이트 / 정지 패턴 제외)을
        그대로 걸어 재측정. 표본 6,640 → **991건**(fvg_short 는 bear OFF + bull 롱 라우팅이라 **0건**).
        **판정 동일 — 4조건 전부 통과**: boot Calmar **1.06 vs 0.65** / boot MDD −45.4% vs −51.8% /
        P(ruin) 0.3% vs 3.7% / 노출 0.96배.
        **정정 성격의 발견 — 라우팅 자체가 큰 개선이다.** 현행(risk) arm 만 봐도 boot Calmar
        −0.00 → 0.65, P(ruin) 37.7% → 3.7%. 전 표본 판에서 '현행 사이징이 취약'해 보인 상당 부분은
        라우팅이 걸러내는 셀까지 넣고 잰 탓이다. 그 위에서도 vol_matched 가 이기지만 **개선의 근거는
        P(ruin)이 아니라 Calmar·MDD** 로 옮겨간다(0.3%는 이미 낮은 값에서의 감소).
        유보: 현재 라우팅 표를 과거에 소급 적용한 판이라 절대 수준은 낙관적(세 arm 이 같은 신호
        집합이라 arm 비교는 상쇄). 표본이 1/7 이라 부트 변동 큼. 출력 sizing_vol_routing.json.
      · **실거래 반영 (2026-09-04)**: `s_raw = clip(0.80/σ, 0.5, 2.0)`, `vol_scale = s_raw/1.1094`,
        `risk_usd = equity x 1% x regime_mult x vol_scale`. **배율 0.45~1.80배, 손절가·레버리지 불변 —
        바뀌는 건 명목가뿐.** 1.1094 는 라우팅 표본의 s_raw 평균(s_norm); 연구의 인과적 확장평균이
        수렴하는 값이라 '앞으로 나갈 거래'에는 상수가 충실한 구현이다. sizing_vol 이 매 실행 이
        상수와 대조해 0.02 이상 벌어지면 경고.
        · **sizing.py 가 원본** — realized_vol/vol_scale_raw 가 여기 있고 sizing_vol(연구)이 import.
          연구와 실거래가 다른 구현을 쓰면 검증한 규칙과 주문이 조용히 갈라진다(test 가 `is` 로 고정).
          risk_based_size(..., vol_scale=) 추가(연구의 risk_frac 스케일과 수식상 동치, 테스트로 확인).
          폴백 3종(타겟팅 off / 상수 미설정 / σ 산출 불가)에서 1.0 = 채택 전과 완전 동일.
        · **부작용 ① 건당 달러 위험이 1% 고정이 아니다** — 손절 8% 고정 + 명목가만 이동이라
          risk_usd 는 약 0.45~1.80%. 일정해지는 건 달러 위험이 아니라 변동성 기여(명목가 x σ)이고
          검증에서 개선된 것도 그쪽. 종전 '위험 1% 고정' 표현과 어긋나므로 명시.
        · **부작용 ② 현 계좌에서 고변동 신호는 주문이 안 나간다** — 명목가가 줄면 증거금이 최소
          주문($10) 미달로 스킵. 문턱 equity = 160/vol_scale: 1.80→$89 / 1.00→$160 /
          **0.58→$276(현 계좌, σ 약 124%/yr)** / 0.45→$355. **실측 스킵 비율(라우팅 991건)**:
          equity $200 **37.1%** / $250 20.3% / **$276 약 12~15%** / $300 8.4% / **$400 이상 0%**
          (최저 배율 0.45 아래로는 잘릴 신호가 없다). 즉 **$400 넘으면 부작용 소멸, 계좌가 작아지면
          급격히 악화** — 채택 전에는 equity>=$160 이면 스킵 0% 였으므로 이 구간은 거래 기회를
          실제로 잃는 교환이다. sizing_vol 이 계좌 규모별 스킵 비율을 표로 찍고,
          실거래 스킵 로그에도 필요 equity 를 남긴다. **레버리지 상향으로 해소 가능하나 안 했다** —
          sizing_study 에서 상향은 동시 노출만 키워 MDD 악화(2→5x, CAGR 43→36%/MDD −67→−76%).
        · 되돌리기: `sizing.VOL_TARGETING = False` 한 줄. sizing_vol_live 테스트가 그 성질을 고정.
  · **레버리지·위험 격자 — 레버리지 상향 권고 안 함 (2026-09-04, 사용자 질문 "좀 더 공격적으로")**:
    report_leverage_2026_09.md. `sizing_vol.py --routing --grid`, risk{0.5,1,1.5,2,3}% x lev{2,3,5},
    사전 기준은 sizing_study 와 동일 동결(boot MDD중앙>=-35% AND P(ruin)<5% 중 Calmar 최대).
    · **통과 3셀 전부 risk 0.5%** (최적 0.5%/lev5, Calmar 1.08). 현행 1% 는 MDD중앙 -45.4% 로
      기준 밖 — 2026-09-02 결론과 동일. 변동성 타겟팅·유니버스 80·라우팅 복제를 얹어도 불변.
    · **레버리지는 살 게 없다** — 현행 risk 1% 에서 lev2 의 **증거금 스킵이 이미 0**. lev 2/3/5 가
      Calmar 1.06/1.05/1.06, MDD -45.4/-45.5/-45.0% 로 노이즈 수준 동일. 순효과는 청산 여유
      49%→19% 감소뿐. 이 표본에서 진입을 막는 건 증거금이 아니라 **슬롯(MAX_POS 12, 391건)**.
    · **역효과 발견 — 레버리지를 올리면 최소주문에 더 자주 걸린다.** 최소주문 제약은 증거금에
      걸리는데 레버리지가 그 증거금을 줄인다(필요 equity = 10 x lev x stop / (risk x vol_scale),
      레버리지에 비례). **$400 계좌 기준 필요 vol_scale >= 0.2 x lev**: lev2 0% 스킵 /
      lev3 약 14% / **lev5 절반 이상**(σ<=72%만 통과, 표본 중앙 σ 78%).
    · **Calmar 가 격자 전체에서 0.99~1.14 로 평평하다** — risk 를 6배 올려도 CAGR 과 MDD 가 같은
      비율로 커진다. **최적 위험은 없고 낙폭 선호의 문제다.** 0.5%: CAGR+26%/MDD-25% ·
      1%(현행): +49%/-45% · 1.5%: +69%/-61%(p10 -80%, Calmar 최대 1.14).
    · **판정: 레버리지 상향 안 함.** 위험 수준은 사용자 결정. 남은 유효 레버는 MAX_POS 이나
      동시 노출을 직접 키우므로 별도 사전 등록 필요(미실행).
    · **RISK_FRAC 1% → 1.5% 상향 (2026-09-04, 사용자 결정 "리스크 1.5%로 올려줘", 계좌 $400+ 충전 후)**:
      명목가 = equity x 1.5% / 8% = **equity 의 18.8%**(종전 12.5%). equity $400 기준 건당 위험
      $6 · 명목가 $75 · 증거금 $37.5(lev 2).
      · **사전 기준은 여전히 미충족** — 통과 셀은 risk 0.5% 뿐. 근거는 'Calmar 평평'(격자 15셀
        0.99~1.14)이라 최적 위험이 존재하지 않고 낙폭 선호가 정한다는 것. 1.5% 지점의 뜻:
        boot CAGR **+63.0%**(1%는 +49.1%) / boot MDD중앙 **−59.7%**(−45.4%) / **p10 −80.5%**(−65.1%)
        / P(ruin) 2.3%(0.3%). **5번 중 1번 −80% 낙폭**을 받아들인 선택.
      · **부수효과 ① 최소주문 문턱이 내려간다** — 문턱 = 10 x lev x stop /(risk x vol_scale) 이라
        risk 에 반비례. 최고변동(배율 0.45) 신호까지 통과하는 equity 가 **$355 → $237**. 즉 고변동
        스킵 문제는 오히려 **해소**됐다(현 계좌에서 어떤 변동성이든 스킵 0).
      · **부수효과 ② 증거금이 새 제약이 된다** — equity $400 에서 포지션당 $37.5 라 MAX_POS 12 를
        채우려면 $450 필요, 10개쯤에서 free 가 마른다. 격자에서도 risk 1.5%/lev2 는 증거금 스킵
        109건이고 **lev 3 에서 15건으로 줄며 Calmar 1.03→1.13**. **risk 1% 에서 무의미했던
        레버리지 상향이 1.5% 부터는 의미가 생긴다** — LEV_CAP 은 2 유지, 별도 사용자 결정 사항.
        (참고: $400 에서 lev 3 도 최소주문 스킵 0%, lev 5 는 배율 0.67 미만이 스킵)
      · test_sizing / test_sizing_vol_live 가 값과 문턱을 고정. 문턱 단언은 하드코딩 대신
        **파라미터에서 유도**하도록 고쳤다 — 1%→1.5% 상향에서 하드코딩 단언이 조용히 무의미해졌다.
    · **LEV_CAP 2 → 3 상향 (2026-09-04, 사용자 결정, risk 1.5% 와 한 쌍)**: 2026-09-02 의 '레버리지
      상향은 이득 없이 MDD 만 악화'는 **risk 1% 에서의 결론**이었다 — 거기선 증거금이 남아돌아
      (증거금 스킵 0건) 살 게 없었다. risk 1.5% 에서는 증거금이 제약이 되므로 결론이 뒤집힌다.
      · 격자(라우팅 991건): risk1.5%/lev2 증거금스킵 109건·Calmar 1.03·MDD중앙 −59.7% →
        **lev3 증거금스킵 15건·Calmar 1.13·MDD중앙 −60.8%**. 레버리지가 실제로 진입 94건을 사 온다.
        MDD 는 −1.1%p 더 깊어지지만 CAGR 이 +63.0→+68.7% 로 더 올라 Calmar 개선.
      · 안전: 8% 손절에서 lev3 청산거리 = 1/3 − MMR = **32.3%, 손절폭의 4.0배**(LIQ_SAFETY 2.0 여유
        충족, liq_safe_leverage 상한 5 보다 낮음). lev2 는 49%·6.1배였다.
      · equity $400 에서 포지션당 증거금 $37.5 → **$25**, 12슬롯 $450 → **$300** 으로 equity 안에 들어온다.
      · **대가: 최소주문 문턱이 레버리지에 비례해 올라간다** — 전 신호 통과 equity 가
        lev2 $237 → **lev3 $355**. 현 계좌 $400 에서는 스킵 0 이지만 **$355 밑으로 내려가면
        고변동 신호부터 주문이 안 나간다.** 여유가 $45 뿐이라 계좌 감소 시 주시 필요.
      · **2026-09-10 RISK_FRAC 1.5% → 1.0% 하향 (사용자 결정 "1%/3배로 적용해줘")** — LEV_CAP 은 3 유지.
        낙폭 선호를 한 단계 낮춘 결정이고, 격자 기준 **수익도 낙폭도 약 3분의 2**가 된다:
        boot CAGR +68.7%→**+49.1%** / MDD중앙 −60.8%→**−45.4%** / p10 −80.5%→**−65.1%** /
        P(ruin) 2.3%→0.3% / Calmar 1.13→1.06. Calmar 가 거의 안 움직이는 것이 '좋아진 게 아니라
        볼륨을 낮춘 것'이라는 증거다(격자 15셀 0.99~1.14). **사전 기준(MDD중앙≥−35%)은 여전히
        미충족** — 통과 셀은 0.5% 뿐인데 그건 문턱 $1,067 이라 현 계좌($763)에서 주문이 안 나간다.
        · **산 것: 총 명목가 상한(2.5x)이 풀렸다** — 건당 명목가 18.75%→12.5% 라 상한 도달이
          13.3개 → **20개**. 종전에는 **MAX_POS 16 을 구조적으로 못 채웠다**(16슬롯 증거금이
          equity 의 100%). 이제 67%. 9/10 포트폴리오 프레임이 holdout 병목을 슬롯 440 vs
          증거금 2,750 으로 짚은 자리가 여기다. 시험 두 건이 이 역전을 잡아 고정했다.
        · **대가: 최소주문 문턱이 risk 에 반비례해 올라간다** — 전 신호 통과 equity
          $355 → **$533**(배율 1.0 기준 $160 → $240). 현 계좌 $763, 여유 약 $230.
        · **lev 2 가 아니라 3 인 이유**: risk 1%/lev2 는 1.5%/lev3 과 증거금(6.25%)·문턱($355)이
          **완전히 동일**하고 명목가만 줄어든다(risk/lev 이 같으므로). lev 3 이 사는 것은 포지션당
          증거금 6.25%→4.17% 뿐이고 그게 정확히 16슬롯 문제의 해답이다. 2026-09-04 의 '레버리지는
          risk 1% 에서 무의미'는 MAX_POS 12·equity $400 시절 결론이라 지금은 성립하지 않는다.
        · 게이트 문턱(−35%)은 **건드리지 않았다** — 풀어도 주문이 한 건도 안 바뀌고 사후 변경이 된다.
        · 되돌리기: `sizing.RISK_FRAC = 0.015` 한 줄. registry `risk_level_2026_09_10`.
      · **2026-09-18 RISK_FRAC 1.0% → 1.5% 재상향 + MAX_POS 16 → 13 (사용자 결정 "리스크 1.5%로 올리고
        맥스포스 13으로 같이 내려줘")** — registry `risk_level_2026_09_18`. 계기는 사용자 관찰 '평균 진입
        포지션이 $20 로 너무 적다'. **먼저 정정한 사실**: $20 은 증거금이고 명목가는 3배($76)이며 15포지션
        명목가 합계가 약 $950 = equity 의 1.6배로 총 노출은 작지 않다. 그럼에도 건당을 키우는 레버는
        **RISK_FRAC 하나뿐**이다 — MAX_POS 는 사이징이 equity 기준이라 건당 크기와 무관하고, LEV_CAP 은
        증거금만 줄이고 명목가는 그대로다.
        · **두 상수는 한 쌍이다** — risk 1.5% 에서 건당 명목가가 equity 의 18.75% 라 총명목 상한(2.5배)이
          **13.3개**에서 걸린다. MAX_POS 16 을 그대로 두면 14번째부터 슬롯이 아니라 상한 스킵으로 바뀌어
          **슬롯 숫자가 허상**이 된다(9/05~9/18 의 16 이 그 상태였고 9/10 하향의 근거이기도 했다).
        · 되사는 것은 9/10 에 판 것 그대로: boot CAGR +49.1%→**+68.7%** / MDD중앙 −45.4%→**−60.8%** /
          p10 −65.1%→**−80.5%** / P(ruin) 0.3%→2.3% / Calmar 1.06→1.13. **5번 중 1번 −80% 낙폭**을
          받아들인 선택이고 **사전 기준(MDD중앙≥−35%)은 여전히 미충족**(통과 셀은 0.5% 뿐, 문턱 $1,065 라
          현 계좌에서 주문이 안 나간다). 게이트 문턱은 건드리지 않았다.
        · **부수: 최소주문 문턱이 $533 → $355** (배율 1.0 기준 $240 → $160). equity $606 기준 여유가
          $73 → $251 로 늘어 **2026-09-16 에 처음 넘어섰던 문턱 문제가 해소**된다.
        · **열린 포지션은 청산하지 않는다** — MAX_POS 하향은 진입만 막는다. 적용 시점 실포지션 15건이라
          13 밑으로 줄어들 때까지 신규 진입이 없다(청산은 방식D 규칙대로).
        · 테스트 단언을 **파라미터에서 유도**하도록 교체했다 — 하드코딩이 조용히 무의미해진 2026-09-04
          전례의 반복 방지. GRID_SLOTS 에 13 추가(현행이 격자 비교 기준이어야 한다).
      · 현행 요약: **RISK_FRAC 1.5% / LEV_CAP 3 / MAX_POS 13 / 손절 8% / 변동성 타겟팅 on**.
        명목가 = equity x 18.75% x vol_scale(0.45~1.80), 증거금 = 명목가/3 = equity x 6.25%.
    · **횡단면 모멘텀 — 전 셀 기각(5/5).** 주간 리밸런스·상위10·skip-1·L={7,14,28,56,84}.
      mean −0.57~−1.08%, 엣지 +0.02~+0.51%p, boot_p .41~.49. **프레임 탓 기각 아님** — 추세 60봉
      진단도 전부 음수(−5.4~−7.8%). 포트폴리오는 상위10 −88% vs 유니버스 −81% 로 **더 나쁨**.
      RS 필터 기각(2026-07-08)과 같은 방향 — 상대강도는 필터로도 단독 규칙으로도 작동 안 함.
      **관측 창 2024~2026(2.4년) 한계** — 유니버스 80 은 대부분 900봉이라 2024 이전은 20종목이
      동시에 이력을 갖지 못한다. --min-bars 1800 확장 시도했으나 해당 종목이 3개뿐이라 신호 0건.
      코드 문제가 아니라 데이터 현실. 이력 누적 후(6개월~1년) 재시험 가능.
    · **방법 정정(run #1→#2)**: 노출 지표를 달러 명목가로 재 1.94배로 오독 — 성과 좋은 arm 이 자본을
      키워 명목가도 커지므로 레버리지와 수익이 뒤섞인다. **진입 시점 레버리지(명목가/equity)** 로
      교체하니 0.98배. 판정에 (d) 노출 정합 가드 추가.
    sizing_vol.py / validate_xsec_momentum.py / test_sizing_vol.py(35) / test_xsec_momentum.py(28) / quant_batch1.yml
  · **숏 레짐 청산 재검토 REJECT (2026-09-04, 사용자 지시)**: report_regime_exit_ablation.md.
    method_s 홀드아웃에서 숏 두 셀만 D_norg 우세였던 것(사후 선택 셀)을 반증 시도. 유니버스 80
    전 구간. arm: S_norg(숏 레짐청산 제거) / **S_adv(숏은 불리 국면 진입 전환에만 청산 — method_r
    RL 의 거울상, 최초 시험)**. 반증 4종 중 **둘 다 1/4 NOISE**.
    · ④ 레짐층화가 결정타: bear 만 −0.39/+0.00%p, bull_btc −0.05, **bull_altseason −2.67%p** —
      홀드아웃(2026 bear 단일) 관찰은 국면 아티팩트. ① 전후반 양쪽 음수, ② 부트 CI 가 0 을
      배제하되 **음수 쪽**(D 가 유의하게 우위).
    · **③ 대조군 통과는 무의미** — 사전 규칙을 '숏>롱'으로만 두고 부호를 안 걸어, 숏 −0.45%p /
      롱 −1.54%p 로 둘 다 D 보다 나쁜데 통과로 집계됐다. '숏>롱 **이고** 숏>0' 이었다면 0/4.
      다음 대조군 설계 시 부호 조건 필수(기록).
    · 부수: 롱 대조군 −1.21~−1.54%p 가 method_s D_norg·method_r RL 기각을 독립 재현.
      S_adv 가 S_norg 보다 일관되게 덜 나쁨(방향 인지가 낫지만 D 에는 못 미침).
    · **실효 범위**: 라우팅상 숏이 나가는 셀은 bull_altseason engulfing_short 뿐이고 bear fvg 숏은
      이미 OFF — 그 유일한 셀이 층화 최악 구간이라 바꿨으면 손해. 실거래 무변경.
    validate_short_exit.py / test_short_exit.py(36건) / short_exit.yml
  · **레짐 라벨러 강화 연구 REJECT (2026-09-04, 사용자 지시 "레짐 정확도를 올릴 변수 추가")**: report_regime_quality.md.
    breadth/vol/funding 신호로 라벨러 6후보(fast_slope/breadth_price/vote4/vol_side/funding_cap/breadth_only) —
    1단계 라벨 품질(분리폭·적중·지연·flips, 사전 규칙 4개) **후보 0**, 2단계 짝지음 19 arm **전부 REJECT**.
    **핵심 발견: 현행 레짐은 20일 지평 방향 예측력 ≈0** — 적중 49%, bear 라벨 날 선행수익 +0.04%, bull 3년
    연도별 분리폭 음수(−20.9/−7.2/−4.3), 전환 지연 평균 50일·중앙 72일(28회 중 13회 90일 내 미포착).
    라벨을 빠르게 하면(D_*) D 의 레짐 전환 청산이 잦아져 전부 악화 — 레짐의 기여는 예측이 아니라 청산
    트리거·셀 분리. **'레짐을 예측기로 쓰지 말 것'**이 결론. D_vote4 train t 2.54 이나 holdout 분기 0건,
    F_*(bear 롱 차단)는 train 손해·holdout(bear 해) +1%p 단일국면. funding 은 OKX 이력 94일뿐(미검증).
    **지평 진단(run #2)**: 20/40/60/90일 전부 적중률 47~49%, 40·60일 분리폭 음수 — 느려서가 아니라 신호 집합에
    방향 정보가 없다. 폭 라벨은 긴 지평에서 강한 역행(90일 −18.7%p). **레짐은 상태 분류기로만 유지.**
    라벨러 채택 시 재검증 경로: `validate_regime_split(_all).py --labeler <name>` (셀 재정의) + 라우팅 재생성 +
    method_d 청산 재검증 — 세 곳 모두 라벨에 의존(사용자 질문 2026-09-04 "레짐 바뀌면 패턴 재테스트?" → 예, 단
    지금은 채택된 라벨러가 없어 대상 없음).
    regime_alt.py / regime_quality.py / method_q.py / test_regime_quality.py(43건) / regime_quality.yml
  · **bear fvg 숏 OFF (2026-09-04, 사용자 결정 "bear 숏 끄고")**: `direction_switch.ROUTING_OVERRIDES`
    {(bear, fvg): FLAT}. main() 이 매 실행 regime_switch.json 의 무조건부 n≥20·mean>0 로 표를 다시
    만들므로(bear fvg 숏 +2.54% 로 여전히 short) JSON 편집은 무효 → 코드에 예외를 둔다. bear fvg 롱
    (엣지 +1.34%p)은 동결 게이트 미통과라 켜지 않고 FLAT. 현 레짐이 bear 라 즉시 효력 — bear 에서는
    engulfing 롱만 나간다. 나머지 5셀 유지. test_direction_switch.py(20건) 가 고정.
- **청산 변형 3종 기각 + 레짐 추가 축 5종 중 1종만 생존 + 삼각수렴 비권장** (2026-09-04, 사용자
  제공 카탈로그 2종 + 사용자 제안): report_exit_regime_axis.md
  · **청산 5 arm 전부 REJECT** (train n=7,752 짝지음): ATR 배수 손절 A20/A25/A30 은 **건당 평균을
    올리지만(+0.70~0.98%p, t 3.7~4.8) CAGR 우위가 2/7**. 위험기준 사이징에서 **손절을 넓히면
    명목가가 그만큼 줄어**(명목가=위험/손절폭) 건당 수익률 개선이 복리로 안 붙는다. 분기 승률
    26~28%(드물게 크게 이기고 자주 작게 짐), 전반 음수·후반만 양수, 패턴 재표본 boot_p .24~.28.
    · **이 발견은 자산곡선을 바꿔서 나왔다** — method_t.equity_curve 는 가용잔고 x20% 고정이라
      stop_pct 를 안 본다. 그대로 썼으면 ATR 손절이 순수 승리로 보였을 것. method_x 는 실거래와
      같은 sizing.risk_based_size 에 arm 의 손절폭·변동성 배율을 넘긴다.
    · **T(조건부 시간손절) 는 유의하게 악화** −0.325%p t=−3.31. 카탈로그 §6-3 조언("이익 중인
      포지션을 시간 때문에 자르지 마라")이 이 데이터에서는 반대로 작동 — 수익은 초기에 집중되고
      그 뒤엔 평균회귀가 이긴다(method_t/e 기각과 같은 방향). S(구조적) +0.515%p 이나 boot_p .31.
  · **레짐 축 1단계 진단 — ADX·효율비는 방향이 예상과 반대**: 저ADX(횡보) +2.97% vs 고ADX +0.43%,
    효율비 +3.10% vs +0.15%. 카탈로그는 '횡보 셀에 손실 집중'을 예측했으나 **반전형 눌림목 매수라
    추세가 죽은 구간에서 더 번다**(cap_score 역효과와 같은 기전). 단조(B)는 만족하나 **어느 분위도
    음수가 아니라 C 탈락 — 걸러낼 구간이 없다.** volpct/alt_breadth 도 비단조로 기각.
    · **생존 1종 = beta_slope**(횡단면 베타 팩터 수익률, 사용자 제안 5번). 하위 −0.80% → 상위
      +3.67%, 스프레드 +4.48%p. **단 현행 avg_cap 이 −4.73%p 로 더 강하다.** 두 축은 부호가 반대인데
      둘 다 알트 강세 계열 — **상충인지 상보인지(상관) 확인이 2단계의 첫 물음**이고 그 전엔 arm 미제작.
    · **사용자 제안 β⁺−β⁻ 는 이미 시험됨** — relative_strength.compute_capture 의 cap_score 와 같은
      정보. 2026-07-08 종목 필터 기각·시장평균(avg_cap) 채택되어 실거래에 이미 돈다. 제안 3번은
      up_capture 분자와 동일, 1번(롤링 베타)은 RS 와 상관 높고 RS 는 레짐 통제 후 소멸.
  · **4파 삼각수렴 비권장 (표본 없음)**: triangle_census 36셀 중 **n>=20 은 4셀뿐**(전부 1d·터치4·
    zz<=0.05, 최대 48건 = 80종목 5년 전체). **4h·1h 전 셀 미달**(최대 9건). **터치 4→5 에서 48→2건
    (−96%)**, zigzag ±40% 에 2.7배 차이(48/38/18) — zz 0.07 은 n=18 이라 '세 임계값 동시 통과'
    요건 자체가 적용 불가. 환원형(bb_squeeze/nr7/breakout_retest 4h·1h/equal_highs·lows_4h)이 이미
    6번 기각. 진입 A(하단선 터치)는 봉 내 사건이라 시장가 엔진에서 실행 불가. 재검토 조건:
    1d 이력 2배 누적 후 터치4·zz0.05 셀 n>=60.
  · **펀딩비 적재 시작** — 시험이 아니라 데이터 확보. OKX 이력 94일뿐이라 '펀딩 극단 청산'은 지금
    시험 불가. funding_accrual.py 가 매 느린틱 Supabase 업서트(매매 무관, try/except, 테이블 없으면
    스킵). **사용자가 supabase_schema_funding.sql 실행해야 쌓인다.** OI 는 수집 코드 자체가 없음.
  · method_x.py / regime_axis.py / triangle_census.py / test_method_x(38) / test_regime_axis(28) /
    funding_accrual.py / exit_regime_axis.yml / triangle_census.yml
- **triple_bottom 1w 지각 진입(L3+3봉) 사전 등록 (2026-09-05 저녁, 사용자 지시)**: 9/3 룩어헤드 점검에서 엣지 전부였던
  'L3 미확정 돌파 38건(평균 약 +20%)'을 실거래가 처음 알 수 있는 봉(L3+3, 스윙 저점 확정 봉)에서 뒤늦게 진입하는 인과 규칙.
  `detector_triple_bottom.detect(mode="late")` — 미확정 돌파 셋업만, 신호=L3+3, 그 봉 종가>넥라인. **기본 mode="breakout" 은
  종전과 바이트 단위로 동일**(test_late_entry 가 detail 일치·인과성·시나리오로 고정, 스케줄러는 mode 를 넘기지 않음).
  기준(사전 등록, validate_late_entry.py 상단): 1단계 동결 라벨 게이트 v2(k=n 베이스라인) → 2단계 실거래 프레임 C1(코호트 all =
  1w 스케줄러 범위, 방식D) · C2 holdout 365일 n≥10 & mean>0(n<10 은 INCONCLUSIVE) · C3 자산곡선 Calmar>0. **판정은 late 한 arm 만**,
  late_nohold/causal/early_ceiling/union_live 는 진단. PASSED 면 자율 반영(adopted 1w 항목 mode=late). late_entry.yml.
  · **결과 INCONCLUSIVE (run 33966797748)**: 1단계 동결 라벨 **PASSED**(n=30 +12.42% med +13.74% 승률 67% bp .004 OOS 2/4).
    감쇠: 돌파봉 +15.7% → L3+3(≈돌파+1주) +12.4% — 지각 비용은 작다. 그러나 **2단계 방식D 에서 30건 중 23건이 −8% 손절**
    (승률 20%, med −8.20%, bp .298) → C1 탈락, holdout n=1 로 규칙상 INCONCLUSIVE. **죽이는 건 지연이 아니라 청산 규칙** —
    방식D(−8% 저가 손절)는 1d 검증 규칙이고 주봉 저가 폭엔 맞지 않는다(보류 항목 '방식D 를 1d 외 TF 에서 검증'의 실증).
    실거래 반영 없음. 후속(사용자 결정): 1w 전용 청산 사전 등록. **부수 발견**: validate_confirm_bar 의 boot 베이스라인이
    k=30 으로 남아 있었다(routing_gate 수정 누락) → k=n 으로 고침. k=n 이면 causal 1w 도 1단계 통과(bp .038, 종전 .133)이나
    방식D 에서는 승률 13% 로 기각. **하모닉 6셀 k=n 재실행(run 33967559035)도 전부 REJECTED**(bp .20~.71, 평균 −0.5~+0.7% —
    베이스라인 탓이 아니라 엣지 부재). 복귀 후보 없음, 정지 유지.
- **triple_bottom 1w 전용 청산 사전 등록 (2026-09-06, 사용자 지시 "돌려줘")**: 지각 진입 시험이 '청산 규칙이 문제'를
  가리켜 라벨 일치 청산을 시험. 주 판정 셀 (late, A_label) — A_label = 종가 ±10%/20주(= eval_A) + 거래소 재해용 손절
  −20%(저가). 진단 arm: A_notarget/S_base(세 바닥 최저가)/N_neck(넥라인)/D_close(D 손절만 종가)/D. 기준 C1(k=n 같은 청산
  규칙 풀)·C2 holdout **730일**(주봉 희소성, 사전 결정) n≥10·C3 자산곡선. **PASSED 여도 자율 반영 안 함** — 실거래 청산
  변경은 사용자 보고 후 적용(eval_A 를 실주문 청산에 쓰는 경로 + 재해 손절 주문은 신규 코드). validate_exit_1w.py / exit_1w.yml.
  · **결과 REJECTED (run 33986204668)**: (late, A_label) n=30 **+11.39% 승률 63% bp .004**, holdout(2년) n=22 +15.5%, Calmar 0.20
    — C2·C3 통과인데 **OOS 1/4** 로 C1 탈락. 연도별 2022 −16.7%(n1) / 2023 −5.2%(n5) / **2024 +18.6%(n22)** / 2025 −12.7%(n2):
    30건 중 22건·수익 전부가 2024 한 해 → 사용자 원칙 '단일 해 의존 셀은 켜지 않는다'. 같은 신호에서 D 대비 +9.47%p(t 2.82).
    **부수 발견**: 익절을 빼면(A_notarget/S_base/N_neck) 23~27/30 이 −20% 재해 손절 — 삼중바닥 돌파의 엣지는 '돌파 직후 +10% 한 번'이고
    그 뒤 대부분 무너진다. D_close(손절만 종가 판정)가 D 대비 +4.3%p(t 2.3) — 저가 판정이 주봉을 과도하게 털어낸다는 독립 증거.
    causal 은 A_label 로도 +2.2%/holdout −1.3% 기각. **등재 정지 유지, 청산 변경 없음, 2024 외 표본 누적 전 재시험 무가치.**
  · **사용자 질문 "1h 빼고 전부 D 인데 진입 검증 프레임에 맞게 다 검증해야 하지 않나"** → 맞다. 방식D 로 실거래 프레임
    확인을 거친 것은 engulfing/fvg(method_d) 와 9/5 배포 4h 3종(revival C1~C3 가 방식D) 뿐. **inverted_hammer/marubozu(1d)·
    three_soldiers_4h 는 ±10%/20봉 라벨로만 통과하고 D 로 실거래 중** — validate_exit_consistency.py 로 D vs 라벨 일치 청산을
    짝지음·실거래 프레임에서 비교. 판정 규칙 사전 등록: D_OK→유지 / ¬D∧A∧짝지음 우위(t>2)→청산 전환 후보 / ¬D∧¬A→패턴
    재판정 후보 — 전부 사용자 결정, 자율 반영 없음. 참고로 4h 신규 3종도 같은 표에(판정 아님). exit_consistency.yml.
    · **결과 (run 33985949280) — 판정 3종 전부 PATTERN_REJUDGE_CANDIDATE, 실거래 변경 없음(사용자 결정 대기)**:
      inverted_hammer D n=104 **−0.63% 승률 33% bp .69** / A_label +0.79% bp .18 — 두 청산 모두 무작위와 구분 안 됨(가장 약한 배포 패턴).
      marubozu 메이저 5년 **n=19** — D +9.88%(손절 11/19, 복권형) / A −1.59% — 표본이 판정 불가 수준. three_soldiers_4h(bull 만, 레짐
      정합 k=n 풀) D **+2.27% bp .003 Calmar 3.99 C1·C3 통과**, **holdout(2025-09~, bear 해) n=28 −1.48% 하나로 탈락**, A_label 은 bp .057
      로 D 보다 나쁨(−1.44%p t −1.88) → 정지보다 관찰 권고. **참고 4h 3종은 전부 D_OK 이고 A_label 이 D 보다 나쁨**(t −2.0~−2.8) —
      라벨 일치 청산이 항상 옳은 게 아니다. 1w 는 주봉 저가 폭 때문에 D 가 무너진 특수 사례. 청산 규칙은 전 패턴 D 유지가 맞다.
    · **사용자 결정 (2026-09-06) — 세 패턴 다 유지, 1개월 실거래 관찰**: "그냥 유지해주고 1달 정도 실거래로 관찰해보자".
      정지하지 않는다(실거래·코드 변경 없음). 근거: ih 는 무작위와 구분 불가라는 것이 **엣지 부재의 증거이지 손실의 증거는
      아니고**, marubozu 는 n=19 로 판정 자체가 불가능하다 — 백테스트 표본이 답을 못 주므로 실거래 표본으로 본다.
      **관찰 종료 2026-10-06**: ih/marubozu 실거래 진입 건수·건당 수익·손절 비율을 표로 보고하고 정지/유지 재결정.
      three_soldiers_4h 도 같은 취급(원 프레임 근거 불변, holdout 이 bear 단일 해라 판정 보류).
- **장기 이평 돌파 슈팅 스터디 (2026-09-06, 사용자 지시)**: study_ma_breakout.py — 일봉 MA180/200/250 상향 돌파(직전 20봉 이상
  아래였던 fresh 교차, 진입=돌파봉 종가) 뒤 전방 수익·**슈팅률(MFE ≥20/30/50%)**·MAE·재하향·라벨 게이트·방식D 를 무작위 진입
  베이스라인과 비교. 필터 셀 raw/decisive/volume/slope/deep/rebreak, 레짐·연도·코호트·메이저 분해. **탐색적 분석 — 배포 판정 아님**,
  진입 후보로 쓰려면 별도 사전 등록. ma_breakout.yml.
  · **결과 (run 33988287687)**: 무작위 진입 40일 내 +20% 도달 44.5% / +30% 31% / +50% 17% 인데 **MA180 첫 돌파(20일 이상 아래→위)
    n=438 은 57/44/27%**, MFE40 중앙 +25% vs +17%, +20d +8.3%(승률 47%). 라벨 +2.74% bp .000 OOS 3/4 PASSED, decisive(≥MA×1.02)
    n=250 라벨 +4.19% med +10% 승률 56% OOS 4/4. MA200 유사, **MA250 은 라벨 탈락**(MAE 커서 손절 선행), **재돌파(rebreak) 는 무작위보다
    나쁨**. **레짐 결정적**: bull_btc n=211 +20d +18.1% 슈팅 65/56/38% / bear 종가 음수 / bull_altseason 전부 음수. **연도 편중**: 2023·2024
    가 전부, 2025·2026 음수. MAE 중앙 −19%, 20일 내 MA 재하향 73% — 크게 튀고 크게 흔들리는 셋업. 진입 후보 사전 등록 시
    bull_btc 레짐 셀만 가망, holdout(2025-09~)이 음수 해라 통과 가능성 낮음. 실거래 변경 없음.
- **MA180 돌파 진입 후보 사전 등록 — 기록용 (2026-09-06, 사용자 지시 "MA180 사전 등록은 기록용 진행해줘")**:
  위 스터디의 이벤트를 실거래 디텍터로 옮겨(`detector_ma180_breakout`, study 와 신호 집합 동일함을 테스트로 고정)
  실거래 프레임에서 잰다. **주 판정 셀은 (ma180_decisive, bull_btc, top30) 롱 하나** — 진입 = MA180 fresh 돌파봉
  (직전 20봉 이상 아래) 종가이고 종가 ≥ MA×1.02, 청산은 방식D.
  · **기록용 — 통과해도 실거래 반영 없음**(`DEPLOY_ON_PASS=False`). 자율 반영 조항의 명시적 예외로 사용자가 지정.
    통과 시 registry `passed_not_deployed` 로 남기고 배포는 사용자 결정. universe/scheduler 미등재를 테스트가 고정.
  · 기준: C1 게이트 v2(같은 레짐·코호트 k=n 베이스라인·같은 청산) · C2 holdout 365일 n≥10 & mean>0 ·
    **C2b train 자체 게이트 통과 AND train n ≥ holdout n/2** · C3 자산곡선 CAGR>0 & Calmar>0.
  · **C2b 는 2026-09-05 에 기록한 설계 결함의 첫 적용** — vwap_rev_short_4h 가 표본 92%를 holdout 에 두고 C2 를
    통과했던 구멍을 막는다('다음 설계부터' 항목 소진).
  · 진단 셀(판정 아님): ma180_decisive|ALL · ma180_raw|bull_btc·ALL · ma200_decisive|bull_btc · all 코호트.
    **사후에 이 중에서 골라 살았다고 하지 않는다**(validate_ih_exit 교훈).
  · 사전 기대: holdout 이 2025-09~2026-09 bear 지배라 C2 탈락 가능성이 높다고 실행 전에 기록.
  · **결과 REJECTED (run 34013456038)** — 주 셀 n=44 **+10.57%** med −6.64% 승률 41% 엣지 **+8.42%p** bp .022 OOS 3/4,
    C1·C2b(train n=38)·C3(CAGR +24.1% MDD −8.5% **Calmar 2.85**) 전부 통과인데 **C2 holdout 하나로 탈락 — n=6, 6건 전부 −8% 손절.**
    지난 1년에 bull_btc 국면이 거의 없어 신호가 6건뿐이라 '판정 불가'에 가깝지만, 사전 등록 규칙상 n<10·mean<0 둘 다 탈락 사유다.
    연도별 train 은 일관 양수(2023 +9.9 / 2024 +23.4 / 2025 +0.2). **진단 5셀도 전부 C2 에서 탈락** — ma180_raw|bull_btc|top30 이
    train 최강(n=79 +9.60% med −0.78% 승률 48% OOS 4/4 Calmar 4.47)이나 holdout 은 같은 6건 −8.20%. 사후 선택하지 않는다.
  · **주의**: 게이트를 통과한 train 셀도 **top5 기여 69% · 절사평균 +2.35%**(평균 +10.57%) 로 복권형이다 — 스터디의
    MAE 중앙 −19% · 20일 내 MA 재하향 73% 와 같은 성질. 재시험은 bull_btc 국면이 누적돼 holdout n≥10 이 될 때.
    실거래 변경 없음, 복귀 후보 없음.
    detector_ma180_breakout.py / validate_ma180.py / test_ma180.py(33건) / ma180.yml
- **확인 프레임 v3 — 국면 기준 홀드아웃 + 장기 이력 (2026-09-06, 사용자 지시 "1~3번 전부 진행 / 홀드아웃에서만 탈락한 것 전부 다시 검증")**:
  사용자 지적 — "지난 1년은 최악의 하락기였는데 홀드아웃을 거기서 하니 통과를 못 한다. 방향성이 중요하다. 4년 주기로 더 공정하게,
  데이터가 모자라면 끌어와서." v2 홀드아웃(달력 마지막 365일)은 레짐 조건부 셀에서 그 1년의 국면이 결과를 먼저 정한다 —
  MA180 bull_btc 셀이 정확히 그 사례(신호 6건 전부 손절 → '판정 불가'가 REJECTED 로 기록).
  · **frame_v3.py (동결)**: 에피소드 = 레짐 연속 구간(30일 이하 끊김 병합, ALL 은 달력 연도) · 홀드아웃 = **셀 레짐으로 라벨된 날 중
    가장 최근 365일**(달력상 비연속; ALL 은 종전 달력 365일) · **E 에피소드 OOS** = 적격(n≥5) 에피소드 ≥2, 양수 ≥2 이며 과반
    (v2 G5 4분위 대체) · COV = 적격 에피소드 ≥2 & holdout n≥10 & train n≥20. **판정 우선순위**: 성능(mean/승률/boot_p/holdout
    mean/train/C3) 실패 → REJECTED / 성능 통과·COV 실패 → **INCONCLUSIVE**(기각 아님) / E 실패 → REJECTED / 전부 → CONFIRMED.
    4년 주기는 예측 가정이 아니라 커버리지 요건(독립 국면 ≥2)으로만 쓴다.
  · **장기 데이터 data_long/ (2017~, 1d 만)**: 러너에서 okx/coinbaseexchange/kucoin/gate/htx… 순으로 probe 해 종목별 가장 이른
    소스를 gzip CSV 로 브랜치 data-long 에 커밋(build_data_long.py). `detlib.load_ohlcv_long` 이 OKX 첫 봉 이전만 장기 소스로 채움
    (겹치면 OKX). `regime_switch.build_regime_map(rows_by=)` 로 장기 라벨(365일 밖은 종전과 같은 프록시). 스케줄러 무관.
    **한계**: 생존 편향 · 현물/무기한 혼합 · 4h/1h 는 장기 이력 없음(그 셀은 기존 범위에서 v3 → 에피소드 부족이면 INCONCLUSIVE).
    1차 수집(run 34015653158)은 probe 결함으로 kraken 720봉뿐 → 폐기·재실행.
  · **적용 범위**: 프레임 변경은 후보 전체(게이트 v2 전환 원칙) — validate_revival 전 후보+신규 4종 / validate_ma180 /
    validate_exit_consistency(three_soldiers_4h D arm 병기). `--frame v3 --long`. v2 수치도 나란히 찍어 어느 셀이 홀드아웃 설계로
    뒤집혔는지 보고한다. test_frame_v3.py(33건).
  · **결과 (2026-09-06, revival run 34019730685 / ma180 34019731790)**: 34셀 v3 **CONFIRMED 6 / INCONCLUSIVE 8 / REJECTED 20**
    (v2 CONFIRMED 5). **v2 홀드아웃 탈락 → v3 CONFIRMED 3셀**:
    · **double_bottom_1d · bull_btc · top30** — n=1028 +7.29% 승률 38% top5 13% 엣지 +4.05%p bp .000 OOS 4/4, **E 8/12**(2017·2018·
      2020×2·2021×3·2023-24·2024-25 양수 / 2019×2·2021-22·2025-08~11 음수), 국면 홀드아웃 n=365 **+7.78%**, Calmar 1.78.
      v2 는 holdout n=42 −7.96% 로 탈락했었다. **유일한 다중 사이클 확인 셀** — 배포는 사용자 결정(현 레짐 bull_altseason 이라 즉시 발화 없음).
    · vol_awakening_4h · bull_btc (Calmar **0.08**) / breakout_retest_4h · bull_btc (Calmar **0.30**, MDD −62%) — 경계값, 4h 라 2023~ 두
      에피소드뿐. 비권고. breakout_retest ALL 은 v3 도 holdout −0.48% 탈락.
    · **홀드아웃 문제는 풀렸지만 다른 데서 걸린 셀**: triple_bottom_1d|bull_btc holdout +21% 인데 승률 30%(복권형) / inverse_hs_1d|bull_btc
      holdout +5.1% E 8/10 인데 bp .088(bull 무작위 +3.3% 를 못 이김) / three_soldiers_4h|bull_btc top30 holdout +4.95% E 3/3 인데 train n=37
      bp .39 / **ma180 holdout n=30 +13.05% 인데 train n=29 bp .066**. 4셀 다 C2b·분포·boot_p 로 REJECTED.
    · **INCONCLUSIVE 8**: 4h bear 3셀(equal_lows/vwap_rev_short/vol_awakening — 4h bear 에피소드 2개, 국면 홀드아웃이 전부 삼켜 train 0.
      즉 v2 의 bear CONFIRMED 는 단일 bear 에피소드(2025-11~) 위였다; equal_lows 는 ALL 배포라 ALL 셀 E 3/4 가 근거) + 1h 5셀(365일뿐).
    · 신규 4종 20셀 v3 도 전부 REJECTED. exit_consistency: three_soldiers_4h(all·BULL) 국면 홀드아웃 n=92 **−0.42%** REJECTED — 하락기 탓 아님.
    · **주의**: 2017~22 에피소드는 '오늘의 top30 중 당시 존재한 종목'(생존 편향). C2b 가 검정력 부족(n≈30·bp .06~.10)을 기각으로
      분류하는 건 설계 메모(사후 변경 안 함). 실거래 변경 없음.
- **bull_btc 국면 위치 진단 — 진단 전용 (2026-09-06, 사용자 사양 9항목)**: 핵심 질문 "bull_btc 하나의 레짐 안에서 시간이 지나며 패턴
  엣지가 체계적으로 감소하는가"(→ bull_early/late/reentry 시간축 레짐 근거) vs "BTC 강한 달 = 패턴 강한 달"(→ 새 레짐 불필요).
  **엣지 = 패턴 − 같은 조건(같은 달/버킷/코호트/청산D) 무작위 진입.** 월별(2023-01~) 전수 + 경과개월 0-2/3-5/6-8/9-11/12+ ·
  재점등(직전 bull 종료 6개월 이내) · BTC 1년 고점 낙폭 0/−10/−20% 고정 버킷 · bull 월의 BTC fwd 3m/6m(국면 품질) · ETH/BTC·알트
  바스켓 상대수익(TOTAL3 없음). 7패턴(우선 double_bottom/MA180/inverse_hs/three_soldiers + triple_bottom/engulfing/fvg).
  **버킷 사후 변경 금지·필터 실거래 적용 없음·결과 전 제외/채택 없음.** 판정은 {패턴/BTC 레짐/알트 레짐/표본 부족} 중 증거와 함께.
  (앞서 내가 짠 90/270일 버킷+필터 arm 판 validate_phase 는 실행 전 취소·삭제 — 버킷이 달라 두 판을 같이 보면 사후 선택이 된다.)
  diag_bull_phase.py / test_diag_bull_phase.py(17) / diag_bull_phase.yml
  · **결과 (run 34024883650)**: **시간축 감소 가설 기각.** 경과개월별 엣지(패턴−같은 버킷 무작위)는 비단조이고 12m+ 가 오히려 최강
    (double_bottom +5.96 t2.7 / fvg +6.59 / inverse_hs +8.00 / three_soldiers +2.99; 무작위는 12m+ +0.68%). **재점등 가설도 기각** —
    재점등 엣지가 신규보다 높은 패턴 5/7. 2025-08~11 붕괴는 패턴 −8.2% 인데 같은 달 무작위도 −8% → 엣지 ≈ −0.1%: **라벨이 bull 을
    잘못 가리킨 구간**(BTC fwd3m −22%). 엣지는 BTC 가 1년 고점 0~−10% 안일 때 집중, −10~−20% 조정 구간에선 ≈0. ρ(패턴평균,BTC월)
    0.5~0.7 / ρ(엣지,BTC월) ≈0.
    · **더 엄격한 월 대조(같은 달 무작위)에서 2023~25 1d 반전 패턴의 패턴 고유 엣지 ≈0 또는 음수**: double_bottom **−0.93%**(n=762,
      양수 달 8/32) / fvg −0.32% / inverse_hs **−5.01%** / three_soldiers_4h **+2.18%**(유일 양수) / ma180·engulfing·triple_bottom 표본 부족.
      버킷 대조 +4~9%(t2~4.6)와의 차이 = 신호가 강한 달(2023-10·2024-02·2024-11)에 2~3배 몰린 효과 — 시장 수준의 '하락 뒤 반등 매수'
      타이밍이지 진입일 선택 엣지가 아닐 수 있다.
    · **판정: BTC 레짐(라벨 품질) 1차 + 1d 반전 패턴은 월 대조에서 패턴 문제.** 알트 레짐 증거 없음. 시간축 레짐(bull_early/late/reentry)
      신설 근거 없음. **double_bottom_1d 배포 권고 철회(보류).** 후속: 확인 프레임에 '같은 달/20일 창 무작위 대조' 가드 사전 등록.
    · **사용자 검토·결정 (2026-09-06)**: 보수적 조치(시간축 레짐 안 함·double_bottom 보류·같은 달 대조 추가 검증) 타당. **정정 4건** —
      ① 진단의 월 대조는 동일 코인·월중 위치·중복/재진입 규칙을 안 맞췄다(신호가 월초/말·변동성 이벤트에 몰리면 진짜 시간 선택 능력까지
      빼버림) ② −0.93%(n=762)는 거래 단위, 실질 표본은 월 32개 — 월/코인-월 클러스터 부트스트랩으로 CI 재산출 필요 ③ '라벨 품질 문제'는
      1차 가설 수준 — 레짐은 예측기가 아니라 조건부 기대값 라우터일 수 있음(bull 안 무작위 장기 부호·비-bull 대비·fwd3m 분리·OOS 유지 비교
      필요) ④ 월 대조를 결과 본 뒤 v3 기준으로 교체하면 사후 선택 — 다음 프레임은 사전 등록. three_soldiers '유일 생존' 선언 철회(다중검정).
      **결정**: 시간축 레짐 신설 안 함 / double_bottom·inverse_hs 통과 판단 철회 → 미확인·그림자 / fvg·engulfing·three_soldiers 주문 무변경,
      동일 코인·동일 월·동일 실행조건 대조 포함 재검증 대상 / BTC 레짐 유지 / **v4 가드는 매칭 규칙·클러스터 추론·OOS 분할·통과/보류 기준을
      먼저 고정**(registry guard_v4_prereg_draft — 2026-09-06 사용자 확정 → 아래 v4 항목).
- **확인 프레임 v4 — 3중 대조 가드 실행 (2026-09-06, 사용자 확정 파라미터, run 34030352467)**: validate_guard_v4.py / test_guard_v4.py(41) /
  guard_v4.yml / registry `guard_v4_prereg_draft_2026_09_06.result_2026_09_06`. **CONFIRMED 0 / UNCONFIRMED_SHADOW 6 / REJECTED 5. 실거래 무변경.**
  · **고정(결과 전)**: A 레짐·코호트 무작위 k=n / B 같은 코인·같은 달·**같은 레짐 라벨**·같은 TF·방향·진입가능봉(신호봉 제외, 풀<5 제외) /
    C train<2025-01-01≤OOS. train = 적격성(A 게이트 v2 + B 월클러스터 p<.05·세 가중>0), OOS = 재현(A mean>0·승률≥35%·bp<.05 + B 세 가중>0·
    **Holm** p<.05·엣지≥+0.20%p + 왕복 0.4% 에서 mean>0). 월 클러스터 블록 부트 1000(코인-월 병기). REJECTED 는 전체 A mean≤0·승률<35% 만.
    주 셀 11 = 실거래 라우팅 복제 7(engulfing bull/bear 롱·altseason 숏, fvg bull/altseason 롱, three_soldiers bull/altseason) + 관찰 2(ih/marubozu) +
    그림자 2(double_bottom_1d/inverse_hs_1d bull_btc). DEPLOY_ON_PASS=False.
  · **핵심 결과 — B 는 1d 반전 패턴에서 train·OOS 모두 강한 음수**: fvg|bull_btc train −6.92%p(p 1.000, CI [−9.5,−4.1]) / OOS −3.21%p,
    double_bottom −4.29/−2.22, inverse_hs −6.43/−2.19, fvg altseason −3.58/−8.68. A 엣지(+4~+6.6%p, bp .000)와 정반대. ±10봉 창(D3)도 동일.
    **해석**: A 엣지는 '어느 코인-월에 있느냐'(코인-월 선택)에서 나오고, 그 코인-월 **안의** 진입일은 무작위보다 나쁘다(갭·돌파 뒤 추격).
    단 B 벤치는 신호 이후 봉까지 포함해 '그 달이 좋은 달'이라는 정보를 쓴다(사후 조건화) — B 음수 ≠ 실거래 손실. B 는 월 안 타이밍 검정.
  · **OOS(2025~) 절대 성능**: engulfing|bull_btc n34 **+7.0%**(edge +8.76 bp .004, 0.4% 비용에도 +6.8%) / engulfing_short|altseason n40 +1.14%
    (bp .011, **B +4.40% Holm .000 — 유일한 OOS B 통과**, 그러나 train A bp .449·B −0.63% 로 미적격 → SHADOW) / fvg bull −0.33% / three_soldiers bull
    −0.06% / double_bottom −0.17% / inverse_hs +2.00%(bp .051) / ih +0.40% / marubozu n8. engulfing|bull_btc 는 train 게이트가 bp .368 로 실패(n75).
  · **REJECTED 5 중 실거래 라우팅 셀 3**: **engulfing|bear 롱**(전체 승률 24%, OOS n33 −3.65% 손절 28/33 승률 15%) · **fvg|bull_altseason 롱**
    (승률 26%, OOS n82 −0.78%) · **three_soldiers_4h|bull_altseason**(n35, mean −1.29%, OOS −3.17%). 나머지 2 는 관찰 셀 ih(승률 30%)·marubozu
    (승률 28%, OOS n8). 라우팅 표는 2026-06-24 n≥20·mean>0 만으로 만들어져 게이트를 거친 적이 없다 — **변경은 사용자 결정(주문 무변경)**.
  · **D1 레짐 = 조건부 기대값 라우터?**: bull_btc 월 top30 롱 무작위 train +5.24%(p .005, 양수월 53%) vs 비-bull +2.19% → train 에선 작동.
    OOS −1.70%(p .767) vs 비-bull −0.18% → 2025~ 역전. **D2** BTC fwd3m 은 OOS 에서도 bull +2.3%(양수 58%) vs bear −9.4%(24%) 로 분리 —
    라벨은 BTC 방향은 가르지만 **알트 롱 수익은 못 가른다**(bull_btc = BTC 주도 국면, 알트 지체). sideways 라벨 일수 0(라벨러가 사실상 안 냄).
  · D4 실거래 행 4건(패턴당 1) — 표본 없음. 그림자 2 셀 유지, 관찰 2 셀 10/06 까지 유지.
- **상승 에피소드 승자 프로필 + 신호봉 승자 프로필 (2026-09-07, 사용자 지시 "2021 불장에서 많이 오른 코인은 시작 시점에 뭐가 달랐나, 전체 코인으로" + 승인 "신호봉 시험 사전 등록해서 돌려줘")**:
  registry `episode_profile_prereg_2026_09_07`(run 34090039511) / `signal_profile_prereg_2026_09_07`(run 34089345934). **실거래 무변경.**
  · **데이터 확장**: build_data_long `--okx-all` 6샤드 병렬(run 34088487916) → data-long 브랜치 **248코인**(OKX 무기한 456 중 이력 소스 있는 것,
    2021 이전 시작 73). master 의 data_long/ 은 81 그대로 — 연구 워크플로가 data-long 브랜치를 체크아웃. build_data_long.yml 은 dispatch 전용.
  · **에피소드 프로필**: 레짐 bull_btc∪bull_altseason 연속 구간(≥60일) 5개, 시작 시점 35 변수(24 + 볼밴 %B·폭·수축/ADX/ATH 낙폭·경과/이력/BTC 상관/
    1년 최대낙폭/양봉비율/MA180 연속일) vs 에피소드 수익. 에피소드 내 순열 p·Holm·일관성 75%. **PROFILE 5 / EPISODE_DEPENDENT 2 / NONE 28 / REVERSED 1.**
    · **핵심 발견 — 레짐 bull_btc ≠ 알트 불장.** 코인 상승 비율: 2019 9% / **2021 98%**(중앙 +318%) / 2023-24 48%(중앙 −4%, BTC +185%) / 2024-25 **16%**
      (388일 bull 라벨, 중앙 −54%, BTC +27%). 알트가 실제로 오른 에피소드는 2021 하나.
    · PROFILE = beta_btc_60(−, 4/4) · max_dd_1y(+) · ret_1w(+) · rvol20(−) · age_bars(+) — **'알트가 안 오른 3 에피소드에서 누가 덜 떨어졌나'의 방어적
      프로필**. 유일한 알트 불장 2021 에서는 **부호가 반대**(rvol20 +0.32, age −0.43: 젊고 변동성 크고 볼밴 확장 중·ADX 높은 코인이 이김). 알트 불장
      표본이 1개라 '올랐을 때의 공통점'은 통계로 못 세운다 — 다음 알트 불장이 전향 시험. 생존 편향 큼(2021 n=42 = 당시 상장+현재 OKX 교집합).
    · REVERSED vol_ratio_30_90: 세 연구 모두 '최근 거래대금 증가 → 이후 나쁨'.
  · **알트 폭 '상태' 시험 — 판정 NONE, H2 는 정반대 (2026-09-07, 사용자 지시 "폭을 일별로 기록해서 50% 이상 며칠째 유지되면
    넓은 폭을 예상한다든가", run 34097499748)**: registry `breadth_state_prereg_2026_09_07`. 관측 단위를 에피소드에서 **하루**로 바꿔
    (며칠째 · 몇 % · 몇 개) → 이후 60봉 횡단면. 사용자 지적 "3.5년에 한 번 오는 불장을 기록용으로 날릴 수 없다"에 대한 프레임 교체.
    · **H1 기각(비단조)**: 임계 50% 에서 코인 중앙 fwd60 이 1-10일 −7.4% / 11-30일 −0.6% / 31-60일 **+12.9%** / 61-120일 **+14.3%** /
      **121+일 −17.3%**(양수 코인 31%). 오래 유지될수록 좋은 게 아니라 **너무 오래면 늦은 것**. 폭 수준도 60-70% 에서 +24.6% 최고,
      85-100% 는 −1.8% — 가장 넓을 때가 가장 좋은 게 아니다.
    · **H2 기각, 부호 정반대**: ic_broad 가 4 임계 × 5 버킷 **20셀 전부 음수**(−0.05~−0.26), ic_def 는 20셀 전부 양수(+0.11~+0.26).
      폭이 며칠째 유지되든 60봉 창에서는 **방어 프로필이 이긴다**. '폭 지속 → 공격형 전환' 규칙의 근거는 없다.
    · **에피소드 판과의 화해**: 그 판의 '젊고·작고·고변동 승자'는 **첫날 진입해 끝(최대 404일)까지 보유**했을 때의 이야기다. 구간 안
      임의의 날에서 60일을 보면 그 프로필은 진다 — 대박이 특정 시점에 몰린 복권 구조(xsec_chars 의 'rvol20 은 순위 예측이지
      평균수익이 아니다'와 같은 성질). 표본은 작지만(버킷당 29~62 관측일, 블록 약 30) 부호가 20셀 전부 일치.
    · 현재 상태: 2026-09-07 폭 44.4%(225개 중 100개) · 런 미시작 · 20일 기울기 +33.5%p.
  · **[사전 등록 시험 2026-09-08, run 34170599619] 재구성 주기 — 유니버스 고정 판. 판정 MECHANISM_NOT_SELECTION**:
    registry `cadence_prereg_2026_09_07`. basket 민감도의 '월 재구성 압도'가 주기 때문인지 **신규 상장 접근** 때문인지 가른다.
    창 전체를 관통하는 고정 집합(W1 31 코인 · W2 71)에서 모든 주기 arm 이 같은 후보에서 고르게 하고, 재구성이 하는 일 셋을
    분해했다 — 종목 재선택 / 자본 재균등화 / **띠 규칙 진입가 앵커 리셋**.
    · **J1 통과 — 월 우위는 교란이 아니었다**(사전 확률과 다름). W1 N=20 monthly **1.01** vs none **0.34**, N 격자 3/3 동부호.
      W2 도 0.12 vs 0.02 (J4 통과).
    · **J2·J3 실패 — 종목 선택은 오히려 해가 된다.** 무작위선택 200회 중앙 1.19·95백분위 1.54 인데 거래대금 상위 선택은
      **14백분위**. 분해: none 0.34 → **anchor 1.09(앵커 리셋 +0.75)** → reweight 1.21(재균등화 +0.11) → reselect 1.01
      (**재선택 −0.20**). **이득의 거의 전부가 앵커 리셋이다.**
    · **기전**: 앵커를 리셋하지 않으면 손절 뒤 진입가 P 로 못 돌아온 종목이 **영원히 현금**으로 남는다. 주기적으로 P 를 그날
      종가로 다시 잡으면 낮아진 가격에 다시 걸린다. 즉 '재구성'의 실체는 종목 교체가 아니라 **띠의 재설정**이다.
    · **D4 가 이를 독립 확인** — 띠 규칙 없이 같은 주기로 재균등화만 하면 none 0.37 → weekly −0.15 / monthly 0.19 로 **전부
      더 나쁘다**. 고전적 리밸런싱 프리미엄이 아니라 띠 규칙 고유의 성질.
    · **짧을수록 좋아 보이지만 마찰이 먹는다** — anchor weekly Calmar 1.93(최종 **102x**)인데 **D5 재구성 슬리피지 0.141%만
      물려도 reselect weekly 0.56→0.19**, D1 수수료 2배에서 0.05, D2 로 주간은 연 수수료 **10.4%**. monthly 는 슬리피지
      0.141% 에서 1.01→0.88, 수수료 2배에서 0.68 로 견딘다.
    · **'월 재구성을 채택하라'가 아니다** — 주기 효과의 **출처**만 가렸다. 채택하려면 마찰을 판정에 넣은 사전 등록(현행 D5 는
      진단) + 재구성 시각을 실제 스케줄러 틱에 맞춘 실행 가능성 + 기존 패턴 시스템과의 슬롯·자본 분리가 선결.
    · **실행 전 수정 1건(공개)**: 로컬 스모크에서 W1 고정 유니버스가 18 코인이라 N=20 이 후보 전부를 골라 reselect ≡ reweight
      ≡ random 이 되고 J2·J3 가 **2e-15 부동소수 잡음**으로 통과하는 퇴화를 발견 → 판정 기준은 그대로 두고 가드 3개 추가
      (MAX_SELECT_RATIO 0.75 · Calmar 비교 EPS 1e-6 · D5). 전부 엄격해지는 방향. 스모크 수치는 결과로 쓰지 않는다.
    validate_cadence.py / test_cadence.py(37) / cadence.yml. DEPLOY_ON_PASS=False, **실거래 무변경**.
  · **[사전 등록 시험 2026-09-07, run 34133975572] 띠 규칙 바스켓 구성 — 판정 NO_SELECTION_EDGE**: registry
    `basket_prereg_2026_09_07`. band_rule 이 남긴 '어느 코인에 걸 것인가'. 주 판정 N=20·분기재구성, 무작위 200회 Calmar
    중앙 0.48 · **95백분위 0.631**. liquidity 5.65x/Calmar 0.459(백분위 40%) · lowvol 6.43x/0.494(60%) ·
    defensive 7.94x/0.554(80%) · broad 9.00x/0.522(71%) — **어느 기준도 95백분위 미달, Holm p 전부 .600**.
    사전 확률에 적어둔 그대로이고, 답은 **'거래대금 상위 N 을 쓰라'**. 네 번째 독립 프레임에서 종목 선택이 안 된다는 결론
    (xsec_chars / episode_profile / breadth_state 에 이어).
    · defensive·broad 가 liquidity 보다 Calmar 는 높지만 무작위 분포 **안**이고, 사전 등록 known_limits 에 '생존 편향이
      방어 계열을 구조적으로 유리하게 한다 → 방어가 이겨도 강한 증거가 아니다'를 결과 전에 적어뒀다. 순서를 증거로 쓰지 않는다.
    · **띠 규칙 자체의 값은 크다** — 같은 종목·기간에서 **그냥 보유 2.57x/CAGR 13.9%/MDD −90.4%/Calmar 0.15** vs
      띠 규칙 5.65x/26.9%/−58.6%/**0.459**. Calmar 약 3배, 개선의 대부분은 낙폭(−90 → −59%). band_rule 의 '약세장 보험' 성격과 일치.
    · **민감도(판정 아님, 사전 등록대로 서술만)** liquidity Calmar — none N5~N40 0.67/0.50/0.35/0.35 · quarterly 0.56/0.43/0.46/0.53 ·
      **monthly 0.67/1.01/1.05/1.15**(최종 10.4x/20.8x/32.5x/46.1x). **월 재구성이 압도적으로 보이지만 주기는 판정 대상이 아니다** —
      결과를 보고 격자 최대값을 고르는 것이 이 설계가 막으려던 과적합이고, 사전 등록에 적은 교란(재구성 arm 만 신규 상장 코인에
      접근)이 그대로 남는다. 추격하려면 유니버스를 고정한 별도 사전 등록이 필요.
    · 남은 미해결: 재진입 폴링 지연으로 '아예 못 사는' 빈도(분 단위 데이터 필요) · 스프레드·상장폐지 미반영 · 기존 패턴 시스템과의
      자본·슬롯 분리. DEPLOY_ON_PASS=False, **실거래 무변경**(관찰 기간 ~2026-10-06).
  · **[사전 등록 시험 2026-09-07, run 34103360568] 고정 띠 규칙 체결 마찰 3종 — 판정 VIABLE (3/3)**: registry
    `band_rule_prereg_2026_09_07`. **J1 지연**: 1시간 지연의 실효 슬리피지 **δ = 0.141%**, 이를 적용한 불장 바스켓이 즉시 체결의
    **98.4%**(문턱 85%) — 지연 걱정은 기우. **J2 재교차**: 1h 봉 순환 10.5회 vs 1d 5.0회로 **일봉이 절반 과소계상**은 사실이나
    결과비 **97.3%** (추가 순환이 값싼 왕복). **J3 바스켓**: 약세 2022 **0.92x vs 보유 0.25x** · 불장 **9.53x vs 보유 10.92x = 87.3%**
    (여유 2.3%p, 경계).
    · **중요 뉘앙스 — 바스켓이 중앙값보다 불장 상승분을 더 내준다**(87% vs 95%). 바스켓 평균은 최대 승자가 지배하는데 띠 규칙이
      그 승자를 더 자주 끊는다. 앞선 중앙값 수치는 실제 운용보다 낙관적이었다.
    · **출력 표 라벨 오류**: '1h 지연' 열은 실제로는 1일 지연(delay 인자가 봉 단위). 판정 J1 은 δ 적용 열을 쓰므로 영향 없음.
    · 남은 한계: δ 를 약세·횡보 구간에서 쟀다(불장에선 더 클 것) · 불장 바스켓 15종목(생존 편향) · 분 단위 재교차 미측정.
    · **'채택하라'가 아니다** — 마찰 셋만 봤고 **종목 선택 문제는 그대로 미해결**. DEPLOY_ON_PASS=False, 실거래 무변경.
  · **[체결 시험 2026-09-07]** 거래소 2개는 불필요(문제는 거래소가 아니라 주문 유효성 — 보유 중엔 가격이 P 위라 'P로 오르면 매수'
    트리거가 성립 안 함). **직전 답의 'OKX 그리드가 정석'은 철회** — 그리드는 내리면 사고 오르면 파는 정반대 구조.
    **시장가 트리거는 거의 공짜**(불장 지정가 5.04x → 시장가+0.1% 5.02x → +0.3% 4.82x). **진짜 비용은 지연** — 그날 종가로 늦으면
    넓은 불장 5.04x→**3.19x**, 대기+불장 3.10x→**1.75x**(결과의 40~46% 소실). 약세장에선 지연이 무해(어차피 재진입 안 됨).
    **유일한 미지수: 1시간 지연 비용**(현행 fast 경로 구멍). 1h 데이터 필요 — 이 하나가 성패를 가른다.
    **미해결 설계 문제**: 측정치는 코인별 중앙값인데 중앙값 코인은 살 수 없다. 종목 선택 문제로 되돌아간다.
  · **[재정정 2026-09-07] 사용자 규칙의 재진입가는 손절가가 아니라 '최초 진입가'** — 진입가 밑에서는 사지 않고 진입가로 올라왔을 때만 매수.
    띠 [P×(1−stop), P] 고정, 회당 비용 = 손절폭+수수료(결정론적). 측정(중앙): 넓은 불장 손절1% **5.04x**(보유 5.29x, 순환 7) /
    대기+불장 **3.10x**(3.22x, 11) / 약세 2022 **0.96x**(0.16x, 3) / 최근 침체 **0.94x**(0.18x, 5). **손절 1% 가 전 구간 최선** —
    회당 비용은 손절폭 그대로지만 최초 진입가로 완전 회복돼야 재진입하므로 순환이 폭발하지 않는다.
    · **인프라**: 손절은 **이미 상시**(OKX algo 주문 + ensure_stop_orders). 구멍은 재진입 — 손절 체결 후에야 매수를 걸 수 있고 주기가
      4시간(느린)/1시간(빠른)이다. 보유 중 P 지정가 매수를 미리 걸면 포지션이 2배가 되므로 불가.
      **실패 모드는 '비싸게 산다'가 아니라 '아예 못 산다'** — 손절 직후 P 위로 달아나면 영영 재진입 못 하고 상승을 통째로 놓친다.
      길은 셋: fast_scheduler 매시 사용 / 상시 리스너 / **OKX 네이티브 그리드 주문(이 전략의 정석)**.
    · **미측정 2건, 둘 다 인트라데이 필요**: 장중 재교차 빈도(일봉은 하루 1회만 셈) · 폴링 지연으로 재진입을 놓치는 빈도.
  · **[정정 2026-09-07] 위 진단의 재진입 규칙이 틀렸다** — 사용자 지적 "재진입이 왜 5% 위에서 되나, 같은 가격에 다시 진입해야지".
    손절가에 **지정가를 걸어두면 같은 가격에 체결**된다. 종가 재진입 판은 회당 비용을 4~6%p 과장했고 결론이 뒤집힌다:
    넓은 불장 손절1% **0.85x → 5.18x**(보유 5.29x), 약세 2022 0.98x → 0.95x(보유 0.16x). 갭+슬리피지 1% 스트레스에서도
    불장 4.62x / 약세 0.84x 로 개념 유지. **'1% 손절'은 손실을 1%로 묶는다는 뜻이 아니다** — 재진입 시 기준가가 손절가로
    리셋돼 손절선이 한 단계씩 내려가고 최악 체결은 −8.3%(갭)였다. 좁은 고정 손절이 아니라 '내려가는 손절 + 현금 대기'다.
    **미측정 위험: 일봉은 장중 재교차를 못 본다**(하루 1회 순환만 계산) — 손절이 좁을수록 순환·수수료가 배로 늘 수 있다.
    사전 등록 시험이 아니므로 채택 근거가 아니다(구간 임의 선택, 36셀 관찰, OOS·다중검정 통제 없음).
  · **반복 손절·재매수 진단 (2026-09-07, 사용자 질문 "내려가면 손절 올라오면 재매수 무한반복하면 수수료 외엔 손해 없지 않나")**:
    registry `whipsaw_diag_2026_09_07`. **사전 등록 시험 아님 — 즉석 계산, 판정 아님.** 규칙(−8% 손절 → 종가가 손절가 위로 오면 재매수)
    을 248 코인에 적용한 중앙값: 대기+불장(2019-06~2021-06) 규칙 **2.18x vs 보유 3.22x**(손절 7회, 규칙이 나은 코인 **6%**) /
    넓은 불장 4.50x vs 5.29x(5%) / 약세 2022 **0.71x vs 0.16x**(92%) / 최근 침체 0.71x vs 0.18x(82%).
    · **수수료만 드는 게 아니다** — 손절은 장중 저가에 걸리고 재매수는 회복된 종가에 된다. 그 틈이 **회당 약 5%**(왕복 수수료 0.2% 의 25배).
    · **전제와 반대로 작동한다** — '불장이 온다'가 맞으면 손해(코인 94%가 보유보다 나쁨), '안 온다'가 맞으면 크게 이긴다. 불장 확신을
      표현하는 도구가 아니라 확신이 틀렸을 때의 보험. 확신의 올바른 표현은 손절 없이 버틸 수 있는 크기로 보유하는 것.
    · 승률 20~30% 자체는 문제가 아니다(게이트 v2 가 35% 허용). 다만 평균이 양수임을 보여야 한다 — 레포에 승률 15%·평균 −3.65% 인
      측정 셀이 있다(v4 engulfing|bear OOS n=33, 손절 28/33).
  · **알트 폭 에피소드 재시험 (2026-09-07, 사용자 지시 "에피소드 정의를 레짐 라벨이 아니라 알트 폭으로", run 34093346604)**: registry
    `episode_profile_breadth_prereg_2026_09_07`. 에피소드 = MA180 위 코인 비율 ≥50% 연속 구간(60일+), 나머지 규칙 동일. **7 에피소드** — 폭은 레짐이
    놓친 **2023-10~2024-05 알트 불장(코인 90% 상승, 중앙 +75%)** 을 잡고 2024-25 가짜 상승을 388→74일로 줄였다. 넓은 불장은 2020-21(중앙 +578%)·
    2023-24 둘, 나머지 5개는 얕음. **PROFILE 0 / EPISODE_DEPENDENT 3 / NONE 32.**
    · **프로필 부호가 에피소드 세기에 따라 뒤집힌다**: 넓은 불장 둘에서는 고변동(+0.15/+0.18)·젊은 코인(−0.29/−0.24)·더 빠져 있던 코인(max_dd −0.23/−0.12)·
      저거래대금이 이기고, 얕은 5개에서는 전부 반대(방어적). 2021 승자는 laggards 보다 거래대금 약 7배 작고 6개월 모멘텀 −1% vs +38%(laggards 는 이미
      올라 있었음). 넓은 불장 둘은 서로 같은 부호이나 **2개라 사전 기준(≥3) 미달** — 세기는 사후에만 알 수 있어 진입 시점에 못 쓴다.
    · **전향 시험 사전 등록(부호 고정)**: 다음 폭 에피소드 종료 시 과반 상승이면 '넓은 불장 프로필'(rvol20 +, age −, max_dd −, turnover −, mom_6m −,
      bb_squeeze +), 미만이면 방어 프로필 재현 여부. 규칙 승격 없음, 실거래 무변경.
  · **신호봉 프로필**: 배포 1d 롱 4셀 신호봉 n=1,936(train 1,557/OOS 379) 35 변수 vs 방식D 수익, 월 클러스터 부트·Holm·OOS. **CANDIDATE 5**
    (rvol20 −/bb_width −/bb_squeeze −/adx14 −/corr_btc_60 +) **/ TRAIN_ONLY 8 / REVERSED 6**(mom_1m·mom_3m·ma_align·ma180_slope·ichi_tk·vol_ratio —
    반전 패턴 거래 안에선 신호봉 추세·모멘텀이 강할수록 나쁨). 손절 비율 저/중/고변동 42/58/77%.
    · **주의: 월 demean(같은 달 안) rho 는 −0.05~−0.09** 로 풀 rho(.13~.28)의 1/3 이하 — 대부분 '조용한 달이 좋은 달' 시간 효과. 슬롯 우선순위는 같은
      시점 비교라 실효 상한이 그 크기. rvol20 은 채택된 변동성 타겟팅과 같은 규칙, bb_width·adx14 는 근사 중복 — 새 정보는 '신호봉 ADX' 하나.
    · 후속 후보(사용자 결정): 라우팅 복제 프레임에서 'adx14 상위 1/3 사이징 ×0.5' 짝지음 시험. 기대 효과 작음.
  xsec_features.EXTRA / validate_episode_profile.py / test_episode_profile.py(38) / episode_profile.yml / validate_signal_profile.py / test_signal_profile.py(22) / signal_profile.yml
- **횡단면 특성 연구 — 24변수 중 저변동(rvol20) 하나만 순위 예측, 선택 규칙 승격 없음 (2026-09-07, 사용자 지시 "패턴 말고 다른 방향 … 어떤 조건에 있던 코인이 더 많이 빠르게 올랐나" + "일목·다이버전스·60/120/180선 위치 등 싹 다", run 34085937594)**:
  registry `xsec_chars_prereg_2026_09_07`. 월말 PIT liquid 유니버스(2017~, data_long)에서 상태 변수 24종의 fwd20 스피어만 IC — train(<2025-01) Holm 적격
  (연도 일관성·최고 연도 제외) → OOS 재현(IC·p·TOP 상대/절대 − 비용 0.4%). 코인 80 · 코인-월 5,267 · 114개월. **CONFIRMED 1 / REJECTED 23 / REVERSED 1. 실거래 무변경.**
  · **rvol20(−, 저변동 → 높은 순위) CONFIRMED**: train IC +0.098 ICIR 3.77 Holm .000 연도 7/7, OOS IC +0.150 p .003 TOP +1.30%p. 레짐 무관·top30 에서 더 강함.
    **그러나 순위 예측이지 평균수익이 아니다** — train 에서 저변동 TOP − 유니버스 **−0.82%p**, 저변동−고변동 스프레드 **−3.2%p**(고변동은 중앙값이 낮아도 소수 대박으로 평균이 높다).
    OOS 스프레드 +2.2%p 는 2025~26 bear 단일 국면. 40봉 내 +20% 도달률은 저변동 43% vs 50% — **'빠르게 오르는 코인'은 고변동 쪽이고 그것들이 크게 깨지기도 한다.**
    이미 채택된 변동성 타겟팅 사이징과 같은 방향의 독립 증거로만 기록. 진입·선택 규칙 승격 없음.
  · **REVERSED vol_ratio_30_90**: '거래량 각성 +' 예상이 train IC −0.051(ICIR −2.27, 연도 양수 1/7) OOS −0.022 — 최근 거래대금이 늘어난 코인이 이후 더 나쁘다. 추격하려면 별도 사전 등록.
  · **나머지 전부 무정보**: 모멘텀 5·MA60/120/180 거리·정배열·기울기 5·일목 4·RSI14·RSI 다이버전스·가격위치 2·거래대금 수준: |IC| ≤ 0.03, Holm 1.000. 사용자가 지목한 일목·다이버전스·이평 위치는
    월 단위 횡단면에서 예측 정보 없음. MA 거리·모멘텀·RSI 는 서로 ρ .7~.9(같은 정보). 근접 셀 dd_1y(p .022)·저베타(p .034, train TOP +4.87%p)는 Holm 미통과 — 사후 선택 안 함.
  · D5(사용자 원 질문 그대로, 최근 365일): n=80 전부 하락(Q1 −81%/Q4 −34%), mom_12m ρ .42·dd_1y ρ .39 — 단일 bear 해 횡단면이라 증거 아님(월 프레임 mom_12m IC .03 비유의).
  · 공개: 커밋 전 로컬 스모크 1회에서 결과를 봤고 그 뒤 rs_btc_1m 제거(횡단면에서 BTC 수익은 상수 → mom_1m 과 순위 동일) 외 무변경. 설계 메모: train 에 TOP 평균 조건을 안 걸어
    '순위 통과·평균 실패' 셀이 CONFIRMED 로 찍힌다 — 다음 프레임은 train 에도 TOP−유니버스 > 0 요구(사후 변경 안 함).
  xsec_features.py / validate_xsec_chars.py / test_xsec_chars.py(57) / xsec_chars.yml
- **레짐 라벨러 alt_side 기각 (2026-09-07, 사용자 지적 "BTC 상승일 때뿐 아니라 횡보일 때도 도미넌스가 하락하면 알트불장 아닌가", run 34082489857)**:
  registry `regime_altside_prereg_2026_09_07`. 횡보 띠 ±0.1%→**±1%**(SIDE_THR) + p=='side' 에서 alt_v>btc_v 면 bull_altseason.
  히스테리시스도 이 라벨러에서만 '횡보'를 알트불장 지지 1표로 센다(안 그러면 도미넌스 단독 하락이 2표를 못 채워 정의가 무력화).
  **1단계 ✗b / 2단계 3 arm 전부 REJECT / 채택 0. 실거래 무변경.**
  · **1단계**: 분리폭 **+1.38%**(current +0.59%) 로 (a) 통과, 지연 50.2(동률·c 통과), flips 10.6(d 통과). **(b) 연도 일관성 탈락** —
    2022 +1.5 / 2023 **−31.7** / 2024 +3.8 / 2025 −10.5 / 2026 +2.8 → 양수 3/5(60%) < 75%. 참고로 current 자신은 2/5(40%)로 더 나쁘지만
    기준은 절대값이다. 9 라벨러 전부 ✗b — 2026-09-04 실행과 같은 결론.
  · **2단계**: D_alt_side −0.222%p(t −1.34) / RL_alt_side +0.542%p(bp .088, CAGR우위 3/7, 분기승률 42%) / F_alt_side −0.555%p. 전부 REJECT.
    26 arm 중 PASS 는 RL_vote4 하나이고 1단계 미통과라 adopt 0.
  · **사용자 지적은 국소적으로 옳다** — 현행이 bear 로 부르는 날 중 도미넌스가 알트 쪽인 **12일**(bear→bull_altseason)의 유니버스 롱
    20일 선행수익 **+6.41%**, 알트바스켓−BTC **+1.23%**. 현행 bear 라벨 전체는 +0.25% / −0.92%. 방향은 맞다. **그러나 1,579일 중 0.8%**
    라 어떤 판정 지표도 움직이지 못한다. 반대로 bull_btc→bull_altseason 5일은 alt_rel −3.11% 로 틀리게 집었다.
  · **분리폭이 오른 진짜 원인은 도미넌스 규칙이 아니라 띠 확대** — 규칙 없이 띠만 넓힌 wide_side 가 거의 같은 수치(+1.03%)이고,
    두 라벨러의 차이는 17일뿐. **긴 지평에서 특히 크다**: sep40d current −2.55% → +3.38%, sep60d −1.74% → +5.62%, sep90d +3.73% → +8.41%
    (wide_side +3.42/+5.47/+8.41 로 거의 동일). 판정 지평은 20일 고정(사전 등록)이라 이 관찰은 **진단**이고, 추격하려면
    '판정 지평을 왜 바꾸는가'를 먼저 정하고 별도 사전 등록해야 한다 — 사후에 지평을 골라 통과시키지 않는다.
  · sideways 는 alt_side 에서도 8일(0.5%)뿐. 실행 전 기록한 대로 띠를 넓혀도 히스테리시스가 sideways 후보에 2표를 요구해 거의 발화하지 않는다.
  · regime_alt.py(SIDE_THR/_candidate_altside/_support_altside) / regime_quality.py(alt_rel_forward/disagreement 진단) / test_regime_quality +18건
- **PIT(point-in-time) 코호트 재검증 (2026-09-06, 사용자 의견 → 사전 등록 → run 34033988347)**: validate_pit_cohort.py / test_pit_cohort.py(25) /
  pit_cohort.yml / registry `pit_cohort_prereg_2026_09_06`. 검증 코호트(top20/top30)가 데이터 끝 순위를 과거에 소급한 정적 집합이었던 룩어헤드를
  월말 30일 거래대금 순위(다음 달 적용, 적격 60봉)로 교체해 v4 11셀을 재계산. **STABLE 10 / SHIFTED 1 — 실거래 무변경.**
  · **SHIFTED: fvg|bull_btc SHADOW→REJECTED**(PIT 승률<35%). 1d 반전 패턴은 정적 코호트가 A 엣지를 1.5~2%p 부풀렸다 — fvg +6.30→+4.71,
    double_bottom +4.02→+2.47, inverse_hs +2.49→+1.72, 코인 양수 비율 93→69% / 83→58%. '나중에 살아남은 코인'을 고른 효과.
  · engulfing 계열은 PIT 에서 같거나 강함(bull_btc OOS +6.8% bp .007, 숏 altseason B OOS +4.59% Holm .000 — mid 코호트도 통과). 단
    **engulfing|bull_btc 는 상위 3 코인 제외 시 A 엣지 ≈0**(+2.79→+0.07) — 코인 집중.
  · PIT top30 월평균 4.3 코인 교체(≈14%/월), 정적 vs 2026-09 PIT 겹침 29/30. 무조건부 코호트 스캔은 static·PIT 전부 REJECTED, mid-cap
    engulfing 은 PIT 에서 더 약함(+1.72→+0.16). 한계: 상장폐지 이력 없음(생존 편향 잔존), 스프레드 없음.
  · **이후 확인 프레임은 PIT 코호트를 기본으로 쓴다**(사전 등록 시 명시). 배포 판정 변화 없음(CONFIRMED 0 유지).
  · **사용자 결정 (2026-09-06 저녁) — "현 상태에서 더 이상 끄지 않고 실거래로 1달 정도 돌려본다"**: REJECTED 라우팅 셀 3 포함 배포 집합
    전부 유지, 관찰 종료 **2026-10-06**(ih/marubozu 와 동일). 종료 시 셀별 실거래 표를 v4 OOS 와 나란히 보고 후 재결정. 실거래 무변경.
- **월 +1,000% 목표 실현가능성 시험 — 불가 판정, 실거래 무변경 (2026-09-06, 사용자 지시 "수단 방법 가리지 말고
  월 1,000%")**: report_target_1000pct.md / study_target_1000pct.py(외부 데이터 불필요). 목표 = 월 로그수익 2.303,
  현행 실측(boot CAGR +63%) 0.041 의 **56배**, 역사상 최고 펀드(Medallion 연 66%)의 55배. 레포 실측 분포(승률 44%·
  손절 −1R·건당 +0.375R·월 30건)를 고정하고 위험 비율만 0.5→100% 스윕(상관·수수료·청산 0 = 목표에 유리한 가정):
  **켈리 최적 f*=10% 의 이론 상한이 월 1.9배**, 필요 건당 성장 0.0768 은 켈리 천장 0.0213 의 4배 — 사이징으로 못 넘는다.
  P(월 10배) 최대는 위험 30% 의 28% 인데 그 자리 중앙값 0.72x·킬스위치 33%(복권). 올인은 10% 확률로 10배 찍고 파산 100%.
  월 10배가 중앙값이 되려면 승률 44% 에서 승자평균 5R(+40%, 현 2.1R) 이상 — 106건 시험에 그런 셀 없음. 모델 자체가 현행
  1.5% 지점에서 실측보다 약 4배 낙관(월 1.15x vs 연 1.63x). 시장 조작·내부정보는 지시와 무관하게 안 한다.
  **RISK_FRAC/LEV_CAP/MAX_POS 불변.**
- **BTC.D 오늘 점 척도 정정 (2026-09-05 저녁)**: `_fetch_btcd_from_cg` 가 365일 시계열은 5종(BTC/ETH/SOL/XRP/ADA)
  시총 합산 비율(≈78%)로 만들고 **오늘 점만 /global 전체시장 BTC 점유율(≈59%)** 을 넣어 실행 로그에 77.8% 와 59.1% 가
  같은 지표로 찍혔다. **라벨 영향 없음** — build_regime_map 은 닫힌 봉 날짜만 쓰고 오늘 점은 어느 날짜의 기울기에도
  들어가지 않으며, 러너는 매 실행 새로 받는다(커밋된 btc_dominance.json 은 7/6 만료분, 워크플로가 되밀지 않음).
  오늘 점을 /global 의 5종 점유율로 같은 비율로 환산(`_proxy_from_global_pct`, 하나라도 없으면 생략). test_regime_determinism +5.
- **1h 추가 기각** (2026-07-03): bb_zscore_1h·rsi_extreme_1h 롱/숏 4방향 전부 REJECTED
  (mean 음수, boot_p 0.42~0.60, 저볼륨 필터로도 미달 — registry rejected_1h 14건)
- 유니버스: **80종목** (OKX 무기한 30일 거래대금 상위 80, 2026-09-04. 종전 업비트KRW∩OKX선물 71→67)
- **패턴별 차등 유니버스** (2026-07-06 사용자 결정, 거래대금 코호트 분석 기반):
  engulfing→top20, fvg→top30 (30일 평균 거래대금 상위, 매 실행 재계산),
  inverted_hammer/marubozu→메이저 7종목 (scheduler.PATTERN_UNIVERSE).
  근거: 코호트 분석 — engulfing top20까지 엣지 유지(+2.65%/중앙+9.9%), fvg top30이
  전체보다 질 우위(+2.36%/중앙+6.5%), ih·marubozu는 top7 밖 급감/불안정.
  하모닉 4h·1h 패턴은 기존 검증 유니버스 유지. 경계 과적합 주의 — 분기별 재점검 권장
- **BTC 엘리엇 임펄스 일일 브리핑 (2026-09-23, 사용자 지시 "매일 아침 9시에 진행 현황과 관점 브리핑")**:
  `elliott_count.json`(동결 카운트) + `elliott_watch.py`(일일 판정) + 09:00 KST(00:00 UTC) 트리거.
  **관찰·브리핑 전용 — 매매 경로와 완전히 단절**(test_elliott_watch §1 이 양방향 import 0·주문 함수 부재·
  registry/universe 미등재를 고정). 레포의 엘리엇 환원 패턴은 전부 게이트에서 기각됐고 이 건도 신호가 아니다.
  **2026-10-28 개정**: 동결 카운트 **파일**(elliott_count.json)은 AI 엘리엇 BTC 샌드박스(`ai_elliott_btc`, 사용자 결정)가
  입력으로 읽는다. 브리핑 스크립트(elliott_watch.py)는 여전히 매매 모듈과 import 관계가 없고 브리핑은 매매 제안을 하지 않는다
  (§1 은 이제 '엘리엇 계열 등재는 ai_elliott_btc 하나뿐 · ai_elliott 는 elliott_watch 를 import 하지 않음'을 고정). 대신 카운트·확률
  변경이 매매 입력이 되므로 **트리거 발동 시에만 revisions 기록과 함께 바꾸는 규칙**이 더 중요해졌다.
  · **왜 동결하나** — 엘리엇의 고질병은 가격이 움직일 때마다 라벨을 조용히 바꿔 '항상 맞는' 카운트가 되는 것이다.
    라벨을 파일에 고정하면 재라벨이 커밋으로 남는다. `elliott_watch.py` 는 라벨을 못 바꾸고 판정만 한다
    (테스트가 '코드에 파동 가격·레벨 하드코딩 없음'을 고정 — 파일이 유일한 원천).
  · 동결 카운트(2026-09-23, 코인베이스 BTC-USD): 0파 57,718(07-01) → 1파 66,924(07-21) → 2파 62,210(08-01) →
    3파 82,283(09-03) → 4파 74,888(09-15) → 5파 **87,397**(09-21, 완성 미확정). 3대 규칙 전부 통과
    (4파-1파 중첩 여유 +7,964). 선행 구간은 2025-10-06 ATH 126,193 → 57,718 의 **조정형**(W-X-Y) — 5파 하락으로
    세면 4파 82,828 이 1파 저점 80,647 을 침범해 중첩 위반이라 임펄스 불가.
  · 시나리오 3개를 함께 들고 간다: **S1** 새 임펄스 1파(2파 0.382~0.786 = 76,059~64,069 뒤 3파 117k~128k) /
    **S2** 아직 더 큰 3파의 (v)(눌림 77,776~81,455) / **S3** 조정 미완의 A파(57,718 이탈 시 확정).
    **S3 는 반증 불가라 항상 살아 있다** — '카운트가 맞았다'를 사후에 주장하지 않기 위해 명시한다.
  · 데이터는 **코인베이스 BTC-USD 공개 캔들**(OKX 는 이 컨테이너에서 차단). 저점 날짜가 대표님 차트와 다를 수 있다
    — 57.7k 프린트는 코인베이스 07-01 57,717.55 / OKX 07-01 57,813.4 이고 6/26 저가는 58,243/58,333 이다.
  · 되돌리기: 트리거 삭제 한 번. 파일 3개는 매매와 무관해 남겨도 아무 동작을 안 한다.
  · **2파 A-B-C 추적 추가 (2026-09-25, 사용자 승인)**: `elliott_count.json["correction"]` — A 파 확정
    (87,397→82,709, **3파**: 하락 5파 읽기가 9/25 11:00Z 85,250 에서 4파 중첩으로 무효, ETH 도 같은 봉에서
    2,742.8 > 2,715 로 동시 무효) → 플랫 가설. 브리핑이 **B 가 A 의 몇 %**(최소 61.8% 85,606 / 90% 86,928)와
    C 목표(1.0~1.618A = 80.9k~82.7k)를 찍는다. **단일 플랫은 1파의 16~22% 에서 끝난다** — 38.2%(76,059)는
    C=2.42A, 61.8%(69,055)는 C=3.91A 라 단일 ABC 로 불가, W-X-Y 일 때만. 시간 비율(10/22~11/10)은 W-X-Y 지지.
    87,397 레벨은 '5파 연장 / 확장 플랫 B' 두 읽기 병기(ETH 4파 08-27→09-11→09-15 가 실제 확장 플랫). 라벨 무변경,
    revisions 에 사유 기록. ETH 교차 확인: 2파 8/01·4파 9/15·5파 9/21 **같은 날**, 5파 내부 6h 타임스탬프 동일.
  · **확률표 추가 (2026-09-28, 사용자 요청 "ABC 로 마무리될지 WXY 로 확장될지 위주로")**:
    `elliott_count.json["outlook"]` — **주관 확률, 검증된 모델 아님**. S1 55 / S2 20 / S3 25, S1 안 2파 형태
    지그재그 35 · 플랫 25 · WXY 40 → **ABC 60 vs WXY 40**(무조건부 33 / 22). 기준가 83,456(09-28 04:00Z).
    브리핑이 표 + 트리거 5개(82,709↓ / 85,606↑ / 86,928↑ / 87,397↑ / 57,717.55↓) 발동 여부를 찍는다.
    **코드는 확률을 못 바꾼다** — 트리거가 발동하면 '재평가 필요'만 찍고, 변경은 revisions 에 사유와 함께 커밋.
    ABC/WXY 판별: W 첫 다리는 지그재그와 같은 모양이라 C 끝나기 전엔 못 가른다. C 저점 뒤 반등(X)이 87,397 을
    못 넘고 재하락하면 WXY. test_elliott_watch §10.
  · **채점 장부 추가 (2026-09-28, 사용자 요청 "채점 장부 브리핑에 등록해줘")**: 계기는 사용자 질문 "이 확률로
    레짐·롱숏 방향을 잡을 수 없나" → **지금은 안 된다**(주관 확률로 방향을 정하면 'LLM 은 매매 결정 안 함' 원칙 위반,
    표본 1건, 과거 카운트는 룩어헤드). 대신 `elliott_count.json["scorebook"]` 에 **결과 전에 고정한** 질문 2개:
    Q1 87,397 돌파 vs 76,059 이탈 중 먼저 — 내 예측 27.5% / **무작위 보행 65.2%** / 반반 50%.
    Q2 2파가 복합 W-X-Y 로 늘어나나(80,393 아래 C 영역 → 38.2% 반등 → 새 저점 vs 87,397 돌파) — 내 예측 40% /
    **무작위 보행 61.8%** / 반반 50%. 판정은 코인베이스 6시간봉 가격 규칙만, 점수는 브리어.
    · **비교 기준을 '현행 레짐 라벨'에서 '무작위 보행'으로 바꿨다** — 레짐 라벨은 이런 질문에 확률을 내지 않는다.
      무작위 보행 기준은 '방향 정보가 전혀 없을 때 두 가격 중 먼저 닿을 확률 = 거리 비율'이라 실력의 올바른 영점이다.
    · 두 질문 모두 **내 예측이 무작위 보행과 반대 방향으로 크게 걸려 있다**(하락 쪽) — 맞히면 실력의 증거, 틀리면 큰 감점.
    · 코드는 판정만 하고, 결과가 나오면 파일에 status/outcome/resolved_on 을 기록·커밋해야 누적 점수에 들어간다.
      확률을 재평가해도 **기존 질문은 고치지 않고 새 질문을 추가**한다. test_elliott_watch §11.
    · 이 장부로 '매매에 써도 되나'가 답해지려면 판정된 질문이 수십 건 필요하다(몇 년). 그 전엔 매매 경로와 무관.
  · **첫 트리거 발동 — A 저점 이탈 (2026-09-28 05:30Z)**: 봉 저가 82,675 가 82,709 를 34달러(0.04%) 깼다. B 는 85,250(54%)에서
    멈춘 뒤였다 → **플랫 폐기, 지그재그로 재계산**(C 목표 B 85,250 기준 80,562 / 79,287 / 77,665). 확률 재평가는 트리거에
    미리 적어둔 방향 그대로: 세 시나리오 55/20/25 → **55/15/30**, 2파 형태 지그재그 35·플랫 25·W-X-Y 40 → **43·2·55**.
    이전 표는 outlook.previous 에 보존. 채점 장부는 Q1·Q2 를 **고치지 않고** Q3(87,397 먼저 20% vs 무작위 보행 59.3%)·
    Q4(W-X-Y 55%) 추가. **정정**: 9/25 'A 는 3파 확정'의 근거(4파-1파 중첩)는 임펄스만 배제하고 **선행 대각**은 배제하지
    못한다 — 지그재그 A 는 대각일 수 있다. 이탈 폭이 작아 속임수 판정 트리거(85,606↑)를 남겼다.
  · **C 내부 5파 카운트 + A 구조 점검 (2026-09-28, 사용자 요청)**: `zigzag_update_2026_09_28.C_count` 동결 —
    시작 85,250(9/25 11Z) / i 83,091(9/25 14Z) / ii 85,158(9/27 13Z, i 의 95.7% 되돌림) / iii 진행 중. 브리핑이 1시간봉으로
    iii 저가·i 대비 배수·iii 목표(i 의 1.0/1.618/2.618배 = 82,999/81,665/79,506)와 규칙 두 개를 판정한다:
    ii 고점 돌파 → 카운트 무효 / iii 저점 뒤 반등이 i 저점 위 → iv 아님(iii 미완 또는 종결 대각).
    **A 는 5파로도 셀 수 있다** — 1=85,059 2=87,283 3=83,513 4=84,665 5=82,709, 4파가 1파 저점 아래라 중첩 없음
    (9/23 14Z 봉의 85,933 은 15분봉 확인 결과 급락 전에 찍힌 3파 안쪽 반등). 9/25 의 '3파 확정'은 다른 카운트
    (85,250 을 4파로 본 것)에 대한 판정이었다. A 구조만으로는 5파·3파를 못 가르고 B 깊이(54%)가 지그재그로 가른다.
  · **네 번째 시나리오 — 4파 삼각수렴 (2026-09-28, 대표님 가설, 사용자 지시 "네 번째 시나리오로 넣고 채점장부에 기록")**:
    `scenarios.S4_wave4_triangle_in_wave5` — 87,397 은 1파 5파 안의 iii 고점이고 지금은 iv 삼각수렴(A 87,397→82,709 /
    B 85,250 / C 82,675 / D·E 대기) → v 신고가 → 큰 2파 → 큰 3파. 지지: 압축(거래량 0.44배·변동성 22%), 교대 규칙
    (ii 날카로움 ↔ iv 옆으로), 세 다리 모두 3파, 87,397 에서 RSI 다이버전스 없음. 약점: C 가 A 저점을 34달러 깸(배리어형),
    D 미발생. **판정은 파일 값으로만**: 6시간봉 종가 82,400 아래 = 무효 / D 가 85,250 초과 = 경고 / 87,397 돌파 = 확인
    (스러스트 = 돌파 지점 + 4,688). 확률 55/15/30 → **첫 번째 40 · 네 번째 25 · 두 번째 10 · 세 번째 25**
    (이전 표는 outlook.previous). 채점 장부 Q5(87,397 먼저 vs 76,059 — 35% / 무작위 보행 61.9%)·
    **Q6(삼각형 vs 지그재그 C: 87,397 먼저 vs 80,393 — 40% / 무작위 보행 38.3%)** 추가. Q6 은 내 예측이 무작위
    보행과 거의 같다 — 가설 두 개가 팽팽하다는 뜻이고 채점 정보는 적다. test_elliott_watch §13.
  · **ETH 교차 확인 (2026-09-28, 사용자 요청 "ETH 교차 확인 브리핑에 추가해줘")**: `eth_cross` — ETH 고점 2,807.1 /
    A 저점 2,626.94 / B 고점 2,742.75, BTC 와 **같은 시각**. 브리핑이 1시간봉으로 B 고점 이후 두 코인이 각자의 A 저점을
    깼는지 보고 확인(둘 다) / 비확인(BTC 만) / 역비확인(ETH 만) / 둘 다 위 를 찍는다. **9/28 첫 관찰: 비확인** — BTC 는
    A 저점 34달러 이탈, ETH 는 C 저점 2,634.38 로 A 저점 +0.28% 위. ETH 는 B 가 64.3%(BTC 54%)라 플랫 조건도 충족하고
    윗선↓·아랫선↑ 수렴 삼각형 모양 — 삼각형 가설을 약하게 지지. 차이 폭이 작아 확률은 안 바꿨다(트리거 미발동).
    ETH 2,626.9 가 두 번째 판정선. test_elliott_watch §14.
  · **두 번째 트리거 발동 — A 저점 이탈은 속임수, A/W 재계산 (2026-09-30 12~13Z)**: 1시간봉 고가 85,614 가
    B 고점 85,250(삼각형 D 상한)과 A 의 61.8% 85,606(8달러 초과)을 같이 넘었다. 9/28 에 적어둔 부정 조건 그대로 —
    9/28 의 34달러 A 저점 이탈을 속임수로 판정하고 **87,397→82,510 전체를 더 큰 A(또는 W)로 다시 잰다**
    (`correction.aw_update_2026_09_30`, 크기 4,887, 안쪽 a 82,709 · b 85,250 · c 82,510 = 3파 → 플랫 A 또는 W-X-Y 의 W).
    지금 반등은 B/X, 고점 85,614 = A/W 의 63.5%. 브리핑이 1시간봉으로 B/X 고점·되돌림 %·레벨 도달
    (38.2% 84,377 / 61.8% 85,530 / 78.6% 86,351 / **90% 86,908** / 100% 87,397 / 123.6% 88,550)·
    C/Y 잠정 목표(B/X 고점 − 1.0/1.272/1.618×A/W)를 찍는다(`elliott_watch.aw_status`).
    · **9/28 지그재그 C 와 C 내부 5파 카운트는 무효로 기록**(지우지 않음, status invalid).
    · **네 번째 시나리오 — 삼각형은 d<b 규칙 위반(85,614 > 85,250)으로 약화, 대신 대안 읽기**: 4파가 지그재그
      (82,709 · 85,250 · 82,510)로 9/28 에 끝났고 지금이 5파(v). 겹침선 = 5파 안 i 고점 81,925(여유 585) — 이 아래면 무효.
      가설의 핵심(5파 신고가 뒤 큰 2파)은 유지.
    · 확률 재평가(주관, 트리거에 미리 적어둔 방향): 첫 번째 40 · 네 번째 25 · 두 번째 10 · 세 번째 25 →
      **첫 번째 35 · 네 번째 30 · 두 번째 10 · 세 번째 25**, 첫 번째 안 형태 지그재그 43·플랫 2·W-X-Y 55 →
      **15·35·50**(플랫이 A=3파로 되살아남). 이전 표는 outlook.previous 끝. 새 트리거 86,908↑ / 87,397↑ / 82,510↓ / 81,925↓.
    · 채점 장부 **Q7**(87,397 먼저 vs 82,510 — 48% / 무작위 보행 45.8%) 추가, Q1~Q6 무변경. 무작위 보행과 거의 같아
      이 질문에서 내 관점의 정보는 적다. **유보**: 85,606 돌파가 8달러·꼬리였다 — 9/28 34달러 이탈과 같은 '닿으면 발동'
      규칙을 대칭으로 적용했다. test_elliott_watch §15.
  · **세 번째 트리거 발동 — A/W 90% 회복 86,908 (2026-10-02 12Z)**: 1시간봉 고가 87,249(A/W 의 97.0%). 발동 효과에 미리 적어둔 방향대로
    확률 35/30/10/25 → **첫 번째 30 · 네 번째(대표님 가설) 40 · 큰 3파 10 · 더 큰 조정 20**, 첫 번째 안 지그재그·플랫·W-X-Y 15/35/50 → **5/60/35**.
    지그재그는 B 가 78.6% 를 크게 넘어 사실상 배제. **87,397 은 아직 안 넘었다** — 네 번째 시나리오 확정이 아니고 확장 플랫 B 도 88,550(123.6%)까지
    같은 움직임을 예상한다. 둘 다 그 뒤 하락을 예상하므로 갈림은 하락 깊이(82,510 근처 = 플랫 C / 76,059 아래 = 1파 종료 뒤 큰 2파).
    레벨·트리거 **89,547**(5파 v = i, 5파 = 1파의 1.59배 · 1.618배 89,783) 추가, 86,908 트리거 제거. 채점 장부 **Q8**(89,547 먼저 vs 82,510 —
    51% / 무작위 보행 61.2%) 추가, Q1~Q7 무변경. 3파가 이미 2.18배 연장이라 5파까지 크게 연장되는 경우는 드물다는 판단을 레벨 설명에 적었다. §16.
  · **네 번째·다섯 번째 트리거 발동 — A/W 저점 82,510·겹침선 81,925 이탈 (2026-10-08)**: 저가 80,315(1파의 23.9%), 삼각형도 6시간봉 종가
    82,400 아래로 무효 → 네 번째 시나리오(대표님 가설)의 두 읽기 모두 무효. 잔여는 5파 종결 대각(겹침 허용)뿐이라 **40 → 10**.
    확률 30/40/10/20 → **첫 번째 50 · 네 번째 10 · 큰 3파 10 · 더 큰 조정 30**, 2파 형태 5/60/35 유지(C/Y 끝나기 전엔 플랫·W-X-Y 못 가름).
    채점 장부 **첫 판정 3건 전부 down**: Q6 0.160(무작위 보행 0.147) · Q7 0.230(0.210) · Q8 0.260(0.375) → **누적 내 예측 0.217 / 무작위 보행 0.244 /
    반반 0.250**. 이긴 건 Q8 하나(무작위 보행보다 아래쪽에 걸었다), Q6·Q7 은 무작위 보행에 짐 — 표본 3건이라 실력 판단 불가.
    Q9(87,397 먼저 vs 76,059 — 30% / 무작위 보행 49.8%) 추가, 트리거 79,342↓(C/Y 1.618배) 추가.
  · **레벨 2개 추가 (2026-10-13, 사용자 지시 "두개 다 레벨 파일에 추가")**: 84,262↑(10/08 저점 뒤 반등 고점) · 80,927↓(재하락 저점 =
    80,315 보다 612 높은 '더 높은 저점'). 80,300~84,300 박스의 경계 — 참고 레벨이고 트리거·확률·채점 장부 무변경.
  · **여섯 번째 트리거 발동 — C/Y 1.618배 이탈 79,342 (2026-10-24 12Z 6시간봉 저가 79,107, 1파의 27.9%)**: 효과에 적어 둔 방향대로
    플랫을 낮추고 W-X-Y 의 Y·더 큰 조정을 올렸다. 확률 50/10/10/30 → **첫 번째 45 · 네 번째 5 · 큰 3파 8 · 더 큰 조정 42**,
    2파 형태 5/60/35 → **5/35/60**. 79,342 트리거 제거, 레벨·트리거 **84,856↑**(10/21 반등 고점) 추가. 채점 장부 **Q10**(84,856 먼저 vs
    76,059 — 35% / 무작위 보행 52.7%) 추가, Q1~Q9 무변경. ETH 도 같은 봉에서 B 이후 저점 2,313 을 깨 2,275.94(교차 확인 유지).
  · **일곱 번째 트리거 발동 — 38.2% 되돌림 이탈 76,059 (2026-11-04 03Z 1시간봉 저가 75,601, 1파의 39.7%)**: 4시간봉(00~04Z)은
    76,369 로 76,059 위에서 마감(꼬리만 이탈, 02Z 1시간봉 하나는 76,040 마감)했지만 동결 규칙은 '닿으면 발동'이라 그대로 적용.
    효과('깊은 2파·더 큰 조정 쪽 가중')대로 45/5/8/42 → **첫 번째 47 · 네 번째 3 · 큰 3파 4 · 더 큰 조정 46**, 2파 형태 5/35/60 유지
    (효과에 형태 언급 없음). 76,059 트리거 제거, **72,557↓(50%)** 추가, 84,856↑ 효과 문구를 새 저점 기준으로 갱신. 레벨 **78,762↑**
    (11/02 반등 고점, 76.1~78.8k 박스 상단 — C/Y 종료 1차 신호, 트리거 아님) 추가. 채점 장부 **Q1·Q3·Q5·Q9·Q10 판정(전부 down)** —
    아래 기준이 모두 76,059 라 **한 사건을 다섯 번 센 것**이다. 누적 10건 내 예측 0.166 / 무작위 보행 0.271 / 반반 0.250 으로 처음
    무작위 보행을 이겼지만 같은 사건을 묶으면 독립 판정은 4건뿐이다(10/08 82,510 이탈 · 10/08 80,393 이탈 · 10/15 W-X-Y · 이번 76,059). **Q11**(78,762 먼저 vs 72,557 — 47% / 무작위 보행 61.4%) 추가.
    ETH 는 같은 봉에서 2,223 까지만 내려가 10/30 저점 2,170.03 을 깨지 않았다 — BTC 새 저점 비확인.
  · **Q11 판정 up (2026-11-05 기록)**: 11/04 14Z 에 78,762 를 먼저 회복(15Z 고가 81,131, 일봉 75,601~81,131 종가 80,428).
    내 예측 0.281 / 무작위 보행 0.149 — 처음 나온 '상승' 판정에서 졌다. 누적 11건 0.177 / 0.260 / 반반 0.250 이지만
    **같은 사건을 묶은 독립 5건 평균은 0.212 / 0.214 로 사실상 동률**(사건별 2승 3패). 확률표 무변경(78,762 는 트리거 아님).
    열린 질문 없음 — 새 질문은 다음 트리거 발동 때 추가한다.
  · **브리핑 형식 개정 — 두 관점만 (2026-11-09, 사용자 지시 "앞으로는 2파 하락 완료와 신규 하락 저점 갱신 관점에서만
    브리핑 해줘")**: 예약 작업(trig_01Bui72JWCSWVzrJ6Ab9s2Qc) 지시문을 바꿨다. 표 8행 — 현재가·고점 대비·되돌림 % / 오늘 넘은
    레벨(아래 사다리 74,888·**72,557**·69,055·64,069·**57,718**, 위 사다리 최근 반등 고점·78,762·84,856·**87,397**) /
    **2파 하락 완료 %**(근거: 마지막 다리의 C/Y 배수·5파 여부, RSI·EWO 다이버전스, 거래량 클라이맥스, ETH 교차 확인 + 확인 사다리
    1차 반등 고점 → 2차 78,762 → 3차 84,856 → 확정 87,397) / **신규 저점 갱신 %**(= 100 − 완료, '살짝 깨고 72,557 위에서 회복' vs
    '72,557 통과'로 분해) / 무작위 보행 기준(박스 거리 비율) / 동결 확률표 한 줄 + 트리거 발동 여부 / 채점 장부는 판정 나온 날만 / 관점.
    · **뺀 것**: 4파 삼각수렴(10/08 무효)·C 내부 5파(9/30 무효)·5파 내부 6h·2파 A-B-C 상세·ETH 별도 절·ETH 경로 %·BTC 경로 3~4개 나열
      (2026-10-14 "진행 예상 차트 가능성 퍼센티지" 요청은 이 두 % 로 대체). 스크립트 출력은 그대로이고 브리핑에서 인용만 줄인다.
    · **% 는 매일 흔들지 않는다** — 박스 경계(최근 반등 고점/최근 저점)가 깨지거나 재평가 트리거가 발동할 때만. 2026-11-09 기준:
      박스 73,477~75,640, **완료 35% / 갱신 65%**(살짝 깨고 회복 40% · 72,557 통과 25%), 무작위 보행 위 먼저 56%.
      **2026-11-10 13:30Z 판정선 73,477↓ 발동**(코인베이스 저가 73,400, 22:30 KST 1분 급락 · OKX 무기한 73,459 는 11-08 저점 73,385 위):
      카운트 B(73,477 대각 완료) 폐기, 가중 A 60→80 / B 30→0 / 기타 10→20. (iv) = 수렴 삼각형 73,477→75,350 완료 추정, (v) 진행
      (목표 73,187 삼각형 폭 · 72,603 · 72,558 · 70,620 · 69,630, 하한 67,696). '최근 저점 갱신' 이 실현돼 사전 분해를 조건부로 다시
      나눔 — **(v) 가 72,557 위에서 끝남 62% · 72,557 통과 38%**. 새 박스 73,400~75,350. 확률표(outlook)·재평가 트리거는 미발동이라 불변.
    · 파일 규칙(카운트·레벨·확률·트리거는 트리거 발동·revisions 커밋으로만, AI 엘리엇이 읽는다)·실거래 무관·채점 장부 불변 규칙은 그대로.
    · **같은 날 보강 — 구조 먼저 (사용자 지적 "엘리엇의 기본은 파동인데 가격 얘기만 한다")**: 2파 완료 판정(3번)은 **차수별 파동 표**로 세운다
      — 차수 / 파동 / 시작·끝 가격·시각 / 형태(임펄스·지그재그·플랫·W-X-Y·대각·삼각형) / 길이·비율 / 규칙 점검(2<100%·3 최단 금지·4-1 중첩).
      레벨은 수평 지지가 아니라 파동 관계(C=1.618A, (v)=0.618(i), 중첩선)에서 유도해 적는다. `elliott_count.json correction.y_subcount_2026_11_09`
      에 Y 의 하위 차수(A 임펄스 87,249→79,676 · B 84,856 · C 84,856→73,477 진행)와 C 의 경쟁 카운트 둘(임펄스 진행 60% / 확산형 종결 대각
      완료 30%)·구조 판정선(**75,601↑ 1h 종가** = 임펄스 카운트 폐기 · 73,477↓ = (v) 진행 · 67,900↓ = 카운트 무효 · 81,131↑ = 대각 완전
      이탈)을 고정 — 상위 라벨 무변경, 진단 블록. 브리핑은 매일 이 표를 갱신하고 판정선 통과 여부를 먼저 적는다.
    · **결론 한 줄 + 신규 저점 가격 예측 (2026-11-12, 사용자 지시 "앞으로는 완료 확률, 신규 저점이면 신규 저점 가격 예측 이렇게
      제공해줘")**: 브리핑과 수시 현황 답변의 첫 줄을 "2파 하락 완료 X% · 신규 저점 Y% — 신규 저점이면 예상 저점 Z(1순위),
      72,557 이 깨지면 W" 로 고정하고, 판정 표 4번에 **최종 저점 가격 구간 표**(전체 대비 % · 신규 저점 중 %)를 붙인다. 구간은 파동
      관계에서만 만든다: 72,557~72,643(C = 1.618A 72,603) / 71,600~72,000((v) 안 3파 = 1.618×1파 71,598 · 작은 하락 c = 1.618a 71,934) /
      70,600 근처((v) = 0.618×(iii) 70,620 · c = 2.618a 70,581) / 69,050~69,650((v) = 0.618×(i) 69,630 · 1파 61.8% 69,055) /
      67,700~69,000(하한 67,696, 아래면 카운트 A 무효). 구간 % 도 완료 % 와 같은 규칙 — 판정선·박스 경계·트리거 발동 때만 바꾼다.
      **2026-11-12 09:13Z 기준값**(73,294↓ 박스 하단 이탈 뒤, 박스 72,643~74,006): 완료 40 / 신규 저점 60 = 35 · 6 · 12 · 6 · 1
      (신규 저점 중 58 / 10 / 20 / 10 / 2). 1순위 예측 **72,600**, 72,557 이 깨지면 **70,600**. 주관 확률이고 매매 제안이 아니다.
      **같은 날 12:08Z 박스 하단 이탈 → 재분할**: 코인베이스 1분봉 저가 **72,643.00** = 11-10 저점 72,643.48 보다 **0.48 낮은**
      사실상 이중 바닥(1분봉 하나, 거래량 27 vs 86, 3분 만에 73,042). OKX 무기한은 11-10 저점 72,688 미이탈, ETH 는 2,016.5 로
      직전 저점 2,003.24·당일 저점 2,011 위(높은 저점). 작은 반등 72,643→74,737 이 100.02% 되돌려져 '74,737 = 새 상승 작은 1' 은
      엄밀히 무효 — 새 상승은 72,643.00 부터 센다. 새 기준값: 박스 72,643.00~74,006 · **완료 55 / 신규 저점 45 = 20 · 6 · 12 · 6 · 1**
      (신규 저점 중 44 / 13 / 27 / 13 / 2), 1순위 72,600 · 72,557 아래 70,600 불변. 무작위 보행 74,006 먼저 27.5%.
      브리핑 예약 작업(trig_01Bui72JWCSWVzrJ6Ab9s2Qc) 지시문에 형식·구간·기준값 반영. elliott_count.json 무변경(트리거 미발동).
    · **여덟 번째 트리거 발동 — 50% 되돌림 이탈 72,557 (2026-11-12 13:08Z 코인베이스 1분봉 저가 72,517)**: 13:07Z 72,899 까지
      튄 뒤 1분 만에 72,517(거래량 65.8)을 찍었고, 처음엔 꼬리처럼 보였으나 **13:10Z 72,160.51** 까지 이어졌다(1분 거래량 74·65).
      OKX 무기한도 72,175.9 로 11-10 저점(72,688)을 깼고, **ETH 도 1,986.44 로 11-10 저점 2,003.24 를 깨 비확인이 확인으로 바뀌었다**.
      C = 1.676A · 1파 51.3% 되돌림 · 2파 시간 = 1파의 63%.
      효과 문구('큰 3파·네 번째 시나리오는 사실상 종료, 깊이만으로는 첫 번째와 더 큰 조정을 못 가른다')대로 47/3/4/46 →
      **첫 번째 50 · 네 번째 1 · 큰 3파 1 · 더 큰 조정 48**, 2파 형태 5/35/60 유지(효과에 형태 언급 없음). 72,557 트리거 제거,
      **78,762↑**(11/02 반등 고점 — C/Y 종료 1차)·**69,055↓**(61.8% 이탈 — 더 큰 조정 가중) 추가. y_subcount 의 C·(v) 저점
      73,400 → 72,160.51 과 (v) 내부 다리·브리핑 % 이력·신규 저점 구간을 `legs_2026_11_12` 로 기록(11-11 메모 이행).
      채점 장부 **Q12**(78,762 먼저 vs 69,055 — 63% / 무작위 보행 37.5%, 13:10Z 기준가 72,692 로 72,160 을 보기 전 등록) 추가,
      Q1~Q11 무변경. 브리핑 재분할(13:08Z 45/55 를 거쳐 13:10Z): **완료(72,160 이 끝) 35 / 신규 저점 65 = 71,600~72,160 15 ·
      70,600 근처 28 · 69,050~69,650 18 · 67,700~69,000 4** (신규 저점 중 23 / 43 / 28 / 6). 1순위 예측 **70,600**, 그 아래면
      **69,630**. 무작위 보행: 74,006 먼저 약 14%.
  · **브리핑 중단 (2026-11-25, 사용자 결정 "중단")** — 09:00 KST 예약 작업(trig_01Bui72JWCSWVzrJ6Ab9s2Qc)을 **비활성화**했다
    (삭제 아님 — 재개는 update_trigger enabled=true 한 번이지만 지시문이 2파 틀 그대로라 재개하려면 지시문부터 고쳐야 한다).
    계기: 11-20 57,718↓(코인베이스 저가 57,655.17)로 1파 카운트가 무효가 되어 지시문의 2파 틀이 성립하지 않았고, 11-21~25 는
    126,193 고점부터 센 잠정 큰 차수 틀(A 126,193→57,718 / B 87,397 / C 87,397→55,106)로 수동 브리핑했다(마지막 11-25:
    큰 조정 완료 45 · 신규 저점 55, 1순위 53,200 · 그 아래 45,100). 대표님께 ① 줄이기 / ② 그만두기 / ③ 계속(새 카운트로 지시문 개정)을
    여쭸고 답이 '중단'이었다.
    · **elliott_count.json 은 11-13 커밋(PR #193) 그대로 둔다** — 64,069↓(11-14)·57,718↓(11-20) 발동 기록, Q13 하락 판정(64,069 먼저,
      예측 55% → 브리어 0.303 / 무작위 보행 0.119), 카운트 무효 표시는 결정 대기 중 보류했고 중단으로 그대로 남긴다. 채점 장부 공식
      누적은 Q12 까지(같은 사건을 묶은 독립 6건 평균 내 예측 약 0.243 / 무작위 보행 약 0.202 — 무작위 보행에 졌다).
    · elliott_watch.py·elliott_count.json 은 남아도 아무 동작을 안 한다(매매 경로 import 0). **AI 엘리엇 v6 와 묶인 것**: elliott_plan.json
      (36시간 만료, 11-17 만료됨)을 브리핑이 갱신하기로 했었으므로, v6 를 가동하려면 계획 파일 갱신 주체를 새로 정하고 무효가 된
      동결 카운트(AI 입력)도 손봐야 한다 — 둘 다 v6 가동 결정 때 함께.
- **자동화**: `daily_scheduler.yml` (--slow, oncefull@UTC00:00) + `fast_scheduler.yml`
  (--fast, exit_spec 패턴만). 2026-10-29~11-12 시험으로 `ai_quarter.yml`(매시 :18/:33/:48, AI 엘리엇 진입 판단만 —
  별도 concurrency 그룹·게이트, AI 엘리엇 항목 참조) — **2026-11-12 사용자 결정 '중단'으로 크론 gh_ai_quarter 해제, 파일만 유지**.
  2026-09-02 분리. **발화는 Supabase pg_cron → workflow_dispatch
  전용**(daily UTC 00/04/08/12/16/20 정각 / fast 매시 :03) — **두 워크플로 다 GitHub schedule 없음
  (2026-09-06 사용자 결정 "폴백 제거해줘")**. daily 폴백은 9/05~9/06 에 5회 연속 지각(최대 2시간
  19분)하며 이미 돈 느린틱을 재실행했고, 지각한 폴백은 같은 concurrency 그룹의 pending 을
  취소시킬 수 있다(fast 쪽 실측). **대가: 발화 경로가 하나뿐** — pg_cron 이 멈추면 진입·청산·
  손절 점검이 전부 정지한다(PAT 만료는 gh_dispatch_log 401 로 드러남, 복구는 수동 dispatch).
  발화 시각 집합·모드·패턴 케이던스는 불변. 발화율 측정 시 dispatch 이벤트 포함
- **장부 행 수 ≠ 실포지션 수 — 진단 로그 추가 (2026-09-08, 사용자 지적 "OKX 앱 실제 살아있는 포지션은 13개인데 16개라고 하는 거 보면")**:
  registry `ledger_diagnostic_2026_09_08`. `[paper] 오픈 N건` 은 `len(still_open)` = **장부 행 수**다.
  still_open 은 A(±10%/20봉)·D 두 다리가 **둘 다** 닫혀야 빠지는데(paper_executor:839) 실포지션은 D 로
  청산되므로, A 가 남아 있으면 실포지션이 없어도 행이 '오픈'으로 남는다.
  · **정정**: 9/07 점검 보고의 '오픈 16/16 슬롯 만석'은 **오류**. 슬롯 계수는 live_open_count 이고 진입
    루프에서 최대포지션 체크가 중복 체크보다 **먼저** 돈다(:936 → :939) — 그날 TAO/DOT 이 '중복'
    메시지를 받았으므로 live_open_count < 16 이 증명된다. 슬롯은 차지 않았다.
  · **미해결 결함(사용자 결정 대기) — d_closed 유령 슬롯**: D 다리가 닫힌 행은 실포지션이 이미 없는데도
    live_mode=True 를 유지해 **슬롯(live_open_count)을 먹고 같은 종목·방향 재진입(live_dir_keys)을 막는다**.
    reconcile_closed_positions 는 d_closed 행을 의도적으로 건너뛴다(:639). 고치려면 두 곳에서 d_closed 를
    제외해야 하는데 그건 **거래를 늘리는 방향의 동작 변경**이라 관찰 기간 중 적용은 사용자 결정.
  · **이번에 넣은 것은 출력뿐**(사용자 결정 B): `ledger_breakdown()` + 진입 루프 직전 `[장부]` 한 줄
    (행 수 / 실거래 / 페이퍼 / OKX 실포지션 수 / 슬롯 / 유령 행 심볼). live_open_count 정의와
    live_dir_keys 최종 값은 **불변**(test_executor_safety 7건이 고정).
  · **C 실측 검증 (2026-09-08 12:00Z)**: `[장부] 오픈 17행 = 실거래 17 + 페이퍼 0 | OKX 실포지션 14건 |
    슬롯 14/16 | D청산 완료·A만 남은 행 2건 ['ADA','BTC'] ← 슬롯·중복방어에서 제외됨`. 유령 **3행**
    (ADA·BTC×2, 심볼 표기는 중복 제거) 제외로 17 → 14. **C 적용 전이었다면 17/16 만석이라 신규 진입이
    전부 막혔을 것.** BTC 페이퍼 2행은 실포지션 생성으로 live 승격됐으나 d_closed 라 슬롯에서 빠진다.
  · **stop_map d_closed 필터 (2026-09-09 사용자 승인, 해소)**: 종전 `stop_map` 은 `live_mode` 만 봐서
    BTC 처럼 장부에 3행(유령 2 + 실포지션 1)이 있으면 심볼 키 dict 에서 **죽은 행의 손절가가 실포지션
    손절 재등록에 쓰일 수 있었다**(유령 71,310/73,478 vs 실포지션 72,566). ensure_stop_orders 는 손절
    **누락 시에만** 재등록하므로 상시 오작동은 아니었으나, 누락되는 순간 검증치와 다른 손절가가 걸린다.
    · 인라인 루프를 **`paper_executor.stop_map_of(positions)`** 로 빼고 거기서 `d_closed` 를 제외했다.
      헬퍼로 뺀 이유는 성질을 **문자열 고정이 아니라 동작으로** 시험하기 위해서다(C 는 소스 문자열 고정).
      target 은 종전대로 exit_spec 패턴에만 — 기존 1d/4h 패턴에 익절 주문을 붙이면 검증된 적 없는
      청산 규칙이 실계좌에서 돈다.
    · **거래 동작은 안 바뀐다** — 진입·슬롯·중복 방어와 무관하고, 손절이 누락됐을 때 재등록되는
      **가격**만 달라진다(살아 있는 행의 값으로). test_executor_safety +7(실측 BTC 3행 재현 포함).
  · **선택지 C 적용 (2026-09-08 사용자 승인, 거래 동작 변경)**: `live_open_count`·`live_dir_keys` 의 장부 합집합에서
    **d_closed 행 제외**. 슬롯 계수 14 → 13, ADA 롱 재진입 차단 해제 — **거래를 늘리는 방향**. 거래소 실측 집합은
    불변이라 '장부에 없는 실포지션' 방어는 유지. 부수 효과로 `live_filled_count` 이중계상도 해소된다
    (_record_trade 가 D 청산에만 live_mode 를 붙여 d_closed 행은 이미 trades 쪽에서 세어지고 있었다).
    reconcile 의 d_closed 스킵·ensure_stop_orders(거래소 실포지션만 순회)는 불변. test_executor_safety +5.
  · **구성 확인(같은 날, 네트워크 개방 후 아티팩트 직접 판독)**: 16행 = **실포지션 13 + 유령 1(ADA marubozu, D 청산됨·A 미해소·
    live_mode 유지) + 페이퍼 전용 2(BTC marubozu 8/21·BTC IH 8/28)**. 사용자가 본 13 과 일치. **유령 슬롯 실재** — ADA 가 슬롯
    1개를 먹고 ADA 롱 재진입을 막는 중. C 적용 여부는 사용자 결정 대기. NEAR/DOT/TAO 는 A 만 먼저 해소된 정상 실포지션.
- **vol_awakening_4h 편중 → 계측 + 포트폴리오 프레임 (2026-09-10, 사용자 승인 2건)**: 실포지션 12건 중
  **8건이 vol_awakening_4h**(9/05 하루에 7건 진입한 버스트). 방식D 보유 상한이 30봉이고 TF 를 안 보므로
  4h 는 5일 점유 — A 다리는 20봉째인 9/08 에 먼저 청산됐고 D 다리는 9/10 만기라 **이 편중 자체는 오늘 풀린다**.
  · **기전은 선점이다** — 진입 순서(앙상블 점수)는 1d=C·4h=D 로 **같은 틱 안에서는** 이미 1d 가 앞선다
    (9/09 만석 때 C등급 XRP 진입·D등급 4h 스킵이 실측). 문제는 그 정렬이 빈 슬롯에만 작동한다는 것 —
    4h 8건이 5일 자리를 잡으면 3일차 1d 신호는 점수와 무관하게 자리가 없다.
  · **증거는 직관과 반대 방향** — vol_awakening_4h 는 v5 CONFIRMED 2셀 중 하나(OOS n=2593 +0.21% bp .000)이고
    밀려날까 걱정하는 engulfing|bull_btc 는 INCONCLUSIVE 다. 확인된 셀을 끄고 미확인 셀을 보호하는 셈이 된다.
    **실제 경합 비용도 아직 관측 안 됨** — 9/09 만석 때 밀린 4건 중 3건이 vol_awakening 자신이었다.
  · **① 계측(적용 완료)**: `paper_executor.slot_occupancy` / `occupancy_txt` — 매 실행 `[슬롯점유]` 한 줄로
    패턴별 점유를 찍고, 만석 스킵 로그에 **밀린 신호의 패턴·등급 + 그때의 점유 분포**를 남긴다.
    세는 집합은 `live_open_count`·`ledger_breakdown.live_active` 와 같다(유령·페이퍼 제외).
    **출력만 — 진입 판정·슬롯 계수·중복 방어 전부 무변경**(test_executor_safety +10).
  · **② 포트폴리오 프레임 — 결과: 규칙 후보 전부 기각, 현행 유지 (2026-09-10, run 34432328827)**: 배포 집합 전체를
    한 자산곡선에 올려 슬롯 배분 규칙만 바꿔 비교. 총 8449건(1d 1270 / 4h 7179), train 4210 / holdout 4239.
    **holdout Calmar current -0.63 vs cap4/cap6/cap8/prio_edge/cohort20 -0.66/-0.66/-0.64/-0.66/-0.66 — 5 arm 전부 REJECTED.**
    · **편중은 계량됐다** — 1d 신호가 밀린 순간의 점유 1위는 언제나 vol_awakening_4h: **inverted_hammer 69% ·
      engulfing 53% · triple_bottom_4h 42% · fvg 36%**. 우려의 사실관계는 맞았다.
    · **그런데 막으면 더 나빠진다** — 패턴별 상한 3종 전부 악화. 상한을 걸면 4h 체결이 상한 스킵으로 바뀔 뿐
      **그 자리를 1d 가 못 채운다**(cap4 체결 1049→926 로 순감). 그 시각에 1d 신호가 존재하지 않는다.
    · prio_edge(슬롯일당 기대값 우선, 인과적 확장추정)만 **train 에서 current 를 이겼고**(Calmar 0.86 vs 0.82)
      holdout 최하위(-0.66). 과거 기대값으로 슬롯을 배분하는 것은 재현되지 않는다.
    · **holdout 진짜 병목은 슬롯이 아니라 증거금** — current 스킵 슬롯 440 vs **증거금 2750**. 자산이 줄면
      슬롯 규칙 자체가 무의미해진다. J4(MDD 5%p 이내)는 전 arm 통과 — 낙폭도 안 줄었다.
    · 유보: **전 arm holdout 이 깊은 음수**(CAGR -58~-61%, MDD -88~-93%). 2025-01~2026-09 bear 지배 + 정적 코호트
      소급이라 **절대 수준을 실거래 예보로 읽지 말 것**. arm 비교는 같은 신호 집합이라 상쇄된다.
    · **1차 실행(34429748383)은 INVALID** — `collect_4h` 가 ms 단위 ts 를 그대로 시간축에 넣어 4h 거래가 1d 뒤에
      전부 정렬됐다(측정하려던 슬롯 경합이 아예 일어나지 않음 + 분할 9%/91% + CAGR 0). `vr._tnum` 으로 고치고
      회귀 테스트로 고정한 뒤 재실행. **그 수치는 인용 금지.**
  · **MAX_POS 상향은 권고 안 함** — 격자에서 16→20/24 는 Calmar 1.85→1.83 이고 증거금이 곧 다음 병목.
- **실거래 안전장치** (2026-07-06): MAX_LIVE_POS **13**(2026-09-18 사용자 결정, RISK_FRAC 1.5% 와 한 쌍 —
  건당 명목가 18.75% 라 총명목 상한이 13.3개에서 걸린다. 종전 16 은 risk 1% 시절 값) ·
  종전 기록(사용자 승인 5→12 2026-07-06 → 16 2026-09-05, 슬롯 격자 근거 —
  12→16 슬롯 스킵 462→47·Calmar 1.84→1.85·MDD −2%p, equity $400 에서 16슬롯 증거금 $400 이라 그 아래면 증거금이 먼저 막음 — **2026-09-10 risk 1% 하향으로
  16슬롯 증거금이 equity 의 67% 가 되어 이 제약은 해소**) ·
  킬스위치(equity < $100 → 신규 진입 중지, paper_executor.EQUITY_FLOOR —
  2026-08-29 사용자 지정 절대 하한. 기존 HWM 대비 -20%($230.06) 규칙은 폐기) ·
  손절 algo 주문 매 실행 자동점검(ensure_stop_orders — 누락 시 재등록 +
  포지션 없는 고아 주문 취소, 주문은 reduceOnly 청산 전용. 2026-08-29) ·
  텔레그램 알림(notify.py — TELEGRAM_BOT_TOKEN/CHAT_ID secrets 등록 시 활성)
- **첫 실거래 손절 2건 — 변동성 타겟팅 사이징 실증 (2026-09-13~14)**: registry `stop_sizing_evidence_2026_09_13`.
  · **ETHFI** vol_awakening_4h 롱 9/13 22:03Z fill 0.6336 **−8.72%** 실현 **−$2.83** (shadow-R: stop −8.20% 2봉).
  · **RAY** fvg 롱 9/14 00:00Z fill 1.4229 **−7.69%** 실현 **−$2.40** (stop 1봉 — 진입 다음 봉).
  · **RAY 가 정확히 그 사례다** — 9/12 16:00Z `σ=178%/yr → 배율 하한 0.45 → 증거금 $10.68`(최소주문 $10 을
    $0.68 차 통과)로 들어간 건이 하루 만에 −8% 를 맞았는데 **위험 예산 `risk=$2.56` 대비 실현 −$2.40**.
    고변동 종목의 명목가를 깎아 손실을 예산 안에 묶는다는 2026-09-04 채택 근거가 실거래에서 처음 확인됐다.
    ETHFI 도 −$2.83 으로 같은 크기 — **σ 가 3배 달라도 건당 달러 손실은 붙어 있다.**
  · 둘 다 `reconcile-close` 로 정상 감지. 라벨 '손절(OKX algo)' 가 이 둘에서는 **맞다**(아래 라벨 결함은 수익 청산에만).
- **저가 코인 주문 실패 — 지수 표기, 수정 완료 (2026-09-18, 사용자 지시 "shib 같은 저가 코인 구매 실패 수정해줘")**:
  registry `low_price_coin_order_fail_2026_09_18`. **가격이 $0.0001 밑인 종목은 손절 등록이 구조적으로 거부돼
  진입이 항상 되돌려졌다** — SHIB/PEPE/BONK 급 전부. 9/17 SHIB 실측: 사이징까지 정상 통과한 뒤
  `sl_failed(okx {"code":"51000","msg":"Parameter slTriggerPx error"})_entry_reversed_ok`.
  · **원인은 파이썬 float 의 지수 표기** — `place_stop_algo` 가 `str(sl_px)` 로 파라미터를 만드는데
    파이썬은 1e-4 미만을 `str(9e-06) == '9e-06'` 으로 준다. OKX 가 그 문자열을 거부한다. SHIB 손절가
    9.384e-06 이 정확히 그 구간. **값은 옳았고 직렬화만 틀렸다** — 그래서 로그가 전부 정상으로 보였다.
    ccxt `price_to_precision` 도 tickSz 가 작으면 지수 표기를 돌려줄 수 있어 그 경로도 안전하지 않다.
  · **수정 3종**: ① `exchange.num_str` — 십진 고정 표기. slTriggerPx/tpTriggerPx/sz 전부 이걸로 만들어
    **진입 OCO·손절 누락 재등록·체결가 재정렬 세 경로를 한 곳에서** 덮는다. ② `place_swap_entry` 가
    손절가를 **진입 전에** 검증(`stop_px_invalid`/`stop_px_wrong_side`) — 종전은 진입 뒤 algo 거부에서야
    되돌려 신호마다 왕복 수수료를 버렸다. ③ `scheduler._px` — 신호 가격의 `round(x, 4)` 대체.
    종전에는 SHIB 신호가 **`@ 0.0 손절 0.0`** 으로 signals 행·알림·대시보드에 기록됐다(실주문은
    paper_executor 가 봉 종가에서 재계산하므로 체결에는 무관 — 표기·기록만의 결함).
  · **불변**: 신호 집합·사이징·슬롯·중복 방어·라우팅·배포 집합·청산 규칙. 정상 가격대는 문자열도
    주문도 종전과 동일(`num_str(460.0) == "460"`).
  · **이번 수정이 안 덮는 것**: 9/16 LINK `sl_failed(okx {"code":"1"...})` 는 **다른 원인**이다
    (LINK 는 지수 표기 구간이 아니다). code 1 은 일반 실패라 단서 부족 — 재발 시 전체 응답을 남겨 별도로 본다.
  · test_exchange_stops +5 / test_cron_split +5 / test_adopted_regimes 소스 고정 문자열 갱신.
- **겹친 종목 시장가 청산 — 메인 레그까지 닫혔다, 수정 완료 (2026-09-17, 사용자 지시 "전체 지금 수정")**:
  registry `shared_symbol_market_close_2026_09_17`. 2026-09-11 선택지 B 가 **OCO 경로만** 고쳤고 엔진
  시장가 청산 경로는 그대로 남아 있었다 — 9/14 ETH 때 "별개"라 적어둔 자리가 9/16 ONDO 에서 터졌다.
  · **(나) 확정 — 9/14 미해결 질문의 답**: 14:03Z 장부 11행 = 실포지션 11건(**정확히 일치, 유령 0**) →
    tp1 진입 12/12. 15:04Z `ONDO long D청산 실행 (atr_target)` 뒤 장부 10행 / 실포지션 **9건** —
    장부는 −2 인데 실포지션은 −3. 16:00Z reconcile 이 메인 행을 fill **0.33146**(= tp1 익절선
    0.3285×1.01) **−3.51% −$2.35** 로 기록, 점유 equal_lows_4h 3→2. 진입 시점에 장부·실포지션이
    정확히 일치했으므로 메인 레그는 **살아 있는 실포지션**이었다 → '유령 행 오귀속'(가) 배제.
  · **근본 원인은 `live_order` 유실** — push_positions_db 가 qty/leverage/sl_order_id 를 안 보내고
    restore_state_db 도 복원하지 않아, 러너에서 **진입 다음 실행부터** `pos["live_order"]` 가 None 이다.
    그래서 ① close_qty_for 가 `q=None` → **None(전량)** 을 반환해 병합된 net 포지션을 통째로 닫고
    ② sl_order_id 가 없어 'OCO 가 이미 집행됐는가' 가드까지 조용히 건너뛰었다. **두 결함이 같은 뿌리.**
  · **수정 3종**: ① `close_qty_for` → `(qty, frac)` 로 **전량 폴백 제거** — 단독 보유만 (None,None)=전량,
    나눠 들었으면 qty 를 알면 그 계약 수, 모르면 **명목가 지분 비율**, 지분조차 모르면 (None, 0.0) =
    **주문 보류**(다음 틱 재시도). ② `exchange.close_swap_position(..., qty_frac=)` 이 실포지션 수에
    비율을 곱하고 `amount_to_precision` 으로 반올림 — **계약 단위(ctVal)를 알 필요가 없고 레버리지
    추정 오차가 분자·분모에서 상쇄된다**(BTC 0.01 · ETH 0.1 같은 함정 회피). `qty_frac<=0` 은
    `share_unknown` 으로 주문을 아예 안 낸다. ③ `_live_order_from_db` + push 에 3컬럼 추가 —
    컬럼이 생기면 정확해지고 없어도 ②로 안전하게 돈다(schema_patch 에 추가, 사용자 실행).
  · **불변**: 진입·슬롯·중복 방어·사이징·라우팅·배포 집합·손절 주문 경로 전부. 단독 보유 행의 청산은
    종전과 동일(전량). test_tp1_live +7 / CI 전 목록 로컬 그린.
  · **잔여**: `ensure_stop_orders` 는 손절 **누락 시** 재등록에 아직 거래소 실포지션 전체를 쓴다
    (reduceOnly 라 위험은 없고 겹친 종목에서 algo 가 사라지는 드문 경우만) — 관찰 종료 후 별도 과제.
- **원장 결함 — 엔진 밖 전량 청산이 전부 '손절'로 기록된다 (2026-09-13 발견 → 2026-09-17 수정)**:
  registry `exit_label_defect_2026_09_13`. `paper_executor.py:863` 이 `reason = "손절(OKX algo)" if hist.get("type")
  in ("2","3","5")` 인데 OKX **type 2 는 '전량 청산'** 이지 손절이 아니다(3 청산, 5 ADL).
  · 오라벨 실증 2건: **BTC equal_lows_4h `손절(OKX algo) ·실거래 +0.56%`** · **ETH equal_lows_4h `손절 ·+2.27%`**
    (후자는 9/11 겹친 OCO 로 끊긴 그 메인 레그 — 가격수익 +2.48%, 수수료 차감 +2.27%). 정라벨 2건은 위 ETHFI·RAY.
  · **왜 중요한가**: 10/06 관찰 보고가 셀별 **손절 비율**을 집계한다(ih/marubozu/three_soldiers 정지·유지 근거).
    라벨이 틀리면 그 표가 틀린다.
  · **(a) 적용 완료 (2026-09-17)** — `exit_reason_of(pos, fill, okx_type)` 신설. type **3·4 → 강제청산(OKX)** ·
    **5 → ADL(OKX)** 로 따로 두고, 나머지(1·2)는 **체결가를 손절가·익절가와 대조**해 BARRIER_TOL(1.5%)
    안이면 그 배리어로, 아니면 **OKX청산**(수동·외부). 손익 부호가 어긋나면(수익인데 손절) 안 붙인다.
    · **문턱 1.5% 는 실측에서 나왔다** — 트리거 주문은 양쪽으로 빗나간다: ETHFI 는 손절선 **바깥**
      0.7%p(갭), RAY 는 **안쪽** 0.31%p. 한쪽만 잡는 규칙이면 RAY 를 'OKX청산' 으로 오판했을 것.
    · 실측 6건(오라벨 4 + 정라벨 2) + 익절·강제청산·ADL·숏·부호역행을 test_executor_safety 가 고정(11건).
    · **reason 문자열만 바뀐다 — 주문·청산·포지션 수명 무변경.**
  · **과거 원장의 오라벨 4건은 그대로 남는다** — 10/06 보고에서 손절 비율을 집계할 때 그 4건
    (BTC +0.56 / ETH +2.27 / SOL +0.74 / ETH −0.27)을 손절로 세지 말 것.
- **외부 트리거 첫 누락 — fast 09:03Z 1회 (2026-09-13)**: 2026-09-02 pg_cron 전환 이래 첫 미발화(08:03 → 10:03).
  영향은 그 1시간의 exit_spec 진입·청산 점검 누락뿐이고 **손절은 거래소 OCO 라 안전**. 9/13 13:03~9/15 00:03
  **36틱 연속 무결**로 단발 확인. 재발 시 `gh_dispatch_log`(401=PAT 만료) 확인 + 수동 dispatch 로 보충.
  **두 번째 누락 — fast 14:03Z (2026-10-29)**: 발화는 정상, GitHub 가 workflow_dispatch 에 HTTP 500 을 돌려줬다(PAT 문제 아님).
  14:34Z 수동 dispatch 로 보충. 단발 일시 오류로 보며 자동 재시도는 넣지 않았다(약 1,700회 발화 중 2회).
- **삼중바닥 넓은 스윙 판(pivot 5 / eq 0.45) 사전 등록 (2026-09-08, 사용자 지시 "5 / 0.45로 사전등록해서 돌려줘 …
  1시간, 4시간, 1d, 1w 로 다 돌려봤으면")**: registry `tb_wide_prereg_2026_09_08`. validate_tb_wide.py /
  test_tb_wide.py(28) / tb_wide.yml. **DEPLOY_ON_PASS=False — 통과해도 실거래 반영 없음**(관찰 기간, 배포는 사용자 결정).
  · **계기**: 사용자가 실전에서 가장 많이 매매하는 감속형 바닥(저점 두 번 연속 갱신 + 갱신 폭 축소)이 배포 파라미터
    (pivot 3 / eq 0.35)로는 안 잡힌다. 2026-06~08 BTC 사례에서 조건 6개 중 **동일수준 하나만** 깊이의 4% 차이로 탈락.
  · **사용자 사례(사전 등록에 고정)**: 업비트 KRW-BTC 06-05 90,500,000 → 07-01 88,770,000(−1.91%) → 08-14 88,342,000
    (−0.48%), 갱신 폭 4.0배 축소, 넥라인 100,992,000, 08-21 돌파 후 **+27.3%**. 5/0.45 로 잡히고 3/0.35 로는 안 잡힌다.
  · **OKX/업비트 괴리 — 중요**: 같은 기간 **OKX USDT 는 저점을 갱신하지 않았다**(59,078 → 57,750 → 62,227). 원화 약세로
    KRW 차트에서만 하강 구조가 나온 것. 판정은 거래 가능한 USDT 로만 하고, KRW 는 진단 D3(탐지 소스를 바꿀 가치가 있는가)로만 본다.
  · 동결: pivot 5 / eq 0.45, 나머지 상수 불변, causal=True, TF 1h·4h·1d·1w, top30·ALL·롱, **Holm 보정 m=4**,
    홀드아웃 1h 90 / 4h·1d 365 / **1w 730일**. C1 게이트 v2 + C2 홀드아웃 + C3 자산곡선.
  · **디텍터 파라미터화는 배포 패턴에 무영향** — `detect(rows, pivot_half=None, eq_frac=None)` 기본값이 종전 상수와
    같아 triple_bottom_4h 신호 집합이 한 건도 안 바뀐다(test 가 신호 집합 일치로 고정, 스케줄러는 인자를 안 넘김).
  · **실행 전 수정(공개)**: 1w 는 OKX 범위만으로는 train 이 통째로 비어(홀드아웃 730일이 전 표본을 삼킴) 판정이
    성립하지 않는다 → 1d 를 data_long(2017~)에 잇는 것을 기본으로. 결과를 보고 고른 변경이 아니다.
  · **결과 (run 34240822675) — 4h CONFIRMED / 1h·1d·1w REJECTED. 실거래 무변경**:
    **4h** n=805 +1.74% med −0.92% 승률 46% 엣지 +1.76% boot_p .000→Holm .000 · holdout n=283 **+2.69%** · Calmar 1.50.
    **1h** n=1308 −0.19% Holm .068 OOS 0/4 · **1d** n=399 **+8.65%** 엣지 +5.88% OOS 4/4 Calmar 1.39 인데 **승률 26%**(게이트 35%)
    이고 holdout n=35 **−4.00%** — 두 사유 독립 탈락, 복권형 · **1w** n=61 승률 15% boot_p .755.
    · **D2 가 핵심 — 사용자 패턴 자체는 엣지가 아니다**: 하강형(L1>L2>L3 & 갱신폭 축소) 부분집합이 **전 TF 에서 전체보다 나쁘다** —
      1h n=98 −0.01% / 4h n=46 **+1.24%**(전체 +1.74%) / 1d n=20 **−0.64%**(전체 +8.65%) / 1w n=6 −8.20%. 4h 의 엣지는
      **수평형 삼중바닥**에서 나오고 감속 하강형은 그 안에서 열세다. n 이 작아 '열세 확정'은 아니고 **'지지 없음'**으로 읽을 것.
    · **D1 — 넓히는 것 자체가 이득이 아니다**: 4h 격자 9칸 평균이 +1.1~+1.9% 로 평평하고 최고는 **배포값 3/0.35(+1.9%)**.
      5/0.45 는 신호를 679→805 로 늘릴 뿐 건당은 같거나 낮다. 1d 는 5/0.35 +10.5% · 7/0.35 +11.4% 가 더 높으나
      **사후에 격자 최대값을 고르지 않는다**(사전 등록).
    · **CONFIRMED 4h 셀은 이미 배포된 triple_bottom_4h(ALL·top30·롱)의 재파라미터화** — 배포판 Calmar 2.79(revival §8) vs
      이번 1.50. 신호는 25% 많고 holdout 건당은 낫지만(+2.69 vs +1.62%) 자산곡선이 나쁘다. **교체 근거 없음, 파라미터 불변.**
    · **D3 — 탐지 소스를 업비트 KRW 로 바꿀 근거 없음**: KRW 신호가 훨씬 적고 날짜가 거의 안 겹친다(BTC KRW 3건 vs USDT 15건,
      일치 0 / 8 메이저 합쳐 일치 4건). 사용자 사례 2026-08-20 은 KRW 3건 중 하나.
    · 사전 기록과 부분 일치 — n 은 예상대로 4h·1d 에 붙었으나 1w·1h 는 '판정 불가'가 아니라 REJECTED 로 떨어졌다.
- **engulfing TF 재시험 사전 등록 — 1h / 4h / 1w (2026-09-09, 사용자 지시 "4h랑 1w 돌려봐 1h도 돌려봐")**:
  registry `engulf_tf_prereg_2026_09_09`. validate_engulf_tf.py / test_engulf_tf.py(38) / engulf_tf.yml.
  **DEPLOY_ON_PASS=False — 통과해도 실거래 반영 없음**(관찰 기간, 배포는 사용자 결정).
  · **계기**: engulfing 은 레포에서 OOS 증거가 가장 강한데(v4 bull_btc 롱 OOS n=34 +7.0%, 엣지 +8.76%p,
    왕복 0.4% 비용에도 +6.8%, PIT 로도 유지) 실거래는 **1d 만** 배포돼 있다. TF 스윕은 **2026-06-24 한 번뿐**:
    1d 검증통과(n=90 +3.58% med +9.99%) / **4h 게이트후탈락(n=1103 +0.75% med +0.44%)** / 1h 기각(n=5801 −0.23%) /
    15m 기각. 숏은 1d 게이트후탈락·나머지 기각.
  · **구멍 둘**: **1w 는 한 번도 안 돌렸다**(연구 로그 0건). **4h 는 구 게이트 탈락 후 재시험된 적 없다** —
    기각 55종 레짐 재시험(validate_regime_split_all)의 4h 목록 21개에 engulfing 이 없고 1h 판만 들어가 있다.
  · **그 사이 프레임이 네 번 바뀌었다**: 게이트 v1(중앙값>0)→**v2**(승률≥35%) · boot_p 베이스라인
    **k=30→k=n 버그 수정**(엣지 양수 셀의 p 를 부풀리던 편향 — 수정 후 통과 셀 2→18개. **옛 4h 탈락이 정확히
    이 편향을 안고 있었다**) · 라벨→실거래 프레임 · 정적→**PIT 코호트**. 앞 셋은 통과 쪽, PIT 는 기각 쪽.
  · 동결: 디텍터 **인자 없이 호출**(배포 1d 신호 집합 불변, test 고정) · 주 판정 6셀 = TF{1h,4h,1w} × 방향{long,short} ·
    레짐 ALL · 코호트 **core20 PIT** · **Holm m=6** · 홀드아웃 1h 90 / 4h 365 / **1w 730일** · validate_revival 프레임.
  · 판정: C1 게이트 v2 + C2 홀드아웃 + **C2b(train 자체 게이트 통과 AND train n ≥ holdout n/2)** + C3 자산곡선.
    **C2b 는 ma180 에서 도입한 가드의 두 번째 적용** — vwap_rev_short_4h 가 표본 92%를 홀드아웃에 두고 통과한 구멍.
  · 진단(판정 아님): D1 **1d 참조 셀**(프레임 정합성 — Holm 가족 아님) · D2 정적 top20 대비 · D3 레짐 분해 ·
    D4 코호트 확대 · D5 **왕복 마찰 0.4% 스트레스**. 사후에 진단에서 골라 '살았다'고 하지 않는다.
  · **사전 확률(결과 전 기록)**: 4h 가 가장 가망 있으나 **왕복 0.4% 면 +0.75%의 절반 이상이 날아가고**, 통과해도
    1d 의 +3.58% 와 체급이 다르며 신호 1,103건이라 vol_awakening_4h 처럼 슬롯을 잠식할 위험이 있다(패턴 단독
    프레임은 그걸 못 본다). 1h 기각 유력(두 번 기각 + 2026-09-05 ATR 채점표 확인 0 CONFIRMED). 1w INCONCLUSIVE 유력
    — validate_exit_1w 에서 **방식D(−8% 저가 손절)가 주봉 폭에 안 맞는다**가 이미 확인됐다. 숏 세 셀 전부 기각 예상.
  · 스모크는 8종목 1w 관통 확인뿐 — **수치는 결과가 아니다**(코호트 셋이 같아져 D2·D4 퇴화).
  · **결과 (run 34301698148) — 6셀 전부 REJECTED. 실거래 무변경**:
    **4h 롱이 가장 근접 — C2 홀드아웃 하나로 탈락.** n=1014 +0.67% med −0.40% 승률 48% 엣지 +1.07%
    boot_p **.000→Holm .000** OOS **4/4**, C2b(train n=617)·C3(Calmar 1.12) 통과인데 **holdout n=397 −0.21%**.
    **옛 판의 '게이트후탈락' 은 새 프레임에서 뒤집혔다** — boot_p 편향 수정 효과가 실재했다. 다만 홀드아웃에서 재현 안 됨.
    나머지: 4h 숏 −0.30% · 1h 롱 −0.26%(OOS 0/4, 세 번째 기각) · 1h 숏 −0.12% · **1w 롱 n=24 +3.76% 인데 승률 29% med −8.20%** ·
    1w 숏 n=32 승률 28%.
    · **D1 이 결정적 맥락 — 참조 1d 도 이 설정에선 게이트를 못 넘는다**(long n=210 +4.39% 승률 35% **boot_p .090**).
      레짐 ALL·core20 PIT·방식D 조합은 배포 1d 를 통과시킨 프레임보다 엄하다. **같은 잣대에서 4h 만 boot_p .000 으로
      1d(.090)보다 강했다** — '4h 가 1d 보다 못하다'로 읽으면 안 된다. 배포 1d 의 근거는 레짐 조건부 셀
      (v4 bull_btc OOS +7.0%)이고 이 판은 레짐을 안 나눴다(known_limits 에 결과 전 기록).
    · **D5 마찰 — 사전 확률 적중**: 4h 롱 +0.67% → **+0.27%**(왕복 0.4%, 60% 소실). 양수는 유지하나 1d 체급이 아니다.
    · **D3 — 4h 롱은 세 레짐 전부 엣지 양수**(+1.01 / +1.04 / +0.95%p)이나 bear 절대수익은 −0.12%.
      홀드아웃 365일이 2025-09~2026-09 bear 지배라 탈락이 기전상 설명된다. **그러나 이 관찰로 판정을 뒤집지 않는다** —
      사전 등록은 달력 홀드아웃(v2)이고, 결과를 본 뒤 v3 국면 홀드아웃으로 갈아타면 사후 선택이다.
    · D4 4h 롱 엣지가 순위에 단조(core20 +1.07 > top30 +0.91 > liquid +0.65%p) — engulfing top20 원칙과 같은 방향.
    · **사전 확률 3/3 방향 적중** (4h 가장 가망 · 1h 기각 · 1w 는 손절에 털림). 1w 만 'INCONCLUSIVE 유력' 예상과 달리
      승률 문턱으로 REJECTED.
    · **후속 후보(사용자 결정)**: 4h 롱을 v3 국면 홀드아웃으로 **별도 사전 등록**. 단 선결 둘 — 마찰 후 +0.27% 는 얇고,
      신호 1,014건(연 약 500)이라 vol_awakening_4h 처럼 슬롯을 잠식한다(9/09 실측 16/16 만석). **포트폴리오 단위 확인 프레임이 먼저다.**
- **작은 고정 익절(+1%) 복리 사전 등록 (2026-09-09, 사용자 제안 "포지션 진입했을때 무조건 플러스 1프로(레버리지 3프로)면
  바로 익절되게" + 승인 "응 돌려")**: registry `tp_small_prereg_2026_09_09`. validate_tp_small.py / test_tp_small.py(60건) /
  tp_small.yml. **DEPLOY_ON_PASS=False — 통과해도 실거래 반영 없음**(관찰 기간, 청산 규칙 변경은 실주문 경로).
  · **규칙**: 진입 후 **배리어만** — 익절 +TP%, 손절 −SL%. 레짐 전환·반대 신호·시간 청산 없음(사용자 표현 "무조건 … 바로").
    미도달 시 250봉 강제청산. 격자 익절 {1,2,3}% x 손절 {1,2,4,8}% = 12셀 + 기준선 D. **주 판정은 T1S8(1%/8%) 하나**,
    나머지 11셀은 진단이며 사후 선택 금지.
  · **핵심 지표는 수익률이 아니라 승률 리프트** — 무편향 랜덤워크에서 P(익절 먼저) = SL/(TP+SL) 이고 그 지점의 기대값은
    정확히 0(수수료 전)이다. **배리어 폭 자체는 가치를 만들지 않는다.** 1%/8% 는 도달률 **88.89%**, 왕복 0.2% 를 넘으려면
    **91.11%** 가 필요하다. 즉 '1% 복리' 직관은 그 1%가 보장될 때만 성립한다.
  · **method_t 로는 답이 안 나온다** — 그 기각은 k=10~30% 였고 기전이 "오른쪽 꼬리 절단, 회전율 2배로는 복리가 보상 못함"인데
    k=1% 는 회전율이 10배 안팎이라 기전이 그대로 옮겨오지 않는다.
  · **입금 불필요** — 같은 신호에 두 규칙을 동시 적용하는 짝지음으로 백테스트에서 잰다(자본 분할 대비 검정력 수십 배).
  · **두 자산곡선**: P1 포트폴리오(실거래 사이징·MAX_POS 16) + **P2 전용 포트**(사용자 제안 그대로 — 한 번에 한 포지션,
    전액 x3x, 순차 복리, 시작 100,000). P2 가 '10만원이 얼마가 되나'에 직접 답한다. 한 번에 하나라 신호 대부분을 못 받는다.
  · 기준 9개 전부 만족해야 PASS(①짝지음 유의 ②건당>0 ③리프트>0 ④마찰 0.4%>0 ⑤전후반 양수 ⑥P1 CAGR우위>=4/7
    ⑦⑧holdout ⑨P2 CAGR). 진단(판정 아님): **같은 배리어를 무작위 진입에 적용한 베이스라인** — '배리어+드리프트가 나쁘다'와
    '패턴이 도움이 안 된다'를 가른다.
  · **사전 확률(결과 전 기록)**: 신호봉 프로필(2026-09-07)의 같은 달 demean 상관이 −0.05~−0.09 로 약간 음수 → T1S8 은
    손익분기 근처에서 살짝 미달 예상. 스모크는 메이저 7종목·구 데이터로 배관 확인뿐이고 **수치는 결과가 아니다**
    (스모크 후 추가한 것은 무작위 베이스라인 진단 열뿐, 판정 기준 무변경).
- **익절 1h 재측정 + 손절 3%/12~20%/무손절 + 레버리지 스윕 (2026-09-09, 사용자 지시 "1시간봉 데이터로 다시 돌려봐" /
  "익절 1퍼센트 손절 3퍼까지 버티기도 테스트된거 맞아?" / "레버리지를 아예 안쓰거나 손절범위를 8퍼센트 이상으로 늘려서
  버티는것까지 테스트")**: registry `tp_1h_prereg_2026_09_09`. **결과 4셀 전부 REJECTED (run 34317260194). 실거래 무변경.**
  · **손절 3% 는 시험된 적이 없었다** — 1d 격자가 {1,2,4,8}% 였다. 이번에 넣었다.
  · **1h 재측정은 정당했다** — 동률 비율(청산 봉이 양쪽 배리어를 다 건드린 비율) 1d→1h: T1S1 **70.6%→5.7%** /
    T1S2 56.8%→2.0% / T1S3 **44.4%→0.9%** / T1S8 13.3%→0.1%. **일봉 측정이 실제로 오염돼 있었다.**
  · **1d 판 해석 정정** — 그때 '패턴 엣지 −4.36%p(무작위보다 나쁘다)'로 보고했으나 대부분 동률 아티팩트였다. 1h 실측은
    네 셀 −0.17~−0.82p 이고 **전부 Holm 1.000 — 무작위와 구분 안 됨**. 옳은 서술은 **'패턴 엣지 ≈ 0'**.
    (1차 +0.18p ↔ 2차 −0.17p 로 부호가 흔들린 것도 ≈0 의 증거 — 유리한 쪽을 고르지 않는다.)
  · **남는 건 수수료뿐** — 리프트가 1d −12.10p → **1h −0.89p** 로 이론값에 붙었다. 1%/8% 는 완벽한 마팅게일이어도
    건당 −0.20%(왕복 수수료), 실측 −0.28%. 회전율이 빠를수록 그 수수료를 더 자주 낸다.
  · 4셀(train n=47,903 / holdout 17,246): **T1S3** 승률 73.11%(필요 80.00%) 건당 −0.28% · **T1S8** 88.00%(91.11%) −0.28% ·
    **T1S20** 94.30%(96.19%) −0.39% · **T1SX 무손절** 96.98% −0.49%, 보유 104.9봉, **최대손실 −154.4%**(숏은 손절을
    빼면 손실이 무한 — 원금 초과).
  · **손절 넓히기는 순효과 없음** — 필요 리프트는 +2.22p→+0.95p 로 줄었으나 실현 리프트도 −0.89→−0.94p 로 같이 내려가
    상쇄됐고 건당은 −0.28%→−0.39% 로 악화(보유 17→37.8봉, 자본이 묶인다). 격자 전체가 같은 모양(손절 4%에서 최악,
    20%까지 개선, 무손절에서 다시 악화).
  · **레버리지 1배도 못 산다** — P2 전용포트(한 번에 하나·전액·순차 복리) 1x/2x/3x: T1S3 0.03/0.00/0.00배 ·
    T1S8 0.12/0.01/0.00 · T1S20 **0.58**/0.17/0.02 · 무손절 0.00(첫 대형 손실에 파산). 1배가 어디서나 가장 덜 나쁘지만
    전부 1배 미만 — **레버리지는 파산을 늦출 뿐 기대값 부호를 못 바꾼다**(사전 등록 그대로). 최선 T1S20 1x 도 연 −42%.
  · **룩어헤드 결함 발견·수정(내가 넣은 것)** — 1차 결과에서 T1S8 건당 −0.27% 인데 P2 1x 가 +89,495배로 모순. 원인은
    `sorted(recs)` 가 (진입,청산,수익) 튜플이라 **같은 진입 시각 중 청산이 이른 것**을 먼저 잡은 것 — 배리어에서 빠른
    청산 ≈ 익절이므로 '먼저 끝날 거래'를 미리 아는 셈. 진입 시각만으로 정렬 + 동률은 입력 순서로 수정, 테스트로 고정.
    **기준 ①~⑦ 은 P2 를 안 쓰므로 판정은 1·2차 동일.** validate_tp_small(1d)에도 같은 결함이 있어 함께 고쳤다 —
    그 판은 P2 가 전 arm 0 이라 결론 불변이고 편향이 낙관 쪽이라 '파산' 결론은 강화된다.
  · **사전 확률 3/3 적중**(네 셀 기각 · 넓은 손절은 자본이 묶인다 · 레버리지 1배도 부호 불변). 1d 판에서 크기를 크게
    틀렸기에 이번엔 크기를 안 적었고 그 판단이 옳았다(실제 부족분 −0.89~−6.89%p 로 셀마다 크게 달랐다).
  · 한계: 1h 도 봉 안 순서를 완전히 보지는 못한다(동률 잔여 0.1~0.9%) — 낙관 상한으로 폭을 가뒀고(T1S8 88.00~88.10%)
    판정은 보수 판. 완전 해소는 틱 데이터 필요. 데이터가 1h 365일뿐이라 홀드아웃 90일.
  validate_tp_1h.py / test_tp_1h.py(52건) / tp_1h.yml
  · **결과 REJECTED (run 34313582686) — 9기준 0통과, 12셀 전부 음수. 실거래 무변경**:
    T1S8 train n=7746 건당 **−1.29%** 승률 **76.79%**(필요 91.11%) 리프트 −12.10p / 분기점 대비 **−14.32p**,
    holdout n=2527 −1.26% 승률 76.97% 로 **그대로 재현**. 짝지음 D 대비 −3.49%p **t −12.14**. 12셀 전부 t −9.9~−13.2 열세,
    익절이 좁을수록 나쁜 단조 관계(최선 T3S8 −0.73%).
    · **진단이 손실을 둘로 가른다** — 이론 88.89% → **무작위 진입 실측 81.15%**(−7.74p, 배리어+실제 가격 과정: 갭·팻테일·드리프트)
      → **패턴 76.79%**(−4.36p, 신호 직후가 무작위보다 나쁘다). 둘 다 음수라 어느 쪽으로도 살릴 길이 없다.
    · **P2 전용 포트는 모든 arm 이 0 — 현행 D 포함.** 승률 30%·손절 −8%×3x = −24% 인데 분산이 없어 연패가 그대로 파산이다.
      **'10만원 3x 순차 복리' 구조 자체가 청산 규칙과 무관하게 못 쓴다**(D 기준선이 그것을 증명한다).
    · **내가 적은 실행 근거가 틀렸다** — 'method_t 의 오른쪽 꼬리 절단 기전은 회전율 10배에선 그대로 안 옮겨온다'가 실행
      이유였는데 정확히 그대로 옮겨왔다. 보유 9.1→1.2봉(약 7.6배 회전)인데 승률 30%→77% 상승이 평균 +2.20%→−1.29% 하락을
      전혀 보상 못 했다. **익절 규칙 여섯 번째 기각**(E·F·G·H·T 에 이어).
    · **사전 확률은 방향만 맞았다** — '손익분기 근처에서 살짝 미달' 이라 적었으나 −14.32%p 는 근처가 아니다.
    · **측정 한계(중요)**: 좁은 익절 셀은 일봉이 봉 안 순서를 못 본다. 동률 시 손절 우선(보수적)인데 ±1% 는 알트 일봉이
      거의 매번 둘 다 건드린다 — 1d 무작위 T1S1 승률 **18.4%**(이론 50%), 1w T1S8 **50.0%**(이론 88.9%)가 증거. T1 행 절대
      수치는 **하한**이다. 다만 판정은 안 뒤집힌다 — 결정에 쓰는 양은 'D 보다 나은가'이고 12셀 전부 열세이며, 동률이 드문
      T3S8(11% 범위 봉이라야 동률)에서도 무작위 69.0% vs 이론 72.7%(−3.7p)·패턴 엣지 −1.8p·건당 −0.73%. 제대로 재려면
      1h 이하 데이터 필요(band_rule 과 같은 구멍).
    · **프레임 유보**: P1 은 무조건부 7패턴×80종목 슬롯 범람 판(D CAGR +6.2% MDD −84.6%, 스킵 5,737) — method_b 결함과 같은 자리.
      짝지음 건당 비교는 무관하나 P1 절대 수준을 실거래 성과로 읽지 말 것.
- **배리어 격자 레짐 분해 (2026-09-09, 사용자 지적 "1%/8% 레짐이나 상승국면에서 테스트한거 맞아?" → 아니오, 풀링뿐이었다)**:
  registry `tp_regime_prereg_2026_09_09`, run 34321686679. **8셀 전부 REJECTED 이나 사유가 갈리고 내 사전 확률이 양방향으로 틀렸다.**
  · **bull_btc — 드리프트 수확 없음, 패턴은 무작위보다 나쁨**: T1S8 승률 86.03% / 같은 레짐 무작위 **88.77%**(≈ 마팅게일 88.89%) → 엣지 −2.74p,
    건당 −0.46%. 17시간 지평에서 드리프트가 0 이다. 2026-09-04 의 0.26%/일은 2023-24 top30 20일 수치였고 1h 창의 bull_btc 라벨은 '가짜 상승'
    종류(2024-25 라벨 코인 중앙 −54%). 사전 확률 '경계' 오답.
  · **bull_altseason — 패턴 엣지 실재, 그러나 얇고 최근에 안 섬**: T1S3 승률 83.90%(손익분기 80.00%) 무작위 76.48% → **엣지 +7.41p Holm .000**,
    건당 **+0.16%**; T1S8 92.76%(91.11%) 무작위 86.45% → **+6.31p Holm .000**, 건당 **+0.15%**. ①②③④⑥ 통과. 탈락은 ⑤(왕복 0.4% 에서 −0.04%)와
    ⑦(최근 90 altseason 일 = 지금 국면 **−0.27%**). 사전 확률 '음수' 오답.
  · **세 번째 정정 — 'tp_1h 의 패턴 엣지 ≈ 0' 은 풀링 아티팩트였다.** altseason +6~7p 와 bull_btc −2.7p 가 상쇄돼 −0.17p 로 보였다.
    tp_small·tp_1h 두 판 모두 이 프레임 오류를 안고 있었다. **레짐 분해가 결과를 바꿨다 — 사용자가 옳았다.**
  · 커버리지 예측도 틀렸다(bull_btc 1h train 5,714). 맞은 건 'bear 음수'와 '크기를 적지 않는다'뿐. DRIFT_HARVEST 0. 1d 진단 8셀도 holdout 전부 음수.
- **지인 카톡 캔들 규칙 3종 사전 등록 → 6셀 전부 REJECTED (2026-09-12, 사용자 지시 "전부 사전 등록해서 돌려줘", run 34678062587)**:
  registry `kakao_patterns_prereg_2026_09_12` / report_kakao.md. **실거래 무변경, DEPLOY_ON_PASS=False.**
  · 사용자가 지인 카톡(김명규·김승준)을 공유 — 책에서 정리한 국내주식 캔들 규칙 3종. **양양양 / 양양음 / 3이평돌파.**
  · **양양양은 배포된 three_soldiers_4h 와 다른 패턴이다** — 원문에서 김승준 "캔들 말하는 거지 **모양이나 크기 없고**" →
    김명규 "응". 즉 그냥 3연속 양봉이고 배포판(바디≥60%·위꼬리≤20%·종가 계단상승)이 아니다. 실측 BTC 1200봉에서
    **plain 137건 vs strict 2건**. 진입도 다르다 — 원문은 **3봉 고점 돌파**, 배포판은 3봉 종가.
  · 주 판정 6셀 = {ma3_breakout, yyb, yyy_plain} x {1d,4h} · 롱 · ALL · top30 · **Holm m=6** · C1 게이트 v2 +
    C2 국면 홀드아웃(frame_v3) + C2b + C3 자산곡선. **전부 REJECTED**(CONFIRMED 0 / INCONCLUSIVE 0).
  · **1d 세 셀 중앙값이 정확히 −8.20%**(= −8% 손절+수수료), 승률 29~32% — report_revival 의 '1d 후보 전 셀 median
    −8.20%' 와 같은 자리. **돌파 진입이라 진입가가 높아져 손절이 더 자주 걸린다**(사전 확률 적중). 평균은 크게
    양수(+3.3~5.1%)지만 게이트 v2 승률 문턱이 정확히 이 형태를 거른다.
  · **6셀 전부 국면 홀드아웃 음수**(−0.19~−3.73%). 연도별 2017~2024 양수 / 2025·2026 전부 음수. **이번 판은 이미
    frame_v3 국면 홀드아웃이라 '달력 홀드아웃 탓' 여지가 없다** — engulf_tf 4h 처럼 프레임 바꿔 재판정할 자리가 없다.
  · **가장 근접 = ma3_breakout@4h**: C1(Holm .028)·C2b(train n=1761)·C3(Calmar 1.41) 통과, **C2 홀드아웃 −0.19% 하나로
    탈락**. 단 **D5 마찰 0.4% 면 +0.54%→+0.14%** 로 통과했어도 체급이 안 난다. **yyb 가 가장 약함** — 1d bp .333
    (무작위와 구분 불가), 4h 평균 −0.34%.
  · **진단(사후 선택 금지)**: yyy_cross(MA5x20 크로스)가 변형 중 두 TF 다 최고(1d 엣지 +2.70% bp .000 / 4h +0.57%
    bp .000) — 사전 등록에 '사후에 진단에서 골라 살았다고 하지 않는다' 를 명시했으므로 **추격은 별도 사전 등록**
    (validate_ih_exit 교훈). D3 레짐: yyb 1d bull_altseason 엣지 +4.72% / bear −2.29% 로 원문 '양양음은 우상향에서
    유효' 와 방향 일치, ma3 는 bull_btc +5.18% 로 추세추종답다 — 둘 다 진단.
  · **실행 전 수정(공개)**: prior_swing_high 피벗을 `<=` → **엄격 `<`**. `<=` 면 고가 동률 횡보에서 모든 봉이 피벗이
    되어 평평한 구간이 '언덕' 으로 잡히고 돌파 신호가 원인과 무관하게 늘어난다(합성 테스트로 발견). 결과 보기 **전**
    수정이고 신호를 줄이는 방향.
  · **사전 확률 5/5 방향 적중**(ma3 최유망·ma3 도 기각·yyb 최약·yyy 기각·돌파는 손절에 더 걸림). 절반만 맞은 것 하나:
    'plain 이 strict 보다 약할 것' — 건당은 strict(+5.40%)가 높으나 n=43 으로 bp .238 이라 유의하지 않고, n 이 큰
    plain 이 통계적으로는 더 강하다. '약하다' 를 건당/유의성 중 무엇으로 읽는지 구분해 적었어야 했다.
  · 한계: 코호트가 **정적 top30**(PIT 아님, 1d 엣지 1.5~2%p 낙관 가능 — 기각 결론은 강화) · 국내주식 일/월봉 규칙을
    암호화폐 1d/4h 로 옮김 · '직전 언덕'(피벗 3)·'돌파 대기 10봉' 은 원문에 없어 내가 고정.
  · **복귀 후보 없음. 배포 three_soldiers_4h 신호 집합 불변**(test_kakao 가 고정). detector_kakao_base/ma3_breakout/
    yyb/yyy.py · validate_kakao.py · test_kakao.py(33) · kakao.yml
- **양양양 + MA5x20 크로스 추격 → 두 셀 다 REJECTED (2026-09-12, 사용자 지시 "ma 5 20 크로스로 사전등록해서 돌려봐", run 34680013945)**:
  registry `yyy_cross_prereg_2026_09_12` / report_yyy_cross.md. **실거래 무변경, DEPLOY_ON_PASS=False.**
  · **사후 선택 셀의 추격이다** — kakao 판 진단에서 최고였던 셀을 그 수치를 보고 골랐다. 그래서 확인 기준만 다시 재는 건
    정보가 없고 validate_ih_exit 선례대로 **반증 3종**을 붙였다: **F1** 걸러진 거래(plain ∖ cross)가 음수여야 한다(method_b
    교훈) · **F2** 달력 전후반 둘 다 양수(ih_exit 교훈) · **F3** 같은 크로스를 배포 패턴 4종에 붙여 개선폭이 yyy 보다 작아야
    한다. **PASS = 확인 4 + 반증 3 전부.** 동결 파라미터는 kakao 판 그대로 하나도 안 바꿨다.
  · **1d** n=2678 +5.47% 승률 **34%** 엣지 +2.92% Holm .000 OOS 3/4 Calmar 2.23 — 탈락 **C1(승률)·C2(국면 홀드아웃 n=295
    −4.62%)·F1(걸러진 n=2896 이 +3.90% 양수)**. F2·F3·C2b·C3 통과.
  · **4h** n=7310 +0.61% 승률 46% 엣지 +0.60% Holm .000 OOS 3/4 Calmar 0.30 — 탈락 **C2(n=2194 −0.83%)·F2(후반 −0.09%)·
    F3**. C1·C2b·C3·**F1 통과**.
  · **새 정보는 4h 의 F1 통과** — 크로스가 걸러낸 6,399건이 **−0.37%** 로 실제로 손실 거래를 버린다(method_b 의 +2.15%,
    1d 의 +3.90% 와 반대). **그러나 F3 이 되돌린다**: 같은 필터가 engulfing **+1.33%p** / marubozu +0.84 / ih +0.69 /
    fvg +0.47 를 개선하는데 yyy 는 +0.33%p 뿐 — **양양양 전용이 아니라 어느 패턴에나 먹히는 상승 추세 필터이고 하필
    양양양에서 가장 덜 먹힌다.**
  · **진단 cross_only — 답이 TF 마다 반대**: 1d 교차 봉 단독 엣지 +1.49% bp .016(yyy_cross +2.92%, 양양양이 보탠다) /
    **4h +0.02% bp .434**(yyy_cross +0.60%, 교차 단독은 0 이고 캔들 조건이 전부). F3 과 나란히 읽으면 4h 는 '엣지는 캔들에서
    나오는데 크로스 필터 이득은 다른 패턴이 더 크게 받는다' — 둘 다 '특별하지 않다' 쪽이다.
  · **실행 전 공개 — 로컬 확인이 1d 판정을 실제로 돌렸다**: `--no-fetch` 는 일괄 프리페치만 건너뛰고 `load_tf` 가 자동
    수집한다. 1d 주 판정 셀이 계산됐고 러너 전에 결과를 봤다. **본 뒤 기준·파라미터·판정식 무변경**, registry 에 본 수치를
    적고 그 커밋으로 러너를 돌렸다. 데이터 상태 차로 수치가 조금 다르고(엣지 +3.71 vs +2.92%) **1d F3 은 로컬 탈락 /
    러너 통과로 부호가 갈렸다** — 판정과 결정 사유는 동일. **러너 수치가 공식.**
  · **사전 확률 — 반증 두 층이 TF 별로 갈렸다**: 'F1 에서 탈락할 가능성이 제일 높다' 는 1d 적중·**4h 오답**(통과),
    'F3 은 다른 패턴에도 비슷하게 먹힐 것' 은 4h 적중·**1d 오답**. 1d 기각·마찰 얇음은 적중. **반증을 하나만 돌렸으면
    어느 쪽이든 틀린 결론이 났다** — 3종을 다 돌린 값이 여기 있다.
  · 한계: 정적 top30(PIT 아님, 기각 강화 방향) · 4h 이력 2년이라 F2 분할이 각 1년 · 사후 선택 셀이라 통과했어도
    '기각을 면했다' 였다.
  · **추격 종료, 복귀 후보 없음.** detector_ma_cross.py · validate_yyy_cross.py · test_yyy_cross.py(27) · yyy_cross.yml
- **승률 35% 문턱 교정 감사 → INCONCLUSIVE, 그러나 증거는 완화 쪽 (2026-09-12, 사용자 지적 "건당·중앙·승률 다 보면
  너무 빡빡하다 / 최적화된 것도 아니다" + 지시 "돌려줘", run 34683465342)**: registry `winrate_guard_audit_prereg_2026_09_12` /
  report_winrate_audit.md. **문턱 35% 무변경, 실거래 무변경.**
  · **먼저 정정 — 중앙값은 이미 판정에서 빠져 있다**(2026-09-05 게이트 v2). 남은 실질 쟁점은 승률 하나였고 그것만 쟀다.
  · **판정 INCONCLUSIVE** — A2 적격 셀 11(하한 10)은 넘겼으나 **버킷당 3셀 하한**에서 걸림(<30% 0셀, 30-35% 2셀).
  · **A2(주 판정)가 단조 *감소*** — 승률 외 층을 전부 통과한 11셀에서 30-35% **+11.87%**(2) / 35-40% +7.63%(4) /
    **40%+ +1.98%**(5). 사전 등록한 INDEPENDENT 조건(승률↑→홀드아웃↑)의 **정반대**이고 문턱 바로 아래가 가장 좋다.
    A2b 진단(21셀)도 같은 모양 — 40%+ 가 +1.47% 로 최악.
  · **A3 거짓음성 2셀 실재** — triple_bottom_1d|bull_btc(승률 31%, 홀드아웃 **+20.29%** n=53) · triple_bottom_1d|bear
    (34%, +3.44% n=34). 승률만 아니었으면 전 층 통과. **유보 둘**: 둘 다 같은 패턴의 레짐 분해라 독립 증거는 사실상
    1건이고, **top5 기여도 41%** 로 복권형이 맞다 — 문턱이 걸러내려던 성질 자체는 실재한다.
  · **A4 격자** ≥25% 11셀 +5.84% / ≥30% 11셀 +5.84% / **≥35%(현행) 9셀 +4.50%** / ≥40% 5셀 +1.98% — 낮출수록 통과 셀도
    홀드아웃도 좋아진다(진단, 최대값 사후 선택 금지).
  · **A1 — 승률은 Calmar 가 아니라 복권형 지표와 겹친다**: rho(승률,Calmar) **−0.183 무관** / rho(승률,절사갭) **+0.786** /
    rho(승률,top5) **−0.573**. **내 사전 확률이 방향부터 오답** — 낙폭과 겹칠 거라 봤는데 실제로는 '소수 대박 의존'을
    직접 재는 지표와 겹친다. 그 지표들은 이미 게이트 안에 진단으로 있다.
  · **1차 실행(run 34682605766) A2·A3·A4 는 무효 — 내 결함, 인용 금지**: `frame_v3.perf_ok` 안에 `gate.dist_ok`(승률)가
    있는데 그걸 쓰는 `c2b_train` 을 '승률 외 층' 으로 세어 **저승률 셀이 C2b 도 자동 탈락** → A3 이 구조적으로 영원히
    빈 목록이 됐다('A3 없음' 은 데이터가 아니라 버그). **감사하려던 바로 그 오류를 감사 코드가 저질렀다** — 2026-09-09
    L8 B 벤치와 같은 구조. 수정 `c2b_no_winrate()`(train 게이트를 n·평균·boot_p 로만 재계산), **판정 규칙 무변경**.
    1차의 A1·A2b 는 누수 없는 층이라 유효하고 2차와 거의 같다.
  · **한계**: 모집단이 이미 선별을 거친 목록 · 국면 홀드아웃이 bear 지배 · **승률과 청산이 얽혀 있다**(방식D −8% 손절이
    승률을 구조적으로 누른다 — 청산을 바꾸면 답도 바뀐다) · A3 두 셀이 같은 패턴.
  · **문턱 완화·유지는 사용자 결정** — 증거는 한쪽으로 기울었으나 판정은 INCONCLUSIVE 이고 CLAUDE.md 상 게이트 문턱
    변경은 사용자 결정 칸이다. audit_winrate.py / test_audit_winrate.py(36) / winrate_audit.yml
  · **사용자 결정 (2026-09-15) — 35% 유지, 10/06 이후 '승률 → 복권형 지표 대체' 설계로 간다.**
    묻는 형태가 '30% 로 낮춰도 되나' 였고 답은 **낮출 수는 있으나 지금은 아니다**:
    · **≥30% 와 ≥25% 가 완전히 동일**(둘 다 11셀 +5.84%) — 이 모집단의 최저 승률이 31% 라 **30% 로 낮추는 것은
      '승률 조건을 없애는 것' 과 결과가 같다.** 진짜 질문은 35 대 30 이 아니라 '승률 조건을 쓸 것인가' 다.
    · 낮추면 들어오는 것은 **정확히 2셀, 둘 다 `triple_bottom_1d`**(bull_btc 승률 31% 홀드아웃 +20.29% n=53 /
      bear 34% +3.44% n=34). 둘 다 **top5 기여 41%** — 문턱이 잡으려던 복권형 그 자체이고, 이 패턴은 방식D 에서 **62% 가 손절**이다.
    · **9/12 보고 정정 — '증거 세 줄기' 는 사실 한 관찰이다.** A2 의 최고 버킷(30~35%)·A3 거짓음성·A4 가
      ≥35%→≥30% 에서 얻는 이득이 **전부 이 2셀**이고, 둘은 같은 패턴의 레짐 분해라 독립 증거는 1건이다.
      넓은 지지가 있는 쪽은 따로다 — **'승률 40%+ 구간이 가장 나쁘다'**(A2b 10셀 +1.47%). 승률을 *높게* 요구할
      근거가 없다는 뜻이지 30% 까지 열라는 근거는 아니다.
    · 미루는 이유 둘 더: **관찰 기간(~10/06) 중** 배포 집합을 늘리면 대조표가 오염된다(9/06 '더 이상 끄지 않는다' 의 거울상) ·
      손절 잦은 1d 패턴 추가의 **포트폴리오 효과 미측정**(9/10 프레임은 배분 규칙만 쟀고 패턴 추가는 안 쟀다).
  · **후속(10/06 이후 사전 등록)**: 문턱을 옮기는 대신 **승률을 top5 기여도·절사평균갭으로 직접 대체**. 근거는 A1 —
    rho(승률,Calmar) −0.183(무관) / rho(승률,절사갭) +0.786 / rho(승률,top5) −0.573. 승률은 복권형의 대리 변수일
    뿐이라 직접 재면 더 정확하다. 두 지표는 이미 게이트 안에 **진단으로** 들어 있어 판정으로 승격만 하면 된다.
- **확인 프레임 가드 교정 감사 (2026-09-09, 사용자 지시 "가드 너무 엄한것 같으면 그걸 재점검해야지")**: registry `guard_audit_2026_09_09`,
  run 34321686702. 실거래 12셀 × 층 9개 독립 적용. **문턱 무변경(측정만) — 변경은 사용자 결정.**
  · **주범 = L8 B 벤치. 12/12 기각.** 단독 기각이 있는 유일한 층(2셀), OOS 양수 셀 기각 5 로 최다. 누적 통과 **L1 5 → L2 3 → L3~L7 3 → L8 0**.
    4h 3셀(triple_bottom **OOS n=365 +1.59%** / equal_lows n=668 +0.97% / vol_awakening n=2,592 +0.19%)이 L1~L7·L9 전부 통과하고 **L8 하나로**
    떨어진다. 신호 이전 봉만 쓰는 인과 B 로 바꿔도 11/12 기각. 이 층은 '같은 코인·달 안 진입일 타이밍'을 재지 수익성을 재지 않는다 —
    9/06 에 내가 그렇게 기록해놓고 판정 기준에 넣었다. **v4 이후 어떤 실거래 셀도 통과할 수 없는 층이 판정에 있었다** — 사용자가 느낀
    '정답이 정해진 것 같다'의 구조적 원인. 차단이 아니라 내 설계 오류.
  · L1 게이트 v2 는 7/12 기각이고 **OOS 최강 engulfing|bull_btc(n=35 +6.56%)를 떨어뜨린다** — 레짐 매칭 k=n 베이스라인이 높고 n=111 로
    검정력 부족(9/05 '표본 부족 ≠ 엣지 없음' 그대로). L2 달력 홀드아웃 9/12 기각이나 fvg|bull_btc(OOS −1.26%) 등 옳은 기각 포함;
    **L6 국면 홀드아웃(4/12, 거짓음성 1)이 더 잘 교정돼 있다** — v3 가 옳은 수정이었다.
  · **내 의심 셋 중 맞은 건 하나.** Holm 은 m=12 에서 equal_lows 하나만 추가 탈락(과장). 소표본 4중 처벌은 1셀이고 그것도 옳은 기각(과장).
  · 옳은 기각도 있다: three_soldiers_4h|bull_altseason(전층 X, OOS −3.17%), engulfing|bear(OOS −4.25%).
  · **사용자 결정용 권고 순서**: ① L8 을 판정에서 빼 진단으로(통과 0→3, 전부 OOS 양수) ② 레짐 셀 L1 은 n<200 이면 INCONCLUSIVE
    ③ L2 를 L6 으로 대체. Holm·E·C3 는 유지 가능. 캐비앗: OOS 는 2025-01~ 20개월 bear 지배, engulfing|bull_btc OOS n=35 얇음.
  validate_tp_regime.py / test_tp_regime.py(20) / audit_guards.py / test_audit_guards.py(19) / tp_regime.yml / audit_guards.yml
- **확인 프레임 결정 ①②③ + v5 재판정 (2026-09-09, 사용자 결정 "1,2는 진행" → "3번도 진행, b벤치 영향 있는거 재테스트도 수행")**:
  registry `frame_default_2026_09_09` / `frame_v5_2026_09_09`(run 34327549849). **실거래 무변경(관찰 기간).**
  · **결정**: ① B 벤치(같은 코인·달·레짐 무작위)는 판정에서 빼고 진단으로 병기 ② 레짐 조건부 셀은 n<200 이고 train 게이트
    탈락 사유가 boot_p 뿐이면 REJECTED 대신 **INCONCLUSIVE**(통과 아님, SMALL_N=200 은 내 값) ③ 홀드아웃은 **국면 기준(frame_v3)이
    기본** — validate_revival 은 이미 v3, validate_engulf_tf 는 FRAME_DEFAULT="v3" 로 전환. 게이트 v2 문턱·C2b·C3·PIT·Holm·E·0.4% 스트레스 불변.
  · **재실행 범위 원칙**: 프레임 변경은 후보 전체에 적용하되 **재실행은 '바뀐 층 하나로만 탈락했던 셀'에 한정** — 나머지를 다시 돌리면
    결과를 보고 셀을 고르는 것이 된다. 범위 = guard_v4 14셀(v5) · pit_cohort 11셀(B 가 판정 기준이었던 두 번째이자 마지막 시험, `--rules v5`) ·
    engulf_tf 4h 롱(달력 홀드아웃 하나로 탈락, `--frame v3`). 익절 3판·청산 변형·tb_wide(승률+홀드아웃)·late_entry·exit_1w(단일 해)·
    ma180(이미 v3, C2b 탈락)은 대상 아님.
  · **v5 결과 — CONFIRMED 2 / INCONCLUSIVE 2 / SHADOW 5 / REJECTED 5** (v4 는 CONFIRMED 0):
    **triple_bottom_4h|ALL → CONFIRMED**(OOS n=365 +1.59% bp .000, 비용 후 양수) · **vol_awakening_4h|ALL → CONFIRMED**(OOS n=2593 +0.21%
    bp .000 — 건당 얇음, 슬롯 점유는 이 프레임 밖) · **engulfing|bull_btc → INCONCLUSIVE**(train n=76 boot_p .376 뿐, OOS n=35 **+6.56%** bp .002
    — 판정 불가로 남는 유일한 강한 OOS 셀) · engulfing_short|bull_altseason → INCONCLUSIVE(단 OOS −0.15% bp .112 라 규칙 2 없이도 OOS 탈락).
    **equal_lows_4h|ALL 은 SHADOW 유지 — train(2025 이전 n=445) 게이트 boot_p .907**: OOS n=668 +0.97% bp .000 이 강한데 train 에 엣지가
    없다 = 2025~26 bear 단일 국면 엣지(revival v3 의 bear INCONCLUSIVE 와 같은 그림). ALL 셀이라 규칙 2 미적용. **사전 확률 'CONFIRMED
    유력' 오답** — 감사 L1 은 전체 표본, v5 는 train 분할이라 같은 층이 아니었다. 1d 라우팅 나머지(fvg/double_bottom/three_soldiers bull)는
    OOS A 음수라 B 제거로 못 살린다(사전 확률대로). REJECTED 5 는 전부 A_full 사유로 v4 와 동일.
  · B(진단)는 CONFIRMED 두 셀에서 +1.23% / −0.45% 로 부호가 갈린다 — 월 안 타이밍 검정이 수익성과 독립임을 재확인.
  · 두 CONFIRMED 셀은 이미 배포 중(revival §7·§8)이라 배포 집합 불변. 관찰 종료(10-06) 보고에 v5 판정 열 병기.
  validate_guard_v5.py / test_guard_v5.py(20) / guard_v5.yml
  · **pit_cohort v5 재판정 (run 34329267674)**: CONFIRMED 0(사전 확률대로), static/PIT STABLE 8 / SHIFTED 3. engulfing|bull_btc 는 두 판 다
    INCONCLUSIVE(PIT OOS +6.82% bp .007), engulfing_short|altseason 은 PIT 에서 SHADOW(train 게이트 — PIT OOS A +1.52% bp .026 은 통과),
    fvg|bull_btc PIT REJECTED(승률) 그대로. **B 제거가 바꾼 건 라벨뿐** — 1d 라우팅 셀을 막는 건 OOS A(2025~ bear)와 train 검정력이다.
  · **engulf_tf 4h 롱 국면 홀드아웃 재판정 (run 34329267607)**: bull_btc / bull_altseason / bear **3셀 전부 REJECTED**. 핵심은 bull_btc —
    n=561 +1.11% Holm .027 통과 · E 2/3 통과 · **국면 홀드아웃 n=317 +1.36% 통과(달력 판 −0.21% 가 뒤집혔다)** · 마찰 후 +0.71% 인데
    **train(n=244) 자체 게이트에서 탈락(사유 boot_p .156 하나, 재실행 34331332635 병기)**. 홀드아웃 반대는 해소됐고 남은 문제는 4h 이력이 bull_btc 에피소드 하나(2023-24)에 몰려 train 이
    얇다는 것(국면 홀드아웃이 표본 57% 를 삼킴). altseason 은 표본 전부가 홀드아웃(train 0)이고 boot_p .075 라 성능 우선 규칙으로 REJECTED
    (사전 확률 'INCONCLUSIVE' 는 규칙 순서를 놓침). bear 는 −0.12%. 재시험 조건: 4h 이력이 bull_btc 에피소드 3개 이상을 덮을 때. 배포 근거 없음.
    1차 출력이 train 탈락 사유를 안 찍어 병기 재실행(판정 동일). validate_engulf_tf.py(FRAME_DEFAULT=v3, judge_v3) / validate_pit_cohort.py(--rules v5)
- **사용자 강제 실행 — tp1_engulfing_1h, $30 (2026-09-09, 사용자 지시 "그냥 30달러만 강제 진행해볼수 있어? 지금 btc 들어가있는거 청산하고")**:
  registry `tp1_engulfing_1h`(status forced_live_user) / universe `adopted_1h_patterns`. **검증 미통과 규칙의 실거래 — 자율 반영 조항 밖, 사용자 결정 기록.**
  · 규칙: engulfing 1h 롱(디텍터 인자 없음, 1d 배포 신호 집합 불변) · 코호트 top20 · 레짐 무관 · 닫힌 봉 탐지 · **익절 +1% / 손절 −8%
    OKX OCO 브래킷**(exit_spec type `pct_barrier`, 2000봉 시간청산) · **$30 증거금 고정 · 3x · 한 번에 1포지션**(registry `live_cap`).
    사전에 물어 확정한 사양(BTC 는 앱에서 직접 청산 / 1%·8%·3x / engulfing 1h top20).
  · 기대값: tp_1h 실측 승률 88.00%(손익분기 91.11%), 건당 −0.28% ≈ 왕복 수수료 — 명목 $90 기준 약 −$0.25/건, 월 $5~10 소진이 기본값.
    관찰 목적은 실거래 승률·체결이 백테스트와 맞는지. **진입 30건 또는 10-06 에 대조 보고**, 정지는 사용자 결정.
  · 구현: `exit_barriers.py`(스케줄러·체결엔진 공용 배리어 산식 — 종전 ±k×ATR 인라인 두 벌을 한 곳으로) · `paper_executor.LIVE_CAPS`
    (고정 증거금·레버리지, risk_based_size·변동성 타겟팅·레짐 오버레이 우회, **MAX_LIVE_POS 슬롯 면제 + 자기 max_open**, 같은 종목·방향
    중복 방어 유지) · `barriers_of` 가 pct 배리어를 대칭 복원하지 않고 규격(+1%)으로 재구성(positions.target 컬럼 부재 대비) ·
    scheduler 1h adopted 에 `cohort` 적용 + exit_spec 패턴은 ts 있는 detlib 로더. cascade 배리어 수치·1d/4h 경로·사이징 상수 불변(test 고정).
  · **한계**: OKX 계약 단위(BTC 0.01·ETH 0.1)가 명목 $90 를 넘는 종목은 qty_below_lot_min 으로 자동 스킵 — 사실상 알트만 체결.
    positions 스키마 패치 미실행 시 entry_ts 유실 → 엔진 시간청산 보류(OCO 는 유효), cascade 와 같은 갭.
  · test_tp1_live.py(33) — eval_I(pct) 가 tp_1h 검증 프레임(crossings/_resolve)과 청산 봉·사유·수익률 일치 120/120.
  · **독립 프로젝트 + 복리 (2026-09-09 저녁, 사용자 지시 "중복으로 말고 계좌 내 1개 프로젝트로만 별도 관리 … 30+1퍼센트 복리로 계속")**:
    첫 신호(12:00Z LTC)가 메인 전략의 LTC 롱 때문에 중복 방어로 스킵된 것을 보고 내린 결정.
    · **복리 포트** `paper_executor.cap_margin`: 증거금 = 30 × Π(1 + ret×3) — 이 패턴의 방식D 청산 거래 전부. 익절 1건(+1% − 0.2%
      수수료 = +0.8%)×3x → +2.4%(30 → 30.72 → 31.46 …), 손절(−8.2%)×3x → −24.6%. 충전 없음, $10 미만이면 주문 안 냄(충전은 사용자).
      주문 실패 시 페이퍼 행을 만들지 않는다(DB trades 에 live_mode 컬럼이 없어 포트 계산이 장부 행을 그대로 읽기 때문).
    · **메인과 독립** `entry_blocked`/`dir_key_sets`: cap 신호는 메인 행이 같은 종목·방향을 들어도 진입(자기 max_open=1 만), 메인 신호는
      거래소 포지션이 cap 행만으로 설명되면 막지 않는다(장부에 없는 실포지션 방어는 유지). 같은 종목을 나눠 들면 OKX(net 모드)에서
      포지션이 합쳐지므로 **청산은 자기 계약 수만**(`close_qty_for` → `exchange.close_swap_position(qty=)`, 실포지션까지로 클램프).
    · **OCO 집행 확인** `settle_by_algo` + `exchange.algo_state`: 배리어 행은 매 틱 자기 algo 상태를 조회해 `effective` 면 그 체결가로 D
      기록(봉·entry_ts 무관). 이유 둘 — 나눠 든 종목은 포지션이 안 사라져 청산 이력(reconcile)으로 못 잡고, positions.entry_ts 컬럼이
      없어 eval_I 가 보류되면 max_open 이 영영 안 풀린다. D 청산 시장가 전에도 algo 가 effective 면 주문을 안 낸다(메인 몫 이중 청산 방지),
      조회 실패면 보류·재시도. **2026-10-29 정정: 체결가 기록 쪽은 그날까지 한 번도 작동하지 않았다** — 시장가 OCO 의 OKX 이력은
      actualPx 가 빈 문자열이라 actual_px 가 늘 None 이었다(아래 AI 엘리엇 15분 시험 '결함 발견·수정'). 'effective 면 시장가 재주문
      안 함' 가드는 state 만 보므로 그동안도 작동했다.
    · 같은 날 재진입: 중복 키가 봉 ts 라 청산 뒤 다음 봉 신호면 바로 진입. 메인 배포 집합·사이징·슬롯 불변(test_executor_safety).
  · **손절 바닥 $70 (2026-09-19 같은 날 재지시 "손절 금액이 70달러 미만이면 다시 70으로 리셋, 70달러 위면 그냥 유지")**:
    registry `live_cap.loss_floor` **true**, `reset_on_loss` false. `paper_executor.cap_margin` 규칙 —
    익절·손절 모두 곱셈 누적(포트 × (1+ret×3))하되, **손절로 포트가 $70 아래로 떨어지면 $70 으로 올린다.**
    위에서 깎인 손실은 그대로 유지(예: $84.60 −1% → $82.06 유지 / $84.60 −8.2% → $63.79 → **$70**).
    · 몇 시간 전의 '리셋 제거'(reset_on_loss false 만, 손실 전부 이어받기)는 이 지시로 **철회** — 그 판이라면
      AAVE 손절로 $63.67 이 됐을 것. 바닥 규칙에선 AAVE(76.70×0.7546=57.88<70)가 $70 으로 올라가 종전 리셋과 같은
      결과 → 현 포트 **약 $77.00 유지**(승4 누적배수 1.100). 다음 tp1 `cap_margin` 로그로 확인.
    · 세 규칙이 코드에 공존한다 — `reset_on_loss`(무조건 $70) / 순수 복리(둘 다 false) / **`loss_floor`(현행)**.
      `loss_floor` 와 `reset_on_loss` 가 갈리는 건 포트가 $70 위에서 작은 손실을 맞을 때뿐(익절 +1%/손절 −8% 배리어라
      실제로는 손절 = −8.2%×3 = −24.6% 이고, 포트가 $70×1/0.754 = **$92.8 을 넘어야** 손절 뒤에도 $70 위에 남는다 —
      익절 12연승이 필요). 즉 당분간 바닥 규칙은 종전 리셋과 사실상 같은 값을 낸다.
    · test_tp1_live §7 — 실측 AAVE 재현 → $70 · 큰 포트 −1% 유지 · 큰 포트 손절 → $70 · 세 모드 분기 · 순서 무관.
  · **손절 컷 스윕 사전 등록 (2026-09-19, 사용자 질문 "1년 동안 이 3배 레버리지 기준으로 손절컷을 8%로 잡는데 최대이익을
    달성할수 있는 손절컷 맞는지")**: validate_tp1_stop.py / test_tp1_stop.py(23) / tp1_stop.yml. **DEPLOY_ON_PASS=False — 손절 변경은
    사용자 결정.** 익절 1%·3x·순차 1포지션·바닥 $70·top20(30봉 거래대금)·engulfing 1h 인자 없음 — 실거래 규칙 그대로 두고 **손절 %만
    {1,2,3,4,5,6,7,8,10,12,15,20}% 스윕**. 판정량은 계좌 손익 $(Σ 증거금×ret×3, 1년 1h 데이터) 이고 8% 대비 차이·전후반 부호·
    손절 수·포트 최종값을 병기. 배리어 판정은 tp_1h 와 같이 신호 다음 봉부터, 같은 봉 동률은 손절 우선(보수). 포트 스텝은
    `pe.cap_margin` 과 12스텝 일치를 테스트가 고정. **이 환경은 OKX 시세 차단이라 러너에서 실행**(push 가 워크플로를 깨운다).
    사전 확률(결과 전): tp_1h 격자가 손절 4% 최악·20% 까지 개선·무손절 악화였고 승률 88% < 손익분기 91% 라 **전 셀 음수** 유력 —
    '최대이익' 이 아니라 '최소손실' 손절을 찾는 판이 될 가능성이 높다. 결과는 아래 항목에 기록.
    · **결과 (run 35439231280) — 24셀 전부 음수, 8% 유지(변경 근거 없음)**: registry `tp1_stop_prereg_2026_09_19`.
      top20(신호 2,204 → 순차 체결 126~694) 계좌손익 $: 1% −367 / 2% −255 / 3% −258 / 4% −202 / 5% −171 / 6% −129 / **7% −81** /
      **8%(현행) −149** / 10% −93 / **12% −80(최소손실)** / 15% −102 / 20% −243. 승률은 전 셀 손익분기 아래(8%: 89.2% vs 91.1%).
      · **8% 는 top20 에서 최소손실이 아니지만(12% 대비 −$69) 격자가 비단조** — 7% 와 12% 가 같은 값이고 그 사이 8% 가 골이다.
        손절 30건 안팎이 결과를 정하는 표본이라 잡음이고, **all 80 코호트에서는 8% 가 최소손실**(−169)이며 12% 는 −267 로
        더 나쁘다. 코호트를 바꾸면 순위가 뒤집히므로 손절을 옮길 근거가 없다.
      · 넓은 손절(10~20%)의 후반 양수(+28~+112)는 2026-03~09 한 구간이고 전반이 더 깊은 음수 — 단일 구간 의존(켜지 않는 원칙).
      · **포트 최종값(12% $203·15% $234)은 계좌 손익이 아니다** — 바닥 규칙이 손절 손실을 계좌로 흡수하고 포트는 $70 으로 돌아가
        승만 복리로 쌓이기 때문. 판정량은 계좌 손익 $ 하나.
      · 사전 확률 적중(전 셀 음수). tp_1h/tp_regime 의 '이 규칙은 어느 배리어에서도 수수료를 못 넘는다' 재확인. **실거래 무변경.**
      · 한계: 정적 top20 · 봉 안 순서 미관측(동률 손절 우선 = 보수 하한) · 신호봉 종가 진입 가정 · 1년 단일 bear 창.
  · **익절 × 손절 2차원 격자 사전 등록 (2026-09-21, 사용자 질문 "익절을 2%로 올리면 손익분기가" → 지시 "익절 축 추가해서 1h로 돌려줘")**:
    validate_tp1_grid.py / test_tp1_grid.py(39) / tp1_grid.yml / registry `tp1_grid_prereg_2026_09_21`. **DEPLOY_ON_PASS=False.**
    · **먼저 답한 계산**: 손익분기 =(SL+수수료)/(TP+SL) 이라 익절 1%→2% 면 **91.11%→82.00%**. 그러나
      랜덤워크 도달률도 88.89%→80.00% 로 같이 내려가 **필요 리프트는 2.22%p→2.00%p** 로 거의 안 변한다.
    · **폐형**: `EV = −δ × (TP+SL) − 수수료` (δ = 랜덤워크 대비 실측 승률 부족분). **수수료 항이 TP 와 무관하게
      고정**이라, δ 가 일정하면 익절을 넓혀도 건당은 오히려 미세하게 나빠진다(−0.280/−0.289/−0.298%).
      → **이 판의 실제 질문은 δ(TP) 가 변하는가 하나**이고 그건 계산이 아니라 측정이다.
    · **구멍**: tp_1h 격자는 전부 익절 1%(T1S3/T1S8/T1S20/T1SX)였고 익절 2%·3% 는 1d 판(tp_small)에만 있었는데
      그건 봉 안 동률 오염이 심했다 — **1h 에서 익절 축을 잰 적이 없다.**
    · 동결: 익절 {1,1.5,2,2.5,3}% × 손절 {1,2,3,4,5,6,7,8,10,12,15,20}% = **60셀** · top20 주 판정/all 진단 ·
      1h 365일 · 나머지 규칙(3x·순차 1포지션·바닥 $70·동률 손절 우선·2000봉)은 어제 판과 동일 ·
      **랜덤 진입 베이스라인 3000건(시드 고정)** 으로 δ 직접 측정 · 판정량은 계좌 손익 $.
    · **방법**: 60셀이라 신호당 전방 스캔 1회로 전 임계값 최초 도달 봉을 구하는 최적화(`first_hits`/`resolve_hits`,
      임계값 오름차순 포인터 1개 + import 시 assert). **test_tp1_grid 가 합성 7,200셀 + 극단 경로 6종에서
      어제 판 `validate_tp1_stop.resolve` 와 완전 일치를 고정** — 어긋나면 수치 전부가 무의미하므로 이게 근간.
    · 사전 확률(공개): 위 폐형과 δ=0.89%p 대입값을 **실행 전 대화에서 이미 계산해 보고했다**(눈 감은 예측 아님).
      그 가정대로면 60셀 전부 음수. 단 계좌 손익은 건당×거래수라 순위가 뒤집힐 수 있어 예측하지 않는다.
    · **결과 (run 35562250210) — 120셀 중 양수 2셀뿐, 익절 1% 유지(변경 없음)**: registry `tp1_grid_prereg_2026_09_21`.
      top20 신호 2,195(순차 체결 116~288) / all 7,933.
      · **(b) 질문 직답 — 익절 2% 는 더 나쁘다.** top20 2%/8% **$-169.23** vs 현행 1%/8% **$-125.96**(−$43.27) ·
        all $-308.00 vs $-141.72(−$166.28). 두 코호트 동부호. 손익분기가 91.11%→82.00% 로 9%p 내려가지만
        **실측 승률이 89.58%→77.59% 로 12%p 더 내려간다** — 분기점까지 부족분이 −1.53%p → −4.41%p 로 오히려 벌어진다.
      · **(c) δ 는 익절에 따라 거의 안 변한다 — 폐형 전제 적중.** 익절별 평균 δ(%p) top20 +2.97/+3.13/+3.11/+2.92/+2.63,
        all +1.25/+1.73/+1.52/+1.70/+1.55. 단조도 아니고 넓힌다고 줄지 않는다.
      · **새 정보 — 무너지는 건 δ 가 아니라 패턴 엣지다.** 패턴 승률 − 랜덤 승률(top20 손절8%): 익절 1.0% **+3.35%p** /
        1.5% +0.77 / 2.0% +0.55 / 2.5% **−1.36** / 3.0% −1.10 (all 도 +1.74/−0.75/−4.19/−3.88/−1.49 로 같은 모양).
        **engulfing 1h 신호는 좁고 빠른 반등이지 지속 상승이 아니다** — 익절을 넓히면 그 엣지를 못 받고 랜덤보다 나빠진다.
        폐형은 맞았고 틀린 가정은 'δ 일정' 이 아니라 **'패턴 부족분 일정'** 이었다(EV 식 대입 −0.14/−0.44% vs 실측 −0.11/−0.40%).
      · **현행 1% 가 익절 축에서 최선이고 분기점에 가장 가깝다** — 실측 89.58% 는 **이론 도달률 88.89% 보다 높다**
        (패턴이 랜덤워크를 이긴다). 남은 음수 **건당 −0.11%** 는 사실상 왕복 수수료 0.2% 다. 넓힐수록 −0.38/−0.40/−0.58/−0.55%.
      · (a) 계좌손익 최대 셀 top20 1.5%/12% **$+1.63** · all 1.5%/15% **$+29.15** — 코호트마다 다른 셀이고
        **전후반 둘 다 양수인 셀은 0**. 사후에 고르지 않는다.
      · 사전 확률: '전 셀 음수'·'건당은 넓을수록 나쁘다'·'δ 일정' 적중. **'보유가 길어 거래가 줄어 총손실도 줄 수 있다' 는
        안 맞았다** — n 288→116 으로 줄어도 건당 악화가 앞선다(보유 21.3→65.6h).
      · 손절 8% 슬라이스 **동률 0.0%** — 넓은 손절에서는 봉 안 순서 오염이 없다(좁은 손절 셀은 여전히 보수 하한).
      · 한계: 정적 top20 · 1h 365일 단일 bear 창 · 신호봉 종가 진입 가정 · 순차 1포지션이라 신호 대부분을 버린다.
      **익절·손절 변경 없음(1%/8% 유지), 실거래 무변경.**
  · **max_open 2·3 + 수익 중 교체 규칙 사전 등록 (2026-09-21, 사용자 지시 "맥스오픈 2,3 로 올리면 어떻게 되는지
    테스트" / "tp1 진행중일때 다른 신호 뜰경우 수익 구간 중이면 바로 익절 날리고 새로운 신호로 교체하면 어떻게 되는지 테스트")**:
    validate_tp1_slots.py / test_tp1_slots.py(40) / tp1_slots.yml / registry `tp1_slots_prereg_2026_09_21`. **DEPLOY_ON_PASS=False.**
    · **계기 — 실측**: fast 로그 100틱(9/17 02:03Z~9/21 05:03Z, 4.1일) 전수. tp1 **신호 13건 중 10건이 max_open=1 캡에
      막혀 스킵**(체결 3건 = **0.73/일**, 신호 3.2/일). 어제 격자의 순차 체결 288건/년 = 0.79/일과 일치 — 체결 빈도는
      검증값대로 나오고 있고, **막히는 신호 77% 는 한 번도 측정된 적이 없다.**
    · **중요한 모델링 사실**: `cap_margin` 은 슬롯 수로 증거금을 나누지 않는다 — 진입마다 **포트 전액**이다.
      따라서 max_open=N 은 곧 **최대 노출 N 배**이고, 건당이 음수인 규칙에서 '슬롯 2·3 이 더 잃는다'는 거의 자명하다.
      그 자명함을 걷어내려고 **노출 정합 arm(split, 증거금 = 포트/N)** 을 병기한다 — 남는 잔차가 '막힌 신호의 질'이다.
    · 동결: 익절 1%·손절 8%·3x·포트 바닥 $70·top20·같은 종목 중복 금지 전부 실거래 그대로. arm = max_open {1,2,3}
      주판정 + {4,6,8} 진단 × 교체문턱 {없음, **0.0%**} 주판정 + {0.2%, 0.5%} 진단 × {full, split} = **48셀**.
      판정량은 계좌 손익 $.
    · **교체 규칙 정의**: 슬롯이 찬 상태에서 새 신호 → 열린 포지션 중 그 시각 종가 기준 **총수익**이 문턱 초과면
      **가장 수익 큰 것**을 그 종가에 청산(수수료 차감)하고 교체. 이번 틱 진입분은 대상 아님.
    · **사전 확률(결과 전)**: full 에서 슬롯 2·3 은 1 보다 나쁠 것. **교체 규칙도 나쁠 것** — 기전 둘: (a) 이기는
      포지션만 잘라 '승자를 짧게·패자를 길게' (b) 문턱 0% 는 총수익 0~0.2% 구간에서 **순손실을 확정**한다
      (왕복 수수료 0.2%) — 대표님 표현의 '익절'이 실제로는 익절이 아닌 구간이 있다. 반대 방향 여지는 회전율뿐.
      크기·순위는 예측하지 않는다.
    · **기준선 동치가 근간** — 현행 셀 (1,없음,full)이 어제 판 `validate_tp1_stop.simulate(sl=0.08)` 과 거래·손익·
      스킵 수까지 완전히 같아야 한다(test §1 난수 40판 고정). 상수·resolve·pot_next 는 어제 판을 그대로 import.
    · **실데이터 스모크 없음** — 이 환경은 OKX 가 막혀 있고 로컬 부분 실행은 결과를 미리 보게 된다(yyy_cross 전례).
    · **결과 (run 35565593363) — 96셀(48×2코호트) 양수 0. max_open 1 · 교체 없음 유지, 실거래 무변경**:
      registry `tp1_slots_prereg_2026_09_21`. top20 신호 2,195 / all 7,933.
      · **(a) 슬롯 2·3 은 명확히 나쁘다.** top20 계좌손익 $: 1(현행) **−126** / 2 **−396** / 3 **−824** / 4 −1,322 / 6 −2,801 /
        8 −4,973. **노출 정합(split)으로도 여전히 나쁨** — −126 / −198 / −275. '증거금이 N 배라서' 만이 아니다.
      · **(c) 새 정보 — 막히던 신호 77% 는 들어오는 신호보다 나쁘다.** 건당이 슬롯 수에 **단조 감소**한다:
        top20 **−0.11%**(슬롯1) → −0.18 → −0.22 → −0.23 → −0.27 → **−0.29%**(슬롯8), 승률 89.58% → 87.81%
        (all 도 −0.13 → −0.30% 로 동형). 기전 추정: 신호가 **버스트로 몰리는 시각**(시장 전체 급락)의 결과가 나쁜데
        슬롯이 많을수록 그 버스트를 통째로 받는다(시간가중 동시보유 0.70 → 3.47). **슬롯 1 이 사실상 '버스트 필터'로
        작동하고 있었다.**
      · **(b) 교체 규칙도 나쁘다** — top20 $−137 vs −126, 승률 89.58%→**83.84%** / all $−255 vs −142, 승률 89.38%→**80.19%**.
        두 코호트 동부호.
      · **사전 확률에 적은 기전 둘이 그대로 관측됐다**: ① **승자만 잘린다** — 익절 258→216(−42)인데 손절은 29→28 로 불변.
        +0.8% 갈 거래를 **+0.12%**(교체 건당 실측)에 끊는다. ② **문턱 0% 는 순손실을 확정한다** — 297거래 249승인데
        익절이 216건이니 교체 52건 중 **33승 19패**. 총수익 0~0.2% 구간이 왕복 수수료에 잡힌 것으로, '익절'이 익절이
        아닌 구간이 **실제로 19건** 있었다. 회전은 빨라졌으나(all 보유 23.9→17.9h) 보상 못 함.
      · **진단 문턱 0.2%(순수익 0)는 top20 슬롯1 에서 $−89.75 로 격자 최대**(승률 90.72%, 건당 −0.08%)이나 **채택 후보 아님** —
        진단 셀이고, **all 코호트에서 부호가 뒤집히며**(−185 vs 현행 −142), 전후반 둘 다 양수가 아니고, 여전히 음수다. 사후 선택 안 함.
      · **기준선 동치 러너 확인** — 현행 셀 $−126.12 · 건당 −0.11% · n=288 이 어제 격자의 같은 셀($−125.96 · −0.11% · n=288)과
        일치($0.16 차는 1h 봉 1개 차).
      · 사전 확률 **전부 적중**(슬롯 열세 · 교체 열세 · 기전 ①② · split 잔차 = 신호 질). 크기·순위는 예측하지 않았다.
      · 한계: 정적 top20 · 1h 365일 단일 bear 창 · 같은 봉 신호 순서는 입력순 · 실거래에서 슬롯 2·3 은 증거금($81×N vs free $243)도 별도 제약.
      **max_open·교체 규칙 변경 없음(1 · 교체 없음 유지), 실거래 무변경.**
  · **BTC 제외 (2026-09-22, 사용자 지시 "tp1 비트 포지션 내가 방금 수동 청산했어. 당분간 tp1 은 비트 제외하고
    내가 말할 때까지 다른 나머지걸로만")**: registry `tp1_engulfing_1h.symbol_exclusion_2026_09_22`.
    universe.json 의 tp1 항목에 `exclude: ["BTC"]`, scheduler `_cohort_symbols(rule, base, exclude)` 가
    **코호트를 적용한 뒤** 그 심볼을 뺀다.
    · **코호트 뒤에 빼는 이유** — 순위 계산에서 BTC 를 빼면 21위가 올라와 'top20' 의 뜻이 달라진다.
      결과에서만 제외하면 나머지 19종목은 종전과 완전히 같다(test §8 이 top3 예시로 고정).
    · **`exclude` 는 선택 필드 — 없는 항목은 한 줄도 안 바뀐다**: cascade_fade_long_1h · 4h adopted 3종 ·
      1d adopted 전부 불변(test_tp1_live §8 · test_adopted_regimes 가 '현 배포 항목에 exclude 없음' 고정).
      사이징·배리어·슬롯·중복 방어·청산 규칙 전부 불변.
    · **수동 청산은 엔진 조치 불필요** — 다음 fast 틱에서 reconcile 이 포지션 소멸을 보고 D 청산을 기록하고,
      `ensure_stop_orders` 고아 취소가 남은 OCO algo 를 지운다(reduceOnly 라 그 사이에도 신규 진입 위험 없음).
      사유는 `exit_reason_of` 가 체결가를 배리어와 대조해 **'OKX청산'**(수동·외부)으로 붙인다 — 손절로 안 센다.
    · **단 복리 포트에는 들어간다** — `cap_margin` 이 이 패턴의 D 청산 거래 전부를 곱하기 때문(바닥 $70 불변).
      규칙이 낸 결과가 아니므로 **10/06 대조 보고에서 이 1건은 따로 표시**하고 승률·건당 집계에서 구분한다.
    · 되돌리기: universe.json tp1 항목의 `exclude` 삭제 — **사용자 지시가 있을 때만.**
    · **해제 (2026-09-30, 사용자 지시 "Tp1 다시 비트코인도 포함시키게 변경해줘")** — `exclude` 삭제.
      BTC 가 top20 에 들면 다시 tp1 진입 대상. exclude 메커니즘(선택 필드)은 코드에 남고 현재 쓰는 항목은 없다.
      그 외 실거래 무변경. 9/22 수동 청산 1건 별도 표시 방침은 유지.
  · **시작 증거금 $30 → $70 (2026-09-10, 사용자 지시 "증거금 367.46 USDT 추가입금했어 … 기본 포지션 스타트 금액 70으로 상향")**:
    registry `live_cap.margin_usd/start_margin` 70. 포트 = 70 × Π(1+ret×3), 손절 시 $70 리셋(익절 1건 70 → 71.68 → 73.40 …).
    명목 $210(3x). 규칙·경로 무변경, 금액만.
    포트는 거래 이력에서 매 실행 재계산하므로 상향 전 거래가 있어도 새 시작값 70 에 곱해진다.
    · **정정 (2026-09-21) — 'ETH·BTC 는 계약 단위 때문에 스킵' 은 틀렸다.** 둘 다 실제로 진입했다:
      ETH 9/18 14:03Z 증거금 $75.19 → 명목 **$225.57** · BTC 9/21 01:03Z $80.74 → **$242.22**.
      `qty_below_lot_min` 은 계약 수 기준(`contractSize` 환산 후 `limits.amount.min`)이라 BTC/ETH 무기한의
      최소 계약이 이 명목가 안에 들어온다. **fast 로그 100틱(4.1일) 전수에서 lot·잔고 스킵 0건.**
  · **시작 증거금 $70 vs $500 비교 (2026-09-21, 사용자 질문)**: **시뮬은 시작 증거금에 완전 선형이다** —
    `pot = max(pot×(1+ret×3), start)` 와 `계좌손익 = Σ 증거금×ret×3` 이 둘 다 start 에 1차 동차라, 합성
    데이터 3 arm 에서 배수가 **7.142857(=500/70) 정확히 일치**하고 거래 집합·승률·건당이 완전히 같다.
    즉 $500 판은 $70 판 수치에 7.14 를 곱한 것이고 **새 정보가 없다**(러너 재실행 불필요).
    · top20 1년: 계좌손익 **−$126 → −$901** · 실현 MDD −$179 → −$1,278 · 포트 최종 $101 → $724.
      거래 288건·승률 89.58%·건당 −0.11%·보유 21.3h 는 **양쪽 동일**.
    · **척도 불변 표현**: 이 규칙은 **1년에 시작 증거금의 약 1.8배**를 계좌에서 태운다(top20 126/70 = 1.80,
      all 142/70 = 2.03). 바닥 규칙이 손절 뒤 포트를 start 로 되돌리므로 **손실이 시작 증거금을 넘을 수 있다** —
      시작금을 키워도 비율은 그대로다.
    · **선형성을 깰 수 있는 경로 둘, 둘 다 지금은 비활성**: ① lot 최소 — 위 정정대로 0건 ② 최소주문 $10 —
      바닥이 $70 이라 닿지 않는다. 실거래에서 유일하게 다른 것은 **가용잔고**다: `place_swap_entry` 는 free 가
      모자라면 스킵이 아니라 **free×0.9 로 축소**하므로(exchange.py:456), 현 계좌(free 약 $243)에서 $500 은
      그대로 안 나가고 약 $219 로 줄어든다 — **$500 시작은 현 계좌에서 실행 불가**(충전 또는 메인 포지션 감소 선결).
- **무기한 펀딩비·OI 일별 적재 시작 (2026-09-08, 사용자 지시)**: registry `perp_accrual_2026_09_08`.
  perp_accrual.py / supabase_schema_perp.sql / test_perp_accrual.py(27건). **적재 전용 — 매매 코드는 이 테이블을 읽지 않는다.**
  · **왜 급한가**: 펀딩 이력은 OKX 가 약 3개월만 준다. **종목별 OI 는 스냅샷뿐 이력이 아예 없어** 지금 안 쌓으면 영구 손실이다
    (통화 단위 rubik 일별만 180일 백필 가능).
  · **호출이 싸다(실측)**: `funding-rate?instId=ANY` **1회로 458종목 전부**, `open-interest?instType=SWAP` 1회로 스냅샷 전부 —
    느린틱마다 2회·**1.1초**. 백필(종목별 160회·**약 64초**)은 oncefull 에서만, 상한 240초.
  · **[7] daily_summary 이후로 옮겼다** — 종전 funding_accrual 은 [2.5](주문 앞)에 있어 무거워지면 진입이 늦어진다.
    적재는 늦어도 되지만 주문은 아니다.
  · **두 OI 를 섞지 않는다**: `oi_snap_*`(그 종목 USDT 무기한 스냅샷·이력 없음) vs `oi_day_*`(rubik 통화 일별 = 해당 통화
    **모든 계약** 합산). 펀딩도 `funding_rate`(정산 평균)·`funding_n` vs `funding_snap`(현재기간 예상)로 구분.
  · **업서트 3분할** — 스냅샷/펀딩백필/OI백필을 컬럼이 겹치지 않게 따로 보낸다. 한 번에 섞으면 PostgREST 가 payload 키
    합집합으로 컬럼을 잡아 빠진 값이 NULL 로 덮인다.
  · **스모크에서 잡은 버그**: `_sym` 이 `[:-11]` 하드코딩이라(접미사는 10자) **'ETHW-USDT-SWAP' 이 'ETH' 로 잡혀 다른 종목
    데이터가 섞였다.** 80종목 중 5개만 매칭되던 게 단서. `len(SWAP_SUFFIX)` 로 교정 → 80/80.
  · **첫 실행(12:00Z) 적재 실패 — GRANT 누락**: `permission denied for table perp_daily` (42501).
    **RLS 정책이 아니라 테이블 권한 문제** — RLS 위반이면 'new row violates row-level security policy' 가 나온다.
    같은 실행에서 daily_summary UPSERT 는 성공했으므로 키·연결은 정상. 해결은 `supabase_grant_perp.sql`
    (`grant ... to service_role`) 1회. **'service_role 이 RLS 를 우회하니 그대로 된다'던 내 설명은 반쪽**이었다 —
    우회는 정책 평가를 건너뛸 뿐, 테이블 GRANT 가 없으면 여전히 막힌다.
  · **GRANT 실행 완료 (2026-09-09 사용자, SQL Editor)** — 그 전까지 9/08 12:00Z·16:00Z·20:00Z·9/09 00:00Z
    네 틱 모두 `permission denied` 로 적재 0 이었다(로그로 확인). 사용자가 **테이블 생성 SQL 은 9/08 오전에
    이미 실행**했고, GRANT 는 그 뒤 12:38 에 생긴 별개 파일이라 실행 전이었던 것 — 두 SQL 을 하나로
    합쳐두지 않은 내 구성 탓이다. **다음에 스키마 SQL 을 낼 때는 GRANT 를 같은 파일에 넣는다.**
  · **선결 해소 (2026-09-08 사용자 실행 완료)**: perp_daily·funding_daily 생성됨. RLS 를 켜도 적재는 그대로 —
    `supabase_client.get_client()` 기본이 role='service' 이고 service_role 은 RLS 를 우회한다(키가 잘못 꽂히면
    get_client 가 즉시 에러 → 조용한 실패 없음). 2026-09-04 의 supabase_schema_funding.sql 은 끝내 실행되지 않아
    나흘간 적재가 0이었는데, 새 SQL 이 그것까지 함께 만들어 해소했다.
- **스테이블코인 신호 소스 교체 — CoinGecko → DefiLlama (2026-09-08, 사용자 승인)**: registry
  `stablecoin_source_swap_2026_09_08`. CoinGecko `/coins/{id}/market_chart` 가 무료 티어에서 막혀 매 실행
  `7d=None%` 로 찍히고 있었다 — **신호가 사실상 죽어 있었다**. DefiLlama `stablecoincharts` 는 키 없이 열리고
  이력 3,206일. **정의·문턱 불변**(USDT·USDC 7일 시총 변화율 평균, ±3%), 출처만 교체. 실호출 +0.584%
  (USDT +0.049 / USDC +1.119). **표시 전용이라 매매 무영향** — 다만 집계 공급의 7일 변화는 ±3% 를 거의 못 넘어
  대부분 neutral 로 읽힌다. 이번 교체의 값은 판정이 아니라 **수치가 기록되기 시작한다는 것**(향후 연구용 축적).
  test_onchain_stable.py 15건이 파싱·문턱·폴백과 '매매 경로가 이 신호를 안 읽는다'를 고정.
- **멀티 TF 확증**: 1d 신호 → 4h 최근 3봉 확증. 비확증 시 **페이퍼** size 50% 축소
  (실주문에는 미적용 — 2026-09-03 확인. 확증 판정은 형성 중인 4h 봉 포함)
- **RS 필터 폐기** (2026-07-08): 상대강도(relative_strength.py)는 rs_score 계산·표시만.
  당초 롱 rs<0.2 ×0.5 필터를 채택했으나, 레짐 통제 검증(backtest_rs_controlled.py)에서
  rs 순진 엣지(+2.76%p)가 시장 레짐(avg_cap)의 교란으로 판명 — 통제 후 cap구간 우위 1/3,
  Welch p=0.38로 독립 엣지 소멸 → 필터·앙상블 정렬에서 제거(자유도 감소). rs/cap은 표시 전용.
- **시장 비대칭(avg_cap) 레짐 사이징** (2026-07-08 채택): 유니버스 평균 cap_score.
  complacent(avg_cap>0) → 신규 롱 ×0.6(축소만, backtest_regime_capture.py). 사이징에
  쓰는 유일한 시장신호. 레짐정의(bull/bear) 불변 — 오버레이 계층이라 게이트 동결 유지
- **상승/하락 비대칭(cap_score) 기각** (2026-07-08): up/down capture 비대칭 지표.
  백테스트에서 반전패턴 눌림목매수엔 역효과(bleeder가 더 과매도→반등커서 방식D
  수익↑) — cap>0 롱 +7.87% vs cap<0 +11.47%. **필터 미채택, 진단 표시만**
  (relative_strength.compute_capture, backtest_capture.py)
- 페이퍼테스트: 진행 중 (A +6.59%, D +3.13%, 13건 — 표본 부족, 판단 유보)
- **레짐 전환 청산이 꺼진 채 돌던 연구 2건 — 결함 발견·수정 (2026-09-21)**: registry
  `regime_exit_off_defect_2026_09_21`. ⑤ 프레임을 세우다 발견. `method_t.outcome_d` 는 방식D 의
  **레짐 전환 청산**을 `REGMAP.get(date) not in (None, entry_reg)` 로 판정하는데, 모듈 기본값이
  `REGMAP = {}` 이라 호출자가 안 채우면 `.get()` 이 항상 None → **조건이 항상 False → 레짐 전환
  청산이 통째로 사라진다.** 예외가 아니라 조용한 무력화다.
  · **실증**: 합성 40봉·5봉째 진입·8봉째 레짐 전환에서 빈 맵이면 `maxhold`(30봉), 채우면
    `regime_switch`(3봉). 같은 신호가 전혀 다른 거래가 된다.
  · **영향받은 것 둘**: **sizing_vol.py**(2026-09-04 변동성 타겟팅 **채택** 연구 + 레버리지·위험
    격자 + MAX_POS 슬롯 격자) · **validate_portfolio.py**(2026-09-10 슬롯 배분, run 34432328827).
  · **나머지는 전부 멀쩡하다** — method_r/method_x/method_m/method_q/regime_axis/sizing_study/
    validate_ih_exit/validate_tp_small/method_d/candle_verify/tf_verify 는 모두 `mt.REGMAP =
    rs.build_regime_map()` 를 명시한다. **일관된 관례에서 둘만 벗어났으므로 설계가 아니라 누락이다.**
  · **판정은 살아남을 가능성이 높고 절대 수준은 아니다** — 두 연구 다 arm 을 같은 거래 집합 위에서
    비교했으므로 우열(사이징 arm, 슬롯 arm 전부 기각)은 상쇄된다. 그러나 CAGR·MDD·Calmar·P(ruin)·
    보유기간·청산 사유 분포는 실거래 규칙이 아니었다. 레짐 전환은 실거래 eval_D 에서 **fvg 청산의
    약 1/3 을 담당하는 주 출구**다. **채택된 상수 자체는 무관** — VOL_S_NORM 1.1094 는 신호 시점 σ 의
    평균이라 청산 규칙과 독립이다.
  · **수정**: 두 main 에 한 줄 추가 + `method_t.regmap_ready()` 공개 + outcome_d 첫 호출 시
    **1회성 stderr 경고**(동작 무변경). test_port_vol §6 이 경고·무력화 사실·세 모듈의 설정을 고정.
  · **우발적 재실행 (2026-09-21) — 수정 커밋이 두 모듈의 경로 트리거를 건드려 저절로 돌았다. 사전 등록된
    재판정이 아니다.** 결과가 두 연구에서 갈렸다:
    · **sizing_vol (run 35572055349) — 판정 유지.** 전 표본(2,780일·부트 300) 4조건 전부 통과
      (boot Calmar 0.68 vs 0.41 / MDD −81.1 vs −84.5% / P(ruin) 4.7 vs 27.7% / 노출 0.95배),
      라우팅 복제판(n=1,065)도 4/4(2.05 vs 1.54 / −51.5 vs −57.7% / 0.7 vs 1.3% / 0.93배).
      **변동성 타겟팅 채택 근거는 결함을 고쳐도 그대로다.**
    · **validate_portfolio (run 35572055410) — 판정이 뒤집혔다.** holdout Calmar current **−0.81** vs
      **prio_edge −0.57** / cap4 −0.60 / cap8 −0.60 / cohort20 −0.63 / cap6 −0.82 → 출력 `후보 prio_edge`.
      2026-09-10 에는 current −0.63 이 최선이고 5 arm 전부 열세였다.
    · **내가 '판정은 살아남을 가능성이 높다'고 적은 것은 틀렸다** — 슬롯 arm 비교는 상쇄되지 않았다.
      청산 규칙이 보유기간을 바꾸면 **슬롯 점유 시간**이 바뀌고 슬롯 배분 연구는 바로 그것을 재기 때문에
      '같은 거래 집합' 논리가 이 연구에는 성립하지 않는다. 사이징 arm(명목가만 바꿈)에는 성립했다.
    · **원인 귀속 불가(교란)** — 9/10 대비 세 가지가 동시에 다르다: REGMAP 수정 + MAX_POS 16→13 +
      RISK_FRAC 1.0%→1.5%(뒤 둘은 2026-09-18 사용자 결정). 가르려면 한 번에 하나씩 돌려야 한다.
    · **실거래 무변경** — 슬롯 배분은 위험 배분이라 사용자 결정이고 DEPLOY_ON_PASS=False, 관찰 기간 중.
  · **실거래 영향 없음**(실거래 청산은 paper_executor.eval_D 이고 그쪽 레짐맵은 정상).
- **펀딩비 손익 반영 사전 등록 (2026-09-21, 사용자 지시 "2,3,5 진행" — ②)**: registry
  `funding_cost_prereg_2026_09_21`. **이 레포의 어떤 손익 계산에도 펀딩비가 들어간 적이 없다**
  (확인: method_x/method_t/validate_revival/paper_executor/intraday_lab/exit_barriers/sizing/detlib
  전부 0건). 비용은 `intraday_lab.FEE = 0.002`(왕복 0.2%) 하나뿐인데 배포 집합은 **전부 알트 무기한
  롱**이고 방식D 는 최대 30봉(1d 30일 / 4h 5일)을 든다. **새 엣지가 아니라 기존 엣지의 진짜 크기**를 잰다.
  · 소스 OKX 1순위, Bybit 는 겹치는 창에서 ρ≥0.80 AND 평균차≤0.005%/8h 일 때만 확장. 부과는
    (t_in, t_out] 정산 요율 합 × 방향부호. 거래 집합은 validate_portfolio 배포 정의 그대로.
  · 판정 **MATERIAL / IMMATERIAL** — (i) 평균 비용 ≥ 평균 총수익의 20% (ii) 셀 부호 역전
    (iii) 포트폴리오 Calmar 10% 하락. DEPLOY_ON_PASS=False, 어떤 결과든 실거래 무변경.
  · 사전 확률: 평시 0.01%/8h 면 1d 약 0.3% / 4h 약 0.15% → **vol_awakening_4h(OOS +0.21%)는 뒤집힐 수
    있고** triple_bottom_4h(+1.59%)는 안 뒤집힌다고 본다. **측정값은 하한일 가능성이 높다** — OKX 창
    (약 3개월)이 bear 지배라 펀딩이 낮다. IMMATERIAL 이어도 '불장에서도 작다'는 뜻이 아니다.
  · 커버 안 되는 과거 거래는 추정치로 채우지 않고 제외한다. validate_funding_cost.py / test(50건) / funding_cost.yml
  · **결과 MATERIAL — 단 세 조건 중 가장 약한 하나로만 (run 35572055378). 실거래 무변경**:
    펀딩 **건당 0.073%p**, 평균 총수익 +1.68% 의 **4.3%** → (i) 20% 미달. **셀 부호 역전 0** → (ii) 미달.
    **(iii) 포트폴리오 Calmar 25.52 → 21.99(−14%)** 하나로 MATERIAL.
    · **(iii) 는 과장 쪽이다** — 커버 창이 96일(2026-06-17~09-21)이라 CAGR 연율화 지수가 약 3.8 배다.
      최종 자산 차이는 CAGR 차이(590→527%)가 시사하는 것보다 훨씬 작고, Calmar 25.52 라는 절대값 자체가
      짧은 창의 산물이다 — **실거래 예보로 읽지 말 것.**
    · **요율이 사전 확률을 확인했다** — 일당 4h 0.0183%p / 1d 0.0125%p ≈ **0.004~0.006%/8h** 로 평시 가정
      0.01%/8h 의 절반 이하. 커버 창이 bear 지배라 펀딩이 낮았고 **이 측정은 하한**이다.
    · **커버리지 9.7%(851/8,817)** — OKX 이력이 약 3개월. **Bybit 확장은 0건 회수**(겹침 0 → 게이트 미적용);
      원인은 로그로 안 갈린다(지오블록/파라미터/삼킨 예외). 확장이 됐으면 창이 몇 년으로 늘었을 자리다.
    · **사전 확률 오답 하나** — vol_awakening_4h 가 뒤집힐 거라 봤으나 커버 창 건당 +1.04% 라 여유가 컸다
      (+1.04%→+0.96%). 커버 창에 **bull_btc 가 없어** 원래 묻고 싶던 '알트 강세에서 펀딩이 튀는가' 는 미측정.
    · **읽는 법**: 펀딩은 실재하나 현 요율에서 엣지의 약 4%. 위험은 평균이 아니라 꼬리 — 알트 강세에서
      요율이 5~20배 뛰면 얇은 셀(vol_awakening_4h OOS +0.21%)은 뒤집힌다. 잴 인프라는 이제 있다(perp_daily).
- **형성 중인 봉 탐지 사전 등록 (2026-09-21, 사용자 지시 — ③)**: registry
  `forming_bar_prereg_2026_09_21`. CLAUDE.md '미해소 gap(의도적)' 의 소진. 배포 패턴 일부는 아직
  `rows[-1]`(형성 중인 봉)에서 탐지하는데 검증은 닫힌 봉 기준이고, **그 불일치의 크기가 한 번도
  측정된 적이 없다**(같은 종류의 결함으로 하모닉 5종이 등재 정지).
  · 셀 7 = 1d engulfing 롱·숏 / fvg 롱·숏 / inverted_hammer / marubozu · 4h three_soldiers_4h.
    **레짐 라우팅 미적용(무조건부)** — 신호 집합 차이는 라우팅과 무관하고 걸면 검정력만 준다.
    제외는 detect_on_closed_bar 를 가진 4h 3종과 `_closed_idx` 를 쓰는 cascade·tp1·adopted_1h.
  · 합성: 1d 부분봉은 **4h 로**, 4h 부분봉은 **1h 로**(OHLCV 합산은 그 구간 OHLC 와 정확히 같다).
    틱 (0,4,8,12,16,20) UTC, h=0 은 **빈 봉**. 한 봉에 첫 발화 한 번만(중복 키가 봉 ts).
  · 판정 MATERIAL — (i) only_forming ≥20% (ii) 건당 1.0%p 이상 하락 (iii) forming 건당 음수.
  · **사전 확률: three_soldiers_4h 가 가장 위험하다** — 4h 는 틱과 봉 경계가 일치해 빈 봉에서
    탐지하므로 3연속 장대 양봉이 성립할 방법이 사실상 없다(하모닉과 같은 '진입 0건' 구조일 수 있다).
    1d 는 반대로 **몸통을 요구하는 engulfing·marubozu 는 덜 발화**하고 **위꼬리를 요구하는 ih 는 더
    발화**할 것으로 본다. 진입가는 유불리가 갈리지 않고 **문제는 신호 집합**이라고 본다.
  · **결과 MATERIAL (run 35572055387) — 이번 세 건 중 가장 큰 발견. 실거래 무변경**:
    | 셀 | closed | forming | only_f | only_c | only_f% | closed 건당 | forming 건당 |
    |---|---|---|---|---|---|---|---|
    | engulfing | 184 | 67 | 9 | **126** | 13% | +1.80% | +1.90% |
    | engulfing_short | 245 | 130 | 38 | **153** | 29% | +0.60% | **−0.19%** |
    | fvg | 1666 | 893 | 54 | **827** | 6% | +4.07% | +7.81% |
    | fvg_short | 1329 | 627 | 21 | **723** | 3% | −0.06% | **−1.01%** |
    | inverted_hammer | 107 | 345 | **320** | 82 | **93%** | −0.54% | +5.26% |
    | marubozu | 21 | 51 | **47** | 17 | **92%** | +9.99% | **+3.97%** |
    | three_soldiers_4h | 369 | **0** | 0 | 369 | — | +1.51% | — |
    · **판정 조건보다 only_closed 가 크다 — 검증 신호의 절반 이상이 실거래에서 영구 누락된다.**
      fvg 50% · engulfing 68% · fvg_short 54% · engulfing_short 62%. 형성 중인 봉에서 못 잡으면 다음 틱엔
      그 봉이 `rows[-2]` 라 **영영 못 잡는다.** '실거래 거래 수가 검증보다 적다'의 정량이 이것이다.
    · **ih·marubozu 는 검증한 것과 거의 다른 규칙을 돌린다** — 실거래 신호의 92~93% 가 닫힌 봉에 존재하지
      않는다. 사전 확률('위꼬리를 요구하는 ih 는 더 발화') 적중. 단 **ih 는 forming 이 더 좋다**(+5.26% vs
      −0.54%) — 손실의 증거가 아니라 **미검증**의 증거. marubozu 는 명백히 나쁘다(+9.99%→+3.97%).
    · **three_soldiers_4h — 내 사전 확률의 극단판은 실거래가 반증한다.** 빈 봉 모델에서 0건인 것은 맞지만
      실거래는 실제로 진입한다(9/15 GAS 손절, 9/09 EGLD 슬롯 스킵) — 러너가 탐지할 때 마지막 행이 완전히
      비어 있지 않다는 뜻이다. 진단 h1 판(첫 1h 봉까지)은 221건 **−2.44%**(closed +1.51%), only_forming 81%.
      **실제는 h0 과 h1 사이**이고 어느 쪽이든 **실거래가 잡는 집합은 검증된 집합이 아니다.**
    · 고치는 것(기존 패턴에 `detect_on_closed_bar` 를 켜는 것)은 **실거래 규칙 변경** — 사용자 결정 +
      관찰 기간 이후. 켜면 ih·marubozu 진입이 거의 사라지고 engulfing·fvg 신호가 약 2배로 는다(누락 복구) →
      슬롯 경합이 함께 바뀌므로 **포트폴리오 프레임에서 같이 재야 한다.**
  · validate_forming_bar.py / test_forming_bar.py(52건) / forming_bar.yml
- **업비트 +50% 슈팅 전날 공통점 스터디 (2026-09-21, 사용자 지시 "업비트 최근 한 달 일봉 50% 이상 슈팅 코인 공통점")**:
  report_upbit_shooting.md / study_upbit_shooting.py (업비트 REST 직접, 이 환경에서 접근됨). **탐색적 — 배포 판정·사전 등록 아님.**
  창 2026-08-22~09-20 종가 +50% **11건**(고가만 도달 36건, 신규 상장 0), 베이스라인 코인-일 7,863.
  · **D−1 에서 갈린 것**: 20일 거래대금 34.9억 vs 11억(위 비율 0.82) · ATR/종가 9.4 vs 6.7%(0.82) · 20일 고저폭 53 vs 30%(0.82) ·
    D−1 거래량 2.48x vs 0.75x(0.73) · 60일 저점 대비 +50 vs +24%(0.73). **안 갈린 것**: MA180 위치·250일 고점 대비·이평선 위 개수·RSI.
    **캔들 패턴은 앞서지 않는다**(장악형·망치형 0%, 역배열 0%).
  · **두 유형 혼재** — A '달리던 중 2차 폭발' 7건(MA20 +33%, 20일 +51%, 볼폭 백분위 97%) / B '무거래 수축 뒤 급등' 4건(MA20 0%,
    거래량 0.9x, 볼폭 백분위 18%, 250고점 −72%). 스퀴즈 서사는 B 에만 맞고 A 는 정반대.
  · **슈팅 뒤 D+1 중앙 −13.5%, D+5 −19.4%(양수 14%)** — 당일 종가 추격은 손실. 당일 갭업 0%(장중 상승).
  · n=11 관찰이고 D−1 조건을 만족하는 코인-일은 베이스라인에 수백 건 — **역선택 불가**. 진입 규칙화는 별도 사전 등록. 실거래 무변경.
- **닫힌 봉 탐지 전환 사전 등록 (2026-09-21, 사용자 결정 "나로 진행해줘" — 준비만, 켜는 건 10/06 이후)**:
  registry `closed_bar_prereg_2026_09_21`. ③ 의 후속. 형성 중인 봉 탐지가 MATERIAL 로 나왔으니
  **고쳤을 때 포트폴리오가 나아지는가**를 미리 잰다 — 관찰이 끝나는 날 바로 판단할 수 있게.
  · **켜는 스위치는 이미 넣었고 기본은 꺼져 있다** — `scheduler.closed_bar_patterns()` 가
    `universe.json["closed_bar_patterns"]`(없으면 빈 목록)를 읽고 `detect_idx()` 가 그 목록에 든
    패턴만 `_closed_idx`(rows[-2])로 돌린다. **목록이 비면 종전과 바이트 단위로 같다**
    (test_closed_bar §4 가 배포 5패턴 전부 idx=len−1 임을 고정). 실거래는 한 줄도 안 바뀐다.
  · **프레임은 validate_portfolio** — 패턴 단독으로 재면 9/05 bear fvg 롱과 같은 오판이 난다.
    켜면 ih·marubozu 진입이 거의 사라지고 engulfing·fvg 신호가 약 2배로 늘어 **슬롯 경합이 통째로
    바뀌기** 때문이다. 사이징·청산·슬롯 배분(current)·MAX_POS 는 실거래 고정.
  · **기준선 current 가 처음으로 실거래를 복제한다** — 1d 6셀(engulfing 롱·숏 / fvg 롱·숏 /
    inverted_hammer / marubozu)을 **형성 중인 봉**에서 탐지한다. 종전 백테스트는 전부 닫힌 봉이었다.
    주 판정 arm `closed_1d`(6셀 전부 닫힌 봉), 진단 `closed_focus`(4셀) / `closed_adopted`(2셀).
  · **three_soldiers_4h 는 두 arm 모두 닫힌 봉으로 고정** — 실거래의 형성 중 동작을 빈 봉 모델로는
    재현 못 한다(③ 에서 h0 은 0건인데 실거래는 진입한다). 배경 슬롯 경합에는 들어가되 arm 차이는
    만들지 않는다. **별도 사전 등록 대상**으로 남긴다.
  · 판정 J1~J5 전부(holdout CAGR·Calmar > current, **짝지음 블록 부트 우위 ≥0.60**, MDD 5%p,
    train 도 우위). arm 마다 거래 집합이 달라 짝지음이 안 되므로 **거래가 아니라 시간 블록(30일)을
    공유 추첨**해 `vp.simulate` 를 다시 돌린다 — 슬롯·증거금 경합이 측정 대상이라 arm 별 재시뮬이
    필수다(`validate_routing.paired_block_boot` 과 같은 문제, 포트폴리오 판).
  · **사전 확률: 방향을 예측하지 않는다.** 누락 복구(engulfing·fvg 신호 2배)는 좋을 수도 슬롯을
    잠식할 수도 있고, ih·marubozu 제거는 ③ 에서 ih 가 forming 이 **더 좋았다**(+5.26% vs −0.54%).
    **지연 0 가정**이라 두 arm 격차는 상한이다(실거래는 틱 지연이 있다).
  · **DEPLOY_ON_PASS=False** — 통과해도 안 켠다. 켜는 것은 2026-10-06 관찰 종료 후 사용자 결정.
  validate_closed_bar.py / test_closed_bar.py(49건) / closed_bar.yml
  · **결과 REJECTED (run 35577424571) — J1·J2·J3·J5 탈락, J4 만 통과. 실거래 무변경**:
    train current CAGR **+173.6%** Calmar **2.04** 체결 1033 vs closed_1d +73.8% **0.88** 체결 1233 ·
    holdout current −51.4% **−0.56** vs closed_1d −76.1% **−0.81** · 부트 우위 **33%**(문턱 60%).
    · **셀마다 방향이 반대다**(거래 수·건당): engulfing 59 +2.84% → **150 +3.39%**(둘 다 개선) /
      fvg 668 +10.55% → **1012 +6.49%**(수 1.5배·건당 절반) / **inverted_hammer 344 +5.28% → 107 −0.54%** /
      marubozu 51 +3.97% → 21 +9.99% / engulfing_short 32 +2.03% → 74 +0.80%.
    · **효과가 더해지지 않는다 — 슬롯 상호작용이다.** 진단 arm 을 따로 보면 closed_focus holdout Calmar
      **−0.56**(current 와 동률) · closed_adopted **−0.57** 로 둘 다 current 와 구분이 안 되는데, **합친
      closed_1d 은 −0.81** 로 뚜렷이 나쁘다. '어느 묶음이 손해다'가 아니라 두 전환이 **동시에** 걸릴 때
      슬롯 13 경합이 달라져서 나빠진다. 진단 셀이므로 사후에 'focus 만 켜자'로 가지 않는다.
      **패턴 단독 프레임이었으면 못 봤을 것** — 포트폴리오 프레임을 쓴 값이 여기 있다.
    · **이 시험은 '어느 쪽이 옳은가'가 아니라 '고치면 포트폴리오가 나아지는가'에 답한다 — 답은 아니다.**
      검증된 규칙은 닫힌 봉 쪽이고 형성 중인 봉은 검증된 적이 없다. 그런데 현행이 백테스트에서 나은 데에는
      **미검증 신호가 기여한다**(ih forming +5.28% vs closed −0.54%). 즉 **'현행 탐지가 옳다'는 증거가 아니라
      '지금 고치면 수익이 나빠진다'는 측정**이다. 둘은 다른 문장이고 어느 쪽을 택할지는 사용자 결정이다.
    · **사전 확률 '방향을 예측하지 않는다' 가 맞았다**(두 힘이 실제로 반대로 나옴). 예측 못 한 것 하나 —
      **비가산성**. 한계: current arm 은 부분봉 합성 **모델**이고 지연 0 가정이라 격차는 상한,
      holdout 절대 수준(전 arm CAGR −51~−76%)은 bear 지배 창이라 실거래 예보 아님.
- **포트폴리오 변동성 타겟팅 사전 등록 (2026-09-21, 사용자 지시 — ⑤)**: registry
  `port_vol_prereg_2026_09_21`. 레포에서 **실제로 효과가 확인된 두 가지가 모두 배분 규칙**이고
  (건당 변동성 타겟팅·레짐 라우팅), 그 중 변동성 타겟팅은 **거래 하나씩**만 본다. 알트는 상관이 높아
  13 포지션이 사실상 하나의 베타 포지션인데 그 축은 시험된 적이 없다.
  · validate_portfolio 프레임 고정(배포 집합·방식D·슬롯 배분 current·MAX_POS·RISK_FRAC·LEV_CAP),
    **arm 이 바꾸는 것은 명목가 배율 하나뿐**. `vp.simulate(size_mult=)` 훅 신설 — **None 이면
    종전 동작과 완전히 같다**(test_port_vol §1 이 난수 6판으로 고정).
  · port_vol(주 판정): m = clip(TARGET/σ_p, 0.5, 2.0), σ_p 는 오픈북+신규의 연율 포트폴리오 변동성,
    ρ̄ 는 직전 60일 top30 **평균 쌍상관**(O(n) 역산, 전수 정의와 일치함을 테스트가 고정).
    **TARGET 은 train 의 σ_p 중앙값**을 holdout 에 그대로 적용. 진단 port_mkt/port_corr/port_dd.
  · 판정 **J1~J6 전부** — J1 CAGR / J2 Calmar / J3 부트 우위 ≥0.60 / J4 MDD 5%p / J5 train /
    **J6 노출 정합 0.90~1.10x**(그냥 작게 걸어 얻은 MDD 개선을 개선으로 세지 않는다).
  · **사전 확률: port_vol 이 current 와 거의 같을 것으로 본다** — ρ̄ 가 0.7~0.9 로 높고 변동이 작으면
    σ_p 는 개별 σ 와 거의 같이 움직이고 그건 건당 타겟팅이 이미 하는 일이다. 차이가 난다면 **ρ̄ 가
    튀는 급락 동조 구간**이고 그 표본은 적어 J3 를 못 넘길 가능성이 크다.
  · **실행 전 수정(공개)**: 진단 arm port_corr 의 초안 수식 m = sqrt(N_eff/N_ref) 는 **부호가
    반대였다**(N_eff 가 n 에 증가해 포지션이 늘수록 배율이 커진다). 테스트가 잡았고 결과 보기 전에
    상관 축 전용으로 고쳤다. **주 판정·판정 규칙은 한 글자도 안 바꿨다.**
  · **결과 REJECTED (run 35572055409) — J3·J5 탈락, 나머지 넷 통과. 실거래 무변경**:
    거래 8,817(train 4,188 / holdout 4,629) · ρ̄ 중앙 **0.639**(10~90분위 0.491~0.758) · TARGET = train σ_p 중앙 0.943.
    train Calmar current 0.88 vs port_vol 0.82(**J5 탈락**) / holdout **−0.81 vs −0.33**(J1·J2 통과) /
    **노출비 0.985x(J6 통과 — '작게 걸어 얻은 개선' 이 아니다)** / 부트 300회 우위 **50%**(**J3 탈락**).
    · **사전 확률 그대로다** — '차이가 난다면 ρ̄ 가 튀는 급락 동조 구간이고 표본이 적어 J3 를 못 넘길
      가능성이 크다'. holdout 이 크게 좋아졌는데 부트 우위가 정확히 50% 인 것이 '소수 구간이 끌어올렸다'의 서명.
    · **진단 arm port_mkt 은 train(1.33 vs 0.88)·holdout(−0.43 vs −0.81) 둘 다 current 를 이긴다** — 주 판정
      arm 이 못한 것을 했다. **그러나 진단 셀이고 사후 선택은 금지**(validate_ih_exit 교훈). 추격은 별도 사전 등록.
  · validate_port_vol.py / test_port_vol.py(70건) / port_vol.yml

- **업비트 슈팅 선행 신호 사전 등록 시험 (2026-09-21, 사용자 지시 "사전 등록해서 여러 창으로 돌려봐")**:
  registry `upbit_shoot_prereg_2026_09_21`. 같은 날 탐색 스터디가 최근 30일 **사건 11건**에서 본
  'D−1 에 거래대금·ATR·20일 고저폭이 크다'(베이스라인 중앙값 위 비율 0.82)를 **여러 해·여러 달 창**에서
  실행 가능한 규칙으로 다시 잰다. **DEPLOY_ON_PASS=False — 통과해도 실거래 반영 없음.**
  · **관측 단위를 사건에서 코인-일로 바꿨다** — 매일 종가에 한 특성으로 전 종목을 줄 세워 상위 10% 를
    사고 다음 날 종가에 판다(특성은 그 봉까지만, 인과). lift = P(슈팅|상위10%)/P(슈팅|전체).
    탐색 판은 사건 11건이라 표본 오차가 컸고 다중검정·창 분할·진입 규칙 형태가 없었다.
  · **귀무는 같은 날 같은 개수 무작위**(날짜별 초기하, 1000회, 시드 20260921). 슈팅이 특정 달에 몰려도
    그 편중이 귀무에 똑같이 들어가므로 '장이 좋았다'를 엣지로 오인하지 않는다. 통계량이 (n_d,e_d,k_d)
    에만 의존해 **한 귀무를 12 특성이 공유**한다 — 그래서 12 특성이 **같은 표본**을 써야 한다(요건: 이력
    180봉 이상 + 12 특성 전부 계산 가능 + 하루 유니버스 20종목 이상).
  · 창 = 달력 월, **2026-08·2026-09 는 판정에서 제외**(탐색 판이 본 창, 따로 병기만), 나머지를 시간순
    train 70% / holdout 30%. 가설 9 + **음성 대조 3**(dist_ma180·dd_250h·n_ma_above), Holm m=12.
    **대조 2개 이상이 C1 을 통과하면 판 전체 INVALID.**
  · 판정 C1 train lift ≥1.50 & Holm p<.05 & 월 일관성 ≥0.60 / C2 holdout lift ≥1.30 & p<.05 /
    **C3 실용성** 상위10% 평균 익일수익 − 전체 평균 >0 (두 분할) & holdout 상위10% 평균 − 왕복 0.1% >0.
  · **사전 확률(결과 전)**: lift ≥1.5 는 그럴듯하다(변동성 자기상관). **그러나 C3 에서 죽을 것으로 본다** —
    고변동 상위 10% 는 슈팅도 폭락도 더 자주 난다. xsec_chars 의 rvol20 이 정확히 그 구조('순위 예측이지
    평균수익이 아니다')였고 탐색 판에서도 슈팅 당일 추격은 D+1 중앙 −13.5% 였다. bb_width_pctile120 은
    A형(확장)·B형(수축)이 섞여 방향이 모호해 가장 먼저 탈락 예상 — **결과를 보고 빼면 사후 선택이라 뺄 수 없다.**
  · **근간은 특성 정의 동치** — 속도 때문에 새로 쓴 `upbit_feat.compute` 가 탐색 판의 `features()` 와
    **모든 키 비트 일치**여야 한다(test §1). 실제로 누적합 롤링에서는 드리프트 한 비트가 `n_ma_above` 를
    3↔4, 볼밴 백분위를 0.483↔0.475 로 뒤집어 **창합(참조와 같은 덧셈 순서)** 으로 되돌렸다.
  · 한계: 생존 편향(현 상장 종목만) · 단일 거래소 KRW(김치 프리미엄·상장 이벤트) · 스프레드 미반영 ·
    이력 180봉 요건이 신규 상장 구간을 제외 · 익일 종가 청산 하나만(D+5 는 진단).
  · **결과 (run 35669984048) — CONFIRMED 0 / 가설 9, 대조 0/3 통과(판 VALID). 실거래 무변경**:
    표본 32개월(2023-12~2026-07) · train 663일 75,339 코인-일 **사건 39**(기저 0.052%) / holdout 304일
    56,902 코인-일 **사건 17**(0.030%). 289 종목.
    · **죽인 것은 C3(실용성) 하나이고 12/12 전부다** — 상위 10% 의 익일 평균수익이 유니버스보다 낮다.
      train `거래량/20일평균` 상위 **−0.447%** vs 유니버스 **+0.024%** / holdout **−0.754%** vs −0.348%.
      진단 교집합(거래대금∩ATR)이 이 판 최고 lift(**train 2.57 / holdout 3.22**)인데 익일 **−0.26% / −0.64%**.
      **슈팅이 어디서 나는지는 맞히는데 그 바구니를 사면 잃는다** — xsec_chars 의 rvol20 이 남긴
      '순위 예측이지 평균수익이 아니다'와 같은 구조이고, **사전 확률이 정확히 이것이었다.**
    · **C1·C2 통과 셀이 분할마다 하나씩 다르다**: `vol_ratio20_prev5` train C1 통과(lift 2.73 Holm .012
      월일관 5/5)인데 holdout p .097 / `vol_ratio20` holdout C2 통과(lift 3.45 p .005)인데 train Holm .150.
      둘 다 '최근 거래량 급증' 한 가족이고 **어느 쪽도 C3 는 못 넘는다**(엣지 −0.37~−0.47%).
    · **제외 창(2026-08·09)이 실제로 예외였다** — lift 거래량 **7.35**(p .001) · 고저폭 4.90 · ATR 3.67 로
      판정 창보다 훨씬 높고, **그 창에서조차 엣지는 음수**(−0.32~−0.64%). **창을 늘린 값이 여기 있다** —
      한 창만 봤으면 lift 7.35·p .001 로 규칙을 만들었을 것이다.
    · **방법론 소득 — lift 만 보면 대조군도 2 를 넘는다**(1.49~2.23). 사건이 드물어 어떤 특성으로 줄 세워도
      상위 10% 가 사건의 20% 안팎을 잡는다. 날짜별 순열 귀무 + Holm 이 없었으면 **대조 특성조차 신호로 읽혔다.**
      사전 확률 '대조 lift ≈1' 은 그래서 부분 오답이고, 'bb_width 가 가장 먼저 탈락'도 오답
      (1.98 로 중간, 최약은 `turnover20_krw` 1.24 — 탐색 판에서 가장 크게 갈렸던 바로 그 특성).
    · 진단: A/B 유형이 분할마다 뒤집힌다(train A23/B16 → **holdout A3/B14**) — 탐색 판의 'A형 7/B형 4' 는
      일반적 구성이 아니다. 고가 라벨도 lift 안 커짐(1.06~2.48), D+5 도 음수, **월별 기저율 2024-03 0.228%
      → 2026-06 0.046% 로 슈팅 빈도 자체가 4배 줄었다.**
    · 한계 실현: 사건 56건뿐이라 C1 탈락 다수는 '표본 부족'일 수 있다(C3 는 표본 무관하게 부호 일관).
      이력 180봉 요건으로 같은 창에서 탐색 판 11건 → 8건(신규 상장 3건 제외).
    · **진입 규칙 후보 없음, 복귀 후보 없음.** 재시험은 사건 표본이 2~3년 더 쌓인 뒤. **C3 를 통과할 길이
      있다면 진입이 아니라 청산 쪽** — 고변동 바구니는 평균이 음수지만 오른쪽 꼬리가 슈팅이다(별도 사전 등록).
  upbit_feat.py / validate_upbit_shoot.py / test_upbit_shoot.py(54) / upbit_shoot.yml / report_upbit_shoot.md
- **B형(무거래 수축 뒤 급등) 전용 사전 등록 (2026-09-22, 사용자 지시 "B형만 공통점 더 찾아봐, A는 애초에 대상이 아니야")**:
  registry `upbit_bsqueeze_prereg_2026_09_22`. **DEPLOY_ON_PASS=False.**
  · **앞선 판은 B형을 찾을 수 없는 구조였다** — 12 특성을 전부 **내림차순**으로만 줄 세웠고
    `bb_width_pctile120` 내림차순은 '볼밴이 넓은 쪽' = A형이다. B형은 정확히 반대쪽이고 **규칙으로
    시험된 적이 없다.** 사용자의 'A는 대상이 아니다' 는 결과를 보고 고른 부분집합이 아니라 매매
    선호이고, 그것을 풀 정의로 옮긴 것이라 사후 선택이 아니다.
  · 바꾼 것 셋, 나머지(데이터·유니버스·창·귀무·시드·상위 10%·수수료)는 앞선 판과 **완전히 동일**:
    ① **A형 제외** — 직전 20일 수익 > +15% 코인-일을 풀에서 뺀다(문턱은 앞선 판에서 동결된 값)
    ② **수축 특성은 오름차순**(대조 3종은 비교 위해 내림차순 유지)
    ③ **라벨 지평 20봉** — E20 = 이후 20 거래일 안에 종가 +50% 가 한 번이라도. B형은 수축이 몇 주에
       걸쳐 풀리는 셋업이라 익일 라벨로는 원래 물음에 답할 수 없다. **창이 온전한 봉만**(절단 편향 방지).
  · **주 판정 셀 하나** — `squeeze_score` = 그날 풀 안 **볼밴 폭 120일 백분위 + 거래량/20일평균**의
    오름차순 순위 평균, 상위 10%(= 가장 조용하고 수축된 코인). 탐색 판 B형의 '250고점 −72%' 는
    **일부러 주 판정에서 뺐다**(사건 11건을 보고 얻은 값 → 넣으면 사후 선택), 진단으로만.
  · C1 lift ≥1.50 & Holm(**m=8**) p<.05 & 월일관 ≥0.60 / C2 holdout lift ≥1.30 & p<.05 /
    C3 상위10% fwd20 − 유니버스 > 0(두 분할) & holdout − 왕복 0.1% > 0.
  · **사전 확률(결과 전)**: **주 판정은 C1 에서 lift < 1 로 떨어질 것으로 본다** — 앞선 판에서 높은 쪽이
    2~3.4배 enriched 였으니 낮은 쪽은 depleted 일 가능성이 크고, 탐색 판 B형 4/11 은 lift≈1 과 구분 안 된다.
    **그러나 C3 는 처음으로 양수가 나올 수 있다** — 조용한 코인은 고변동 바구니처럼 매일 피를 흘리지 않는다.
    즉 흥미로운 결과는 **'잡지는 못하는데 잃지도 않는다'** 이고 그건 진입 규칙이 아니라
    **A형이 왜 손실인지에 대한 대조 증거**다.
  · 한계: 앞선 판 전부 + **E20 은 코인-일이 시간축으로 겹친다**(한 슈팅이 최대 20 코인-일을 양성으로)
    — 귀무는 같은 날 안에서만 섞어 영향 없으나 실질 독립 표본은 사건 수만큼뿐 · 수축 상위 10% 는
    회전율이 낮아 사실상 '조용한 코인 보유'에 가깝다.
  · **결과 (run 35672950835) — 주 판정 REJECTED, 대조 0/3(판 VALID). 실거래 무변경**:
    A형 제외 풀 120,804 코인-일 · train 618일 61,315 **사건 478**(기저 0.78%) / holdout 304일 53,178
    **311**(0.58%). **앞선 판의 '표본 부족' 유보가 사라졌다**(39/17 → 478/311) — 이번 기각은 검정력 문제가 아니다.
    · **주 판정 `squeeze_score` train lift 0.88** (478 중 44건, 기대 50) — **가장 조용하고 수축된 10% 는
      슈팅이 오히려 덜 난다.** 사전 확률 적중. 월 일관성은 전 특성 3~7/15 로 어디서도 절반을 못 넘고
      방향이 분할마다 뒤집힌다(squeeze 0.88→1.25, atr14 1.18→0.88).
    · **사전 확률의 나머지 절반도 적중 — 저변동은 실제로 덜 흘린다**: `atr14_pct` 낮은 10% 엣지
      **train +2.06%p / holdout +1.72%p**, `range20_pct` **+1.41 / +1.74** (두 분할 모두 양수).
      앞선 판 12셀 전부 엣지 음수의 기전이 '고변동'이었다는 **직접 대조 증거**이고 이 판의 실질 소득이다.
    · **그래도 C3 는 탈락** — holdout 유니버스 fwd20 가 **−6.59%** 라 저변동 상위 10% 도 절대값 −4.87%.
      **덜 잃을 뿐 버는 게 아니다.** holdout 이 하락 구간이라 절대 문턱이 사실상 통과 불가였다 —
      상대 엣지는 판정과 별개로 기록해 둘 값.
    · **예측 못 한 것: 두 축이 다르게 행동한다** — 변동성 축은 방어적인데 **거래량 축은 아니다**
      (`vol_ratio20` 낮은 쪽 절대 −0.71%). 합친 `squeeze_score` 가 각각보다 나쁘다(절대 −1.21%).
      '무거래 수축' 을 한 덩어리로 본 것이 설계의 약점.
    · 진단: 수축∩250고점낙폭(탐색 판 B형의 '−72%' 직격) train lift **0.68** / holdout **2.70** 로 완전히
      뒤집힘 — **주 판정에서 빼둔 판단이 옳았다**(넣었으면 holdout 만 보고 살렸을 것). 제외 창은 또
      lift 2.64 p .001 로 특별(엣지 −0.80%).
    · **두 판 합친 결론 — 포착과 방어가 정반대 방향이라 한 규칙으로 동시에 못 가진다.**
      고변동(A형) 포착 O(2.2~3.4) 방어 X(−0.45~−0.75%) / 저변동(B형) 포착 X(0.88~1.18) 방어 O(+1.4~+2.1%p).
      **B형은 실재하는 유형이지만 빈도로는 평균 이하다** — 사후에 그런 사례가 있다는 뜻이지 수축을 보고
      미리 고르면 확률이 올라간다는 뜻이 아니다.
    · **진입 규칙 후보 없음.** 남은 것은 사이징 방향의 방증 하나(변동성 타겟팅·rvol20 과 같은 방향의
      세 번째 독립 증거) — 업비트 현물 일봉 값이라 OKX 무기한에 그대로 옮기지 않는다.
  validate_upbit_bsqueeze.py / test_upbit_bsqueeze.py(40) / upbit_bsqueeze.yml / report_upbit_bsqueeze.md
- **알트 시즌 선행 지표 120일 지평 사전 등록 (2026-09-22, 사용자 지시 "120일로 사전등록해서 돌려봐")**:
  registry `altseason_prereg_2026_09_22`. **DEPLOY_ON_PASS=False.**
  · **계기**: 사용자 질문 "ETH/BTC·BTC.D·알트 시총 비율로 알트 시기를 판단할 지표가 충분히 검증된 게 맞냐" →
    아니다. 종전 라벨러 시험(regime_quality 2026-09-04, alt_side 2026-09-07)은 **전부 지평 20일 고정**이었고,
    alt_side 진단에서 지평을 늘리면 분리폭이 커지는 신호(40/60/90일 +3.4/+5.6/+8.4%p)가 있었으나 사후 선택
    금지로 멈춰 있었다. **120일은 사용자가 결과를 보기 전에 지정**한 값이라 이 구멍을 사후 선택 없이 연다.
  · 타깃 = `median_{알트}(120일 수익) − BTC 120일 수익`(알트 = BTC 제외·ETH 포함). 가설 10 + **음성 대조 2**
    (AR(1) φ=0.99 · 연 사인파 — 실제 지표와 같은 강한 자기상관, 경제적 내용 0). 둘 다 C1 통과 시 판 INVALID.
  · **이 판의 핵심은 중첩 처리다** — 120일 라벨은 이웃끼리 119/120 이 겹쳐 일별 상관을 그냥 재면 표본이 수십 배
    커 보인다. 귀무를 **회전 검정**(지표 계열만 ≥180일 원형 이동, 자기상관 보존·짝만 파괴)으로 만든다.
    합성 시험 실측 **회전 sd 0.431 vs iid 셔플 0.028 — 15배**. 중첩이 만드는 가짜 유의가 그만큼이었다는 뜻.
  · **MDE(최소검출효과) = 귀무 IC 95백분위를 판정에 넣었다** — |IC| 가 문턱(0.20)은 넘는데 MDE 보다 작으면
    REJECTED 가 아니라 **INCONCLUSIVE(검정력 부족)**. 2026-09-09 결정 ②의 연장이고, '검출 못 하는 층을
    판정에 두지 않는다'(L8 B 벤치 교훈)의 반대 방향 적용 — 층은 두되 **못 잡은 것을 기각으로 쓰지 않는다**.
  · 데이터 data_long 80종목 2017~2026-09-06, 네트워크 없음. 적격 180봉·그날 10종목 이상 → **실질 표본 시작
    2018-05-12**(실행 전 확인한 커버리지). train < 2022-01-01 ≤ holdout — 알트장이 양쪽에 하나씩(2021 / 2023-24).
  · **진짜 BTC.D·TOTAL3 는 이 판에 없다** — 레포의 BTC.D 는 CoinGecko 무료 5종 시총 프록시이고 **365일뿐**이라
    120일 지평에 비중첩 창 3개다. 진짜 지수는 유료. 도미넌스의 ①ETH/BTC 다리만 시험되고 ②시총 가중 다리는
    **측정 불가**로 남는다. 대신 가격으로 만들 수 있는 OTHERS/BTC 등가중 지수(PIT 편입)와 폭을 쓴다.
  · **사전 확률(결과 전)**: **CONFIRMED 0 예상.** 9년 창에 120일 비중첩 창이 train 약 11 / holdout 약 13,
    합쳐 **24개**뿐이라 MDE 가 0.30~0.60 에 잡힐 것으로 보고, 그러면 문턱을 넘는 셀도 대부분 INCONCLUSIVE 다.
    가장 큰 |IC| 는 btc_dist200·breadth180 예상(둘 다 '지금 상승장인가'의 대리 변수), btc_mom120 은 REVERSED
    가능성 병기, disp60 은 0 근처. **이 시험이 답할 수 있는 것은 '큰(|IC|≥0.2) 관계가 있고 확증 가능한가'
    뿐이고 '작은 관계가 없다'는 답할 수 없다.**
  · **통과가 0 이어도 소득 둘**: ① MDE 와 '몇 배 창이 더 필요한가' 숫자(이 물음에 답이 가능한지 자체를 정한다)
    ② **오늘 읽기 표**(지표별 현재 백분위·3분위, 판정과 무관한 진단).
  · 한계: 생존 편향(data_long = 오늘 OKX 에 있는 80종목 — 과거 알트 수익 과대) · 지표 10종 상호 상관 높음 ·
    '알트 초과수익' 하나로 알트 시즌을 정의(절대 상승과 구분은 진단).
  · **결과 REJECTED (run 35694986034) — CONFIRMED 0 / INCONCLUSIVE 0 / REVERSED 0 / REJECTED 10, 대조 0/2 → 판 VALID. 실거래 무변경**:
    report_altseason.md. 라벨 있는 날 2,917(train 1,327 / holdout 1,590), **비중첩 120일 창 24개**.
    · **기저가 결과의 절반이다** — 무조건부 120일 알트 초과수익 train **−4.8%** / holdout **−21.6%**.
      2022~2026 에는 **탈 알트 시즌이 애초에 없었다**. 12셀 전부 선호 3분위 절대값 −15~−33% 인 건
      지표가 나빠서가 아니라 바닥이 그만큼 깊어서다(생존 편향이 알트를 **과대**평가하는데도 이 수치).
    · **가장 정직한 숫자는 음성 대조** — 시드 고정 AR(1) 잡음의 |IC_train| **0.184** 가 가설 10 중
      **4개보다 크다**(ETH/BTC 기울기 .161 · 폭 변화 .004 · BTC 모멘텀 .065 · BTC 200MA .122).
      경제적 내용 0 인 계열이 자기상관만으로 그만큼 찍는다. **대조가 없었으면 그 정도를 '약한 신호'로 읽었을 것.**
    · **검정력** train **MDE 0.299** — |IC|=0.2 를 잡으려면 창이 **2.2배(≈8년, 4년 이상 더)** 필요.
      합성 실측 회전 귀무 sd 0.431 vs iid 셔플 0.028 — **중첩이 만들던 가짜 유의가 15배**였다.
    · **부호가 선언과 반대로 일관**(train 8/10 · holdout 9/10 음수)이나 **독립 증거 10개가 아니다** —
      ETH/BTC 3 · OTHERS/BTC+폭 3 · BTC 2 로 2~3 가족이고 어느 가족도 개별 유의하지 않다(양측 p 최소 .103).
      REVERSED 0 인 이유. 액면 해석('알트가 강해 보일수록 이후 더 나쁘다')은 **주장하지 않는다**.
    · **가장 가까운 셀 disp60(저분산)** — 선언 부호가 두 분할 다 맞고 선호 3분위가 기저를 **+9.3 / +6.5 %p**
      이기고 holdout p .025. 탈락은 **|IC_train| 0.194 < 0.20, 0.006 차** 하나. **쫓지 않는다** — ① 문턱을
      0.006 내리면 통과한다는 건 결과를 보고 안 것 ② **음성 대조도 두 분할 양수**(+8.5/+1.6%p) ③ **타이머가
      아니라 방어 신호**(저분산 3분위 holdout 절대값 여전히 −15.0% = '덜 진다') — 저변동 방어의 **네 번째
      독립 재현**(xsec_chars rvol20 · upbit_bsqueeze atr14 · 채택된 변동성 타겟팅). 기록만.
    · **홀드아웃이 막아준 것** — BTC 120일 수익률·BTC 200MA 위치가 **train 에서 선호 3분위 초과 +32.0 / +36.1 %p**
      ('BTC 가 먼저 뛰고 알트가 따라온다'가 2018~2021 엔 강하게 맞았다). holdout 에서 IC +0.12 → **−0.49**,
      초과 **−10.8 / −9.7 %p**. **train 최고 둘이 holdout 최대 반전.**
    · **오늘 읽기(2026-09-06, 전망 아님)** — ETH/BTC 3종 전부 상위 3분위(71/79/74%), 폭 0.600(69%)·**폭 20일 변화
      +0.500(97%, 10%→60%)**, OTHERS/BTC 중간(38/50%). 읽는다면 '**ETH 주도이고 넓은 알트로는 아직 안 퍼졌다**'.
      단 이 판은 그 어느 것도 120일 예측력이 있다고 확인하지 못했다 — 현재 상태이지 전망이 아니다.
    · **사전 확률 채점**: 적중 — CONFIRMED 0 · MDE 0.30~0.60(0.299) · '소득은 MDE 와 오늘 읽기 표'.
      오답 — '대부분 INCONCLUSIVE'(0, 부호가 반대로 가 크기 조건 전에 걸림) · '최대 |IC| 는 btc_dist200·breadth180'
      (실제 OTHERS/BTC 0.324/0.314) · **'disp60 은 0 근처'(실제 가장 가까운 셀)**.
    · **구조적 교훈** — '**어느 알트가** 오르나'는 코인-월 수천 관측의 횡단면 문제(xsec_chars 5,267)이고
      '**언제** 알트 시즌인가'는 **독립 관측 24개**의 시계열 문제다. 같은 9년인데 **자유도가 200배 차이난다**.
      이 물음만 레포에서 반복해 결론이 안 나는 이유는 지표 선택이 아니라 이 구조이고, **지평을 늘릴수록 더 나빠진다**.
    · **결함 공개** — `tercile_stats` 가 선언 부호를 안 보고 늘 '높은 쪽' 3분위를 잡아 음의 부호 셀(disp60)에서
      **가설이 나쁘다고 본 쪽을 C3 에 넣고 있었다.** 1차(35694689397) 뒤 수정·재실행. **판정은 바뀔 수 없었다** —
      disp60 은 C1 에서 독립 탈락, 나머지 9 는 sign>0 이라 동작 동일(두 실행 판정·IC·p 동일, disp60 3분위 진단
      −28.9%→−15.0% 만 변경). 같이 고침 — '오늘 읽기'가 선언 부호로만 찍어 거꾸로 읽힐 수 있었다.
    · **미측정으로 남은 것**: 진짜 BTC.D/TOTAL2/TOTAL3(무료 API 365일 한계) · 작은 관계(|IC| 0.1~0.2, MDE 아래 사각지대).
      **복귀 후보 없음. 재시험은 알트장이 한 번 더 지나 비중첩 창이 30개를 넘을 때.**
  validate_altseason.py / test_altseason.py(49) / altseason.yml / report_altseason.md
  · **검정력 곡선 — 유료 데이터 결제 판단 (2026-09-22 사용자 지시 "검정력 곡선 돌려줘", run 35697247459)**:
    registry `altseason_power_curve_2026_09_22`. **판정 아님, 계산 전용.** 유료 데이터를 사면 타깃을
    진짜 TOTAL3/BTC 로 바꿔 표본 시작이 2018-05 → 2014, 비중첩 창 24 → 약 38 이 된다. 그만큼으로
    MDE 가 문턱 0.20 밑으로 오는가. **검산: train MDE 0.299 를 정확히 재현.**
    · **적합 MDE = 0.777·n^(−0.378), R² 0.888.** **p=0.378 < 0.5** — 120일 창 하나가 독립 관측 하나가
      아니다(국면이 뭉쳐 비중첩 창끼리도 상관). **정보가 독립 표본보다 느리게 쌓인다**, MDE 반감에 창 6.3배.
    · **결론: 지금 사지 않는다.** 2014 시작 시 **train(창 21) MDE 0.246 — 문턱 미달**. 전체(창 38) 0.197 은
      문턱과 1.5% 차라 적합 오차(전·후반 0.228 vs 0.283) 안. 필요량은 **창 36개 = 11.9년**이고 train 만으로
      채우려면 전체 20년 이상 — 암호화폐에 없다. **내 앞선 '1/√n 으로 0.22, 거의 닿는다'는 p=0.5 가정
      탓이었고 철회한다.**
    · **가장 값어치 있는 발견 — 병목은 예산이 아니라 지표의 지속성이다.** 전체 표본 지표별 MDE
      breadth_chg20 **0.136** / ethbtc_slope20 0.183 / … / altbtc_dist200 **0.326**. **최저/최고 차이가
      데이터 10.2배에 해당**한다. 10배는 못 사지만(80년치) 지표 선택은 공짜고, 최저 둘이 정확히
      **차분형**(폭 20일 변화·ETH/BTC 기울기), 최고 둘이 가장 지속적인 수준형이다.
      **단 공짜 점심 아님** — 차분은 MDE 와 함께 진짜 IC 도 지울 수 있다(다른 베팅이지 우월한 베팅 아님).
    · **권고**: ① 유료 결제 보류 ② 같은 아이디어의 **차분형·저지속성 판** 사전 등록(0원) ③ 그래도 경계값이
      남으면 CoinGecko Analyst 1개월($129) + 고정 체크리스트. **트레이딩뷰는 해당 없음**(공식 API 없음,
      CSV 는 화면에 뜬 것만 수동 — 자동 파이프라인 불가).
    power_curve.py / test_power_curve.py(33) / power_curve.yml / report_altseason.md 부록 A
  · **저지속성(차분·백분위) 판 — 공짜 레버를 쓰고 답을 얻었다 (2026-09-22 사용자 지시 "차분형·저지속성
    지표 사전 등록을 지금 설계", run 35700854897)**: registry `altseason_fast_prereg_2026_09_22`.
    **CONFIRMED 0 / INCONCLUSIVE 1 / REJECTED 9 · 대조 0/3 → 판 VALID.** 타깃·분할·귀무·judge 를
    level 판에서 그대로 import(테스트가 11함수 `is` 동일성 고정), 바꾼 건 지표 구성뿐.
    · **검정력 곡선의 약속은 실현됐고 예측보다 좋았다** — accel MDE **0.093~0.119** vs level 0.231~0.403,
      **2.0~4.3배 감소 = 데이터 6~25배**(유료 데이터가 사는 1.6배와 비교 불가).
    · **그런데 그 해상도에서 아무것도 없다 — 이제 검정력 문제가 아니다.** accel 5셀 IC
      +0.041~+0.116, 전부 자기 MDE 아래·문턱 0.20 의 절반 이하. **볼 수 있는 해상도로 봤고 없었다.**
    · **pctile 구성은 실패** — 5 중 3에서 MDE 가 올랐다(분산 0.339→0.463). ac120 이 기전 —
      pctile 자기상관 0.378/0.324 가 level 기준(dist200·breadth180) 0.146/0.171 보다 **높다**.
    · **두 판 30셀 합친 것이 진짜 발견** — rho(MDE,|IC|) **+0.490**, **|IC|/MDE 비 중앙 0.57**
      (순수 잡음 기대 ≈0.6), **잡음 대조 5개의 비 0.33~0.56 이 실지표 분포 한가운데**.
      **level 판에서 가장 커 보였던 IC(0.324·0.314)는 그 셀이 가장 시끄러웠기 때문이다.**
      비>1 인 다섯 셀은 **전부 선언 부호와 반대** — 잡음의 서명. (rho +0.49 는 중간이고 산포가
      넓어 '모든 IC 가 잡음' 까지는 주장 안 함.)
    · **유일 비기각 disp_pctile** — IC −0.323 부호 일치·상대 엣지 +6.50%p 인데 **MDE 0.463 으로
      30셀 중 최대**라 INCONCLUSIVE. 저변동 방어의 **다섯 번째 독립 재현**이나 비 0.70 으로 잡음
      범위 안이고 절대값 −15.1%('덜 진다'). **추격 안 함.**
    · **사전 확률 — 절반 틀렸다.** 적중 'accel IC≈0'·CONFIRMED 0 / 오답 'pctile 이 진짜 후보'·
      'pctile MDE 0.18~0.25'·'막을 층은 C3'(실제 C1 에서 먼저 걸림). **그리고 사전 등록의 유보를
      스스로 반증** — breadth_chg20 의 0.004 를 '잡음 draw 일 수 있다'고 적었으나 roc 5셀
      0.004~0.136·accel 5셀 0.041~0.116 으로 일관, **대표값이었다.**
    · **닫힌 것 / 열린 것**: 빠른(차분) 축은 닫혔다(좋은 해상도로 보고 없음). 느린(수준) 축은
      여전히 MDE 0.23~0.40 이라 미해결이나 30셀 분석이 잡음과 구분 안 됨을 시사.
      **유료 데이터 권고 불변 — 사지 않는다.**
    validate_altseason_fast.py / test_altseason_fast.py(60) / altseason_fast.yml / report_altseason.md 부록 B
- **외부 증거 기록 — BitMEX 'aoa' 무손절 사다리 분석 (2026-09-22, 사용자 제공 핸드오프 + 지시 "적용할 항목 있는지 검토")**:
  registry `ext_evidence_bitmex_aoa_2026_09_22`. **시험이 아니다 — 레포 밖 데이터의 관찰을 기존 결론과 대조해 기록만
  한다. 실거래·코드 변경 없음, research_log 에도 넣지 않는다(실행 기록이 아님).**
  · **매매 규칙으로 적용할 항목 없음 — 독립된 이유 셋**: ① **불변 안전장치 위반** — 무손절 마틴게일(2021년 손절 0건,
    물타기 57~61%)은 '손절 주문 없으면 실거래 절대 안 됨'이 금지하는 그 형태다. '계좌 킬스위치로 대체' 제안은 대체가
    못 된다(EQUITY_FLOOR 는 이미 있고, 계좌가 녹은 뒤 켜진다). ② **게이트 통과 불가 + 사후 선택** — 규칙화 격자가
    1h 96셀 중 66% 손실·중앙 Sharpe −0.30 / 5m 48셀 중 50% 손실·중앙 0.01 인데, Sharpe 0.65~1.17 셀을 고르는 것은
    tb_wide·cadence 가 금지한 격자 최대값 사후 선택이다. 전부 in-sample. **손절을 붙이면 음수로 돌아선다** = '손절
    없음'이 엣지의 조건 → ①과 화해 불가. ③ **마찰 미반영**(핸드오프 자신이 명시) — 이 레포는 펀딩을 건당 0.073%p
    = 엣지의 4.3% 로 쟀고, cadence 에서 슬리피지 0.141% 하나로 weekly Calmar 0.56→0.19 가 무너졌다. 사다리는 체결
    횟수가 많아 마찰 민감도가 레포의 어떤 규칙보다 높다.
  · **기록하는 값 ① 가격 피처로 방향이 안 잡힌다는 독립 재현** — 외부: 16 가격 피처 + 시계열 CV 방향 정확도 **50~52%**,
    진입 피처가 승패도 예측 못 함. 레포: regime_quality 방향 적중 **49%** · xsec_chars 24 변수 중 1개(그나마 순위 예측이지
    평균수익 아님) · altseason 30셀 |IC|/MDE 중앙 0.57 ≈ 잡음 기대 0.6. **다른 거래소·다른 기간·다른 방법에서 같은 답**이면
    프레임 탓이 아니라 성질이다.
  · **② 사다리 = 앵커 리셋, 이미 분해돼 있다** — cadence_prereg: none 0.34 → **anchor 1.09(+0.75)** → reweight 1.21(+0.11)
    → reselect 1.01(**−0.20**). 매 1h 종가 EMA50 재앵커가 같은 기전이고, 마찰 물리면 안 남는 것도 같이 측정됐다. 재실행 가치 없음.
  · **③ 핸드오프 처방(비가격 입력 4축)의 레포 매핑** — 펀딩 극단 **기각 완료**(≤1h 5축) · 청산 캐스케이드 **가격·거래량
    대리지표로 배포**(진짜 청산 피드 아님) · OI **수집만**(perp_daily, 종목별 이력 없어 시험 불가) · **호가 불균형 = 미시험,
    데이터 없음**(틱/호가 필요, 레포는 봉뿐 — 사전 등록 불가) · **거래소 간 프리미엄 = 미시험, 데이터는 만들 수 있다**
    (업비트 KRW REST 가 이 환경에서 열린다) → 김치 프리미엄 축 사전 등록 대상.
  · 부수 대조 둘: '1% 고정 익절·승률 거의 100%·그래도 손실'은 익절 여섯 번째 기각(tp_1h 의 '승률 88%·건당 −0.28%')의
    외부 사례 / '상위 10일이 PnL 의 51~96%'는 게이트 top5 기여도가 잡으려는 모양이고 10/06 이후 '승률 → 복권형 지표
    대체' 설계의 근거를 보탠다.
- **최상위 트레이더 매매 규칙 조사 — 레포 대조 (2026-10-04~05, 사용자 지시 "최상위 트레이더들 매매규칙 조사해서 추가할거 조사")**:
  report_trader_rules.md. **시험이 아니다 — 수집·대조·반증 렌즈 판단만이고 백테스트는 하나도 돌리지 않았다. 실거래·코드 변경 없음,
  registry·research_log 에도 넣지 않는다.** 13그룹(터틀·CTA / 매크로 / CANSLIM 계열 / 시스템 저자 / 사이징 이론가 / 크립토 /
  Market Wizards·단기 / 아시아 / 기관 리스크 데스크 + 누락 보충 4: 옵션 매도자 / 파산 역교훈 / 백테스트 방법론 / 캐리·차익)에서
  규칙 **241건**(같은 기전 중복 집계 — 독립 규칙 수 아님). 웹 1차 출처 접근은 3그룹만 ok, 나머지는 2차·기억 병기.
  · **상태(매핑 단계)**: 채택 50 / 기각 21 / 부분시험 104 / 미시험·시험가능 36 / 재량 11 / 불변 위반 4 / 데이터 없음 15.
    미시험·부분 140건에 반증 3렌즈(커버리지·실현성·사전 확률 <15% 면 반증) → **생존 44**, 세 렌즈 모두 통과 4.
  · **결론: 대가들의 위험 관리 쪽은 레포와 일치하고 대부분 이미 채택, 진입·청산 쪽은 반대로 작동했다.** 일치 — 손실 절단·
    거래소 손절·건당 고정 위험·변동성 사이징·물타기 금지·익절 없음. 불일치 — 추적 손절(방식E/F/H 기각)·추세 필터(F_slow
    −2.2~−2.8p)·돌파 거래량 확인(REVERSED 반복)·모멘텀 선도주(5/5 기각). 대가들의 근거가 저상관 다시장 선물·주식 장기 추세였던
    것과 맞는 결과(알트 ρ̄ 0.64 → 실효 독립 베팅 2~3개).
  · **생존 상위 5는 전부 새 엣지가 아니라 연구 위생 감사·위험 수준**: 정화+엠바고 85% / Kovner 과소매매 75%(이미 측정 —
    risk 0.5% 만 동결 기준 통과) / MinBTL 시험 예산 60% / 파라미터 고원 45% / PBO(CSCV) 30%. 매매 규칙 최상위도
    Turtle Soup 17% · 터치 횟수 열화 15% · 낙폭 사다리 8~15% 수준(사전 확률은 렌즈의 주관 추정).
  · 불변 위반 4 = 데스크 손절(Turtles·JWH) · Chan −z 분할 매수 · Connors TPS 물타기 · GGR 무손절 스프레드 보유.
  · 워크플로 실행 기록: 1차는 모델 사용 한도로 12/22 에이전트 실패, 2차는 후보당 반증 3에이전트(약 300개) 설계가 세션 한도에
    걸려 273 실패 → 반증을 그룹 묶음(후보 최대 8건/에이전트, 세 렌즈 독립 판정)으로 바꿔 3차 55/55 완료. 수집·대조 결과는 캐시 재사용.
- **거래소 간 프리미엄(김치 프리미엄) 사전 등록 (2026-09-22, 사용자 지시 "호가 불균형/김치 프리미엄 축을 사전 등록으로 설계")**:
  registry `kimchi_prereg_2026_09_22`. 위 외부 증거가 꼽은 비가격 입력 4축 중 **레포가 데이터를 만들 수 있는 유일한 축**.
  **호가 불균형은 설계 불가로 남긴다** — 틱/호가 이력이 필요한데 레포는 봉 데이터뿐이고(band_rule·tp_1h 에서 반복해 걸린
  구멍), 지금 등록하면 잴 수 없는 것을 등록하는 것이 된다. **DEPLOY_ON_PASS=False — 통과해도 실거래 반영 없음.**
  · **두 가족, 각자 부모 프레임을 통째로 상속(분할까지)** — 섞어서 새 분할·문턱을 만들면 그게 사후 선택이다.
    **가족 X(주 판정)** 횡단면 종목 선택, 부모 = validate_xsec_chars(월말 형성·PIT liquid·fwd20·월 블록 부트·Holm·
    train<2025-01·MIN_CS 15·왕복 0.4%), 셀 4 = kp_rel / chg5 / chg20 / z60 ·
    **가족 T(보조)** 시계열 방향, 부모 = validate_altseason(회전 귀무·MDE·judge·IC1 .20/IC2 .15·train<2022-01-01),
    지평만 120→**20**(MIN_SHIFT 30), 셀 3 = kp_mkt / chg20 / z120, 타깃 = 적격 코인 중앙 fwd20.
    **문턱은 낮추지 않았다** — 지평이 짧아 IC 가 작아질 여지가 있지만 낮추면 사후 완화다. test §1 이 13함수 `is` 동일성 고정.
  · **환율이 정확히 소거되는 것이 주 판정의 근간** — `kp_rel_i = ln(KRW_i/USDT_i) − 그날 전 종목 중앙값` 이고 환율은
    같은 날 모든 코인에 공통 곱이다(test §2 실측 최대차 1.8e-15). 그래서 가족 X 는 환율 데이터가 필요 없다.
    가족 T 는 시장 전체 수준이라 ECB 고시를 쓰고 **오염이 남는다**(14:15 CET 고시 vs 00:00 UTC, 평일만).
    정통 김프(업비트 KRW-USDT 환산)는 **그 시장이 2025-06-15 상장**이라 train 이 없다(실행 전 확인).
  · **봉 정렬이 데이터의 전부** — 업비트 일봉은 KST 기준이라 UTC 일봉과 **9시간** 어긋나고, 알트 일변동 5% 면 그 표류가
    약 3% 로 재려는 상대 김프 스프레드(1~3%)보다 크다. 업비트 **240m 은 UTC 정렬**이라 `D 20:00` 봉 종가 =
    D+1 00:00 UTC = data_long date=D 종가 시각 → 240m 을 받아 20:00 봉만 남긴다(build_data_kimchi, test §3).
  · **사전 부호는 4+3셀 전부 '-'** — 레포가 세 번 독립 재현한 '최근 거래대금·관심 증가 → 이후 나쁨'(xsec_chars
    vol_ratio_30_90 REVERSED · episode_profile REVERSED · breadth_state) + 김프 평균회귀. 셀마다 부호를 다르게 두면
    양쪽으로 이기는 공짜 승리가 된다.
  · **설계 부채 소진 — 가족 X 는 train 에도 TOP−유니버스 > 0 을 요구한다.** xsec_chars 가 '순위 통과·평균 실패 셀이
    CONFIRMED 로 찍힌다 → 다음 프레임은 train 에도 요구(사후 변경 안 함)'로 남긴 구멍이고 여기가 그 다음 프레임이다.
    test §6 이 '부모 finalize 로는 통과하는 셀이 이 요건에서 REJECTED 가 된다'를 실증한다.
  · 음성 대조 X 3(코인별 AR(1) 둘 + **코인별 상수** = 정보 0·지속성 최대) / T 2. **대조는 Holm 미보정 + 방향 자유**
    (가장 통과하기 쉬운 조건 = 가드로는 보수적), 한 가족에서 2개 이상 통과 시 그 가족 INVALID.
  · 데이터 data_kimchi/ — 업비트 KRW ∩ data_long = **62 종목**, 2017~2026-09-21. 커밋해서 러너는 네트워크 없이 읽는다.
  · **사전 확률(결과 전)**: CONFIRMED 0 예상 · 가족 X 안에서는 **kp_rel(수준)이 가장 약하고 z60·chg 가 나을 것**
    (수준은 상장·유동성 코인 고정효과가 지배 = 검정력 곡선이 짚은 지속성 함정) · 가장 있을 법한 흥미로운 결과는
    **REVERSED**(한국 자금이 모멘텀)이고 그래도 승격 안 함 · **가족 T 는 지평 20 이라 MDE 가 알트시즌 120일 판보다
    훨씬 나을 것 — 거기서 뭔가 나오면 그게 이 판의 실질 소득**(단 홀드아웃 2022~2026 은 bear 지배). 크기는 예측 안 함.
  · 한계: 이중 생존 편향 · data_long 이 종목마다 다른 현물 거래소라 그 가격차가 비율에 섞인다(중앙값 차감은 공통분만
    지운다) · 원화 입출금 제한·전송 시간 미반영이라 '프리미엄이 높다'가 곧 차익 기회가 아니다(예측력만 본다).
  · **결과 (run 35744717876) — 가족 X CONFIRMED 0 / REJECTED 4(REVERSED 1) · 가족 T CONFIRMED 0 / REJECTED 3 ·
    대조 X 0/3 · T 0/2 → 두 가족 다 판 VALID. 실거래 무변경**: report_kimchi.md. 격자 2019-05-03~2026-09-21
    (2,695일) · 62 종목 · 코인-월 2,922 · 88개월(train 67 / OOS 20).
    · **가족 X — 네 셀 전부 선언 부호와 반대**(정렬 IC −0.018~−0.057). 원 관계는 '상대 김프 높은 코인이 이후 더 오른다'이고
      kp_rel_z60 이 양측 p<.05 로 **REVERSED**. **단 train 한정** — OOS 는 네 셀 모두 p .57~.85 로 무작위와 구분 안 됨.
    · **REVERSED 를 쫓지 않는 이유 — D5 가 정체를 말한다**: kp_rel 의 xsec 상관 상위가 range_pos_20 −0.20 · rsi14 −0.18 ·
      ret_1w −0.17 로 **상대 김프가 높은 코인 = 최근 많이 빠진 코인**이다. 원화 호가가 하락을 늦게 따라가면 기계적으로
      프리미엄이 생긴다 → REVERSED 는 새 정보가 아니라 **레포가 이미 아는 단기 반전의 재포장**일 수 있다.
    · **가족 T — kp_mkt 은 선언 방향이 맞았다**(IC −0.189: 시장 프리미엄이 높을수록 이후 20일 중앙 수익이 낮다).
      그러나 문턱 0.20 **바로 아래**이고 **자기 MDE 0.264 아래**라 이 판이 검출할 수 없는 크기이며 OOS −0.018 로 재현 안 됨.
    · **연 주기 사인파 대조가 가족 T 최대 |IC| 0.216 — 실제 지표 어느 것보다 크다**(kp_mkt 0.189). 부호가 반대라 탈락했을 뿐,
      경제적 내용 0 인 계열이 자기상관만으로 그 정도를 찍는다. **알트시즌 판(잡음 0.184)에 이은 두 번째 실증** —
      대조가 없었으면 −0.189 를 '문턱 근접 신호'로 읽었을 것. **지속성→MDE 기전도 독립 재현**(ac20 최저 chg20 의 MDE 0.179 최소).
    · **진단 셀 하나가 모든 층을 통과했다 — kp_volshare**(한국 거래 집중도 = ln(업비트 KRW 점유율/USDT 점유율)):
      dir '−' · train IC **+0.080** ICIR 2.87 양측 p **.002** 연도양수 67% · OOS IC **+0.066** p **.046** ooTOP **+0.85% > 왕복 0.4%**.
      읽으면 **한국 거래 집중도가 낮은 코인이 이후 더 오른다**. **승격하지 않는다** — ① 진단으로 분류한 이유가 측정 문제
      (업비트 4h 슬라이스 vs USDT 1d)이고 **결과 전에 적어 둔 것** ② 방향이 '?'라 사전에 부호를 건 셀보다 자유도가 하나 많다
      ③ 사후에 진단에서 골라 살았다고 하지 않는다. **후속(사용자 결정)**: 슬라이스를 맞추고 부호를 사전에 걸어 별도 사전 등록 —
      방향이 맞다면 '최근 거래대금·관심 증가 → 이후 나쁨'의 **다섯 번째 독립 재현**이고 재료가 국내 거래소라 축이 새롭다.
    · **D2 가 배관을 확인해 준다** — 연도별 중앙 프리미엄 2019 +0.30% / **2021 +3.32%** / 2024 +2.10% / 2026 −0.05%,
      최근 −1.42%(역프). 알려진 김프 역사와 맞는다.
    · **사전 확률**: 적중 — CONFIRMED 0 · 'REVERSED 가 가장 있을 법하다'(정확히 z60) · 크기 예측 안 함. **절반 오답** —
      '수준이 가장 약하고 z60·chg 가 나을 것'은 |IC| 순서로는 z60 최대가 맞지만 **선언과 반대 방향**이고 최약은 chg5.
      미실현 — '가족 T 에서 뭔가 나오면 실질 소득'은 안 나왔고 대신 방법론 소득이 나왔다.
    · **닫힌 것**: 김프는 이 프레임에서 종목 선택에도 방향에도 못 쓴다(주 판정 7셀 전부 기각, OOS 재현 0).
      비가격 입력 4축 중 **셋째가 닫혔다**(펀딩·캐스케이드에 이어). 남은 것은 호가 불균형(데이터 없음) 하나.
    · **공개**: 커밋 전 부분 데이터(27종목)로 배관 스모크 1회 — 종료 코드와 예외만 확인, **수치는 보지 않았고** 산출물은 지웠다.
  build_data_kimchi.py / validate_kimchi.py / test_kimchi.py(55) / kimchi.yml / data_kimchi/

- **시장 평균 상승·하락 비대칭으로 알트 상승기·하락기 판별 — 10셀 전부 REJECTED (2026-09-28, 사용자 지시 "사전 등록 시험으로 설계해서 돌려줘")**:
  registry `altcap_prereg_2026_09_28` / report_altcap.md / run 36393971755. **실거래 무변경, DEPLOY_ON_PASS=False.**
  · 물음: "알트가 BTC·ETH 보다 더 빠지는 비율로 상승기·하락기를 가를 수 있나". 실거래 compute_capture 식 그대로 굴린
    시장 평균 비대칭 5지표(수준·20일 변화·하락 포착·상승 포착·음수 비율) x 지평 20·60 = 10셀. 판정 도구는
    validate_altseason 그대로(회전 귀무·MDE·judge·분할). 부호는 **사용자 가설 방향으로 실행 전 선언** — 기존
    오버레이(backtest_regime_capture)는 반대를 가정한다고 사전에 적었다.
  · **판 VALID(대조 0/4) · CONFIRMED 0 / REVERSED 0 / REJECTED 10.** 어느 셀도 |IC| 0.20 미달. **잡음 대조(사인파
    +0.201, AR(1) +0.174~0.179)가 실제 지표 최대(0.182)보다 크거나 같다** — 알트 시즌 판(0.184)에 이은 세 번째 실증.
  · train 부호 10셀 중 7셀이 선언 반대(역발상 쪽)였으나 문턱 미달. 평균 상승 포착 20일은 두 분할 모두 −0.17/−0.15 로
    같은 방향(알트가 잘 따라 오를수록 이후 약함) — 문턱 미달이라 쫓지 않는다.
  · 진단: 양수→음수 전환 사건 뒤 20일 알트 train +10.7%(13건) / holdout −4.4%(20건) — **분할 간 부호 역전**.
    BTC 초과수익 타깃도 전 지표가 분할 간 부호가 뒤집힌다.
  · **읽는 법**: 알트가 BTC 의 1.5~2배 움직이는 건 국면 무관 베타이고, 그 비율·변화는 이후 방향을 말하지 않는다.
    실거래 오버레이(avg_cap>0 → 신규 롱 x0.6)는 패턴 거래 성과로 채택된 것이라 무효가 아니지만, '안일 국면 뒤 알트 약세'
    서사를 지지하는 증거도 없다. **알트 강도·비대칭 계열로 시장 방향 맞히기는 알트 시즌 30셀·차분 판·이번 10셀로 닫혔다.**
  validate_altcap.py / test_altcap.py(17) / altcap.yml / report_altcap.md

- **1개월 실거래 관찰 보고 → marubozu·tp1 정지 (2026-10-22, 사용자 결정 "마루보주만 tp1 정지")**: observation_report.py
  (trades 읽기 전용 집계, run 39702141675). 관찰기간 진입(9/06~10/06) 실거래 방식D 97건 +0.97% 실현 **+$1.61**(정지 구간
  10/02~10/09 손절 7건 −$56.16 포함) / 재가동 후(10/09~) 38건 −2.28% **−$90.92**(bull_btc 레짐에서 vol_awakening −$31·tp1 −$29).
  · **정정 (2026-10-26) — 위 달러 합계는 과소 기록이었다**: 엔진이 닫은 청산의 pnl_live_usd 가 레버리지 2배 가정으로 기록돼
    실제(3배)의 2/3 였다(아래 '레버리지 기본값 결함' 항목). DB 보정 후 관찰기간 진입분 **+$1.61 → +$75.32**, 10/07 이후
    진입분 −$124.45(2026-10-26 기준). % 수익률·건수·손절 비율과 그에 근거한 셀 판단은 영향 없음(레버리지 축만 틀렸다).
  · **marubozu 실거래 11건 중 수익 0건**(손절 10) → adopted_patterns → suspended_patterns. **tp1 누적 38건 −$40.76**, 승률 70~81%
    vs 손익분기 91% → adopted_1h_patterns → suspended_1h_patterns. 둘 다 **신규 진입만 정지** — 열린 포지션은 그대로 관리
    (marubozu 는 _pattern_tf 가 suspended 도 읽어 1d 유지, tp1 은 registry exit_spec·live_cap 유지로 OCO·cap 경로 보존).
    registry status suspended_user. 수익 셀: equal_lows_4h +$55 / three_soldiers_4h +$15 / triple_bottom_4h +$12.
  · **altseason 두 셀 OFF + tp1 재가동 (2026-10-22 같은 날, 사용자 결정 "fvg 롱이랑 engulfing 숏 altseason 둘 다 꺼줘 / tp1 은
    다시 켜줘")**: `direction_switch.ROUTING_OVERRIDES` 에 (bull_altseason, fvg)·(bull_altseason, engulfing) FLAT 추가 —
    관찰 fvg 롱 −3.95% n10 −$21.28 / engulfing 숏 −5.35% n6 −$24.63, v4 에서도 각각 REJECTED/SHADOW. **bull_altseason 에서는
    이제 FOCUS(engulfing/fvg) 진입이 없다**(ih 는 marubozu 와 달리 무게이트로 계속). 현 레짐 bull_btc 라 즉시 변화 없음.
    tp1_engulfing_1h 는 suspended_1h_patterns → **adopted_1h_patterns 복귀**, registry status forced_live_user, 이력은
    universe 항목 `suspension_history`·registry `resumed_2026_10_22`. 규칙·복리 포트(바닥 $70)·max_open 1 무변경, 다음 fast 틱부터 진입.
    marubozu 정지는 유지. 커밋된 direction_switch.json 스냅샷도 맞춤(test_routing 이 실거래 표와 대조).
  · **tp1 손절 규칙 변경 — hold_on_loss (2026-10-22 같은 날, 사용자 지시 "손절했을때 70부터 시작이 아니라 손절 진입한
    금액으로 복귀해서 포지션 잡는걸로 규칙변경")**: registry `live_cap.hold_on_loss` true / `hold_on_loss_since` "2026-10-22".
    `paper_executor.cap_margin` 이 since 이후 청산된 **손실 거래는 포트를 줄이지 않는다** — 다음 진입은 그 손절 거래의 증거금
    그대로이고 포트는 익절로만 커진다(그래서 $70 아래로도 안 간다). **since 전 거래는 종전 loss_floor 규칙으로 계산**해 전환
    시점 포트를 이어받는다 — 이력 전체를 새 규칙으로 다시 계산하면 과거 손절 수십 건이 사라져 포트가 한 번에 뛰기 때문(소급 금지).
    날짜 없는 행은 since 전으로 취급. **대가**: 손절 1건 손실이 포트 크기에 비례(포트 × 약 24.6%)하고 포트가 내려오지 않으므로
    익절이 쌓일수록 건당 위험 달러가 커진다(검증상 tp1 건당 −0.11~−0.28%, 음수 기대값). 실거래 가용잔고가 모자라면
    place_swap_entry 가 free×0.9 로 줄인다. 되돌리기 `hold_on_loss=false` 한 줄. test_tp1_live §7 +9.
- **AI 판단 레이어 — 그림자 기록 시작 (2026-10-23, 사용자 결정 "우리 자동매매의 수익률은 솔직히 형편없어 매매 판단을
  기존거에 ai 판단으로 개선할수 있는 방법을 찾는다 … 클로드 md를 수정해서라도 이번 판단 규칙은 개선한다" → 선택 ①그림자 기록
  먼저 ②차트 수치만 ③전 배포 패턴)**: registry `ai_judge_prereg_2026_10_23`. ai_judge.py / test_ai_judge.py(59) /
  supabase_schema_ai_judge.sql. 핵심 원칙 '매매 결정은 결정론적 코드만' 개정(아래 핵심 원칙 참조).
  · **기전**: paper_executor 진입 루프에서 중복 방어 뒤·사이징 앞에 `ai_judge.judge()` — 신호봉까지의 수치 특성(1/5/20/60봉 수익률·
    ATR·거래량 비율·RSI·MA20/50/200 거리·60봉 위치·BTC/ETH 동반 수익·레짐·avg_cap·같은 패턴 최근 20건 실거래 성과)만 JSON 으로
    넘겨 LLM 이 take/reduce/skip + size_mult + confidence + reasons 를 돌려준다(**모델·요청 형태는 10/26 교정** — 아래 확장 항목). **AI 는 거르거나 줄일 수만 있다**
    (size_mult 상한 1.0 코드 고정, 신호 생성·손절·청산·슬롯·중복 방어 불변 — test 가 통합 지점을 소스로 고정).
  · **현행 MODE="shadow"** — 판단을 `ai_judgments`(+positions.ai_decision/ai_size_mult/ai_confidence)에 기록만 하고 **주문은
    종전과 바이트 단위로 같다**(apply 가 shadow 에서 항상 1.0). veto 로 바꾸면 skip 은 실주문을 안 내고(페이퍼 행은 남겨 추적)
    reduce 는 증거금에 곱한다. 키 없음·HTTP 오류·파싱 실패는 error 로 기록하고 거래 경로 무영향. 호출 상한 25건/실행.
  · **왜 그림자부터** — 이 레포에서 AI(주관) 판단이 영점을 이긴 기록이 없다(엘리엇 채점 장부 브리어 0.243 vs 무작위 보행 0.205).
    그림자에서는 모든 신호가 종전대로 진입하므로 take/skip 두 집단의 **실제 방식D 결과**를 그대로 비교할 수 있다.
  · **승격 기준(사전 등록)**: 판단 붙은 해소 거래 n≥60 또는 3주 중 늦은 쪽에서 mean(take) − mean(skip∪reduce) ≥ +1.0%p AND
    mean(skip∪reduce) < 0(월 블록 부트 p<.10) + veto 가상 자산곡선 Calmar > current·부트 우위 ≥0.60 → **veto 전환 제안(사용자 결정)**.
    skip+reduce 비율 10% 미만·70% 초과면 '필터로 기능 안 함'. 프롬프트·특성·모델을 바꾸면 prompt_hash 별로 표본을 새로 센다.
    **사전 확률 약 20%** — 입력이 가격 파생 수치뿐이라 xsec_chars·regime_quality 가 '방향 정보 거의 없음'을 보인 축이다.
  · **선결(사용자 실행)**: GitHub secrets `ANTHROPIC_API_KEY` 등록(없으면 매 실행 `[ai] ANTHROPIC_API_KEY 없음 — AI 판단 생략` 한 줄,
    거래 무영향) + `supabase_schema_ai_judge.sql` 실행(GRANT 포함 — perp_daily 교훈). 비용은 신호당 호출 1회, 월 수 달러 수준.
- **AI 판단 레이어 확장 — 특성 v2 · 청산 검토(그림자) · 평가 보고 자동화 (2026-10-26, 사용자 지시 "AI 를 통해서 판단 및 매매
  개선할 수 있는 항목들 개선해서 구현해")**: registry `ai_exit_prereg_2026_10_26` + `ai_judge_prereg_2026_10_23` 개정. **실거래 주문·청산·
  사이징·슬롯 무변경** — 바뀐 것은 AI 가 보는 입력, AI 가 기록하는 대상, 그 기록을 집계하는 코드다.
  · **진입 특성 v2(`PROMPT_VERSION=entry_v2_2026_10_26`)**: 포트폴리오 맥락(`book_*` — live 활성 수/상한 13/롱·숏 수/같은 패턴 수/같은
    종목 보유), 상위 TF 맥락(`d1_*` — 4h/1h 신호에 **신호봉 마감 시점에 닫힌 일봉만**, `_align_closed` 가 ts+1d ≤ 마감시각으로 고정 →
    형성 중인 일봉을 보면 룩어헤드), 손절 ATR 배수, 같은 종목 최근 5건 성과, 봉 시각. **prompt_version 컬럼 신설** — 종전 사전 등록의
    'prompt_hash 별로 표본을 센다' 는 **오류**였다(해시에 특성값이 들어가 신호마다 다르다). 집계 키는 (model, prompt_version), 구 행은 v1.
    키 등록 직후라 v1 표본은 0~수 건 — 결과를 본 뒤의 변경이 아니다.
  · **청산 검토(그림자) `ai_judge.judge_exits`** — 느린 틱(scheduler `--slow` → `paper_executor.run(stamp, slow=)`)에서만 방식D 로 들고 있는
    행(exit_spec 패턴·d_closed·진입봉 미특정 제외)을 **한 번의 배치 호출**로 hold/exit 판정해 `ai_judgments`(kind=exit, mark_px/unreal_ret/
    bars_held/live_mode) 에 적는다. 특성은 마크봉(마지막 행)까지 — 미실현·손절 거리·mfe/mae·보유/잔여 봉·레짐 전환·상태 지표.
    **어떤 모드에서도 주문에 닿지 않는다**(test_ai_judge §10: 결과는 ai_records 에만 들어가고 청산 코드가 읽지 않는다). 원칙 ②(청산 집행은
    코드) 그대로 — 효과가 확인돼도 실효 부여는 원칙 개정 + 사용자 결정. 계기: 실거래 손실의 대부분이 −8% 손절인데 규칙 기반 청산 변형은
    열 번 기각 → 규칙이 못 본 '지금 상태' 종합 판단에 정보가 있는지 기록으로 잰다. 사전 확률 약 15%.
    평가(사전 등록): 포지션마다 **첫 exit 제안** 시점 '마크봉 종가 청산 가상 수익 − 0.2%' 와 실제 방식D 수익의 차 adv. primary mean(adv|exit)
    ≥ +0.5%p AND > mean(adv|hold-only), 월 블록 부트 p<.10, n≥40 또는 4주. secondary exit 제안 포지션의 실제 손절률 > hold-only.
  · **평가 보고 자동화 `ai_judge_report.py` + `ai_judge_report.yml`(주간 월요일 01:41Z + dispatch, 읽기 전용)** — 사전 등록 기준(진입 primary·
    필터 비율 10~70%·n≥60 / 청산 primary·secondary)을 **코드가 계산**해 _ai_judge_report.md + 텔레그램으로 낸다. 사람이 표본·문턱을 고르지
    않게 하는 장치. secondary(veto 가상 자산곡선)는 OHLC 가 필요해 승격 시점에 별도 실행. 구 행(prompt_version NULL)은 'v1' 그룹.
  · **code_action 세분화** — 종전 live/paper/not_entered → slot_full / dup_live / cap_full / cap_pot_empty / size_skip / order_fail / kill_switch /
    paper_order_fail / paper_kill_switch. '왜 실주문이 없었나' 를 평가에서 가른다. 토큰 사용량(tokens_in/out) 기록으로 비용 추적.
  · **실거래 첫 실측 — 10/23~26 의 AI 호출은 전부 http_400 이었다(판단 0건 기록)**: 10/26 00:00Z 로그 `[ai] GRASS vol_awakening_4h
    판단 실패(http_400)`. 원인은 요청의 `temperature: 0` — Claude 5.5 계열은 기본값 외 샘플링 값에 400, API 2026-10-21 부터는 어떤 값이든
    400(claude-api 스킬 drift 표). 종전 코드는 HTTP 코드만 남겨 원인을 못 봤다. **수정**: 샘플링 파라미터 제거 · `output_config.effort=low` ·
    max_tokens 4000(생각 토큰 포함) · HTTP 오류 본문 type·message 기록 · 빈 답은 `empty_<stop_reason>`/`refusal:<category>` 기록.
    **모델 claude-sonnet-5-5 → claude-opus-5-5**(스킬 기본값, 비용 2x 지만 월 수 달러). '온도 0 결정론' 은 더 이상 성립하지 않는다 —
    model·prompt_version·features 기록으로 추적. 같은 실행의 `ai_judgments` 미존재(PGRST205)는 02:17Z 보고 워크플로가 0행을 정상
    읽어 사용자 SQL 1차 실행으로 해소 확인. **그림자 표본은 이 머지 뒤 첫 신호부터**(v1 표본 0건) — 승격 시계도 거기서 시작.
  · **선결(사용자)**: `supabase_schema_ai_judge.sql` **재실행**(멱등 — 확장 컬럼 10개 alter). 실행 전까지 insert_tolerant 가 그 컬럼을
    제외해 적재는 되지만 kind/prompt_version 이 비어 보고가 전부 v1 로 묶인다. 비용: 진입 신호당 1회 + 느린 틱당 배치 1회(≈6회/일).
  · **머지 후 첫 틱(04:00Z) 실측 — AI 는 돌고 DB 가 막혔다**: `[ai-exit] 그림자 청산 검토 6건 — exit 1 hold 5 | exit 제안: ETH(inverted_hammer)` ·
    `[ai] LINK equal_lows_4h long → reduce x0.5 (conf 0.55, 2769ms)`(근거가 d1_·book 7/13·sym_recent 등 v2 특성을 실제로 인용) — http_400 해소.
    그러나 `ai_judgments 컬럼 제거 한도 초과` 로 **7행 전부 유실(DB+0)** — `insert_tolerant` 가 모르는 컬럼을 한 번에 하나씩 최대 **8개**까지만
    빼는데 확장 컬럼이 **10개**라 사용자 SQL 재실행 전 DB 에서 구조적으로 실패했다. **수정**: `insert_tolerant(max_drop=)` 인자(기본 8 — 다른
    호출자 불변) + `push_db` 가 32 로 호출. 테스트가 가짜 DB 로 '10개 미존재에서 기본 한도는 유실·32 는 기록' 을 고정. SQL 재실행 전까지는
    틱마다 10회 재시도 뒤 기록되고(비용 무시 가능), 재실행하면 바로 1회.
  · **SQL 재실행을 제가 대신 못 했다 — Supabase 커넥터 범위 (2026-10-26 04:35Z, 사용자 지시 "너가 재실행해줘")**: 이 세션의
    Supabase 커넥터는 조직 'bbabaq1-rgb's Org'(NumPick 프로젝트 2개)만 보고, 거래 DB 프로젝트 `dyagijenawkywzqxmtgj`(crypto-bac…,
    다른 조직)는 `get_project`/`execute_sql` 모두 **permission denied**. 10/08~10/09 에는 같은 프로젝트에 질의가 됐으므로 그 뒤
    커넥터 재연결 때 범위가 좁아진 것(10/22 부터 같은 오류). 러너 서비스키는 PostgREST 라 DDL 불가, 컨테이너에 DB 자격 증명 없음 —
    **DDL 경로는 커넥터 재승인(claude.ai 커넥터 설정에서 Supabase 에 거래 DB 조직 포함) 뒤의 MCP 하나뿐.**
    · **대신 한 것 — 재실행 시점과 무관하게 표본이 깨지지 않게**: ① `ai_judge_report.kind_of/pv_of/col_or_feat` —
      kind 가 비면 decision 어휘(hold/exit ↔ take/reduce/skip, 서로 겹치지 않음)·특성 키로, prompt_version 이 비면 특성 마커
      (v2 진입 `stop_atr`/`bar_hour_utc`/`sym_recent_n`/`book_rows`, 청산 `bars_held`/`unreal_ret`/`mfe`/`bars_left`)로 되살리고
      unreal_ret/bars_held 는 features(JSON) 폴백. 테스트가 '컬럼이 있을 때와 평가 결과가 완전히 같다'를 고정.
      ② SQL 끝에 같은 규칙의 **백필 update 3개**(멱등, `where … is null`) — 재실행하면 그 전 행도 DB 에서 영구 복원.
      ③ 사전 등록 기준·문턱·표본 정의는 무변경(기록 0건 상태에서의 장부 규칙 추가 — 결과를 본 뒤의 변경이 아니다).
    · **해소 (2026-10-26 약 09:25Z)** — 사용자가 커넥터를 거래 DB 조직(crypto-backtest, `gvwbkapqxxseiopkanpq`)으로 재연결 →
      Claude 가 apply_migration(`ai_judgments_extend_2026_10_26`)으로 실행. ai_judgments 29컬럼, 기존 7행 kind·prompt_version
      백필 확인. **커넥터는 이제 crypto-backtest 조직만 본다**(Supabase 허가가 한 번에 한 조직 — NumPick 접근은 빠짐).
      claude.ai 커넥터 설정에서 쓰기 도구는 '승인 필요' 유지, Pause project 는 차단 권고(거래 DB 일시정지 = pg_cron 발화·기록 전부 정지).
      **자동 판정 주의**: 같은 세션의 positions 3컬럼 migration 은 auto 모드 분류기가 '운영 배포'로 1차 거절 → 사용자 명시 승인 뒤 통과.
  · **positions.ai_* 미기록 결함 (2026-10-26 12:00Z 실측 → 수정)**: 진입 포지션 dict 에는 ai_decision/ai_size_mult/ai_confidence 가
    있었으나 `push_positions_db` 의 컬럼 목록에서 빠져 DB 행이 늘 비어 있었다(첫 실측 ADA·AAVE). 3줄 추가로 수정, 주문 무관.
    판단 기록 원천은 ai_judgments 라 평가·승격 표본은 영향 없음.
  · 테스트: test_ai_judge 59→126건(v2 인과·배치 파싱·오류 격리·요청 형태·통합 지점·DB 내성·positions 판단 컬럼) / test_ai_judge_report 60건(매칭·부트 결정론·판정 규칙·확장 컬럼 없는 행 복원) — tests.yml.
- **A안 사전 등록 — 시간 비례 보유한도 (2026-10-22, 사용자 지시 "A안 사전등록해서 돌려줘")**: registry
  `time_prop_prereg_2026_10_22`. 닐리 파동 규모 관점(가격·시간 비례)이 매매에 **미반영**임을 확인한 뒤의 첫 시험.
  보유한도 = clip(round(k·형성봉수), 6, 180), 주 판정 k=1.0. 대상 triple_bottom_4h·equal_lows_4h. 짝지음 P1~P4 +
  포트폴리오 Q1~Q3 전부. DEPLOY_ON_PASS=False. 사전 확률 약 15%. validate_time_prop.py / test_time_prop.py / time_prop.yml.
  · **결과 REJECTED (run 39704050307) — 7개 기준 전부 실패, 진단 k=0.5·2.0 도 기각. 실거래 무변경(30봉 유지)**:
    짝지음 n=2091, k=1.0 diff **−0.496%p**(월부트 p .967, triple_bottom −0.255 / equal_lows −0.648, 전후반·holdout 전부 음수).
    형성 봉수 중앙 23이라 k=1.0 은 대부분 보유를 줄인다 — 바닥형의 수익 꼬리를 자른다. k=2.0(보유 늘림)은 train Calmar
    0.85→1.10 이지만 holdout −0.70→−0.81·부트 우위 10% — 사후 선택 금지. **닐리식 시간 비례 보유는 현행 고정 30봉을 못 이긴다.**
    청산 변형 열 번째 기각(E·F·G·H·T·R·X·ATR·D_time 에 이어).
- **Turtle Soup 4h 롱 REJECTED (2026-11-21, 자율 연구 R-009, run 44925941138)**: registry `turtle_soup_prereg_2026_11_21` / report_turtle_soup.md. 실거래 무변경, 사전 등록 deploy_on_pass=true 였으나 미통과. 20봉 저점(4봉 이상 전) 이탈 후 같은 봉 복귀, 방식D, validate_revival v3 프레임. 주 셀 ALL·top30 n=2913 mean −0.08% 승률 42% 엣지 +0.27%p boot_p .063 → C1 탈락, 국면 홀드아웃 n=1067 −0.21%, Calmar −0.65. bear 셀만 성능 통과이나 train 0(INCONCLUSIVE). liquidity_sweep 과 겹침 6%/37%. 사전 17% 중 기각 적중. 후속 R-128(4h 기준선 국면 의존)·R-129(bear 재시험, 2027-03 이후). validate_turtle_soup.py / test_turtle_soup.py / turtle_soup.yml
- **three_soldiers_4h holdout 약세 국면 층화 EPISODE_PHASE(약) (2026-11-22, 자율 연구 R-030, run 45045116402)**: registry `ts_phase_prereg_2026_11_22` / report_ts_phase.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. 실거래 복제 거래를 bull 에피소드로 층화: train n122 +2.83%(에피소드 2개 양수) / holdout n112 -0.28%(월 부트 P<0 .60), 음수는 2024-11~2025-11 에피소드(n90 -0.78%)에 몰리고 2026-09~(n22)는 +1.78%. 사전 EPISODE_PHASE 0.20(최빈 아님). 약세 자체가 통계적으로 약하고 에피소드 3개·달력 분할 교차라 확정 아님. 후속 R-132·R-133.
- **재개 전 점검 — 최소주문 통과 비율 PROBLEM (2026-11-11, 자율 연구 R-107, run 43060687815)**: registry `minorder_prereg_2026_11_11` / report_minorder.md. 계산 전용, 실거래 무변경, DEPLOY_ON_PASS=False. 라우팅 복제 667건(fvg 537·engulfing 130, 4h 패턴 미포함) 진입 시점 σ -> vol_scale -> 최소주문($10 증거금) 통과 비율: equity $90 0%(킬스위치) / $100 10.8% / $160 35% / $240 73%(최근 90일 52%) / $355 93%. 필요 equity 중앙 $186. 해제해도 $240 미만에선 고변동 신호부터 끊겨 검증 집합과 달라진다. 사전 PROBLEM 0.30 약한 오답. 재개·충전은 사용자 결정. 후속 R-108(4h 패턴)·R-109(포트폴리오 프레임). validate_minorder.py / test_minorder.py / minorder.yml
- **분포 조건 층(승률≥35%) 제거 시험 INCONCLUSIVE (2026-11-09, 자율 연구 R-070, run 42657186537)**: registry `dist_layer_prereg_2026_11_09` / report_dist_layer.md. 게이트·실거래 무변경, DEPLOY_ON_PASS=False. audit_winrate 셀 재사용, core 14셀 중 층 제거로 새로 들어오는 G_add 는 2셀(전부 triple_bottom_1d, 홀드아웃 +9.58%)·G_keep 12셀 +3.18%. 패턴 1개라 P1·P2 실패, 클러스터 부트 P3 는 퇴화. 사전 INCONCLUSIVE 0.55 적중. 증거가 한 패턴의 레짐 분해 2셀뿐이라 층 논쟁은 표본으로 결론 못 난다. 후속 R-104·R-105. validate_dist_layer.py / test_dist_layer.py / dist_layer.yml
- **4h 배포 패턴 최소주문 통과 비율 PROBLEM (2026-11-12, 자율 연구 R-108, run 43261205101)**: registry `minorder4h_prereg_2026_11_12` / report_minorder4h.md. 계산 전용, 실거래 무변경, DEPLOY_ON_PASS=False. R-107 의 1d 한정 한계를 4h 4종 7,168건(top30·레짐 게이트·방식D)으로 보완: equity $100 17.7% / $160 44.4% / **$240 72.8%(최근 90일 59.4%)** / $355 90.9%(최근 85.1%). 1d($240 73%)와 거의 같아 R-107 결론은 1d 한정이 아니다. 패턴별 $240: equal_lows 98% / triple_bottom 83% / three_soldiers 66% / vol_awakening 66%(신호 최다). 사전 PROBLEM 0.60 적중. 재개·충전·위험 수준은 사용자 결정. 후속 R-109. validate_minorder4h.py / test_minorder4h.py / minorder4h.yml
- **최소주문 스킵 원인 분리 THRESHOLD_HIGHER (2026-11-20, 자율 연구 R-124, run 44776008771)**: registry `minorder_split_prereg_2026_11_20` / report_minorder_split.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. `vg.simulate(skips=)` 읽기 전용 훅(None=종전 동일)으로 R-122 프레임 스킵을 슬롯/최소주문/노출상한/증거금으로 분리. risk 1.0% 최소주문/사이징도달: eq240 **55.6%** / eq355 **29.7%** / eq500 11.9% / eq750 0.6% (1.5%: 29.1/12.4/3.5/0.0%). 가설(240>=20%, 355<10%)의 후자 실패 -> 1.0% 로 재개하면 eq355 에서도 체결 집합이 검증과 달라진다(고σ 탈락), eq500 이상에서 해소. 1.5% 는 노출상한 스킵 약 700이 대신 걸림. holdout 풀 1.0% 71/53/32/11%. 사전 THRESHOLD_HIGHER 0.75 적중. 재개·충전·위험 수준은 사용자 결정. 후속 R-126·R-127.
- **재개 전 점검 — 시작 equity 별 최소주문 스킵 포트폴리오 NO_EFFECT (2026-11-16, 자율 연구 R-109, run 43911499371)**: registry `minorder_equity_prereg_2026_11_16` / report_minorder_equity.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. validate_portfolio 거래열·사이징 고정, 시작 equity 만 {160,240,355} 대 1000 으로 낮춰 최소주문 스킵을 경로 의존으로 넣음(`simulate(taken_out=)` 읽기 전용 훅 추가, None=종전 동일). 주 판정 eq 240 holdout Calmar -0.62 vs -0.78(차 +0.15, 부트 P(d>=0)=.71 — CI 안), train 차 -0.03 부호 반대. 체결 1250→606·MDD -93→-73% 이나 유의하지 않다. 사전 NO_EFFECT 0.55 적중. 킬스위치 미반영이 한계 — 후속 R-118·R-119.
- **정지 기간 그림자 재생 INCONCLUSIVE (2026-11-15, 자율 연구 R-114, run 43736841117)**: registry `halt_shadow_prereg_2026_11_15` / report_halt_shadow.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. 11-09 이후 신호를 방식D 로 재생(validate_portfolio 배포 집합)해 정지 전 실거래 풀과 비교: 해소 n=16<30, 전부 −8.20% 손절(중도절단 편향). 사전 INCONCLUSIVE 0.50 적중. 재개 근거 아님(재개는 사용자). 후속 R-116(2026-12-05 이후 성숙 거래)·R-117. validate_halt_shadow.py / test_halt_shadow.py(10) / halt_shadow.yml
- **최근 실거래 vs 이전 분포 INCONCLUSIVE (2026-11-14, 자율 연구 R-105, run 43616805805)**: registry `ledger_recent_prereg_2026_11_14` / report_ledger_recent.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. 11-04 이후 실거래 방식D 를 같은 단위(pattern|direction) 이전 실거래 풀(n>=10) 부트 분포와 비교: 최근 합산 n=9 < 10 이라 판정 불가(ai_elliott_btc 5건 −0.91% · vol_awakening 2건 −8.18% pct .12 · equal_lows/triple_bottom 각 1건 +). 사전 INCONCLUSIVE 0.30 범주 적중(최빈 WITHIN 0.50 은 빗나감). 정지 중이라 새 표본도 없다 → R-114(정지 기간 그림자 기록). 재개·위험 수준은 사용자 결정. validate_ledger_recent.py / test_ledger_recent.py(8) / ledger_recent.yml
- **최소주문 스킵 집합 수익 SKIP_PRESERVES, 경계 (2026-11-13, 자율 연구 R-110, run 43466744024)**: registry `minorder_ladder_prereg_2026_11_13` / report_minorder_ladder.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. 1d 라우팅+4h 4종 8,095건에서 E=$240 통과 5,921건 +2.07% vs 스킵 2,174건 +1.01%(차 −1.06%p, 월 블록 P(차>=0)=.099 — 문턱 .10 바로 안, 전후반 −1.68/−1.01). E=160 −0.78%p(P .14)·E=355 −0.76%p(P .26)는 문턱 밖. 패턴별: fvg 스킵 +1.48% vs 통과 +11.06%, engulfing −5.56% vs +3.57%에서만 크게 낮고 vol_awakening·triple_bottom·equal_lows 는 동률. 읽는 법: 최소주문이 끊는 고변동 신호는 평균이 낮아 스킵이 엣지를 깎지 않는다(약한 증거). 사전 PRESERVES 0.25 적중·최빈 INDETERMINATE 0.40 오답. 재개·충전은 사용자 결정. 후속 R-112(1d 고σ 제외 반증 3종)·R-113(월 내 σ 순위상관).
- **재개 전 점검 — equity 별 킬스위치 도달 확률 NO_SAFE_LEVEL (2026-11-17, 자율 연구 R-118, run 44128637975)**: registry `killswitch_prereg_2026_11_17` / report_killswitch.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. R-109 프레임에 킬스위치(equity<$100 신규 진입 중지, `validate_gap.simulate(floor=)` 훅, None=종전 동일)를 넣고 7일 창 52개 1년 부트 500회: P(도달) eq160 48.2% / 240 23.2% / 355 12.6% / 500 6.6% (holdout 풀 75.8/56.6/36.2/24.6%), 파산 0%. equity 에 민감하나 현행 risk 1.5% 에선 사다리 안에 5% 미만이 없다. 닫힌 거래 기준이라 하한. 사전 NO_SAFE_LEVEL 0.45 적중. 재개·충전·위험 수준은 사용자 결정. 후속 R-120(위험 x equity)·R-121(미실현 반영).
- **vol_awakening_4h 고립 신호 스킵 REJECTED (2026-11-10, 자율 연구 R-075, run 42857229622)**: registry `iso_skip_prereg_2026_11_10` / report_iso_skip.md. 실거래 무변경, DEPLOY_ON_PASS=False. R-072 사후 셀(동시 보유 c_open 하위 3분위)을 포트폴리오 프레임(va_drop 과 동일)에서 반증: train 경계 LO=30 으로 vol_awakening 중 c_open<=30 제거(train 711 / holdout 1,174건). I1(양 분할 Calmar 우위: train 1.18→1.64, holdout -0.78→-0.73)·I4(CAGR 우위·MDD 5%p 이내) 통과, **I2 실패**(같은 수 무작위 제거 대조 p95: train 1.70 / holdout -0.66 — 둘 다 못 넘음, 이득이 '아무 vol_awakening 이나 줄이면 생기는 것'과 구분 안 됨) **I3 실패**(스킵 거래 평균 -0.33% 월 블록 부트 P(mean>=0) .278, train +0.53% → holdout -0.86% 부호 역전 — 동시성은 시기 효과의 대리 변수). 사전 REJECTED 0.88 적중. c_open 은 슬롯 스킵 거래가 live 에서 열려 있지 않아 값이 달라질 수 있다는 한계도 남는다. 후속 R-106·R-107. validate_iso_skip.py / test_iso_skip.py(19) / iso_skip.yml
- **정지 규칙 작동 특성 R-062 (2026-10-29, run 40914678603)**: registry `steward_char_prereg_2026_10_29` / report_steward_char.md. 진단 전용, 실거래 무변경. 판정 **S1_OVERTRIGGER|S2_MISCALIBRATED** — 풀 sd 17% 에서 mu=+1% 전략을 52주 내 S1 79%·S2 29% 오정지(알파 5% 의 6배), mu=-2% 는 99% 정지·중앙 12건에 탐지. V 단위 정지 0, 백테스트상 fvg(n=19)·equal_lows_4h(n=105)가 S1 에 일찍 정지됐으나 이후 평균 +9.0%/+1.0%. 사전 확률 4/4 방향 적중. 후속 R-080(개정판, 이후 데이터에만 적용)·R-081.
- **위험 수준 x equity 킬스위치 도달 RISK_SCALES (2026-11-18, 자율 연구 R-120, run 44349788011)**: registry `risk_equity_prereg_2026_11_18` / report_risk_equity.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. R-118 프레임에 RISK_FRAC {0.5,1.0,1.5}% x equity {240,355,500,750}. P(도달) risk 0.5·1.0% 는 전 equity 0.0%, 현행 1.5% 는 21.4/10.6/6.6/3.4%(holdout 풀 57.2/40.6/28.0/15.2%). 1.0% 이하면 재개 equity 가 240 이라도 $100 킬스위치가 닿지 않는다 — 단 닫힌 거래 기준 하한이고 안전의 대가(수익·낙폭)는 미측정(R-122). 사전 RISK_SCALES 0.30 적중. 위험 수준·충전은 사용자 결정.
- **위험 수준 x equity 안전의 대가 MIXED (2026-11-19, 자율 연구 R-122, run 44568881977)**: registry `risk_cost_prereg_2026_11_19` / report_risk_cost.md. 진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False. R-120 프레임(T7 52창 부트 500회, 킬스위치 $100)에서 risk 0.5/1.0/1.5% x eq 240/355/500/750 의 성장배수·MDD·체결·스킵을 측정. 성장배수 중앙(eq355/500/750): 0.5% 1.35/1.36/1.35x(MDD -25~-31%) / 1.0% 1.41/1.46/1.38x(-53~-55%) / 1.5%(현행) 1.19/1.14/1.11x(-65~-68%) — **1.0% 가 1.5% 보다 성장이 높고 낙폭도 얕다**(수익분 비율 2.1~3.4, 문턱 0.70 통과). 단 (1.0%, eq240) 스킵 중앙 77.7% 로 스킵 기준 탈락 → MIXED. 0.5%/eq240 은 체결 0. holdout(bear)은 전 셀 손실이나 낮은 위험일수록 덜 잃음(성장 0.5% 0.87~0.91 / 1.0% 0.56~0.58 / 1.5% 0.35~0.42). 사전 MIXED 0.45 최빈 적중. 스킵이 슬롯 스킵 지배라 최소주문 분리 필요(설계 약점). R-084 의 CAGR 순서와 반대라 원인 분리 필요. 위험 수준·충전은 사용자 결정. 후속 R-124(최소주문 스킵 분리)·R-125(킬스위치 끄고 1.0% vs 1.5%).
- **steward 규칙 개정 후보 R-080 NO_CANDIDATE (2026-10-30, 자율 연구, run 41092253340)**: registry `steward_v2_prereg_2026_10_30` / report_steward_v2.md. 진단 전용, steward 상수·실거래 무변경. R-062 풀(8,237건 sd 17%)에서 후보 3개(S1 n20~40 부트 P<.10~.20, S2 α .002~.01)를 현행과 같은 거래열에 적용: mu=+1% lam=3 정지 확률 현행 .787 / C1 .517 / C2 .318 / C3 .403, mu=-2% 탐지 .985/.938/.860/.920(n 중앙 12/23/32/42). Q1·Q3·Q4 전 후보 실패, C3 만 Q2b 추가 실패. 문턱을 올리면 오정지·탐지가 같이 내려가 이진 분리가 안 된다. 사전 확률 V2_ADOPTABLE 0.10·NO_CANDIDATE 0.35 적중, TRADEOFF 0.55 오답. 후속 R-082(손실함수 기준 재설계)·R-083(수축).
- **steward 정지 규칙 손실함수 재설계 CURRENT_RETAINED (2026-11-04, 자율 연구 R-082, run 41869994761)**: registry `steward_loss_prereg_2026_11_04` / report_steward_loss.md. 연구 전용, steward 상수·실거래 무변경. R-080 의 확률 제약 대신 손익(정지 후 남은 거래 x -mu)을 백테스트 패턴 6개 평균의 수축 사전분포로 가중해 8개 규칙(NEVER·현행·C1~C3·L1~L3)을 비교. 기대 손익 J: NEVER 0 / 현행 -71.5 / C1 -29.7 / C2 -13.6 / C3 -14.4 / L1 -20.7 / L2 -45.6 / **L3(n>=60 P<.30·S2 n>=60 α.05 56일) -11.2** — L3 가 현행보다 +60.3(CI [57.7, 62.9])이고 양 lam·raw·decay·탐지 가드 통과이나 **c5(NEVER 보다 낫다) 실패** — 이 prior 하에선 어떤 정지 규칙도 안 하는 것보다 나쁘다. 현행이 가장 비싸다(양의 mu 단위를 정지하는 비용). prior 가 사후 선택된 배포 패턴의 백테스트 평균이라 낙관적이고 decay -1%p 에서도 전 규칙 음수 — 정지의 가치는 실거래 장부 prior 가 말할 영역(이 시험은 장부 입력 금지). 사전 확률 ADOPT 0.30 미채택·never_best 0.55 적중. 후속 R-092(장부 prior)·R-093(달러 손실 한도형 정지).
- **steward 규칙 실거래 장부 prior 재평가 INCONCLUSIVE (2026-11-05, 자율 연구 R-092, run 42066944346)**: registry `steward_ledger_prereg_2026_11_05` / report_steward_ledger.md. 연구 전용, steward 상수·실거래 무변경. R-082 와 같은 규칙 8개·격자·시드에서 prior 만 실거래 방식D 장부((pattern,direction) 단위 n>=20, 경험적 베이즈 수축)로 교체. 장부 222행이나 **n>=20 단위가 2개뿐**(사전 등록 하한 3 미달)이라 코드가 INCONCLUSIVE 를 냈다. 수축 mu −0.66/−0.62%(둘 다 음수), 참고 J: 현행 +41.9 / L2 +34.5 / L1 +24.0 / C3 +19.7 / C2 +18.7 / C1 +28.4 / L3 +16.7 / NEVER 0 — 백테스트 prior(R-082)와 부호가 뒤집혀 정지 규칙이 가치를 갖고 현행이 최대이나 단위 2개라 근거로 쓰지 않는다. 사전 확률 INCONCLUSIVE 0.30·ADOPT 0.15 미채택 적중, NEVER_PREFERRED 0.35 빗나감. 후속 R-095(단위≥3 재실행)·R-096(단위 n 기준을 사전에 낮춘 판).
- **steward 규칙 장부 prior 단위 n>=10 판 CURRENT_RETAINED (2026-11-06, 자율 연구 R-096, run 42254456752)**: registry `steward_ledger10_prereg_2026_11_06` / report_steward_ledger10.md. 연구 전용, steward 상수·실거래 무변경, DEPLOY_ON_PASS=False. R-092 와 같은 시험에서 MIN_UNIT_N 20→10·MIN_UNITS 3→4 만 실행 전 고정. 장부 227행·단위 8개, 수축 mu 전부 음수(−4.57~−0.36%). J: NEVER 0 / 현행 +109.5 / L2 +97.8 / L1 +75.4 / C1 +86.0 / C2 +67.1 / C3 +64.6 / L3 +51.9 — 최선 후보 L2 도 현행 대비 −11.6(CI 전부 음수)라 c1·c2·c3 실패. 장부 prior 에서는 정지 규칙이 NEVER 보다 가치 있고(R-082 백테스트 prior 와 반대) 현행 문턱이 최선. 사전 CURRENT_RETAINED 0.30·ADOPT 0.10 범주 적중. 한계: 한 국면(bull_btc 손실 지배) 장부·규칙 평가와 prior 가 같은 장부. 후속 R-098·R-099.
- **steward 규칙 가치의 prior 국면 의존성 PHASE_DEPENDENT (2026-11-07, 자율 연구 R-099, run 42392763384)**: registry `steward_phase_prereg_2026_11_07` / report_steward_phase.md. 연구 전용, steward 상수·실거래 무변경, DEPLOY_ON_PASS=False. R-096 의 음수 mu 가 10/10 이후 bull_btc 국면 지배 때문인지 보려고 장부 227행을 entry_date 2026-10-10 전(137)/후(90)로 나눠 prior 를 따로 만들고 규칙 8개·격자·시드·잡음 풀은 R-082/R-092 그대로 평가. **전**: 단위 5개 mu 전부 양수(0.66~1.53%), 현행 J −62.0 vs NEVER 0, 현행−NEVER CI [−64.8, −59.0] — 구분 불가가 아니라 **유의하게 NEVER 보다 나쁨**. **후**: 단위 3개 mu 전부 음수(−5.22~−0.35%), 현행 +195.9 CI [194.6, 197.1], 최선 후보 L2 가 현행 미만. 정지 규칙의 가치는 prior 부호를 그대로 따라가며 R-096 의 '현행 최선'은 최근 국면의 음수 mu 에 조건부다(R-082 백테스트 prior 와의 부호 불일치도 같은 기전). 사전 확률 PHASE_DEPENDENT 0.25 범주 적중, INCONCLUSIVE 0.40 빗나감(국면 전 단위 5·n137 로 요건 충족). 한계: 시간 전/후라 국면과 단위 구성 변화(전 5단위 vs 후 3단위 상이)·시간 감쇠 분리 불가, 규칙과 prior 가 같은 장부(순환), 후 arm 얇음. steward 상수 유지(변경은 신판+이후 데이터만). 후속 R-100(공통 단위·레짐 라벨 분할)·R-101(롤링 prior).
- **steward 공통 단위 전/후 분리 INCONCLUSIVE (2026-11-08, 자율 연구 R-100, run 42501217105)**: registry `steward_common_prereg_2026_11_08` / validate_steward_common.py. 연구 전용, steward 상수·실거래 무변경, DEPLOY_ON_PASS=False. R-099 의 전(5단위)/후(3단위) 부호 반전이 단위 구성 때문인지 보려고 양 arm n>=10 인 공통 단위만 남겨 단위 안 층화 부트스트랩. 공통 단위 2개(tp1_engulfing_1h·vol_awakening_4h long): 전 n59 +1.21% CI [-1.04, 3.77] / 후 n34 -4.26% CI [-5.48, -2.94] / 후-전 -5.47 CI [-8.39, -2.80]. 단위별 tp1 -0.28→-1.78%, vol_awakening +2.56→-5.44%. 후 arm 공통 거래 34 < 40 이라 코드 판정 INCONCLUSIVE(전 평균 CI 하한<0 이라 n 요건 없이도 PHASE_EFFECT 아님 — 사후 라벨 변경 안 함). 같은 단위에서도 전→후 하락이 CI 로 확인돼 단위 구성만의 효과는 아니나 시간 감쇠와 국면 분리 불가. 진단 공통 prior 현행-NEVER: 전 -28.6 / 후 +273.5(부호 R-099 와 동일). 사전 INCONCLUSIVE 0.35 적중, PHASE_EFFECT 0.25 오답. 후속 R-102(전향 데이터)·R-103(entry_regime 라벨 분할).
- **자율 연구 루프 신설 (2026-10-26, 사용자 지적 "우리 에이전트의 문제는 패턴이나 기법을 내가 말하는 것만 테스트하고 스스로
  조사하거나 탐구하지 않는 것. 규칙도 코드 원칙이라는 핑계로 진화하지 않고 있어. 이 체계를 개선해야 해")**: RESEARCH_LOOP.md /
  research_backlog.json / test_research_loop.py(40) + Claude Code Remote 예약 작업 "자율 연구 사이클 스포너"(KST 01:36 매일, 이 레포
  작업 세션에 자기 바인딩 → `create_session(source_url)` 로 자식 세션 생성, 자식의 마지막 메시지가 푸시 알림).
  · **지적은 기록이 뒷받침한다** — CLAUDE.md 에 '사용자 지시' 58회·'사용자 결정' 84회, 미완료 할 일 40건 중 7건이 사용자 결정 대기,
    트레이더 규칙 조사 생존 44건 중 사전 등록 0건, 레포가 스스로 남긴 실마리(D_close +4.3%p · kp_volshare 전 층 통과 · port_mkt
    양 분할 우위 · three_soldiers top30 PASSED · 승률→복권형 지표 '10/06 이후' 예정)가 전부 미착수. 청산 변형 열 번 기각은 측정이
    옳았던 것이지만 **열 번 모두 사용자가 고른 변형**이었다 — 규칙이 안 변한 원인은 코드 원칙이 아니라 후보 생성이 사용자 입력에
    매여 있던 것.
  · **루프**: 매일 한 세션이 backlog 에서 선결 충족·최우선 항목 하나를 잠그고(in_progress 커밋을 먼저 push) 사전 등록 → 구현 →
    테스트·PR·CI·머지 → 러너 결과 판독(사전 확률 채점) → 기록(report·CLAUDE.md·research_log·backlog) → **신규 가설 2개 이상 추가**
    → 마지막 메시지가 푸시 알림. 러너를 기다려야 하면 in_progress 로 두고 다음 사이클이 이어받는다. 한 사이클에 가설 하나.
  · **초기 backlog 19건**: ready 14(R-001 게이트 복권형 지표 · R-002 D_close 1d/4h · R-003 three_soldiers top30(deploy_on_pass) ·
    R-004 kp_volshare · R-005 손실 부검(월) · R-006 port_mkt · R-007 prio_edge 요인 분리 · R-008 연구 위생 감사 · R-009 Turtle Soup 4h ·
    R-010 낙폭 서킷 · R-011 요일 효과 · R-013 three_soldiers 형성 중 실측 · R-014 Bybit 펀딩 · R-015 방식R 판정 · R-017 문헌 스캔) /
    blocked 3(R-012 AI 특성 v3 는 11/16 이후 · R-016 유니버스 재스캔 12/04 · R-018 모멘텀 2027-03) / user_decision 1(R-019 닫힌 봉).
  · **불변**: 손절 · 사전 등록 전 결과 열람 금지 · 사후 선택 금지 · 자율 반영은 2026-09-05 규칙 + backlog deploy_on_pass 플래그 ·
    위험 수준/수동 청산/자금/게이트 문턱/원칙 ② 는 사용자. 새 패턴·청산 가족의 첫 시험은 deploy_on_pass=false 가 기본.
  · **첫 사이클 실측 (2026-10-26) — 예약 작업 직접 세션은 레포가 없다**: 예약 작업이 직접 만든 세션 두 번(05:35Z·06:13Z)은
    `sources: []`·태그 `config:no-git-repo` 로 각각 40초·28초 만에 끝났고 커밋 0(두 번째는 프롬프트에 add_repo 지시를 넣었는데도
    같았다). 이 세션이 `create_session(source_url=레포, model=claude-sonnet-5-5)` 로 띄운 자식(06:42Z)은 **22분 만에 R-002 완주** —
    잠금 06:43 → 사전 등록·구현 06:47 → 러너(dclose.yml, 브랜치 push 트리거) 06:47~06:59 → 결과 07:00 → PR #125 머지 07:03,
    비용 $2.73. 감사: 사전 등록 커밋이 결과 커밋보다 먼저 · 실거래 코드 무변경(새 파일 + 등록만) · 판정 'MIXED' 는 사전 등록이
    정의한 범주(P1·P2 통과, P3 실패) · 스모크는 합성 데이터만(공개) · 신규 가설 R-020·R-021 은 결과의 기전에서 파생.
    → 예약 작업을 **스포너**(이 세션 바인딩, trig_01WQhCMF5RTf3mYKJ3JQGLAY)로 교체, 종전 작업은 비활성(이력 보존). 자식 프롬프트
    원본 `research_cycle_prompt.md`, 스포너 프롬프트 사본 `research_spawner_prompt.md`. **의존성**: 스포너 세션이 아카이브되면
    예약 작업을 다시 만들어야 한다(사본 그대로, 어느 세션에서든). 모델은 claude-sonnet-5-5 — 변경은 사용자 결정.
  · 되돌리기: 예약 작업 삭제 한 번(파일 셋은 남아도 아무 동작을 안 한다).
  · **중단 (2026-11-23, 사용자 결정 "연구 사이클 소득이 없지? 중단해")** — 스포너 예약 작업(trig_01WQhCMF5RTf3mYKJ3JQGLAY)을
    **비활성화**(삭제 아님 — 이력 보존, 재개는 update_trigger enabled=true 한 번). 10/26~11/22 사이클 33건 완료, **실거래 반영 0건**:
    기각·판정 불가·진단이 전부였고 남은 것은 재개 판단용 진단 수치(R-063 괴리 분해, R-107/108 최소주문, R-118/120/122/124 킬스위치·
    위험 수준)뿐이다. 비용은 사이클당 약 $2.4~3.6. 파일(RESEARCH_LOOP.md·research_backlog.json·research_cycle_prompt.md·steward.py)은
    그대로 두고, steward.yml(매일 16:13Z, 읽기 전용 판정)도 계속 돈다 — 다만 판정을 집행하던 사이클 0단계가 없어져 발동이 나도
    자동 집행되지 않는다(전체 매매 정지 중이라 지금은 영향 없음, 재개 시 정지·시동 집행 주체를 다시 정해야 한다).
- **D_close — 방식D 손절 저가→종가 1d/4h 7셀 짝지음 (2026-10-26, 자율 연구 R-002, run 40281874611)**: registry `dclose_prereg_2026_10_26` / report_dclose.md.
  **판정 MIXED, 실거래 무변경(DEPLOY_ON_PASS=False).** 풀링 n=8815 평균차 +0.373%p t 4.72, 월 블록 부트 ≤0 .065 통과이나 **셀 양수 4/7(P3 실패)** —
  우위는 vol_awakening_4h(n=5081, +0.49%p t 6.46) 한 셀이 끌고 가며 equal_lows_4h 는 -0.12%p(t -2.18)로 유의 열세. 전반 +0.70 / 후반 +0.04%p, 최근 365일 +0.05%로 소멸 중.
  기전은 상쇄: D 손절 3521건 중 일부 회복(-8.2→-7.27%)하나 종가 손절 평균 -9.6%(-8% 보다 깊음). 재해 손절 -15% 비용은 ≈0(nocat 차 +0.005%p).
  P5 자산곡선은 슬롯 범람 프레임(CAGR -40%)이라 무의미. 사전 확률(P1 0.20/전체 0.12) 방향 적중, 단일 셀 지배는 예상 못 함. 후속 R-020·R-021.
  validate_dclose.py / test_dclose.py / dclose.yml
- **D_close 이득의 출처 — vol_awakening_4h 반증 3종 REAL_CELL_EFFECT (2026-10-26, 자율 연구 R-020, run 40313723250)**: registry `dclose_vol_prereg_2026_10_26` / report_dclose_vol.md.
  **실거래 무변경, DEPLOY_ON_PASS=False.** R-002 풀링 이득이 사후 선택 셀 하나에 몰려 validate_ih_exit 식 반증을 선행.
  · F1 전후반 +0.85/+0.15%p · F2 월 블록 부트 2.5백분위 +0.157%p · F3 무작위 진입 대조(30회) 95백분위 +0.195%p < 셀 +0.495%p(t 6.46, n=5081) → 3/3.
  · **사전 0.15 오답.** 다만 진단 C_month(같은 종목·같은 달 무작위) +0.34%p 가 셀의 약 70% — 환경 효과가 크고 고유분은 약 +0.15%p. 동료 4h 3셀은 ≈0(−0.12/+0.04/−0.17) 이라 일반 4h 현상은 아님. 후반 감쇠.
  · 후속 R-040(C_month 판정 승격), R-041(변동성 분위 분해), R-021(슬롯 경합 프레임). 종가 손절 집행은 신규 코드라 반영은 사용자 결정.
- **D_close 포트폴리오 재측정 REJECTED (2026-10-26, 자율 연구 R-021 수동 가속, run 40313941954)**: registry `dclose_port_prereg_2026_10_26` / report_dclose_port.md.
  R-002 의 슬롯 범람 프레임 결함을 validate_portfolio(실거래 슬롯·증거금 경합)로 대체해 재측정. 신호 8,007, 청산만 D vs D_close.
  holdout Calmar D **-0.64** vs D_close **-0.80**(CAGR -59.6→-74.4%), 부트 우위 44%, J1·J2·J3·J5 실패. 신호당 평균은 D_close +0.49%p 높으나
  체결이 holdout 1120→830(-26%): 보유 4.48→5.04일이 증거금을 더 오래 잡는다. **슬롯 스킵은 비슷하고 증거금 스킵이 늘었다 — 병목은 슬롯이 아니라 증거금.**
  사전 확률(REJECTED) 방향 적중. `sizing_vol.collect_all`/`validate_portfolio.collect_1d·collect_4h` 에 `outcome_fn=None` 훅(None=종전 동일, test_dclose_port 고정).
  **실거래 무변경, 종가 손절 전환 근거 없음.** 후속 R-050(체결 정합 분해)·R-051(증거금 기준 우선순위).
- **레버리지 기본값 결함 — 엔진 청산 달러 손익 2/3 기록 · 총 명목가 상한 느슨 → 수정·과거 보정 (2026-10-26, 사용자 승인
  "이번에 변경되는것들 전부 목록화해줘 전부 승인")**: registry `leverage_default_defect_2026_10_26`. AI 기록용 SQL 을 실행하려고
  positions 스키마와 코드 경로를 점검하다 발견.
  · **결함**: paper_executor 세 곳이 레버리지를 live_order 에서만 읽고 없으면 **2배**(엔진 D 청산 pnl_live_usd · 총 명목가 상한의
    열린 노출) 또는 **1배**(OCO 집행 확인 손익)로 가정했다. 러너는 매 실행 DB 에서 포지션을 복원하는데 positions 에 leverage
    컬럼이 없어 live_order 가 늘 유실됐고, 실제 레버리지는 2026-09-04 08:51Z(#17) 진입분부터 **3배**다.
  · **증거(DB)**: 9/04 이후 진입 엔진 청산 실거래 74건의 역산 레버리지(pnl ÷ 수익률 ÷ 증거금) **1.953~2.097, 전부 2배**.
    같은 기간 거래소 체결분(OKX 실손익)은 주별 중앙 **2.87~2.97배**.
  · **영향 ① 기록**: 엔진이 닫은 거래(만기·레짐 전환·엔진 손절·tp1 엔진 익절)의 달러 손익이 실제의 2/3. 거래소 체결분은 정확.
    10/22 관찰 보고의 '+$1.61' 이 이 결함으로 작게 나왔다 — 보정 후 **+$75.32**. % 수익률·건수·손절 비율은 무관.
  · **영향 ② 실거래 위험 계산**: 총 명목가 상한(자산 x 2.5)이 열린 노출을 실제의 2/3 로 세어 실효 상한이 약 3.75배였다.
    2026-09-18 결정의 전제('건당 18.75% 라 13.3개에서 상한')가 성립하지 않았고 MAX_POS 13 이 먼저 걸려 왔다.
  · **수정 3종**: ① 코드 — `paper_executor.live_notional_of`(= 증거금 x `live_leverage_of`, 유실 시 LIVE_CAPS·sizing.LEV_CAP)를
    세 곳에 적용하고 '모르면 N배' 기본값 제거. 같은 계산에서 **유령 행(D 청산 완료·A 만 남음)을 명목가 합계에서 뺀다** —
    실포지션이 없는 행이고 슬롯 계수는 2026-09-08 결정 C 로 이미 빼고 있다. test_executor_safety +9(복원 메인 행 3배 ·
    cap 행 LIVE_CAPS · OCO 집행 손익 동작 · 기본값 잔존 금지 · 유령 행 제외). ② DB — positions.qty/leverage/sl_order_id 추가(supabase_schema_patch_2026_09 의 9/17 미적용분, 나머지
    컬럼은 이미 있었다) → 새 포지션부터 live_order 가 복원돼 겹친 종목 청산 수량·배리어 행 OCO 가드·레버리지가 정확해진다.
    ③ 과거 보정 — supabase_fix_pnl_leverage_2026_10_26.sql: 대상 74건 pnl_live_usd x1.5, 합계 +143.48 → +215.22, id 해시 보정 전후
    일치, 2배로 남은 행 0. 멱등(2배 밴드 조건)이라 코드 머지 전 사이 기록분은 같은 파일 재실행으로 보정한다.
  · **동작 변화(의도된 것)**: 총 명목가 상한이 설계대로 계산돼 **열린 포지션이 많을 때 신규 진입이 종전보다 일찍 상한 스킵**될 수
    있다. 위험 상수(RISK_FRAC 1.5% · LEV_CAP 3 · MAX_POS 13 · 상한 2.5배)는 불변 — 계산만 바로잡았다. 그 외 진입·청산 규칙 불변.
  · 한계: 엔진 청산 수익률이 체결가를 모를 때 봉 기준(예: 손절 −8.2%)이라 보정 달러도 추정이다. daily_summary 는 페이퍼
    pnl_usd 를 써서 무관. 9/04 이전 진입분은 실제 2배라 대상 아님.
- **three_soldiers_4h 코호트 all → top30 축소 REJECTED (2026-10-26, 자율 연구 R-003 수동 가속, run 40313502181)**: registry `ts_top30_prereg_2026_10_26` / report_ts_top30.md.
  validate_portfolio 프레임에서 three_soldiers 거래 중 순위≥30 을 제거한 arm 대 현행. **걸러진 135건은 음수가 아니라 +2.28%**(train +4.58% / holdout -0.79%), 월 블록 부트 P(평균<0)=0.116 로 F1 탈락. 포트폴리오 holdout Calmar current -0.64 vs top30 -0.80, J1·J2·J5 실패(J3 63%·J4 통과). 남는 101건 train +2.30% / holdout +0.88%.
  revival 의 'top30 PASSED / all REJECTED' 는 패턴 단독 프레임의 관찰이었고 포트폴리오에서는 순위 밖 거래가 오히려 양의 기여라 축소할 근거가 없다. 사전 확률 PASSED 0.30 — 탈락 쪽 경고 적중. **실거래 무변경, cohort 미추가.** 한계: 정적 순위·달력 분할. validate_ts_top30.py / test_ts_top30.py(18) / ts_top30.yml
- **bull_btc 레짐 롱 신규 진입 정지 REJECTED (2026-10-26, 자율 연구 R-060, run 40340912571)**: registry `bull_btc_prereg_2026_10_26` / report_bull_btc.md.
  validate_portfolio 프레임에서 진입 레짐 bull_btc 롱 4,673건을 전부 뺀 arm 대 현행. 판정 K1·K5·K6 실패 — 제거 거래 holdout(bull_btc 최근 365일) n=2729 평균 **+3.67%**,
  부트 우위 1%, 같은 수 무작위 제거 대비 5백분위. 에피소드별로는 2025-08~11(-3.44%)·2026-10~(-4.47%) 짧은 에피소드만 음수, 긴 에피소드는 +1.7/+5.4%.
  **괴리**: 거래 평균 +2.78% 인데 current 곡선 CAGR -13.4%·MDD -97.7% — 건당 평균과 복리 곡선이 반대 부호라 이 프레임 절대 수준은 예보로 못 읽는다(R-063).
  사전 확률 PASSED 0.20 적중, 예상 실패 지점(K2)은 오답. **실거래 무변경**, 정지 변경 없음. BTC 낙폭 버킷 진단은 detlib 키 오류(`c`)로 빔 → R-064 에서 수정.
  `vp.simulate(path=)` 읽기 전용 훅 추가(None=종전 동일, test_bull_btc·test_dclose_port 고정). validate_bull_btc.py / test_bull_btc.py(30) / bull_btc.yml
- **tp1 정지 + 정지·시동 권한 위임 — 운용 점검(steward) 신설 (2026-10-26, 사용자 결정 "tp1 정지해줘 그리고 ai 한테 아예 정지 및
  시동 권한을 일임해서 투자하고 싶어")**: registry `steward_rules_2026_10_26`. 핵심 원칙 '운용 위임' 참조.
  · **tp1_engulfing_1h 신규 진입 정지** — adopted_1h_patterns → suspended_1h_patterns, registry status suspended_user.
    실거래 누적 38건(9/10~10/21 청산) 수익 30건(79%)이나 평균 −0.505%·실현 −$39.54 — 손익분기 승률 91.11% 미달로
    백테스트 6판의 음수 기대값 그대로. 레짐별 bull_altseason n28 −0.28% / bull_btc n10 −1.14%. 10/22 재가동 뒤 청산 0건이고
    열린 SOL 1건(10/22 진입)은 exit_spec·live_cap 유지로 OCO(손절 96.62/익절 106.07)가 계속 관리한다.
  · **위임 범위**: 배포 단위(패턴·패턴×레짐 셀)의 신규 진입 정지·재개·신규 배포, 전체 신규 진입 정지(trading_halt)와 해제,
    AI 판단 veto 전환을 에이전트가 사용자 확인 없이 집행. **사용자에게 남는 것**: 위험 수준(RISK_FRAC/LEV_CAP/MAX_POS/
    EQUITY_FLOOR·live_cap) · 열린 포지션 수동 청산 · 자금 이동 · 게이트 문턱 · 원칙 ②(AI 청산 실효). 정지는 늘 **신규 진입만** 막는다.
  · **규칙(결과 전에 적은 판정만 집행)** — S1 미확인(U 등급)+실거래 n≥10·평균<0 / S2 등급 무관 n≥20·평균<0·28일 이상·
    주 클러스터 부트 P(평균≥0)<.05 / S3 실행 결함 즉시 / S4 10/26 이후 사전 등록 재검증 REJECTED+OOS 음수(실거래 n≥20·양수면 보류).
    재개 R1 확인 시험 통과(2026-09-05 규칙) / R2 정지 이후 데이터를 포함한 재시험 통과로만(사용자 강제 전략은 R1 없이 재개 안 함) /
    R3 ai_judge 사전 등록 기준 충족 시 veto. 전체 정지 H 는 손절 보장이 깨지는 운용 결함에만 — **낙폭 기반 자동 정지는 근거가
    없어(R-010 미시험) 규칙에 넣지 않았다.** V(확인) 등급은 triple_bottom_4h·vol_awakening_4h(guard_v5)·cascade(cascade_realistic)뿐.
  · **왜 규칙인가**: 권한은 AI 에게 넘기되 판정은 재량이 아니라 사전 등록 규칙으로 — AI 주관 판단이 영점을 이긴 증거가 아직 없고,
    규칙이면 정지가 언제 왜 일어났는지 재현된다. 규칙을 고치는 것도 에이전트 몫이지만 새 판을 registry 에 쓰고 이후 데이터에만
    적용한다(소급·특정 전략 겨냥 금지).
  · **장치**: `steward.py`(읽기 전용 — trades 실거래 방식D·universe·direction_switch 로 S1·S2 판정, 패턴 층 표본은 '지금 켜진
    레짐'의 거래만) + `steward.yml`(매일 16:13Z + dispatch, 발동 시 텔레그램) + 자율 연구 사이클 0단계 '운용 점검'(최신 실행을
    읽어 발동 조치를 PR 로 집행) + `paper_executor.trading_halt_state()`(universe.json `trading_halt` — 킬스위치 경로 재사용,
    파싱 실패 fail-closed, 현재 꺼짐). test_steward.py(59) · test_executor_safety +13.
  · **판정 전달 경로 = check-run 주석**: 자식 세션의 gh 는 잡 로그 다운로드(외부 저장소 리다이렉트)를 거부한다. 그래서
    steward 는 판정을 `::warning title=steward S1::…`/`::notice title=steward 발동 없음::…` 으로, 체결 엔진은 손절 등록 실패·손절
    재등록을 `::warning title=ops …::` 로 찍고(`paper_executor.ops_annotation`, 출력 전용·Actions 안에서만) 세션은
    `check-runs/{job id}/annotations` 로 읽는다. 첫 실DB 실행(run 40336389774)이 오프라인 판정과 같았다 — 발동 1건 inverted_hammer S1.
  · **첫 적용(맹검 아님 — 규칙을 쓰기 전에 실거래 표를 봤다)**: 오프라인 실행에서 S1 **tp1**(n38 −0.51%, 이미 정지)·
    **inverted_hammer**(n17 −0.73%, 등급 U — v4 REJECTED·exit_consistency bp .69) 발동. 10/22 사용자가 ih 를 유지했던 결정을
    위임 규칙이 뒤집는 것이라 그 사실을 기록한다. vol_awakening_4h(V)는 패턴 n45 −0.21% P .44 로 미발동, bull_btc 셀 n14 −6.33% 는 n<20.
    fvg 롱은 켜진 레짐(bull_btc) 표본이 n5 라 미발동(꺼진 altseason 12건은 세지 않는다).
  · **승인 경위**: 첫 커밋을 자동 권한 검사가 '에이전트가 자기 권한을 넓히는 변경'으로 막아 tp1 정지만 먼저 반영했고(PR #133),
    위임 범위·규칙·사용자 몫·첫 조치(inverted_hammer 정지)를 설명한 뒤 사용자가 '위임 진행'을 선택해 반영했다(같은 날, 요청도 재전송).
  · **관찰(규칙 밖)**: 10/10 bull_btc 전환 이후 알트 롱 실거래 40건 평균 약 −5.4%(vol_awakening 1/14 승, fvg 0/5, triple_bottom_4h 1/4,
    three_soldiers 0/3, tp1 −1.14%) — 한 국면(약 2주)이라 패턴별 규칙은 대부분 미발동. 레짐 단위 가설은 사전 등록 시험 **R-060** 으로 판정한다.
  · **첫 집행 — inverted_hammer S1 (2026-10-26, steward run 40339180662 · PR #135)**: 규칙 머지(PR #134) → master 에서 운용 점검 →
    주석 `steward S1 inverted_hammer·long (패턴) n=17 평균 −0.73%` → 집행 순서로 남겼다. universe.json adopted_patterns →
    suspended_patterns(`suspended_by` = 규칙 id, tf 1d), registry status **suspended_steward**(사용자 결정 정지 suspended_user 와 구분)
    + `steward_rules_2026_10_26.actions` 에 집행 기록. **1d adopted_patterns 는 이제 비어 있다** — 1d 신규 진입은 FOCUS
    (engulfing/fvg, 레짐 라우팅)뿐이고 PATTERN_UNIVERSE 의 ih→majors 매핑은 남아도 쓰이지 않는다. 열린 ETH(10/16)·XRP(10/18)
    2건은 방식D 1d 규칙·거래소 손절로 끝까지 간다(`_pattern_tf` 가 suspended 목록을 읽어 1d 유지). 재개는 R2 로만.
    스포너 사후 감사도 이 종류의 PR(universe 이동·ROUTING FLAT·trading_halt)을 '실거래 코드 무단 변경'이 아니라 규칙 집행으로
    보고, PR 본문의 규칙·n·평균·run id 가 그 run 의 주석과 맞는지만 확인하도록 고쳤다(research_spawner_prompt.md ④).
    **운영 메모**: 첫 dispatch(run 40337966297)는 잡이 생성되지 않은 채 대기열에 8분 멈췄고 취소 API 도 409('아직 queued 전')로
    거부했다 — 다시 dispatch 하자 10초 안에 돌았다. 사이클 세션은 dispatch 뒤 run 이 5분 넘게 잡 없이 queued 면 재dispatch 한다.
- **게이트 복권형 지표 대체 시험 R-001 INCONCLUSIVE (2026-10-26, 자율 연구, run 40361969714)**: registry `lottery_gate_prereg_2026_10_26` / report_lottery_gate.md.
  승률≥35% 대신 L=(top5≤50% ∧ 절사평균>0) 적용. audit_winrate 셀 모집단 재사용, core 17셀에서 L통과 1 / 탈락 16 / v2통과 11 → 표본 부족.
  v2탈락∧L통과 0셀 — triple_bottom_1d 전부 절사평균<0(−8% 손절에서 상하 절사가 우측 꼬리를 지워 중앙값처럼 작동). rho(홀드아웃): 승률 −0.10 / top5 +0.21 / 절사갭 −0.39.
  사전 확률(INCONCLUSIVE 0.40) 적중. **게이트·실거래 무변경**, 문턱 변경은 사용자 결정. 후속 R-070·R-071. validate_lottery_gate.py / test_lottery_gate.py / lottery_gate.yml

- **거래 평균 vs 자산곡선 괴리 분해 — 원인 b_4h_burst (2026-10-27, 자율 연구 R-063, run 40543690847)**: registry `gap_prereg_2026_10_27` / report_gap.md. **진단 전용, 실거래 무변경.**
  validate_portfolio 거래 7,602건(평균 +1.79%) 고정, 시뮬레이터를 한 번에 하나씩 해제. G0 전기간 CAGR -11.1% MDD -97.4%.
  · 돌아선 단계: vol_awakening 제외 **+22.4%** / 4h 전체 제외 **+37.5%** / risk 1.0% +12.7% / risk 0.5% +21.7%(MDD -65.8%, holdout -16.5%).
    슬롯 무제한 -27.0%·변동성 배율 1 -36.1%·상한 전부 해제 파산·우선순위 무작위 중앙 -13.0% — **슬롯·증거금 여유 가설 반증, 과다 노출 문제**.
  · **체결 선택 편향**: 체결 거래 평균 +0.57% vs 미체결 +2.41%(vol_awakening 체결 -0.55% vs 전체 +0.86%). 독립 베팅 가정 로그성장 +26.9 vs 실제 -0.51.
  · 사전 확률: 최다 가설 (c) 슬롯 경합 .35 오답, 차선 (b) .25 적중, (a) 낮게 본 것 적중. 위험 수준 적용은 사용자 결정(시험·보고까지). 후속 R-072·R-073·R-074.
  · 정정: R-060 의 거래 평균 +2.78% 는 bull_btc 롱 부분집합이고 전체 평균은 +1.79%. validate_gap.py / test_gap.py(21) / gap.yml
- **vol_awakening_4h 체결 선택 편향 — 동시성 가설 NO_SELECTION_BIAS (2026-10-28, 자율 연구 R-072, run 40729095231)**: registry `vol_burst_prereg_2026_10_28` / report_vol_burst.md.
  **진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False.** R-063 의 '체결 vol_awakening -0.55% vs 전체 +0.86%'가 진입 시점 동시성 때문인지 확인.
  · 5,040건 Spearman rho(c_open, ret) **+0.075**(P(rho>=0) .953 — 방향 반대), train +0.019/holdout +0.103, 3분위 -0.29/-0.06/**+2.97%**.
    월 내 demean rho -0.128(P .02) 만 가설 방향 — 월 간(+)과 월 내(-)가 상쇄되는 심슨형. S1~S4 전부 실패 → NO_SELECTION_BIAS.
  · 사전 0.25 오답. 의미: 일일 진입 상한(R-074)은 최상위 3분위를 자르는 방향이라 prior 0.06·priority 4 로 내림. 후속 R-075(고립 신호 스킵, 사후 선택 셀이라 반증 3종)·R-076(일 내 σ 순위).
  validate_vol_burst.py / test_vol_burst.py(19) / vol_burst.yml (validate_gap.simulate 에 open_at 선택 훅 — 기본 동작 불변)
- **위험 수준 격자 재측정 REJECTED (2026-10-31, 자율 연구 R-073, run 41220968340)**: registry `risk_grid_prereg_2026_10_31` / report_risk_grid.md. **진단 전용, 실거래 무변경, DEPLOY_ON_PASS=False.**
  · risk{0.5,1.0,1.5}% x MAX_POS{8,13}, 배포 집합 포트폴리오 프레임(validate_gap.simulate 재사용). 주 판정 (0.5%,13)·(1.0%,13) 이 J1 전기간·J2 holdout·J3 train 은 통과, **J4 짝지음 부트 Calmar 우위 16%·35%(문턱 60%) 실패**.
  · 실현 경로: 현행 CAGR -0.2% MDD -93% vs 1.0% +22.4%/-82% vs 0.5% +25.3%/-53% (R-063 효과 재현, train 도 1.21 -> 1.75). 그러나 블록 재표집 Calmar 중앙은 현행 4.75 > 1.0% 4.29 > 0.5% 3.41 — **'낮추면 기대값이 낫다'가 아니라 '이 경로에서 이겼다'**. 실현 순서가 재표집보다 나쁜 쪽(손실 군집이 20거래보다 길다). MDD중앙 -35% 통과는 0.5% 뿐(9월 결론 불변). MAX_POS 8 은 열세.
  · 사전 0.30 중 REJECTED 적중. 위험 수준은 사용자 결정 — 적용 없음. 후속 R-084(실현 경로 꼬리 위치·블록 길이 민감도)·R-085(총 명목가 상한 격자).
- **vol_awakening_4h 배포 제외 반증 REJECTED (2026-11-03, 자율 연구 R-089, run 41676722329)**: registry `va_drop_prereg_2026_11_03` / report_va_drop.md. **실거래 무변경, DEPLOY_ON_PASS=False.**
  · R-063 사후 셀(제거 시 CAGR −11%→+22%)을 포트폴리오 프레임에서 반증. K1(양 분할 Calmar 우위)·K4(CAGR·MDD) 통과, **K3 실패**(제거 거래 평균 +1.05%, P(mean≥0)=.866; train +2.58% / holdout −0.07%).
  · **K2 무효(내 설계 결함)**: vol_awakening 이 거래의 62% 라 '같은 수의 타 패턴 제거' 대조가 불가능해 분포가 단일값이 됐다. 기준 사후 변경 없이 무효로 기록, 판정은 K3 단독으로 성립. 사전 .15 방향 적중. 후속 R-090·R-091.
- **위험 격자 J4 T7 재판정 REJECTED (2026-11-02, 자율 연구 R-086, run 41491835415)**: registry `risk_grid_t7_prereg_2026_11_02` / report_risk_grid_t7.md. **계산 전용, 실거래 무변경, DEPLOY_ON_PASS=False.**
  · R-073 J4 의 B20 부트를 T7(진입 7일 창) 블록으로 교체. (0.5%,13)·(1.0%,13) J1~J3 통과, T7 짝지음 Calmar 우위 **46% / 57%** < 0.60 -> J4' 실패. B20 진단 18%/42%.
  · T7 중앙: 현행 Calmar 1.35 MDD -88.8% 파산근사 10.3% / 1.0% 1.38 -78.0% 4.7% / 0.5% 1.28 -50.7% 0.0% — 하향의 이득은 Calmar 가 아니라 낙폭·파산이고 Calmar 는 평평.
  · 사전 REJECTED 0.88 적중. 1.0% 의 57% 는 문턱 근처이나 사후 선택 금지 — 블록 길이 격자는 R-088 에서 사전 고정. 위험 수준은 사용자 결정(적용 없음). 후속 R-088·R-089.
- **실현 경로 꼬리 위치 PATH_CLUSTER (2026-11-01, 자율 연구 R-084, run 41327602171)**: registry `path_tail_prereg_2026_11_01` / report_path_tail.md. **계산 전용, 실거래 무변경, DEPLOY_ON_PASS=False.**
  · R-073 의 '실현 Calmar -0.00 vs 20거래 블록 부트 중앙 4.75' 격차를 계량. 현행(1.5%,13) 실현 CAGR -0.9% 의 부트 분위 **B20 0.3% / B60 2.7% / T7(진입 7일 창) 10.0%**,
    중앙 Calmar 4.22 -> 2.54 -> **1.84**(0.43배). 손실이 20거래보다 길게 7일 창 단위로 군집한다 — 기존 위험 수준 논의의 20거래 블록 부트(MDD중앙 -60.8% 등)는 낙관.
  · T7 중앙: 현행 MDD -87% / 1.0% -76% / 0.5% -49%, Calmar 1.84 / 1.79 / 1.59 — 현행이 Calmar 최고라 R-073 해석(낮추면 기대값이 낫다는 근거 아님) 유지. 위험 수준 적용은 사용자 결정.
  · 사전 확률 PATH_CLUSTER 0.35(최다) 적중. 후속 R-086(T7 로 R-073 J4 재판정)·R-087(손실 군집 부검).
- **AI 엘리엇 BTC 자율매매 시작 (2026-10-28, 사용자 결정 "엘리엇 파동에 따라 비트만 100usdt이하로 ai가 자율매매하도록 변경 원칙 변경")**:
  registry `ai_elliott_btc` / ai_elliott.py / test_ai_elliott.py / 핵심 원칙 '매매 결정 — 2026-10-28 개정'. **검증된 전략이 아니다** —
  레포의 엘리엇 환원 패턴은 전부 기각, 엘리엇 채점 장부 누적 브리어 0.243(무작위 보행 0.205). 손실 상한은 포트 $100.
  · **설정(사용자 선택, 같은 날)**: 전용 포트 $100 · 레버리지 3배 · 롱·숏 둘 다 · 매시간 판단(모델은 사용자 지정 — ai_elliott.MODEL, effort medium, 서버 폴백 default).
  · **흐름**: 매시 fast 틱(:03)마다 paper_executor 가 `ai_elliott.tick` 1회(daily --slow 틱에서는 안 부른다). 평탄이면 진입 결정을 신호로 만들어
    기존 진입 루프에 덧붙인다 — 킬스위치·캡 1포지션·중복·반대 방향·ledger 포트·signal_barrier 검증·거래소 OCO 를 전부 그대로 탄다. 보유면
    hold/close — close 는 `ai_close` 가 자기 몫만 시장가로(OCO 가 이미 집행됐으면 재주문 없이 그 체결로 기록). 킬스위치·정지 중엔 평탄 판단 생략.
  · **입력**: BTC 닫힌 봉 1h 120·4h 90·1d 100 + 고저 지그재그 피벗, ETH 1h·4h 피벗, 동결 카운트 요약, 포지션·포트·최근 거래·직전 판단 3개.
    출력은 JSON 스키마(행동·손절·익절·확신·파동 해석·무효화·근거 — 한국어). 판단 전부 ai_judgments(kind=elliott_btc, code_action=코드가 한 일).
  · **같이 바뀐 공통 경로**(전부 test_ai_elliott 고정): ① `net_opposite_live` — 같은 종목 반대 방향 실포지션이 있으면 **모든 신호** 진입 안 함
    (OKX net 모드에선 반대 주문이 기존 포지션을 상쇄한다. 메인은 지금 롱만 내므로 AI 숏 보유 중에만 의미) ② 같은 날 반복 매매 구분 —
    `trades.entry_ts` 컬럼 추가(apply_migration 적용·확인) + `_dedupe_delete`·`_ts_or_null`·복원 ts 대조(종전 날짜 키는 뒤 거래가 앞 행을
    지우고, 같은 날 새 포지션을 '청산됨'으로 복원할 수 있었다) ③ 복원 페이지 읽기 `_select_all`(1000행 상한 회피, 지금 trades 500행)
    ④ exchange 익절가 사전 검증(이미 지나간 익절가면 주문 전 거부) ⑤ 킬스위치 중 cap 패턴은 페이퍼 행을 안 만든다 ⑥ ledger 포트 `cap_pot`.
    tp1 복리 경로·메인 사이징·슬롯·배포 집합은 불변.
  · **제약**: 메인 marubozu BTC 롱(10/11 진입, 손절 76,313.7, 30봉 만기 ~11/10)이 열려 있는 동안 AI 는 BTC **숏을 열 수 없다**(net 가드).
    같은 방향(롱)은 겹쳐 들 수 있고 청산은 자기 몫만. 계좌 총 명목가 상한(자산 x2.5)에 AI 노출($300)이 들어간다. API 비용은 OKX 포트와 별개
    (하루 24회 — 토큰을 행마다 기록, 목표 월 $20~40). steward 범위 밖.
  · SDK: `anthropic>=2.3.0`(API 버전 2026-10-21 — 샘플링 파라미터를 보내지 않으므로 영향 없음). 실제 SDK 를 가짜 HTTP 전송으로 돌려 요청 본문
    (모델·fallbacks default·output_config effort+schema·베타 헤더)과 거절·429·400 매핑을 확인했다.
  · **첫 7틱(05:08~11:08Z) 전부 대기** — 회당 입력 약 1.57만 · 출력 약 340토큰(effort medium 에서 생각이 거의 없었다), 약 $0.035/회.
    대기 사유는 7번 모두 같았다 — 1h 박스(79,168~81,787) 안이라 방향 우위가 없고, 롱 손절을 박스 하단 79,168 에 두면 2~3% 라
    손익비가 1.5 미만, 숏은 net 가드로 막힘, 그리고 '대기가 기본값'(v1 프롬프트 문구를 그대로 인용). 15m 는 입력에 없었다.
  · **v2 — 15m~4h 다중 시간대 작은 차수 매매 (같은 날, 사용자 지시 "AI 를 쓰는 건 일봉상의 관점뿐 아니라 시간마다 15분봉~4시간봉 등 여러
    봉을 분석해 가며 더 작은 사이즈의 신호를 찾아서 매매하라는 것")**: `PROMPT_VERSION=elliott_v2_2026_10_28`.
    입력에 **BTC 15m 96봉(24시간)·15m 피벗(임계 0.3%)·15m ATR, ETH 15m 피벗** 추가. 프롬프트는 위에서 아래로 센다 — 4h·1d 로 큰 차수 위치와
    방향 편향, 1h 로 현재 스윙, 15m 로 내부 파동 — 그리고 **작은 차수 셋업**(조정 완료·1-2 뒤 3파 진입·5파 완성 반전·삼각형 돌파)을 매매한다.
    손절은 그 작은 차수 카운트의 무효화 지점(보통 0.3~2%), 익절은 같은 카운트의 피보나치 목표, 비용 0.2% 차감 후 손익비 1.5 이상.
    v1 의 'Waiting is the default and most hours should be wait'(채점 장부가 무작위 보행보다 나쁘다는 근거) 문구는 **뺐다** — 과매매 억제는
    이제 진입 기준이 맡는다. 응답에 **setup_tf**(판단을 이끈 시간대, 필수) 추가 → features 에 기록해 시간대별 성과를 나중에 가른다.
    effort medium → **high**, max_tokens 8000 → 16000, 타임아웃 90 → 150초. **15m 는 매시 7일 창만 수집**(`ai_elliott.FETCH_DAYS`,
    paper_executor 가 판단 직전에 받는다) — 기본 창(45일)은 OKX 호출이 약 35회라 매시간 낭비다. 실패하면 load_ohlcv 가 기본 창으로 받는다.
    **한도·가드·주문 경로는 한 줄도 안 바뀌었다**(BTC 1포지션·포트 $100·3배·손절 0.3~8%·OCO·net 가드·킬스위치).
    비용 추정: 입력 약 2만 토큰(실측 v1 문자 대비 토큰 비율로 환산) + 출력 effort high 수천 토큰 → **회당 약 $0.05~0.08, 월 약 $35~55**
    (v1 실측 월 약 $25). 실제 값은 행마다 기록되는 토큰으로 첫 틱 뒤 확인한다.
  · **v2 첫 틱 (12:03Z 발화 · 12:10Z 판단)**: wait · setup_tf 15m · conf 0.35 · 입력 19,470 / 출력 979 토큰 · 12.5초 → **약 $0.049/회
    (하루 약 $1.2, 월 약 $35)**. 15m 닫힌 봉 671개(7일 창) 정상 수집. 근거가 15m 수준으로 내려왔다 — '15m 80,806→81,787 상승 뒤
    a-b-c 조정이 50%(81,297)에서 진행, 롱이면 손절 약 80,780 · 목표 약 82,230 이라 손익비 1.5 한계선, 81,400 위 반등 확인이나
    81,787 돌파를 기다림'.
  · **v3 — RSI·EWO·다이버전스 + 엘리엇 형태 전체 목록 (같은 날, 사용자 질문 "엘리엇파동 관점 매매라고는 했지만 RSI 나 이중
    지그재그 등 유사 패턴을 전부 보는 거겠지")**: 답은 '아니다'였다 — v2 까지 RSI 는 입력에 없었고(봉·피벗·ATR 뿐), 세부 형태는
    'W-X-Y 결합' 일반 언급뿐이었다. `PROMPT_VERSION=elliott_v3_2026_10_28`.
    ① 피벗마다 **RSI(14, Wilder — detector_rsi_divergence 와 같은 계산)·EWO(중간가 SMA5−SMA35, %)**, 시간대마다 최근 RSI·EWO
    ② **다이버전스 요약을 코드가 계산**(마지막 두 고점·두 저점: 정규 bearish/bullish, 숨은 hidden_*; 형성 중 피벗 표시) — 모델의
    암산 오류를 막으려고 ③ 지시문에 **형태 전체 목록**(연장·5파 미달 임펄스, 리딩·엔딩 다이애고널, 단일·이중·삼중 지그재그,
    정규·확장·러닝 플랫, 수렴·배리어·확산 삼각형, 이중·삼중 결합)과 **판별 지침**(교대·채널·동등·거래량·모멘텀: 3파가 가장 강한
    RSI/EWO, 5파·C파는 다이버전스로 끝나기 쉽다, 4파는 EWO 를 0 근처로) + '지표·다이버전스 단독으로는 매매하지 않는다'
    ④ 응답에 **structure**(근거 형태 15종 열거, 필수) → features·로그에 기록해 형태별 성과를 나중에 가른다.
    **같이 고친 결함**: 고저점(지그재그) 계산이 신고점·신저점을 낸 봉 자신의 반대쪽 극값으로 꺾임을 확정해, 시가 근처 고점에서
    신저점으로 떨어진 봉을 '저점 뒤 반등 중'(같은 봉의 L·H 쌍)으로 찍었다(실측 15m 12:00 봉 고 81,225 → 저 80,774, 종가 80,798).
    v1 부터 있던 결함이고 15m(임계 0.3%)에서 특히 잦다 — 꺾임 확정을 다음 봉으로 미뤘다. 입력은 약 2.2만 토큰(+약 2,700)으로
    회당 약 $0.054, 월 약 $39 예상.
  · **마루보주 BTC 롱 수동 청산 → AI 숏 개방 (같은 날, 사용자 지시 "Ai매매 숏도 승인" → 선택 "마루보주 롱 지금 청산")**:
    숏은 설정상 처음부터 허용이었고 막던 것은 OKX net 모드 가드(열린 메인 BTC 롱과 상쇄되면 그 롱의 손절이 무력화된다)였다.
    대표님이 OKX 앱에서 직접 청산(약 12:05~12:08Z) → 12:10Z 틱 reconcile 이 'OKX청산'으로 기록, 남은 손절 algo 없음(고아 취소
    로그 없음), 같은 틱 AI 허용 행동이 open_long·open_short·wait 로 바뀜. 코드 변경 없음. 이후에도 메인 전략이 BTC 롱을 들면
    그동안 AI 숏은 다시 막히고, AI 숏 보유 중엔 메인 BTC 롱이 막힌다(net_opposite_live, 대칭).
  · **장부 결함 발견 — 기록된 마루보주 손익이 틀렸다(미보정, 사용자 결정 대기)**: 기록 exit 83,571.71 · +0.545% · +$1.19 는 OKX
    positions-history 의 **포지션 수명주기 평균**(closeAvgPx·realizedPnl)이다. BTC 롱은 10/09 tp1 진입 → 10/11 마루보주 합류 →
    10/11 tp1 익절(84,115) → 오늘 나머지 청산(약 81,100)이 **한 수명주기**라, 평균에 tp1 익절이 섞였다. 청산가 평균을 맞추려면
    10/11 에 tp1 몫(0.25계약 추정)보다 많은 약 0.34계약이 84.1k 근처에서 닫혀야 해 **마루보주 레그 일부가 그때 같이 닫혔을
    가능성**이 높다(당시는 positions.sl_order_id 를 복원 못 해 'OCO 이미 집행 → 시장가 재주문 안 함' 가드가 못 돌았다 — 10/26
    qty·sl_order_id 컬럼 추가로 이후엔 작동). 마루보주 실제 결과 추정 약 −0.5% · 약 −$0.7 (+$1.19 는 tp1 이익 +$1.875 를
    이중 계상). 정확한 값은 OKX 체결 내역(fills-history)이 있어야 나온다. **같은 결함이 AI 롱 + 메인 BTC 롱 겹침에서도 재발한다** —
    reconcile 이 (종목, 방향) 의 최신 수명주기 하나를 그 키의 남은 행에 그대로 붙이기 때문.
  · **15분 진입 판단 1주 시험 (2026-10-29 ~ 11-05, 사용자 지시 "진입판단을 15분마다 변경하는걸로 1주일만 테스트해보자 1주일 후에
    계속할지 중단할지 나한테 다시 물어봐줘")**: registry `ai_elliott_btc.entry_check_test_2026_10_29`. 계기는 같은 날 질문 "8만 중반에서
    급락이 나왔는데 왜 숏을 못 걸었나" — 매시 판단이라 판단 사이에 생긴 급락을 볼 기회가 없었던 것이 원인 중 하나였다.
    · **평탄일 때만 15분마다 진입 판단** — 매시 :03(fast 그대로) + :18/:33/:48(신설 `ai_quarter.yml`, Supabase pg_cron `gh_ai_quarter`).
      보유 판단(hold/close)은 매시 :03 그대로. 15분 틱 = `paper_executor.run(ai_only=True)`(`python paper_executor.py aitick`) —
      메인 전략의 신호·청산 평가·정합성 보정·손절 점검·레짐 계산은 **하지 않고**, AI 보유 중이면 자기 OCO 집행 여부만 본다
      (settle_by_algo). 진입은 같은 진입 루프·가드(킬스위치·정지·캡 1포지션·중복·반대 방향·ledger 포트·OCO)를 탄다.
    · **메인 실행을 취소시키지 않는 구조** — 메인 스케줄러와 같은 concurrency 그룹이면 큐에 들어오는 순간 대기 중인 메인 실행이
      취소된다(2026-09-02 실측). 그래서 **다른 그룹** + 게이트(UTC 분 14~52 밖 · 시험 기간 밖 · daily/fast 실행 중·대기 · 조회 실패면
      건너뜀) + timeout 9분(:48 실행도 :57 전 종료). 근거 실측: fast 100회 최대 종료 :12.7, daily 최대 7.6분.
    · **기준 가격·진입봉** — 기준 = 가장 최근에 닫힌 봉(15분 틱에선 15m 종가)이고 신호는 그 봉이 속한 1h 봉(형성 중)을 진입봉으로
      가리킨다. 포지션 tf 는 1h 그대로(시간청산 168봉·보유 판단 불변), 매시 :03 틱은 종전과 같은 값. AI 신호는 봉 시각이 정확히
      맞아야 진입한다 — 날짜 폴백(그날 첫 봉 가격)으로 들어가지 않게.
    · **같은 1h 봉 안 같은 방향 재진입은 막힌다**(중복 방어 키가 봉 시각) — 모델에게 그 방향을 미리 막고 이유를 알린다. 반대 방향은 가능.
    · **지시문** — 시험 중 모든 틱이 SYSTEM_Q15·버전 `elliott_v4q15_2026_10_29`(v3 에서 호출 주기 문장만 바꾸고 '자주 불린다고 진입
      기준이 낮아지지 않는다' 한 문장 추가). `universe.json ai_traders[].entry_check.until`(2026-11-05T06:30Z)이 지나면 코드가 스스로
      v3·매시 판단으로 돌아간다 — 크론이 남아 있어도 게이트가 건너뛴다. **2026-10-30 부터 v5q15 / 끝나면 v5**(아래 '숏 금지로 읽히는
      문장 정리').
    · **비용** — 평탄인 시간만큼 호출이 최대 4배(하루 최대 96회). v3 실측 회당 입력 약 2.24만·출력 0.6~1.7천 토큰.
    · **11-05 보고 → 계속·중단은 사용자 결정** — 판단 수(매시/15분 — features.tick), 진입 수와 15분 틱 진입 비중, 거래별 결과·승률·
      실현 손익·포트, API 비용(토큰), 중복 방어로 막힌 횟수(dup_dirs·dup_bar). 1주 표본으로 주기 우열을 통계로 가를 수는 없다.
    · **1주 보고 → 사용자 결정 "계속 — 1주 연장" (2026-11-05, until 11-12T06:30Z)**: registry `entry_check_test_2026_10_29.week1_result_2026_11_05`.
      시험 창(10-29 05:48Z~11-05 06:30Z) 판단 **495**(매시 169 · 15분 326, 오류 0 — 15분 틱의 97% 가 대기) · 진입 **15**(매시 6 + 15분 9 =
      **60%**) · 청산 14건 **승률 29% 실현 −$7.00**(10-29 15:00 ai_close 는 장부 −$1.39 대신 실제 체결 −$2.22 로 셈; 손절 8·익절 3·AI 조기청산 3,
      평균 보유 4.0h) · 전체 17건 승률 35% −$2.61(실제값), 포트 장부 $98.22 · 비용 **$26.9/주**(15분 틱 몫 $17.6 = **하루 +$2.5**, 시험 전
      매시만 하루 $1.2) · 같은 봉 재진입 안내 3건(시도 0) · **v5q15 '숏 불가' 오독 0건**(v3/v4q15 3건은 전부 PR #154 전) · ai_quarter 실행
      505 전부 성공, dispatch 실패 2(11-04 타임아웃·HTTP 500), 게이트 건너뜀은 종료 후 1회뿐. 15분 틱 진입 8건 +$1.31 vs 매시 틱 진입
      6건 −$8.32 는 **표본 14건 안의 흔들림** — 주기 우열 판정이 아니다. 중단을 고를 경우의 답도 받아 뒀다: ai_quarter.yml 은 유지하고 크론만
      해제. 11-12 에 같은 표로 다시 보고(예약 알림).
    · **2주차 보고 → 사용자 결정 "중단" (2026-11-12)**: registry `entry_check_test_2026_10_29.week2_result_2026_11_12`.
      2주차(11-05 06:30Z~11-12 06:30Z) **실가동 약 3.6일** — 11-08 21:45Z 청산 캐스케이드로 킬스위치($100 하한, 22:18~22:48 15분 틱 '평탄
      판단 생략' 로그 확인), 23:10Z 대표님 전체 정지 이후 판단 0. 판단 **114**(매시 88 · 15분 26, 오류 0, 15분 틱 대기 81%) · 진입 **6**(15분 5 =
      **83%**) · 청산 6건 **1승 5패 실현 −$8.17** — 손실은 11-05 하락장(79.7k→75.4k)에서 15분 틱이 3시간 안에 낸 롱 3건(−$8.24)이 전부 ·
      1주차 진입분 11-04 21:00 롱 −$1.81 별도 · 비용 **$6.28**(15분 틱 $1.53) · 같은 봉 재진입 안내 1 · 숏 오독 0 · 15분 실행 503(성공 500 ·
      startup_failure 3 = 11-11 20시 GitHub 쪽 · 게이트 건너뜀 1) · dispatch 실패 0. 포트 장부 **$88.24**(10-29 실제값 반영 $87.41).
      **주의 두 건**: ① 11-05 22:00 숏은 장부 '손절'인데 청산가 75,645.7 ≠ 손절가 76,250(시세상 11-06 00:00Z 에야 도달) — 손익·수량이
      75,645.7 청산과 정확히 맞아 손절 체결이 아닌 다른 청산(앱 수동 등)으로 보인다, 미확정 ② 11-06 이후 두 건은 계좌 가용잔고 부족으로
      증거금 $13(포트 약 $87.7 의 15%)으로 축소 진입(place_swap_entry free×0.9). 2주 합계 진입 21건이라 주기 우열은 통계로 못 가른다.
      **조치**: universe.json `entry_check` 제거(이력은 `entry_check_history`) · Supabase `cron.unschedule('gh_ai_quarter')` 실행(남은 크론
      4개 확인) · ai_quarter.yml 유지(수동 dispatch 해도 게이트 ②에서 끝남) · supabase_external_trigger.sql 에서 등록 줄 제거, 재개 명령은 주석.
      SYSTEM_Q15·entry_check_active 등 코드는 그대로(설정이 없으면 꺼짐). 지금은 매시 판단(v5)만, 전체 정지 중이라 실제 판단은 정지 해제 후부터.
    · **첫 실측 (10-29)** — 보유 경로 정상(05:48~14:18 '보유 중' 한 줄, 매시 hold 기록 v4q15 · tick hourly). 평탄 경로 첫 판단
      14:48Z wait — 빈 러너에서 BTC 1d/4h/1h·ETH 1h/4h 자동 수집 각 약 1초, 단계 29초, 오류 없음.
    · **결함 발견·수정 — 15분 틱이 OCO 청산을 못 봤다 (10-29)**: AI 롱 OCO 익절이 14:33:47Z 체결됐는데 6초 뒤 14:33 틱이 '보유 중'으로
      판단을 건너뛰었다. 원인 — **시장가 OCO 의 OKX algo 이력은 actualPx 가 빈 문자열**이다(state=effective · actualSide 는 준다).
      체결가는 집행으로 생긴 시장가 주문(ordIdList)의 avgPx 에만 있다 — 읽기 전용 진단 실행으로 AI OCO 3건 실측(81,570.7 · 80,940 ·
      80,752.2 = OKX 청산 이력과 일치). `exchange.algo_state` 가 그걸 안 봐서 actual_px 가 늘 None 이었고 **`settle_by_algo` 는 배포
      (2026-09-09) 이래 한 번도 기록하지 못했다**(tp1·cascade 포함 — 그 거래들은 매시 청산 이력 대조나 엔진 봉 판정으로 기록됐다).
      15분 틱은 settle_by_algo 하나에 기대므로 그대로 막혔다. **수정**: algo_state 가 시장가 주문의 수량 가중 체결가를 읽는다
      (조회 실패면 None — 트리거 가격 같은 근사치를 장부에 남기지 않는다) · settle_by_algo 실손익을 수수료 차감으로(같은 행 ret 과
      같은 식 — ai_close·엔진 D 청산과 일치, 종전 gross 는 기록된 적이 없어 과거 행 영향 없음). 주문 동작 무변경.
      **기각한 대안**: 15분 틱에 매시의 청산 이력 대조(키 = 종목·방향으로 맞춤)를 더하는 것 — 이력은 체결 뒤 몇 초 늦게 반영되고
      `get_okx_positions` 는 실패를 빈 목록으로 돌려줘, 직전 거래의 청산가를 지금 포지션에 붙일 위험이 4배 자주 생긴다. algo 는 그
      포지션 고유 id 라 정확하다. 앱 수동 청산(OCO 미집행)은 종전대로 매시 :03 대조가 잡는다(그 사이 15분 틱은 '보유 중').
      **남은 관찰(별도 과제)**: 매시 대조 자체도 같은 두 위험(이력 지연·포지션 조회 실패 → 빈 목록)을 안고 있다 — sl_order_id 가
      있는 행은 algo 상태로 먼저 교차 확인하면 막을 수 있다.
      test_exchange_stops(실측 응답 모양) · test_ai_elliott §15(실제 algo_state 를 스텁 거래소에 물린 e2e — 수정 없이 실패 확인).
    · **14:03Z fast 누락 — GitHub API 500 (10-29)**: pg_cron 은 정상 발화했으나 workflow_dispatch 가 HTTP 500('Failed to run workflow
      dispatch')으로 실패(gh_dispatch_log id 1743, 직후 14:18 ai_quarter 는 204). 운영 절차대로 14:34Z 수동 dispatch 로 보충 — 그 실행이
      AI 익절을 청산 이력으로 기록했다. 외부 트리거 전환 이래 두 번째 누락(첫째 9/13).
    · **결함 발견·수정 — 시장가 청산 체결가 미조회 + 같은 종목을 나눠 든 다른 행을 닫는 시장가 (10-29)**: 18:36Z 자체 점검에서
      15:18 진입분의 AI 조기 청산(17:09Z)이 장부에 81,240 으로 적힌 것을 발견했다 — 실제 체결 81,012.8(−0.28%), 장부 −$1.39 vs 실제 약
      −$2.22. 81,240 은 직전 1시간봉 종가다. 읽기 전용 진단 3회(OKX 주문 이력·주문 상세·현재 포지션·대기 algo)로 두 결함을 확인했다.
      ① **청산 체결가를 한 번도 못 읽었다** — `exchange.close_swap_position` 이 시장가 응답의 average 만 보는데 OKX 응답엔 체결가가 없다
      (진입 경로는 2026-09-03 에 주문 재조회로 고쳤고 청산만 빠짐). AI 조기 청산은 직전 봉 종가로, 엔진 만기 청산은 봉 시가로 적혔다
      (만기 7건 중 5건 0.14~0.59% 어긋남, 2건 일치). 엔진 쪽 '실체결가로 D 기록 교체' 분기는 그래서 한 번도 안 돌았다.
      수정: `_market_fill_px` — 주문을 다시 조회해 average(조회 실패면 종전 폴백). 진단에서 fetch_order 가 BTC 81,012.8·LTC 58.27·
      TRX 0.33043 을 주문 이력과 똑같이 돌려주는 것을 확인했다. **장부 기록만 바뀐다 — 엔진 시장가 청산과 AI 조기 청산이 이제 실제
      체결가로 적힌다(손절 집행은 종전대로 이론값 −8.2%).**
      ② **자기 손절·OCO 가 이미 체결된 뒤 엔진이 지분 비율 시장가를 내 같은 종목을 함께 든 다른 행을 닫았다 — 실측 3건**:
      10-21 15:09 ETH 0.31계약(inverted_hammer 몫, tp1 OCO 집행 뒤) / 10-21 19:08 SOL 0.58계약(triple_bottom_4h 몫, 같은 경로) /
      10-24 15:08 SOL 0.45계약(tp1 몫, triple_bottom 손절 집행 뒤 'stop' 판정). 셋 다 손절 주문 번호가 DB 왕복에서 유실된 행
      (positions.sl_order_id 는 10-26 추가)이고 수량이 지분 비율 계산과 소수 둘째 자리까지 맞는다. 10-24 14:16 엔 triple_bottom 손절
      주문(0.81)이 남은 0.23 을 넘어 tp1 몫 0.58 까지 팔았다(앞선 오주문의 연쇄). 수정: `paper_executor.engine_live_close` — 손절 번호를
      알면 algo 상태를 보고 집행됐으면 시장가 없이 기록(종전엔 배리어 행만 봤다 → 메인 행도), 모르면 종목을 나눠 들고 거래소 주문이
      지키는 가격(stop·배리어)에 닿았을 때 시장가 없이 기록. 그 밖(단독·만기·레짐 전환·시간 청산)은 종전과 같다. **주문을 줄이기만 한다.**
      **남은 장부-실포지션 차이(사용자 결정 대기)**: ETH inverted_hammer 장부 0.48 vs 실제 **0.17**계약(손절 주문 sz 0.48 은 reduceOnly
      라 안전) / SOL tp1(10-22) 장부 2.26 + triple_bottom(10-28) 1.07 = 3.33 vs 실제 **2.30**계약 — tp1 몫이 1.23 만 남았는데 tp1 OCO 는
      2.26 으로 걸려 있어, SOL 이 96.62(손절) 또는 106.07(익절)에 닿으면 **triple_bottom 몫 1.03 까지 함께 팔린다**(그 뒤 triple_bottom
      은 0.04 만 남는다). 손실이 커지는 방향은 아니지만 triple_bottom 행 기록이 실제와 달라진다. OCO 수량 정정·수동 정리는 열린
      포지션 관리라 사용자 몫.
      test_exchange_stops(체결가 재조회 7) · test_tp1_live(엔진 청산 판단 — 실측 3건을 실제 수량 그대로 재현 + 동작 불변).
    · **숏 금지로 읽히는 문장 정리 — 지시문 v5 (2026-10-30, 사용자 지시 "AI 엘리엇 숏도 허용이야 숏 허용되지 않는다는 문장 있으면
      삭제해")**: 허용 목록에 open_short 가 있는데도 판단문에 '숏은 허용되지 않는다'가 두 번 나왔다(10-28 23:08Z · 10-30 01:07Z — 둘 다
      관망이라 손해 없음). ① 지시문의 '(a direction can be blocked because the account nets BTC exposure with another strategy)' 를 지우고
      'long and short entries are both allowed' 로 바꿨다 ② 보유 중 방향 안내를 없앴다 — 거래소 실측(live_dir_keys)에 AI 자신의 포지션이
      들어 있어 반대 방향이 막힘으로 계산되고 'open_short blocked: another strategy …' 라는 거짓 문장이 붙었다(10-29 06:08Z 실측, 보유 중엔
      진입 행동이 없어 동작 영향은 없었다) ③ 평탄일 때 실제로 막히는 두 경우(다른 전략의 반대 방향 BTC 포지션 — OKX net 모드라 주문이 그
      포지션을 상쇄 / 같은 1h 봉 같은 방향 재진입)는 'unavailable on this call only … Both directions are otherwise allowed' 처럼 이번
      호출에 한정된 사정으로만 적는다. **코드의 net 가드·중복 방어는 그대로**(지우면 숏 주문이 메인 롱을 닫는다). 버전 v3/v4q15 →
      **v5 / v5q15** — 11-05 보고는 prompt_version 별로 나눠 센다. test_ai_elliott(보유 중 안내 없음 · 지시문 문구 · 일시 차단 문구).
    · **지시문 v6 — 진입 조건 네 가지를 코드가 강제 (2026-11-16, 사용자 지시 "①②③④ 다 반영해서 v6 만들어줘")**: 계기는 사용자 질문
      "예전에 손실했을 때보다 약 2주간 매매기법 업그레이드 된 부분은 없나" — **없었다**(판단 방식은 10-30 v5 이후 그대로, 바뀐 건 브리핑·
      채널 알림 봇뿐). 그래서 처음으로 실거래 24건(10-28~11-06)을 판단 기록과 맞춰 부검했다: **7승 17패(29%) −$11.75** · 첫 사흘 8건 4승
      +$11.21 → 이후 16건 3승 −$22.96 · **롱 15건 4승 −$11.87 / 숏 9건 3승 +$0.12** · 조정 끝(지그재그·삼각형) 판단 10건 1승 −$11.76 /
      임펄스 9건 3승 +$0.35 · 평균 이익 +1.23% · 손실 −0.75%(손익분기 승률 38% vs 실제 29%) · 셋업 15분봉 22/24 · **확신도 전부 0.40~0.50**.
      ① **추세 역행 금지** — 4h(EMA50, 6봉 기울기)·1d(EMA20, 5봉) 중 하나라도 하락이면 롱, 상승이면 숏 불가(충돌이면 둘 다, 데이터
      부족이면 둘 다) ② **confidence 0.6 이상** — 정의를 '목표가가 손절보다 먼저 닿을 확률'로 고정, 지시문에 '부풀리지 말 것·결과와
      대조한다' 명시 ③ **setup_tf 1h/4h/1d · 손절 1~8%**(registry exit_spec min_stop_pct 0.003 → 0.01, 엔진 재검증도 같은 값) **· 비용 0.2%
      차감 손익비 1.5 이상**(종전엔 지시문 권고뿐, 이제 코드) ④ **기준 고정형 — `elliott_plan.json`**(신규, elliott_count.json 과 별개):
      현재 카운트 요약(context)·방향별 트리거(close_above/close_below, 마지막 닫힌 봉)·무효화·목표·valid_until. 트리거가 충족된 방향만 열리고
      손절은 무효화 가격보다 안쪽 금지, 계획이 없거나 만료면 진입 없음. **두 방향이 다 막히면 판단을 부르지 않는다**(code_action "gated",
      비용 0 — 기록 행은 남긴다). 보유 중 hold/close 판단은 게이트와 무관. 버전 **v6 / v6q15**.
      · **소급(24건)**: ② 하나로 24건 전부 걸러진다(확신 0.6 이상이 한 건도 없었다) · ③ 손절 1% 이상 2건뿐이고 그 둘도 15분봉 셋업 →
        24건 전부 · ① 추세만 적용하면 롱 12건 걸러지고(4승, −$3.63) **11-05 바닥 잡기 롱 3건(−$8.24)은 1d 가 flat 이라 통과**한다 —
        추세 필터 단독으로는 손실 대부분을 못 막았다. ④ 는 계획 파일이 없던 때라 소급 불가. **v6 였다면 24건 모두 진입하지 않았다** —
        −$11.75 를 피하지만 이익 7건(+$21.87)도 없었다. 승자를 고르는 증거가 아니라 **거래가 크게 줄어든다는 것**이 확인된 전부다.
      · **가동 조건(전부 사용자 결정)**: OKX 선물 가용 **$0.41**(11-14 이후, 실포지션 0) — 킬스위치 $100·AI 포트 증거금을 생각하면 $150 이상
        입금 필요 · '모든 자동 매매 일시 중지'(by=user) 해제 범위 · 15분 판단 재개 여부. **계획 파일은 36시간 뒤 만료** — 가동하려면 브리핑
        때마다 갱신해야 했는데 **브리핑은 2026-11-25 중단** — 가동하려면 계획 파일 갱신 주체를 새로 정해야 한다.
      · 검증된 개선이 아니다 — 손실 원인을 막는 설계 변경이고 LLM 판단은 과거로 다시 돌려 검증하기 어렵다. 실거래로 다시 확인한다.
      ai_elliott.trend_gate/plan_gate/gate_notes/validate · test_ai_elliott §16(게이트·검증·통합·실제 계획 파일 방향 정합).

- **BTC 프로그램 매매 제외 — AI 엘리엇 전용 (2026-11-01, 사용자 결정 "btc는 앞으로 ai매매에만 활용하고 프로그램 매매에서는
  대상에서 제외처리해")**: registry `btc_ai_only_2026_11_01`. 계기 — 메인 전략의 BTC 롱(vol_awakening_4h, 10-30 00:00Z 진입
  77,911 · 0.07계약 3배 · 손절 71,944)이 열려 있는 동안 OKX net 모드 가드(`net_opposite_live`)가 AI 엘리엇 숏을 막았다
  (10-30 05:18Z 평탄 이후 대기 189회 중 188회가 숏 불가 상태). 같은 기간 AI 관점은 4h·1d 하락 편향이었다.
  · **장치**: `universe.json["program_exclude"] = ["BTC"]`. 판정 함수는 `paper_executor.program_excluded` 하나 —
    `scheduler.drop_program_excluded` 가 모든 탐지 블록 뒤·RS/앙상블/signals_today.json 저장 앞에서 신호를 빼고, 체결 엔진
    진입 루프 맨 앞(봉 조회·중복 방어·AI 판단·사이징 앞)이 같은 함수로 한 번 더 막는다 — 페이퍼 행도 생기지 않는다.
    `ai_traders` 패턴(AI 엘리엇)은 항상 해당 없음.
  · **안 바뀌는 것**: 탐지·코호트 순위(top20/top30)·레짐·RS 계산에는 BTC 가 계속 들어간다 — 순위는 두고 결과에서만 뺀다
    (2026-09-22 tp1 exclude 와 같은 원칙). 그래서 top30 코호트는 이제 BTC 를 뺀 29종목이 거래된다. 이미 열린 포지션은
    각자의 청산 규칙대로 끝까지 간다(신규 진입만 막음 — 청산·손절 점검·정합성 보정은 제외 목록을 보지 않는다).
    목록이 비거나 키가 없으면 종전과 동작이 완전히 같다(e2e 고정). 위험 상수·슬롯·라우팅·배포 패턴 집합 불변.
  · **포기하는 것**: 프로그램 매매의 BTC 실거래는 지금까지 7건 +$4.70(tp1 3 +$5.99 · marubozu 1 +$1.19(장부값) ·
    equal_lows_4h 2 −$1.43 · vol_awakening_4h 1 −$1.05). 검증 프레임(validate_portfolio 등)은 BTC 를 포함한 배포 집합
    그대로라 실거래와 1종목 차이가 생긴다 — 사용자 결정에 따른 의도적 차이.
  · **열린 메인 BTC 롱**: 처리(수동 청산 / 30봉 만기 대기)는 사용자 결정. 청산하면 다음 매시 :03 틱의 정합성 보정이
    'OKX청산'으로 기록하고 그 틱부터 AI 숏이 가능해진다 — 15분 틱은 정합성 보정을 하지 않아 그 전까지는 장부 행이 숏을
    계속 막는다. 남은 손절 algo 는 ensure_stop_orders 가 고아로 취소한다(reduceOnly). 이 포지션이 끝나면 AI 엘리엇 항목의
    '제약'(메인 BTC 롱이 AI 숏을 막는다)은 더 생기지 않는다.
  · 되돌리기: `program_exclude` 에서 BTC 빼기 — 사용자 결정. test_program_exclude.py(tests.yml 등록).

- **대표님 수동 포지션 — ONT·BAT, 프로그램 손대지 않음 (2026-11-04 ONT, 사용자 지시 "지금 okx에 ont 15배 롱 내가 수동 매매했어
  이건 너가 건드리지 마 내가 수동으로 처리하게" / 2026-11-05 BAT 추가, "지금 포지션 잡혀있는 ont랑 bat는 내가 수동 매매할거니깐
  이건 터치하지마")**: `universe.json["manual_positions"] = ["ONT", "BAT"]` + `paper_executor.manual_symbols`.
  · **BAT 확인(11/04 23:3xZ = 11/05 08:3x KST)**: 장부(positions)의 BAT 행 2건은 둘 다 closed(7/04 marubozu·10/14 fvg) — 지금 OKX BAT 포지션은
    대표님 수동 포지션이고 프로그램 장부 행이 없다(ONT 와 같은 경우라 목록 추가만으로 네 경로가 다 막힌다). 23:03Z 틱 로그:
    `OKX 실포지션 6건` = 장부 실거래 4(equal_lows_4h×2·triple_bottom_4h·ai_elliott_btc) + ONT + BAT.
  · **BAT 에도 이미 걸린 프로그램 손절 1건 (대표님 결정 대기)**: 지시 전 11/04 10:03Z 매시 틱이 BAT 를 '손절 누락'으로 보고
    `ops stop_reregistered: BAT SL@0.12444`(감축 전용, 그때 전체 수량)를 걸었다(11/04 전 틱 check-run 주석 전수 확인 — 이 한 건과
    04:00Z ONT 건뿐). 그 뒤 틱은 그 algo 가 있어 추가 동작 없음. ONT 0.04022 와 같이 이 수정은 지우지 않는다.
  · **계기**: 손절 자동점검 `exchange.ensure_stop_orders` 는 거래소의 **모든** 포지션을 돈다 — 손절 algo 가 없으면 진입가 ±8%
    손절을 걸고, 포지션이 없어진 종목의 algo 는 고아로 취소한다. 대표님 포지션에도 그대로 적용되는 구조였다.
  · **장치 4곳, 판정 함수 하나**: ① `ensure_stop_orders(skip=)` — 수동 종목은 손절 재등록·재정렬 취소·고아 취소를 전부 하지
    않는다(두 호출부 모두 넘긴다) ② `reconcile_live_flag` — 수동 종목 장부 행을 실거래로 승격하지 않는다(승격되면 방식D 청산이
    그 포지션에 시장가를 낸다) ③ 진입 루프 맨 앞 — 메인·AI 구분 없이 신규 진입 안 함(진입하면 OKX net 모드 합산·레버리지 재설정이
    그 포지션에 닿는다), 페이퍼 행도 안 만든다 ④ 매 실행 `[수동 포지션] ['ONT']` 한 줄.
  · **안 바뀌는 것**: 목록이 비면 종전과 동작이 완전히 같다(test_manual_positions 가 등록·취소 호출 단위로 고정). 슬롯·총 명목가
    상한은 원래 장부 기준이라 ONT 는 들어가지 않는다. 다만 equity(킬스위치 $100·사이징 기준)와 가용잔고에는 ONT 손익·증거금이
    반영되고, `[장부]` 줄의 OKX 실포지션 수에는 ONT 가 포함된다. 머지 시점 장부에 ONT 행 0건(DB 확인).
  · **이미 걸린 프로그램 손절 1건 (대표님 결정 대기)**: 지시 전 04:00Z 느린 틱이 ONT 를 '손절 누락'으로 보고
    `[SL점검] ONT 손절 누락 → 재등록 @ 0.04022`(진입가 −8%, 감축 전용, 그때 전체 수량)를 걸었다. 04:03Z·05:03Z 틱은
    그 algo 가 있어 추가 동작 없음. 이 수정은 그 algo 를 **지우지 않는다**(취소도 손대는 것이라) — 대표님이 앱에서 취소하시거나
    지시하시면 정리한다. 목록에서 ONT 를 뺀 뒤 포지션이 없으면 다음 틱 고아 정리가 취소한다.
  · 되돌리기: 대표님이 정리했다고 하시면 목록에서 뺀다. test_manual_positions.py(tests.yml 등록).

- **모든 자동 매매 일시 중지 (2026-11-09 KST, 사용자 지시 "모든 자동 매매 일시 중지")**: `universe.json trading_halt` active=true,
  **by=user · release=user_only** — 신규 실거래 진입 전부 정지(프로그램 패턴·exit_spec 패턴·AI 엘리엇 BTC — AI 는 정지 중 평탄 판단 자체를 생략).
  계기: 11-08 21:45Z 롱 청산 캐스케이드(BTC 73,385·ETH 2,052·WLD 0.3028, OKX 15분봉 거래량 1,118M = 11-06 클라이맥스의 1.7배). 그 시각
  equity $123 → **$91.12** 로 킬스위치($100 하한)가 이미 발동해 있었고(−$32 의 대부분은 수동 포지션 — 실포지션 5→3, ONT 는 11/04
  프로그램이 걸어둔 손절 0.04022 를 지나감), 11-05 이후 신호는 대부분 최소주문 문턱 size_skip 이라 신규 진입은 사실상 11-04 이후 없었다.
  · **정지는 신규 진입만** — 열린 INJ(triple_bottom_4h)·RAY(equal_lows_4h) 는 손절 algo·방식D 만기(11-04 00:00Z 진입 → 30봉 = 11-09
    00:00~04:00Z) 규칙대로 끝까지 간다. 청산 모니터링·손절 점검·정합성 보정·페이퍼 기록·브리핑·연구 사이클은 그대로 돈다.
  · **by=user 정지는 에이전트가 끄지 않는다** — steward H 규칙·연구 사이클 B 단계("원인 해소 + 깨끗한 1틱이면 끈다")의 예외로
    RESEARCH_LOOP.md·research_cycle_prompt.md·registry steward_rules.halt.user_halt 에 명시. 해제는 사용자 지시로만(한 줄: active=false).
  · test_executor_safety 가 '현재 파일은 사용자 지시 정지' 를 고정(종전 '정지 꺼짐' 단언 교체).
- **거래 장부 4개 테이블 접근 제한(RLS) 적용 (2026-11-10 16:54 KST, 사용자 결정 "지금 적용")**: 다른 세션(육아킹 작업)이 지적한 것을
  DB 에서 직접 확인했다 — trades·positions·signals·daily_summary 가 **RLS 꺼짐 + anon/authenticated 에 읽기·추가·수정·삭제 전체 권한**이라
  이 프로젝트의 anon 키만 있으면 누구나 장부를 읽고 고치고 지울 수 있었다(Supabase 보안 점검 ERROR `rls_disabled_in_public` 4건).
  · **원인은 레포 자신이었다** — 초기 설치 스크립트 `supabase_setup.py` 가 권한 오류(42501)를 피하려고 RLS 를 끄고 `grant all … to anon`
    하는 SQL(schema.sql·fix_rls.sql)을 만들었다. 오류의 진짜 원인은 service 슬롯에 anon 키가 들어간 것이었고(그 뒤 key_role 검사 추가),
    우회책만 남아 있었다. 이후 만든 테이블 4개(ai_judgments·perp_daily·funding_daily·gh_dispatch_log)는 이미 RLS 가 켜져 있었다.
  · **급해진 이유** — 같은 날 16:43 KST 이 거래 DB 에 육아킹 기능(yugaking 스키마 + anon 실행 가능한 SECURITY DEFINER 함수
    `public.yugaking_track_interest`, 마이그레이션 `yugaking_interest_events`)이 추가됐다. 공개 웹이 그 함수를 부르면 anon 키가 페이지에
    실린다(anon 키는 공개 전제). 프로젝트 주소는 공개 레포에 이미 있으므로 사실상 키 하나가 유일한 문이었다. 엔진은 매 실행 DB 에서
    포지션을 복원하므로 장부 오염은 실거래 동작 오염이다(적용 시점 장부 열린 행 0, 신규 진입 정지 중 — 피해 없음).
  · **적용** — 마이그레이션 `rls_trading_tables_2026_11_10`(= `supabase_rls_2026_11_10.sql`): 4개 테이블 RLS 켜기·정책 없음 +
    anon·authenticated 권한 전부 회수 + service_role 권한 명시(이미 있었음). 매매·기록 코드는 전부 service_role 키(rolbypassrls)라
    동작 불변. 적용 뒤 보안 점검 ERROR 0건(남은 INFO 'RLS enabled no policy' 는 의도 — 외부 접근 전부 차단).
  · **레포** — `supabase_setup.py` 의 SCHEMA·FIX_RLS 를 RLS 켜기·권한 회수로 바꾸고 schema.sql·fix_rls.sql 재생성. dashboard.py 는
    service 키를 먼저 쓴다(anon 키로는 빈 결과 — Streamlit 앱은 서버 실행이라 키가 브라우저로 안 나간다, 앱은 비공개로 둘 것).
    README·secrets 예시 갱신. **test_db_rls.py**(tests.yml 등록)가 적용 SQL·레포 전체 SQL·설치 스크립트 문자열·dashboard 키 순서·
    anon 쓰기 부재를 고정 — 옛 설치 스크립트로 되돌리면 32건 실패.
  · **남은 것(다른 세션·사용자 몫)** — 육아킹을 별도 Supabase 프로젝트로 옮기기 권장(공개 서비스와 거래 DB 동거 = 그쪽 실수가 거래 DB 문제).
    점검의 WARN 2건(yugaking_track_interest anon 실행 — 공개 이벤트 기록용이라 의도로 보임, 입력값 검증 있음 / pg_net 이 public 스키마)은
    건드리지 않았다. 되돌리기: `alter table public.<t> disable row level security` (권장하지 않음).

- **채널 이탈 텔레그램 알림 봇 (2026-11-13, 사용자 요청 "투자 지원용 — 자동으로 채널링을 그어주고 깨지면 알림" → 선택 "내가 쓰는 용도, 코인만, 텔레그램")**:
  `channel_watch.py` / `channel_watch.json` / `.github/workflows/channel_watch.yml` / `supabase_schema_channel_alerts.sql` /
  `test_channel_watch.py`. **관찰 전용 — 매매와 완전히 분리**(매매·연구 모듈과 양방향 import 0, 워크플로에 OKX 키 없음,
  별도 concurrency 그룹 `channel-watch`, test_channel_watch §1 이 고정). 엘리엇 브리핑과 별개다.
  · **동작**: 매시 :06(Supabase pg_cron `gh_channel_watch` → workflow_dispatch) — 관심 종목·시간대(channel_watch.json, 기본
    BTC·ETH 1h/4h/1d · SOL·XRP 4h/1d)마다 OKX 무기한 공개 캔들의 **닫힌 봉만** 받아 평행 채널을 긋고, 최근 닫힌 봉 종가가 채널
    밖으로 폭의 5% 넘게 나가면 차트 이미지와 함께 텔레그램 알림. 매일 UTC 00 시 실행은 현황 요약(차트 앨범)도 보낸다.
  · **채널 긋기 v2 (같은 날 사용자 지시 "유효한 채널을 어떻게 긋는지 조사하고 긋는 방법 설계")** — 문헌 조사(Bulkowski·Murphy·
    Lo/Mamaysky/Wang·자동 채널 스크립트) + **설계용 실데이터 비교**(코인베이스 BTC·ETH·SOL·XRP 1h 1년/6h 4년/1d 6년, 방식 8 × 이탈 규칙 3).
    잣대: 채널 선에서 튕긴 비율 − **같은 채널 가운데 선(대조)**에서 튕긴 비율 / 3봉 안 재진입(가짜 이탈) / 20봉 뒤 방향.
    · **결론 ① 어떤 방식으로 그어도 자동 채널 선은 가운데 선보다 지지·저항 역할을 더 하지 않았다**(차이 −3.0~+1.1%p). v1(양옆 3봉
      프랙탈)은 −3.0%p 로 오히려 나빴다. 거래량 상위 지점만 기준점으로(+1.1%p, 채널 시간 52→32%)·접점 3회 이상·긴 기간 —
      전부 잡음 수준. 문헌에서도 거래량으로 기준점을 고르는 방법은 없었다(거래량은 이탈 확인용이고 Bulkowski 데이터상 그 효과도 작다).
    · **결론 ② 갈리는 건 이탈 판정** — 종가가 선 밖으로 채널 폭의 15% 미만이면 가짜 이탈 30~33%, 15~35% 17~19%, 35% 이상 9~13%.
      이탈 봉 거래량(평균 2배 이상)은 차이 없음. 20봉 뒤 방향은 모든 방식·조건에서 50% 안팎.
    · **v2 규칙**: 고점·저점 = ATR14 2배 이상 되돌려야 확정되는 지그재그(인과적) · 최근 스윙 6개 안 두 점 + 평행선 · 독립 접점
      (5봉 안 연속은 하나) 위·아래 각 2 이상 · 접점 허용 min(폭 10%, ATR 0.5배) · 그 구간 종가는 선 밖 폭 15%·꼬리 30% 이내 ·
      폭 ATR 2배 이상·구간 고저 범위 이하 · **이탈 = 종가가 폭의 15% 이상 밖**(유지 한도와 같게 — 얕은 종가 이탈로 채널이 알림 없이
      사라지지 않게). 결과: 가짜 이탈 26.7% → **12.7%**, 채널 시간 52% → 47%, 알림 1천 봉당 84 → 54(관심 종목 기준 하루 약 3건).
    · **비교 중 잡은 결함 셋**: 폭 비례 접점 허용만 쓰면 가파른 기울기의 거대한 띠(BTC 4h 아래 선 25,918)가 이김 → ATR·범위 상한 /
      전체 피벗을 쓰면 오래된 넓은 채널이 이김 → 최근 스윙만 / 붙은 봉의 접점이 각각 세어져 한 번 닿은 선이 채널로 인정(SOL 1h) → 독립 접점.
    · 알림 문구에 과거 기준을 함께 적는다: "약 12% 가 3봉 안에 채널로 되돌아왔고 20봉 뒤 방향은 반반 — 매매 신호 아님".
    · 근거 수치는 channel_watch.json `design_evidence`, 비교 코드는 레포 밖(세션 스크래치) — 매매 검증이 아니라 도구 설계용이다.
  · **기록**: Supabase `channel_alerts`(RLS 켜고 정책 없음 + anon/authenticated 회수, 2026-11-13 생성 확인). alert_key = 종목·시간대·
    두 기준점·방향 — 같은 채널 이탈은 한 번만 알린다. 이후 1·5·20봉 수익(이탈 방향 부호)을 채워 **어떤 이탈이 의미 있었나**를
    쌓는다(엘리엇 채점 장부와 같은 장치). 텔레그램 전송이 실패하면 기록하지 않아 다음 실행에서 다시 보낸다.
  · **검증된 매매 신호가 아니다** — 이 레포의 돌파 계열 진입 규칙은 백테스트에서 기각됐다. 알림 문구에 매번 적는다.
  · **선결(사용자)**: GitHub Secrets `TELEGRAM_BOT_TOKEN`·`TELEGRAM_CHAT_ID` 등록 — 2026-11-12 steward 실행 로그에서 둘 다 빈 값으로
    확인(레포의 다른 텔레그램 알림도 지금까지 한 번도 나가지 않았다). 등록 전에는 매시 실행이 감지·기록만 하고 보내지 않는다
    (그동안의 이탈은 sent=false 로 남고 다시 보내지 않는다). 확인: Actions → Channel watch → Run workflow → mode `test-telegram`.
  · 되돌리기: `select cron.unschedule('gh_channel_watch');` (파일은 남아도 아무 동작을 안 한다).
  · **텔레그램 연결 완료 (2026-11-13 05:32Z)** — 사용자가 Secrets 등록, 두 번은 값이 빈 채로 들어와(이름·위치 문제) 고친 뒤 세 번째
    test-telegram 실행에서 `전송: True`, 수신 확인. 같은 두 값을 쓰는 레포의 다른 알림(steward·ai_judge_report 등)도 이제 실제로 나간다.
  · **삼각수렴 이탈 알림 추가 (2026-11-13, 사용자 지시 "채널뿐 아니라 삼각수렴도 위든 아래든 깨지면 보내게 — 1시간봉 이상, 비트만")**:
    같은 봇(channel_watch.py)·같은 피벗(ATR 지그재그)·차트·텔레그램·channel_alerts(anchor='triangle', kind tri_sym/tri_asc/tri_desc)를 쓴다.
    대상은 `channel_watch.json["triangle"]` — BTC 1h/4h/1d.
    · **긋는 법**: 위 선 = 최근 고점 둘, 아래 선 = 최근 저점 둘(최근 6개 안), 앞쪽에서 만나야(수렴) 한다. 대칭·상승(위 수평)·하락
      (아래 수평)만 — 두 선이 같은 쪽으로 기울면 쐐기형이라 뺐다. 기준점 넷은 고-저가 엇갈려야 하고, 시작 폭 ATR 3배 이상,
      마지막 봉이 시작~꼭짓점의 25~90% 사이. 폭이 꼭짓점으로 좁아지므로 허용치·이탈 기준은 그 봉 폭 비율과 ATR 배수 중 큰 값.
    · **이탈 기준은 실데이터로 정했다**(코인베이스 BTC 1h 1년·1h→4h 1년·6h 4년·1d 6년, 봉마다 직전 봉까지로 긋고 첫 이탈만): 3봉 안
      재진입(가짜 이탈) 폭 15%·0.3ATR **22.7%**(506건) → 25%·0.5ATR 19.1% → **35%·0.7ATR 15.0%**(247건, 채택). 접점 5개 요구·지그재그
      1.5ATR·진행 상한 0.75 는 개선 없음. **20봉 뒤 방향 43~55% — 채널과 같이 방향 정보 없음.** 1년 알림 약 1h 100 · 4h 32 · 1d 5.5건,
      삼각형이 그어져 있는 시간 약 30%. 근거는 channel_watch.json triangle.design_evidence, 비교 코드는 레포 밖(설계용).
    · 같이 고친 것: 요약 앨범을 10장씩 나눠 보낸다(채널 10장 + 삼각수렴 3장이면 한 번에 보낼 때 뒤 3장이 잘렸다) · 이탈 표시 글자를
      종가 위/아래로 비켜 그린다(선·접점과 겹쳤다). 채널 판정·설정은 불변. test_channel_watch §17~§23.
## 다음 할 일
- [x] **채널 알림 봇 텔레그램 연결 (2026-11-13 완료)** — test-telegram 수신 확인
- [ ] **채널 알림 품질 점검 (2주 뒤)** — channel_alerts 의 알림 수·종목/시간대별 빈도·이후 1·5·20봉 수익을 표로. 너무 잦으면
      break_buffer·min_touches_each 조정, 원하는 종목 추가는 channel_watch.json 한 줄
- [ ] **육아킹을 거래 DB 에서 분리 (사용자·육아킹 세션 몫)** — 2026-11-10 yugaking 스키마·anon 함수가 거래 DB 에 추가됨. 별도 Supabase
      프로젝트로 옮기기 권장. 거래 장부 4개 테이블은 같은 날 RLS 로 막았다(`supabase_rls_2026_11_10.sql`)
- [ ] **자동 매매 재개 (사용자 지시로만)** — `universe.json trading_halt.active=false` 한 줄 + test_executor_safety 단언 복원.
      재개 전 확인: equity > $100(킬스위치) · 최소주문 문턱(equity ≥ $156~206 이어야 vol_awakening/equal_lows 주문이 나간다)
- [ ] **ONT·BAT 수동 포지션 — 대표님 정리 후 manual_positions 에서 빼기** (ONT 2026-11-04 · BAT 2026-11-05). 그 전까지 프로그램은 두 종목 진입·손절 등록·algo 취소 안 함
      · 지시 전에 프로그램이 건 손절 algo 처리 — ONT 0.04022(11/04 04:00Z) · BAT 0.12444(11/04 10:03Z) — 대표님 결정(그대로 / 앱에서 취소 / 취소 지시)
- [ ] **메인 BTC 롱(vol_awakening_4h, 10-30 진입) 처리 (사용자 결정)** — 수동 청산 또는 30봉 만기(11-04 무렵) 대기.
      닫힌 뒤 첫 매시 :03 틱부터 AI 숏 가능. BTC 프로그램 매매 제외(2026-11-01)로 같은 막힘은 다시 생기지 않는다
- [ ] **BTC 제외 첫 실측 확인** — 머지 뒤 BTC 프로그램 신호가 나오는 첫 틱에 `[프로그램 제외] BTC …` 한 줄, signals_today.json 에
      BTC 프로그램 신호 없음, 체결 엔진 시작에 `[프로그램 제외] ['BTC']` 한 줄
- [ ] **AI 엘리엇 v6 가동 (사용자 결정)** — ① OKX 선물 입금($150 이상 권장, 지금 가용 $0.41) ② 정지 해제 범위(AI 만 / 전체) ③ 15분 판단 재개
      여부 ④ elliott_plan.json 갱신 주체(브리핑은 2026-11-25 중단 — 새로 정해야 함)·무효가 된 동결 카운트 손보기. 가동 뒤 첫 판단에서 prompt_version v6·게이트 기록 확인
- [ ] **AI 엘리엇 v5 첫 틱 확인** — 머지 뒤 첫 판단의 prompt_version 이 elliott_v5q15_2026_10_30 이고 허용 목록에 open_short 가 있는지,
      판단문에 '숏 불가' 류 문장이 다시 나오는지(나오면 입력이 아니라 모델의 오독 — 몇 번인지 11-05 보고에 적는다)
      · 2026-11-01 중간 확인: 버전 v5q15 기록 확인. 다만 v5 첫 판단(10-30 02:18Z) 이후 내내 메인 BTC 롱이 열려 있어 open_short 가
        허용 목록에 없었다 — 판단문의 '이번 호출에서는 숏이 불가'는 그 일시 차단을 정확히 옮긴 것이다. 숏이 허용된 상태의 문장 확인은
        메인 BTC 롱이 닫힌 뒤 첫 평탄 판단에서
- [x] **AI 엘리엇 첫 실거래 틱 확인 (2026-10-28 완료)** — 05:08~11:08Z 7틱 전부 대기·오류 없음, 토큰 기록 정상
- [x] **AI 엘리엇 v2 첫 틱 확인 (2026-10-28 12:10Z 완료)** — wait 15m, 입력 19,470·출력 979 토큰·12.5초(약 $0.049/회),
      15m 671봉, 수집 실패 없음. 같은 틱에 숏 허용 확인(마루보주 BTC 롱 수동 청산 후)
- [x] **AI 엘리엇 v3 첫 틱 확인 (2026-10-28 완료)** — ai_judgments 에 structure·setup_tf 기록, tokens_in 약 2.24만
- [x] **AI 엘리엇 첫 진입 확인 (2026-10-28 완료)** — 13:00 봉 롱 익절 +0.91%(+$3.01) / 23:00 봉 롱 손절 −0.64%(−$1.59) /
      10-29 03:09Z 롱 진입(79,865, 손절 79,590 · 익절 80,743) 보유 중. 세 건 모두 positions 에 qty·leverage 3·sl_order_id 기록
- [x] **15분 진입 판단 첫 틱 확인 (2026-10-29 완료)** — 보유 경로 05:48~14:18 정상, 평탄 경로 14:48Z 첫 판단 wait(29초, 오류 없음).
      도중 발견한 OCO 청산 감지 결함은 같은 날 수정(위 '결함 발견·수정')
- [x] **OCO 체결가 수정 첫 실측 확인 (2026-10-30 완료)** — 10-30 05:18:52Z 15분 틱에서 settle_by_algo 가 AI 롱 익절을
      `ai_target @ 78,498.1` 로 기록(+1.61% · +$4.84) — 종전엔 체결가를 못 읽어 이 경로의 기록이 한 번도 없었다
- [ ] **엔진 청산 체결가 수정 첫 실측 확인** — 머지 뒤 첫 엔진 시장가 청산(만기 등)·AI 조기 청산 로그의 `fill=`·`@` 값이 OKX 주문
      체결가와 같은지. '시장가 없이 기록' 줄(`자기 손절·OCO 가 이미 집행됨` / `손절 번호 없음·종목 공유`)이 찍히면 그 종목의 실포지션
      수량이 그대로인지. **차단 쪽은 첫 작동 확인(10-29 21:09Z)** — SOL tp1 이 손절가 96.62 에 닿자 `손절 번호 없음·종목 공유·거래소 주문
      가격 도달(atr_stop) — 시장가 없이 기록` 이 찍혀 엔진 시장가가 나가지 않았다. 체결가 재조회(`fill=`)는 아직 실측 없음
- [ ] **장부-실포지션 수량 차이 정리 (사용자 결정)** — ETH inverted_hammer 장부 0.48 vs 실제 0.17 / SOL tp1(10-22)+triple_bottom(10-28)
      장부 3.33 vs 실제 2.30. SOL 은 tp1 OCO(sz 2.26)가 체결되면 triple_bottom 몫 1.03 까지 함께 판다. 선택지: 그대로 두기(손실 증가 없음,
      기록만 어긋남) / tp1 SOL OCO 수량을 1.23 으로 정정 / 수동 정리. 위 '결함 발견·수정 — 시장가 청산 체결가 미조회' 참조.
      **10-29 급락에서 둘 다 실제로 터졌다(OKX 조회 전 추정)**: SOL tp1 손절(96.62)이 체결되며 triple_bottom 몫까지 팔렸을 것으로 본다
      (triple_bottom 행 장부 1.07 vs 실제 약 0.04 — 그 행이 끝나면 1.07 기준으로 기록된다). ETH inverted_hammer 는 0.17 잔량이 청산됐는데
      장부는 수명주기 평균값 +1.36%·+$1.04 로 적혔다(실제는 손절가 약 2,235 근처로 추정). 남은 결정은 기록 보정 여부
- [ ] **AI 10-29 17:09Z 조기 청산 기록 보정 (사용자 결정)** — 장부 81,240 · −0.462% · −$1.39 → 실제 81,012.8 · 약 −0.741% · 약 −$2.22
- [ ] **매시 청산 이력 대조에 algo 교차 확인 (별도 과제, 사용자 보고 후)** — `reconcile_closed_positions` 는 키(종목·방향)로 이력을 맞춰
      이력 지연·포지션 조회 실패(빈 목록) 때 직전 거래 청산가를 붙일 수 있다. sl_order_id 가 있는 행은 algo 상태(live 면 유지, effective 면
      그 체결가)로 먼저 확인하는 안 — 메인 전략 경로라 범위가 넓어 이번 수정에 넣지 않았다. (엔진 D 청산 경로의 algo 확인은
      2026-10-29 engine_live_close 로 들어갔다 — 이 항목은 청산 이력 대조 경로만 남는다)
- [x] **2026-11-05 15분 진입 판단 1주 시험 보고 → 사용자 결정 "계속 — 1주 연장" (2026-11-05 완료)** — 위 '1주 보고' 항목의 표.
      until 2026-11-12T06:30Z 로 연장(PR). 크론 gh_ai_quarter·ai_quarter.yml 그대로
- [x] **2026-11-12 15분 진입 판단 2주차 보고 → 사용자 결정 "중단" (2026-11-12 완료)** — entry_check 제거 + cron.unschedule('gh_ai_quarter')
      실행, ai_quarter.yml 유지. 위 '2주차 보고' 항목의 표
- [ ] **11-05 22:00 AI 숏 청산 사유 확인 (대표님 확인 시)** — 장부 '손절' 75,645.7 −$0.50 이나 손절가 76,250 미도달 시점. 대표님 수동
      청산이면 규칙 결과에서 따로 표시
- [ ] **reconcile 수명주기 평균 결함 (사용자 결정 대기)** — ① 마루보주 BTC 10/11~10/28 기록 보정(+$1.19 → 실제 추정 약 −$0.7)
      ② 같은 종목·방향을 두 장부 행이 나눠 든 수명주기에서 청산가·손익을 행별로 가르기(행 자기 손절 algo 체결가 우선,
      수동 청산은 OKX fills-history). AI 롱 + 메인 BTC 롱 겹침에서 재발 가능
- [ ] **AI 엘리엇 중간 보고 — 거래 20건 / 2주 / 포트 $50 미만 중 먼저** — 거래별 결과·포트·API 비용을 표로. 한도·중단은 사용자 결정
- [x] **레버리지 수정 머지 뒤 첫 틱 확인 (2026-10-26 완료)** — fast 10:03Z·11:03Z·12:03Z, daily 12:00Z 전부 오류 없음 ·
      12:00Z 실거래 진입 2건(ADA·AAVE equal_lows_4h) `[live 사이징]` lev=3x 정상, positions 행에 qty·leverage 3·sl_order_id·entry_ts
      기록 → 12:03Z 복원 11건 정상 · ai_judgments 9행(진입 2·청산 7)이 kind·prompt_version 을 insert 로 직접 기록(제외 경고 없음) ·
      보정 SQL 2배 잔여 0건. **부수 발견·수정**: positions.ai_decision/ai_size_mult/ai_confidence 가 늘 비어 있었다 —
      push_positions_db 의 컬럼 목록에서 빠져 있었다. 3줄 추가 + test_ai_judge §12. 평가는 ai_judgments 를 쓰므로 승격 판정 표본은
      무영향이고 ADA·AAVE 2행은 보정하지 않는다
- [x] **자율 연구 루프 — 첫 사이클 결과 확인 (2026-10-26)** — 예약 작업 직접 세션 2회 실패(레포 미연결) → 스포너 경로로
      R-002 완주(MIXED, PR #125, 22분). 위 '자율 연구 루프' 항목의 '첫 사이클 실측' 참조
- [x] **스포너 2일차 확인 (2026-10-27 01:36 KST 발화)** — 이후 매일 정상 발화. **2026-11-23 사용자 결정으로 스포너 비활성(위 '자율 연구 루프' 중단 항목)**
- [x] **tp1 정지 + 정지·시동 권한 위임 (2026-10-26)** — 위 '현재 상태' 항목. steward 첫 집행(inverted_hammer S1)은 steward.yml
      master 실행(run 40339180662) 결과로 별도 PR #135 — 규칙 머지 → 판정 → 집행 순서를 기록으로 남겼다
- [ ] **R-060 bull_btc 레짐 알트 롱 사전 등록 시험** — 10/10 이후 실거래 알트 롱 40건 평균 약 −5.4%(한 국면). 레짐 단위 정지는
      패턴별 규칙(S1·S2)으로 안 잡히므로 포트폴리오 프레임 사전 등록으로 판정하고, 통과하면 R1 로 집행
- [x] **AI 판단 레이어 선결 2건 (사용자 실행 완료)** — `ANTHROPIC_API_KEY` 등록(10/25) · `supabase_schema_ai_judge.sql` 1차 실행(10/26)
- [x] **AI 판단 레이어 확장 컬럼 — `supabase_schema_ai_judge.sql` 재실행 완료 (2026-10-26 약 09:25Z)** — 사용자가 Supabase
      커넥터를 거래 DB 조직으로 재연결한 뒤 Claude 가 실행. ai_judgments 29컬럼, 기존 7행 백필 확인
- [ ] **AI 판단 승격 판정 — 진입 ≈2026-11-16(머지 후 첫 기록 + 3주) 또는 해소 거래 60건 / 청산 검토 ≈2026-11-23(4주) 또는 exit 제안 해소 40건** —
      ai_judge_report.yml 주간 보고(월요일) 또는 dispatch 로 표를 받고, 진입 primary 통과 시 secondary(veto 가상 자산곡선) 별도 실행 후
      **에이전트 집행(2026-10-26 운용 위임 R3)**(registry ai_judge_prereg_2026_10_23 / ai_exit_prereg_2026_10_26). 청산 검토는 통과해도 기록 유지·보고까지 — 실효는 원칙 ② 개정(사용자)
- [x] **김치 프리미엄 사전 등록 결과 판독 완료 (2026-09-22, run 35744717876)** — 가족 X·T 주 판정 7셀 전부
      REJECTED, OOS 재현 0, 대조 0/5 → 판 VALID. 실거래 무변경
- [ ] **kp_volshare(한국 거래 집중도) 별도 사전 등록 (사용자 결정)** — 김치 판의 **진단 셀**이 train(IC +0.080
      p .002)·OOS(+0.066 p .046)·비용(ooTOP +0.85% > 0.4%) 전 층을 통과했다. 진단인 이유는 **슬라이스 불일치**
      (업비트 4h vs USDT 1d)이고 결과 전에 적어 둔 것이라, 강등이 아니라 **제대로 재야 하는 후보**다.
      해야 할 것: 업비트 240m 6봉 합산으로 슬라이스를 맞추고 **부호를 사전에 걸어** 다시. 방향이 맞다면
      '최근 거래대금·관심 증가 → 이후 나쁨'의 **다섯 번째 독립 재현**이고 재료가 국내 거래소라 축이 새롭다
- [ ] **트레이더 규칙 조사 후속 — 사전 등록 착수 여부 (사용자 결정, 10/06 이후)** — report_trader_rules.md §9 권고 3묶음:
      ① 연구 위생 감사(정화·엠바고 / MinBTL / PBO / 파라미터 고원 / DSR / 갭 관통 체결 측정) — 기록 전용, 실거래 무관
      ② 낙폭·서킷 계열 주 판정 arm 하나(DD 사다리 1 + 일 손실 차단 1, J6 노출 정합 처리 사전 명시 — 실거래는 입출금 보정 NAV 선결)
      ③ Turtle Soup 4h 롱 하나(신호봉 종가 진입, 터치 횟수 열화는 진단 축). 전부 DEPLOY_ON_PASS=False
- [ ] **호가 불균형 축은 데이터 확보부터** — 외부 핸드오프가 꼽은 비가격 입력 4축 중 유일하게 **사전 등록 자체가
      불가**한 축이다(틱/호가 이력 없음, 레포는 봉 데이터뿐). 수집 경로 설계가 선결 과제
- [x] **②③⑤ 결과 판독 완료 (2026-09-21)** — ② MATERIAL(약한 조건 하나) / ③ MATERIAL(가장 큼) /
      ⑤ REJECTED. 셋 다 실거래 무변경
- [ ] **③ 후속 — `detect_on_closed_bar` 를 기존 배포 패턴에 켤 것인가 (사용자 결정, 관찰 종료 후)**:
      켜면 ih·marubozu 진입이 거의 사라지고(실거래 신호 92~93% 가 닫힌 봉에 없다) engulfing·fvg 는
      신호가 약 2배로 는다(누락 50~68% 복구). **슬롯 경합이 함께 바뀌므로 포트폴리오 프레임에서 같이 재야 한다** —
      패턴 단독으로 재면 9/05 bear fvg 롱과 같은 오판이 난다.
      · **측정 완료 — 답은 '켜면 나빠진다' (2026-09-21, run 35577424571)**: 주 판정 closed_1d **REJECTED**
        (holdout Calmar −0.81 vs current −0.56, train 0.88 vs 2.04, 부트 우위 33%). 스위치
        (`universe.json["closed_bar_patterns"]`, 기본 빈 목록 = 종전 동작)는 넣어뒀으니 10/06 에 켜는 것은
        **한 줄**이지만, 수치는 켜지 말라는 쪽이다. **단 이것은 '현행이 옳다'가 아니라 '고치면 수익이
        나빠진다'** — 현행 우위에 미검증 신호(ih forming +5.28% vs closed −0.54%)가 기여한다.
        검증-실행 일치를 택할지 수익을 택할지가 사용자 결정으로 남는다. **지금 실거래는 무변경**
- [ ] **three_soldiers_4h 형성 중 탐지 별도 사전 등록** — 빈 봉 모델(h0)은 0건인데 실거래는 진입한다
      (9/15 GAS 손절, 9/09 EGLD 슬롯 스킵). 진단 h1 판은 n=221 **−2.44%**(closed +1.51%). 실제는 그 사이이고
      **어느 쪽이든 실거래가 잡는 집합은 검증된 집합이 아니다**. 러너가 탐지하는 순간의 마지막 행을 실측해야 모델이 선다
- [ ] **② 후속 — 알트 강세 국면 펀딩 재측정**: 커버 창(2026-06~09)에 bull_btc 가 없어 원래 질문이
      미측정으로 남았다. perp_daily 가 2026-09-09 부터 쌓이므로 다음 bull 국면이 지나면 재측정 가능.
      **Bybit 확장이 0건으로 실패한 원인 규명**이 선결(그게 되면 창이 몇 년으로 늘어난다)
- [ ] **validate_portfolio prio_edge 채택 여부 (사용자 결정)** — 레짐 청산을 켜고 재실행하니
      holdout Calmar current −0.81 vs prio_edge −0.57 로 **9/10 판정이 뒤집혔다**. 단 REGMAP 수정 +
      MAX_POS 16→13 + RISK 1.0→1.5% 가 동시에 바뀐 교란이라 원인 귀속 불가 — 가르려면 한 번에 하나씩
- [x] **sizing_vol 재실행 — 판정 유지 확인 (2026-09-21)** — 전 표본·라우팅 둘 다 4/4 통과.
      변동성 타겟팅 채택 근거는 레짐 청산 결함과 무관했다
- [ ] OKX 선물 실거래 활성화 — GitHub Actions secrets(OKX_KEY/SECRET/PASSPHRASE) 등록만 남음
- [x] 하모닉 패턴 페이퍼테스트 등록 (gartley/bat/butterfly 4h)
- [x] 트레이딩 유니버스 확대 (업비트KRW x OKX선물, 71종목)
- [x] 4h 스케줄러 (oncefull/oncequick, 4시간마다, GitHub Actions 6회/일)
- [x] 멀티 TF 확증 필터 (1d 신호 → 4h 3봉 확증, 비확증 size 50%)
- [x] 4h 전용 패턴 발굴 (7종 테스트, three_soldiers_4h 통과)
- [x] 1h 전용 패턴 발굴 (12종 테스트, bat_1h/butterfly_1h 통과)
- [x] **변동성 타겟팅 사이징 채택 + 실거래 반영** (2026-09-04 사용자 결정) — 두 판 모두 4조건 통과.
      sizing.vol_scale / risk_based_size(vol_scale=) / paper_executor 진입 경로. **되돌리기는
      VOL_TARGETING=False 한 줄**
- [x] **위험 수준(RISK_FRAC) 1% → 1.5%** (2026-09-04 사용자 결정) — 사전 기준 미충족을 알고 내린
      낙폭 선호 결정(boot MDD중앙 -59.7%, p10 -80.5%). 최소주문 문턱은 $355->$237 로 개선
- [x] **LEV_CAP 2 → 3** (2026-09-04 사용자 결정) — risk 1.5% 에서 증거금이 제약이 되므로 상향.
      12슬롯 증거금 $450→$300, 청산거리 32.3%(손절의 4.0배)
- [ ] **equity $533 하한 주시** (2026-09-10 갱신 — risk 1% 하향으로 $355 → $533) — 전 신호 통과
      문턱이 $533 다. 계좌가 그 밑으로 내려가면 고변동 신호부터 주문이 안 나간다. 스킵 로그에 필요 equity 가 찍힌다.
      · **2026-09-16 00:05Z equity $517.13 — 문턱을 처음 넘어섰다(여유 −$16).** 24h 동안 $582.66 → $517.13
        (**−$65.5 / −11.2%**): 손절 4건(INJ fvg −8.24% · XRP marubozu −8.15% −$6.25 · GAS three_soldiers_4h
        −8.23% −$6.54 · CRV equal_lows_4h −7.46% −$4.41) + 만기 2건(SOL +0.74% · ETH triple_bottom_4h −0.27%)
        + 오픈 평가손. **자금 이동 아님** — free 가 진입·청산을 따라 317.45 → 240.92 → 279.42 → 243.89 →
        258.85 → 221.15 로 움직였고 equity 와 1:1 이 아니다.
        · **지금 뜻**: equity $517.13 이 지원하는 최소 배율은 **0.4641** → **σ 약 155%/yr 초과 신호부터 주문이
          안 나간다**(배율 하한 0.4507 = σ≥160% 는 $532.50 필요). 9/15 실제 진입 4건은 σ 41~109%(배율
          0.66~1.77)로 전부 여유 안이었고 **`필요 equity` 스킵 로그는 아직 0건**.
        · 낙폭 자체는 이례가 아니다 — risk 1% 격자의 boot MDD 중앙이 −45.4%(p10 −65.1%)라 −11% 는 그 안.
        · registry `equity_threshold_crossed_2026_09_16`. **충전·위험수준 조정은 사용자 결정.**
      · 2026-09-12 00:06Z equity $561.96 — 여유 $29 (9/11 중 매매로 감소, 자금 이동 아님 — free 는 오히려 상승).
      · **첫 근접 사례 (2026-09-11 16:00Z)**: ETHFI **σ=190%/yr → 배율 0.45(하한)**, equity $569.06 에서
        명목 $32.06 · 증거금 **$10.69** 로 최소주문 $10 을 **$0.69 차로 통과**. 스킵은 아직 0건이지만
        equity 가 $533 밑이면 이 주문부터 끊긴다 — 사다리가 실측으로 확인됐다.
      · risk 1%/lev3 사다리: **최고변동(배율 0.45) $533 / 중간(1.00) $240 / 최저(1.80) $133 / 킬스위치 $100.**
        즉 $533 아래에서도 전면 중단이 아니라 **변동성 큰 종목부터 순서대로** 주문이 끊긴다.
      · **출금 판별법(기록)**: 격리마진에서 평가손은 free 를 안 건드린다 — free 와 equity 가 1:1 로 같이
        떨어지면 자금 이동, equity 만 떨어지면 매매 손실. 9/10 건이 이 서명으로 잡혔다.
- [x] bear fvg 롱 단일 셀 시험 (2026-09-05) — **기각**. 셀은 +1.63% 지만 포트폴리오 악화(holdout −43→−66%)
- [x] 종전 boot_p 재해석 (2026-09-05) — `_all` 재실행 PASSED 0→31 / STRICT 0→8. STRICT 8 확인 시험 → 7 기각 1 경계
- [x] method_b — beta_slope 2단계 (2026-09-05) — **기각**. 걸러진 거래가 +2.15% 로 양수(필터 부적합). 프레임 결함 기록
- [ ] **beta_slope 슬롯 우선순위 사전 등록** — 슬롯이 꽉 찼을 때 beta 상위 신호 우선. 선결: 실거래 MAX_POS 스킵 빈도 실측
- [ ] **오버레이 시험은 라우팅 복제 프레임으로** — method_b 가 무조건부 프레임(D CAGR −47%)에서 슬롯 아티팩트를 냈다
- [ ] **three_soldiers_4h top30 축소 사전 등록** (2026-09-05 신규) — 실거래 프레임 재판정에서 top30 PASSED /
      all REJECTED(med −0.49%). 실거래는 all 코호트에서 돎. 짝지음으로 코호트 축소 효과 측정
- [x] **확인 시험 C2 보강** (2026-09-06) — validate_ma180 의 **C2b**(train 자체 게이트 통과 AND train n ≥ holdout n/2)로
      첫 적용. vwap_rev_short_4h 가 표본 92% holdout 으로 통과한 구멍을 막는다. 다음 확인 시험 설계에도 그대로 이식
- [x] **MA180 사전 등록 결과 판독** (2026-09-06, run 34013456038) — **REJECTED**. train 은 강한데(엣지 +8.42%p, Calmar 2.85)
      holdout n=6 이 전부 손절 → C2 탈락. **사전 기대(bear 지배 해 탈락)와 일치.** 실거래 변경 없음
- [ ] **MA180 재시험 조건** — bull_btc 국면이 1년 이상 누적돼 holdout n≥10 이 될 때. 그 전 재시험은 무가치
- [ ] **ih / marubozu / three_soldiers_4h 1개월 실거래 관찰 (~2026-10-06, 사용자 결정)** — 정지하지 않고 유지.
      진입 건수·건당 수익·손절 비율을 누적해 관찰 종료 시 표로 보고 후 정지/유지 재결정. 백테스트 표본이
      답을 못 주는 셀(ih 무작위와 구분 불가, marubozu n=19)이라 실거래 표본으로 판단
- [x] **게이트 v2 재실행 + 배포** (2026-09-05) — triple_bottom_4h(ALL·top30)·equal_lows_4h(bear·top30) adopted_4h_patterns 등재
- [x] **breakout_retest_4h·ALL / vol_awakening_4h·ALL 확인 시험** (2026-09-05, run 33957277149) — **둘 다 기각**.
      breakout_retest holdout −0.41%(C2), vol_awakening 자산곡선 CAGR −6.3%(C3). n≈5천의 얇은 엣지 신호는 슬롯을 채우며
      자산곡선을 끌어내린다. 배포 집합 불변
- [x] **선별 완화(한 코호트 PASSED) 1d/4h 14셀 확인 시험** (2026-09-05, run 33960053517) — **0 CONFIRMED**. 가까운 셀
      inverse_hs_1d·bull_btc(C1 통과 Calmar 2.89)는 holdout n=12 전부 손절. equal_lows_4h·ALL 은 자산곡선 음수(bear 셀만 배포가 맞음)
- [x] **1h 8셀 확인 시험 판독** (2026-09-05, run 33961032437) — 0 CONFIRMED. bull_btc 셀은 holdout 거래 0(2026 bear) → 판정 불가
- [x] **MAX_POS 슬롯 격자 판독** (2026-09-05, run 33961480251) — 16: Calmar 1.85(=12) MDD −2%p 슬롯스킵 462→47
- [x] **MAX_POS 12 → 16** (2026-09-05 사용자 결정 "맥스포스 16으로") — paper_executor.MAX_LIVE_POS, sizing_study.MAX_POS 동기
- [x] **하모닉 5종 + triple_bottom_1w 인과 판 v2 재검증** (2026-09-05, run 33961480261) — **7셀 전부 REJECTED 유지**.
      탈락 사유는 전부 boot_p(.13~.58) 또는 평균 음수 — 승률 문턱과 무관. gartley_4h 인과 +0.66% bp .237, triple_bottom_1w
      인과 +3.65% bp .133. 룩어헤드 판은 여전히 +0.85~+3.09%p 부풀림. 등재 정지 유지, 복귀 후보 없음
- [x] **방식R 재판정(분기 승률 문턱 50%→35%, 사용자 결정)** (2026-09-05, run 33962938139) — **RL·RA 둘 다 REJECT 유지**.
      ④는 통과(RL 45%, RA 42%)하지만 ②CAGR 우위 3/7(기준 4/7)과 홀드아웃 ⑥(RL −0.18%p t −2.19)·⑦(분기 1승 11패)이 남는다.
      승률이 결정타가 아니었다. 방식D 유지
- [x] **4h C3 프레임 정정 → vol_awakening_4h·equal_lows_4h(ALL) 배포** (2026-09-05 저녁) — report_revival §8
- [x] **vol_awakening_4h 슬롯 점유 관찰 — 실측 (2026-09-09 00:00Z)**: **슬롯이 실제로 찼다.** XRP(marubozu) 진입으로
      16/16 이 되자 **EGLD(three_soldiers_4h)·DOT·ETC·ICP(vol_awakening_4h) 4건이 `최대 포지션(16개) 도달` 로 스킵**.
      우려대로 고빈도 4h 신호가 슬롯을 채우지만, 이번엔 **점수 순서 덕에 밀린 쪽이 D등급**이고 C등급 XRP 는 들어갔다
      (앙상블 점수 내림차순 진입이라 우선순위가 작동). 3틱 추이: 16:00Z 14/16 → 20:00Z 15/16 → 00:00Z 16/16 만석.
      · **증거금 스킵은 한 건도 없었다 — 슬롯이 먼저 막았다**(점검 항목 3 의 답). 다만 free 가 $50.57 → $30.96 까지
        내려왔고 포지션당 증거금 약 $25 라, 슬롯을 올려도 **증거금이 곧바로 다음 병목**이 된다(16×$25=$400 vs equity $435).
        MAX_POS 격자에서도 16→20/24 는 Calmar 1.85→1.83 으로 개선이 없다. **상향 권고 안 함**(위험 수준은 사용자 결정).
- [x] **포트폴리오 단위 확인 프레임 사전 등록** (2026-09-10 사용자 승인) — validate_portfolio.py.
      배포 집합 전체를 한 자산곡선에. arm = current / cap4·6·8(패턴별 슬롯 상한) / prio_edge(슬롯일당 기대값,
      인과적 확장추정) / cohort20. 판정은 holdout 포트폴리오 Calmar·CAGR J1~J5 전부. DEPLOY_ON_PASS=False.
      registry portfolio_prereg_2026_09_10. **결과 (run 34432328827) — 통과 arm 0, 현행 슬롯 배분 유지.**
      train 4210 / holdout 4239. holdout Calmar current **-0.63** vs cap4 -0.66 / cap6 -0.66 / cap8 -0.64 /
      prio_edge -0.66 / cohort20 -0.66 — **5 arm 전부 REJECTED**(J1·J2 실패, 부트 우위 52~69% 로 J3 문턱 60% 도 대부분 미달).
      prio_edge 만 train 에서 current 를 이겼고(Calmar 0.86 vs 0.82) holdout 최하위. **실거래 무변경.**
- [ ] **신규 4h 패턴 첫 실거래 관찰** — triple_bottom_4h 첫 진입 시 `[live 사이징]`·손절 algo·닫힌 봉 신호(rows[-2]) 확인.
      신호봉 종가 vs 체결가 슬리피지 기록
- [ ] **vwap_rev_short_4h · bear 경계 통과분** — 사용자가 켜라고 하면 켤 수 있음(regimes=["bear"], short,
      detector 에 load_ohlcv 추가 필요). 기대값 연 +1.65%, MDD −29%. 기본은 미반영
- [ ] **beta_slope vs avg_cap 상관 확인** — 레짐 축 진단에서 beta_slope 만 생존했으나 현행 avg_cap 이
      더 강하다(스프레드 +4.48 vs −4.73%p). 부호가 반대인 두 알트강세 축이 상충인지 상보인지 먼저.
      상관 높으면 재포장일 뿐 → 2단계 arm 제작 전 선결
- [x] **supabase_schema_perp.sql 실행 완료** (2026-09-08 사용자, SQL Editor) — perp_daily·funding_daily 생성됨
- [x] **supabase_grant_perp.sql 실행 완료** (2026-09-09 사용자, SQL Editor) — 테이블 GRANT 누락으로 네 틱 연속
      적재 0 이던 것 해소. **확인**: 다음 느린틱에 `[perp_accrual] 80행 — ok(스냅샷)`, 백필(펀딩 약 2,550행 +
      OI 약 14,400행)은 다음 oncefull(00:00Z)
- [x] **MAX_POS 슬롯 격자 결과 보고** (2026-09-10, run 33961480251 전체 표 판독 — 채택은 2026-09-05 에 이미 12→16):
      risk 1.5%/lev 3/vol_matched 고정, 라우팅 복제 990건. **8** 진입 633 슬롯스킵 696 증거금스킵 0 bootCAGR +86.5%
      MDD중앙 −55.6% **Calmar 1.59** / **12**(당시 현행) 742 / 462 / 125 / +105.6% / −58.4% / **1.84** /
      **16**(채택) 784 / **47** / 498 / +111.2% / −60.4% / **1.85** / **20** 788 / 32 / 509 / +113.1% / −60.4% / 1.83 /
      **24** 790 / **0** / 539 / +113.2% / −60.4% / 1.83. **동결 기준(MDD중앙≥−35% AND P(ruin)<5%) 통과 셀 0** —
      P(ruin) 은 전 셀 0.0% 이고 걸리는 건 MDD 뿐이라 **위험 1.5% 자체가 기준 밖**(격자·레버리지 판과 같은 결론).
      · **12→16 이 유일한 실질 변화** — 슬롯스킵 462→47, 진입 +42. Calmar 는 +0.01 로 사실상 동률이고 MDD중앙은
        −2.0%p 깊어진다(원 자산곡선 MDD 는 −67.7→−62.2% 로 반대 방향 — 판정은 부트 중앙값 기준).
      · **16 이상은 살 게 없다** — 20/24 는 진입 +6, Calmar 1.85→1.83, MDD중앙 동일. 슬롯스킵이 증거금스킵으로
        옮겨갈 뿐(498→509→539)이고 **포화는 24 에서**(슬롯스킵 0). 상향 권고 안 함은 이 표에서 나온다.
      · **12 부터 증거금이 병목으로 바뀐다**(증거금스킵 8:0 → 12:125 → 16:498). 슬롯을 올려도 계좌 크기가 먼저 막는다.
      · 8 은 명확히 열등(Calmar −0.25, 슬롯스킵 +234) — 낮추는 방향은 근거 없음.
- [ ] **고변동 신호 스킵 관찰** — 현 계좌 $276 에서 실측 약 12~15% 스킵(σ>약 124%/yr). **equity
      $400 을 넘으면 0% 로 소멸**하므로 기본 해법은 계좌 성장 대기. 실제 스킵 로그를 누적해
      예상과 맞는지 확인 (레버리지 상향은 sizing_study 상 MDD 악화라 기본 아님)
- [ ] 횡단면 모멘텀 재시험 (이력 누적 후 6개월~1년, 현재는 2024 이전 표본 자체가 없음)
- [ ] Streamlit 대시보드 (실거래 데이터 한 달 후)
- [x] cascade_fade_long_1h **청산 경로** (ATR 배리어 + 거래소 OCO 브래킷, 2026-08-30)
- [x] cascade_fade_long_1h **진입 경로** (2026-09-01) — detector_cascade_fade_1h.py +
      scheduler exit_spec 연동. 신호 집합이 검증 조건과 완전 일치(테스트 고정).
      **활성화는 adopted_1h_patterns 에 한 줄 추가** — 단 1h 이내 진입 보장 전엔 금지
- [x] cascade_fade_long_1h 진입 지연 민감도 (2026-09-01) — **1h 이내 진입 필수** 확인
- [x] cascade_fade_long_1h 상시 실행 환경 판단 (2026-09-01) — **서버 불필요 결론.**
      실측 지연으로 재평가하니 1h 크론만으로 게이트 통과(+1.54%/median +0.31%)
- [x] **크론 분리** (2026-09-01) — 매시 실행 + SLOW_TICK_HOURS 게이팅. 배포 패턴 무영향
- [x] 캐스케이드 adopted_1h_patterns 등재 (2026-09-01, 사용자 승인) — registry deployed
- [x] **supabase_schema_patch_2026_09.sql 실행 완료 (2026-10-26)** — 6+5 컬럼은 이미 있었고 9/17 추가분
      positions.qty/leverage/sl_order_id 만 Claude 가 추가(사용자 승인). 새 포지션부터 live_order 복원
- [x] **하모닉 5종 재검증 결과 판독** (2026-09-03) — 7셀 전부 인과 판 REJECT, triple_bottom_1w 도 정지
- [ ] **UNI(triple_bottom 1w 롱) 처리** — 패턴은 정지, 포지션은 D 규칙대로 유지 중. 수동 청산 여부는 사용자 판단
- [ ] **방식D 를 1d engulfing/fvg 외 배포 TF 에서 검증** (method_d 확장) — ih/marubozu/
      three_soldiers_4h/triple_bottom_1w 는 ±10%/20봉 라벨로만 통과
- [x] bear fvg 숏 OFF (2026-09-04) / 유니버스 N=80 적용 (2026-09-04)
- [x] 레짐 청산 소거 시험 유니버스 80종목 재확인 (2026-09-04) — 판정 A 동일, D_norg 결론 정정
- [x] **숏의 레짐 청산 재검토 (2026-09-04) — NOISE, 추격 중단.** 반증 4종 중 1개만 통과(그 1개도 부호 미요구 규칙 탓 무의미). bear 에서만 중립(+0.00%p)이고 bull_btc −0.05 / bull_altseason −2.67%p — 홀드아웃 관찰은 bear 국면 아티팩트. 숏 청산도 방식D 유지
- [ ] **three_soldiers_4h 재판정** — 레짐 베이스라인(같은 레짐 무작위 진입)으로 bull_btc 셀 bp .165. 원 프레임과 병기해 배포 유지 여부 판단
- [ ] triple_bottom top30 코호트 사전 등록 재시험 (데이터 누적 후, 현재 n=35 bp .078)
- [ ] 캐스케이드 1h 재검증 on 새 유니버스 (4단계) — 신규 24종목 1h 365일 수집 후
- [x] **v4 REJECTED 라우팅 셀 3 처리 → 사용자 결정 "현 상태에서 더 이상 끄지 않고 실거래로 1달 돌려본다" (2026-09-06)** —
      engulfing|bear 롱 / fvg|bull_altseason 롱 / three_soldiers_4h|bull_altseason 포함 배포 집합 전부 유지. 끄는 방법은 참고로 남김
      (direction_switch.ROUTING_OVERRIDES FLAT + adopted_4h regimes). **관찰 종료 2026-10-06** — ih/marubozu 관찰과 같은 날
- [x] **tp1_engulfing_1h $70(9/10 상향 전 $30) 강제 실행 대조 보고** — 진입 30건 또는 10-06: 실거래 승률·건당·수수료 합·포트 잔액 vs tp_1h(88.00% / −0.28%). **종료 (2026-10-26)** — 38건 79% 승·평균 −0.505%·−$39.54, 사용자 결정으로 정지(위 '현재 상태')
      · **1건차 (LTC 롱, 2026-09-11 02:03Z 청산) — 익절.** 거래소 OCO 가 +1% 에서 체결(fill 52.88, 진입 52.372).
        가격수익 **+0.976%**(익절선 52.896 대비 0.03% 미끄러짐) → 수수료 0.2% 차감 **+0.776%** ×3x = 포트 **+2.33%**.
        복리 포트 **70 → $71.63**(무슬리피지 이상치 71.68 대비 −$0.05). OKX 실현 +$1.80. 청산 감지는 settle_by_algo 가
        아니라 reconcile-close(포지션 소멸) — LTC 는 메인과 안 겹쳐 정상 경로.
      · **2건차 (SOL 롱, 2026-09-11 13:03Z 청산) — 익절.** 진입 99.37 → 체결 100.29 **+0.93%**, 실현 +$2.90.
        포트 **71.63 → $73.19**. 단 메인 equal_lows_4h 와 같은 종목이라 합쳐진 OCO 가 메인까지 청산
        (registry `shared_symbol_oco_2026_09_11`).
      · **3건차 (ETH 롱, 2026-09-11 14:03Z 청산) — 익절.** 진입 2504.99(13:03Z) → 체결 2529.57 **+0.98%**,
        실현 +$8.01. 포트 **73.19 → 약 $74.90**(다음 진입 로그로 확인). 이것도 메인 equal_lows_4h 와 겹쳤다.
      · **4건차 (ETH 롱, 2026-09-14 21:03Z 청산) — 익절.** 진입 2542.14(9/12 14:03Z) → 체결 **2566.2475**
        (익절선 2567.56 대비 −0.052%p 미끄러짐) 가격수익 **+0.9483%** → 수수료 0.2% 차감 ×3x = **+2.2449%**,
        포트 74.91 → **약 $76.59**. free +$76.30.
        · **해소 경로가 예상과 달랐다** — 겹친 종목이라 `settle_by_algo` 로 잡힐 줄 알았으나 실제로는
          **엔진 자체 D청산**(`[live] ETH long D청산 실행 (atr_target)`)이었다. 청산 시점에 ETH 실포지션이
          tp1 단독이었고 eval_I 가 배리어 도달을 봉 데이터로 보고 시장가로 닫았다. **max_open 은 정상 해제**
          (직후 슬롯점유에서 tp1 사라짐, 이후 캡 스킵 없음).
        · **해소 — 장부 기준으로 확정(2026-09-16)**: 5건차 진입 로그가 `cap_margin=$76.70`(= 74.91×1.024)이다.
          체결 기준 $76.59 가 아니다. **즉 엔진 원장은 청산 로그가 `fill=None` 이면 체결가가 아니라 봉 기준
          (배리어 정확히 +1%)으로 기록한다.** 차이 $0.11 는 낙관 편향으로 포트에 누적되므로, 대조 보고 때
          장부 포트와 OKX 실현 손익을 나란히 적어 드러낸다. 코드 변경 아님(관찰 기간).
        · **보유 55시간**(9/12 14:03Z → 9/14 21:03Z). tp_1h 검증 보유 중앙 17봉의 3배 — 이상은 아니나
          1포지션 캡에서는 이게 곧 기회비용이다(아래).
      · **5건차 (AAVE 롱, 2026-09-15 13:03Z 진입, 미결)**: `cap_margin=$76.70` 3x 명목 $230.10.
        신호 128.00 → 체결 **128.7922 = 진입 슬리피지 +0.62%**, 이 판에서 가장 큰 미끄러짐이다(1~4 건은
        0.02~0.07%p). **체결가 기준 배리어 재정렬은 정상 작동** — stop 118.4889 / target 130.0802 로 OCO
        재등록. AAVE 는 메인과 안 겹쳐 선택지 B 의 생략 조건에 해당하지 않는다. 같이 찍힌
        `[SL점검] AAVE 손절 누락 → 재등록 @ 118.49` 는 재정렬이 기존 algo 를 취소하고 다시 거는 설계
        경로이지 이상이 아니다. **진입가가 밀려도 ±1%/−8% 기하는 보존된다**(백테스트는 신호봉 종가 진입
        가정이라 절대 수익만 달라진다).
      · **누적 4건 4승 + 1건 미결** (tp_1h 검증 승률 88.00% 대비 표본 부족 — 판단 유보).
        포트 70 → 71.63 → 73.19 → 74.90 → **76.70**(장부 기준). **손절 시 $70 리셋 경로는 아직 미검증** —
        5건차가 손절이면 그게 첫 검증이다.
      · **30건 목표는 사실상 도달 불가 — 10/06 이 실질 종료 시점**: 9/09 시작 후 5일에 4건이고, 4건차가
        혼자 55시간 동안 슬롯을 잡는 사이 **캡 스킵 10건**이 쌓였고, 5건차도 같은 자리를 막아 9/15 에만
        3건 더 늘었다(AVAX·TAO·BICO → **누적 13건**). 남은 기간을 다 써도 15~20건. 1포지션 캡(사용자 지정 `live_cap.max_open=1`)의 구조적 결과다.
      · **해소 (2026-09-17) — (나) 확정, OKX 이력 확인 불필요.** 9/16 ONDO 가 같은 구조를 더 깨끗한
        숫자로 재현했다(진입 시점 장부 11 = 실포지션 11 로 유령 0 이었는데 tp1 D청산 뒤 실포지션만
        −3). 근본 원인은 `live_order` 가 DB 왕복에서 유실돼 close_qty_for 가 전량으로 떨어진 것이고,
        같은 수정으로 두 건 다 막힌다 — 위 '겹친 종목 시장가 청산' 항목. 종전 기록:
      · **미해결 관찰 — 22:03Z ETH triple_bottom_4h 행 reconcile-close(사용자 확인 필요)**: `fill=2566.2475`
        (= tp1 의 체결가) `−0.07%` 실현 **+$1.60**. 로그만으로 두 해석이 안 갈린다.
        · **(가)** triple_bottom ETH 포지션은 그 전에 이미 닫혀 장부에만 남아 있었고, reconcile 이
          (symbol,direction) 로 매칭하면서 **tp1 의 체결가를 남의 행에 붙였다** → −0.07% 는 가짜 수치
          (tp1 청산가 ÷ triple_bottom 진입가). **실포지션 수가 21:03Z 에 10→9 로 떨어지고 22:03Z 엔 9 로
          불변**이라 이쪽이 유력하다.
        · **(나)** tp1 의 시장가 청산이 triple_bottom 레그까지 끌고 나갔다 = `close_qty_for` 클램프 미작동.
          이 경우 **배포된 triple_bottom_4h(v5 CONFIRMED 셀)의 청산이 검증 규칙과 달라진 것**이라 더 무겁다.
        · 가르는 방법은 **OKX 포지션 이력에서 ETH 청산 건수·시각을 보는 것** — 이 환경에서는 조회 불가.
          겹친 종목 문제의 세 번째 얼굴이고, 선택지 B 는 OCO 경로만 고쳤다(엔진 시장가 청산 경로는 별개).
- [x] **겹친 종목 OCO — 선택지 B 적용 (2026-09-12 사용자 결정 "b로 진행해줘")**: 겹친 종목에서는 체결가 기준
      배리어 재정렬을 **건너뛴다**(`paper_executor` 진입 경로 `_merged`). **코드를 읽고 9/11 의 B 설명을 정정했다** —
      `place_swap_entry` 는 OCO 를 `filled_qty` = **자기 계약 수**로 등록하므로(exchange.py:495) 진입 시점 OCO 는
      원래 올바르고, 망가뜨리는 건 재정렬 한 단계뿐이다(`replace={sym}` 으로 algo 둘을 취소하고 `p["qty"]` 전체에
      하나로 재등록). 따라서 건너뛰면 **진입 OCO(자기 계약 수)와 메인 자기 손절이 둘 다 산다** — 두 규칙이 검증된
      대로 돈다. 대가는 tp1 배리어 기준점이 체결가가 아니라 신호봉 종가라는 것뿐(실측 편차 SOL 0.05% / ETH 0.20%,
      둘 다 체결가가 더 낮아 롱에 유리했으므로 부호도 일정하지 않다).
      · **`entered_main_run` 이 필요한 이유** — `main_keys`·`okx_dir_keys` 는 실행 시작 스냅샷이라 **같은 실행에서
        메인이 먼저 들고 cap 이 뒤따르는** 경우를 못 본다. 9/11 SOL 이 정확히 그랬다(12:00Z 한 실행에서 #1 메인,
        #2 tp1). 이 집합은 **재정렬 판정 전용**이고 `entry_blocked` 에는 안 넘긴다 — 중복 방어 동작 불변.
      · **범위**: cap 진입에만 걸린다. 메인 1d/4h 는 exit_spec 이 없어 재정렬 블록을 안 타고, cascade 는 exit_spec 은
        있으나 cap 이 아니고 `entry_blocked` 가 메인 겹침을 이미 막으므로 동작 불변. **손절 주문 경로 무변경** —
        겹칠 때 메인 손절이 취소되지 않으므로 종전보다 오히려 보수적이다. test_tp1_live +13.
      · **남은 D 잔여(관찰 종료 후 별도 사전 등록)**: `ensure_stop_orders` 가 손절 **누락 시** 재등록할 때는 여전히
        `p["qty"]`(전체)를 쓴다. 겹친 종목에서 algo 가 사라지는 드문 경우에만 발생 — 2026-09-02 POL 수량 불일치와 같은 자리.
      · 기각: **A**(관찰 표본 오염 — 9/11 은 SHADOW 셀이 맞았지만 다음은 CONFIRMED 셀일 수 있다) · **C**(9/09 사용자가
        명시적으로 푼 독립성을 되돌림, 30건 대조가 어려워짐) · **D**(B 이후 추가 이득은 0.05~0.2% 기준점 하나인데
        대가로 손절 주문 경로 전체를 건드린다). 종전 기록:
- [ ] ~~**겹친 종목 OCO (2026-09-11 발견)**~~ — 위 B 로 해소. registry
      `shared_symbol_oco_2026_09_11`. tp1 과 메인이 같은 종목·방향을 동시에 들면 OKX net 모드가 포지션을 합치고,
      tp1 진입 시 '체결가 기준 배리어 재정렬'이 **합쳐진 수량 전체**에 stop 91.42 / **target +1%** OCO 를 다시 건다
      (`ensure_stop_orders` 가 `p["qty"]` = 거래소 포지션 전체를 넘긴다). 즉 **방식D 로만 검증된 메인 레그가 +1% 에
      잘린다.** `stop_map_of` 의 'target 은 exit_spec 패턴에만' 가드는 주기적 SL점검 경로만 덮고 진입 시 재정렬은
      자기 stop_map 을 직접 넘겨 지나친다. 손절은 걸려 있어 불변 안전장치 위반은 아니다(91.42 vs 메인 91.47).
      선택지 A(무조치)/B(겹치면 재정렬 스킵)/C(겹치면 tp1 스킵)/D(행별 수량으로 OCO) — **기록만, 실거래·코드 무변경**
      · **실측 2회 발동 (2026-09-11, 기록 1시간 안에)** — 둘 다 메인 **equal_lows_4h** 레그가 함께 잘렸다.
        **SOL 13:03Z** 메인 99.36 → 100.29 **+0.94%** 실현 +$2.90 / tp1 99.37 → +0.93% (포트 71.63 → $73.19).
        **ETH 14:03Z** 메인 약 2468.35(9/10 진입) → 2529.57 **+2.48%** 실현 +$8.01 / tp1 2504.99 → +0.98%
        (포트 73.19 → 약 $74.90). ETH 는 tp1 진입 시점에 메인이 이미 +1.5% 였고 합쳐진 OCO 가 거기서 끊었다.
      · **빈도 정정** — '겹치는 동안만'이라 적었으나 실제로는 **1시간에 2회**. tp1(top20)과 메인 배포 패턴이
        둘 다 유동성 상위에 몰려 겹칠 확률이 내가 암시한 것보다 훨씬 높다.
      · **아직 안 나온 나쁜 경우** — 두 사례 다 메인 진입가 M < tp1 진입가 P 라 메인이 더 벌고 끝났다.
        반대 배치(M > P×1.01)면 **메인이 손실에서 강제 청산된다**. tp1 의 engulfing 신호는 하락 뒤에 나오므로
        메인이 더 높이 먼저 들어가 물려 있는 조합이 오히려 자연스럽다 — 지금까지 이익으로 끝난 것은
        규칙이 안전해서가 아니라 표본 2건이 유리한 배치였기 때문이다.
- [ ] **실거래 1개월 관찰 보고 (2026-10-06)** — 패턴·레짐 셀별 진입 건수 / 건당 수익 / 손절 비율 / 슬리피지를 v4 OOS 수치와 나란히 표로.
      정지/유지 재결정은 사용자. 관찰 중 코드·라우팅·사이징 변경 없음(사용자 별도 지시 외)
- [ ] **승률 문턱 → 복권형 지표 대체 사전 등록 (2026-10-06 관찰 종료 후, 사용자 결정 2026-09-15)** —
      `gate.dist_ok` 의 승률 조건을 top5 기여도·절사평균갭으로 교체. 근거 A1(rho 승률-절사갭 +0.786 / -top5 -0.573 /
      -Calmar -0.183). 두 지표는 이미 게이트 안에 진단으로 있어 판정 승격만 하면 된다. **결과 보기 전에 '무엇을
      재실행할지' 를 고정**(사후 선택 방지). 그 전까지 35% 유지 — registry `winrate_threshold_decision_2026_09_15`
- [ ] **B 벤치 사후 조건화 보완(다음 프레임 사전 등록)** — 같은 코인-월 풀을 신호 **이전** 봉으로만 제한한 변형(인과 B)을 병기.
      현 B 는 월 안 타이밍 검정이라 코인-월 선택 엣지를 못 본다
- [ ] **숏 라우팅 재판정** — 레짐 조건부 engulfing_short(bull_altseason)/fvg_short(bear) 셀을
      동결 게이트(median/boot_p/OOS)로. 통과 못 하면 숏 중단은 사용자 결정
- [ ] **형성 중인 봉 탐지 재검토** — 기존 배포 패턴은 아직 `rows[-1]`(미완성 봉)에서
      탐지한다. 검증은 닫힌 봉 기준이라 전반적 불일치. 영향 범위 측정 후 결정
- [ ] 캐스케이드 첫 실거래 후 체결 지연·슬리피지 실측 → 검증치와 대조
      (지연 1h 이내 / 마찰 왕복 0.4% 이내여야 함)
- [ ] 배포 후 캐스케이드 국면 실제 체결 슬리피지 실측 (내성 한계 왕복 0.4%)
- [ ] crab/shark/cypher 재시험 (데이터 누적 후)
- [ ] gartley_1h 재시험 (데이터 누적 후, 현재 boot_p=0.092)
- [ ] 데이터 부족 종목 재검토 (universe.json data_short 75종목, 6개월 후)

## 핵심 원칙
- **자율 반영 권한 (2026-09-05, 사용자 지시 "테스트 통과된 건 나한테 물어볼 필요 없이 바로 반영해도 돼")**:
  사전 등록된 기준을 **전부** 통과한 패턴·규칙은 사용자 확인 없이 실거래에 반영하고 master 에 병합한다.
  '통과' 의 정의는 바꾸지 않는다 — 동결 게이트 5조건 + 해당 시험의 사전 등록 확인 기준(holdout·자산곡선·
  두 코호트 등) 전부. 경계값·부분 통과·사후 기준 변경은 반영 대상이 아니다. 반영 후에는 무엇을 왜 켰는지
  보고한다. **여전히 사용자 결정으로 남는 것**: 위험 수준(RISK_FRAC/LEV_CAP/MAX_POS — 낙폭 선호 문제,
  통계가 답하지 않음) · 열린 포지션 수동 청산 · 자금 이동 · 게이트 문턱 자체의 변경.
  불변 안전장치는 권한과 무관: 손절 주문 없으면 실거래 없음 · 매매 결정은 결정론적 코드만 · tests.yml 그린.
- **게이트 v2 (2026-09-05 사용자 결정 "승률 35~45% 까지는 허용, 수익이 발생할 수 있으면 진행")**:
  n≥20, 평균수익>0, **승률≥35%**, 베이스라인 p<0.05, OOS 양구간 통과. v1 의 '중앙값>0' 은 방식D(−8% 손절)에서
  중앙값이 손절값에 붙어 사실상 승률 50% 이상을 요구했고, 승률 35~45% 로 수익을 내는 추세·돌파형을 구조적으로
  막았다(report_revival.md: 1d 후보 전 셀 median −8.20%). 구현은 `gate.dist_ok` 한 곳 — 검증 모듈은 자체 판정을
  두지 않는다(test_gate 가 고정). 복권형 방어는 boot_p·OOS·holdout·자산곡선이 맡고 절사평균·상위5기여도는 진단
  병기. 확인 단계 C1 도 같은 날 '두 코호트' → '실거래 코호트(top30)' 로 완화(내가 얹었던 조건).
  **v1 기록**: 2026-06 ~ 2026-09-05 의 모든 판정은 median>0 기준 — 그 시기 리포트를 v2 잣대로 읽지 말 것.
- **확인 프레임 기본값 (2026-09-09 사용자 결정 ①②③ — "3번 국면 홀드아웃 기본 전환")**: 새 사전 등록은 전부
  ① B 벤치(같은 코인·달·레짐 무작위)는 **진단**만, 판정 기준 아님 ② 레짐 조건부 셀이 n<200 이고 train 게이트 탈락
  사유가 boot_p 뿐이면 **INCONCLUSIVE**(통과 아님, `validate_guard_v5.SMALL_N`) ③ 홀드아웃은 **국면 기준**(`frame_v3`:
  셀 레짐으로 라벨된 최근 365일, ALL 은 달력 365일, E 에피소드 OOS + COV) — 달력 마지막 365일은 레짐 조건부 셀에서
  '규칙이 틀렸다'와 '채점 구간에 그 국면이 없었다'를 못 가른다. `--frame` 이 있는 모듈(validate_revival / validate_ma180 /
  validate_engulf_tf)은 기본 v3, v2 는 재현용 인자. 게이트 v2 문턱·C2b·C3·PIT 코호트·Holm·0.4% 스트레스는 불변.
  **재실행 원칙**: 프레임이 바뀌면 '바뀐 층 하나로만 탈락했던 셀'만 다시 돌린다 — 나머지를 다시 돌리면 결과를 보고 셀을
  고르는 것이 된다(2026-09-09 범위: guard_v4 14셀 → v5 / pit_cohort 11셀 → `--rules v5` / engulf_tf 4h 롱 → v3).
  달력 홀드아웃만 있는 종료된 시험(tb_wide·tp_*·late_entry·exit_1w·routing)은 홀드아웃 외 사유로 끝났으므로 그대로 둔다.
- **매매 결정 — 2026-10-23 개정 (사용자 결정 "AI 투자판단이 클로드md 상의 금지사항이면 클로드 md를 수정해서라도 이번 판단 규칙은 개선한다")**:
  종전 '매매 결정은 결정론적 코드만' 을 다음으로 바꾼다. **진입 가부·크기 조정에 AI 판단 레이어를 허용한다**(`ai_judge.py`).
  단 ① 신호는 코드(디텍터)가 내고 AI 는 그것을 **거르거나 줄일 수만** 있다 — 신호를 만들거나 크기를 키우지 못한다(size_mult ≤ 1.0 코드 고정)
  ② 손절 주문·청산 집행·사이징 상한(RISK_FRAC/LEV_CAP/MAX_POS)·킬스위치는 종전대로 코드가 정한다
  ③ **모든 AI 판단은 model·prompt_hash·입력 특성과 함께 기록**돼 사후 검증 가능해야 한다
  ④ 모드 전환(shadow→veto)은 사전 등록 기준(registry `ai_judge_prereg_2026_10_23`)을 채운 뒤 **에이전트가 집행**한다
  (2026-10-26 운용 위임 R3 — 종전 '사용자 결정'에서 변경, 아래 '운용 위임' 참조).
  ⑤ (2026-10-26) 청산 검토 `ai_judge.judge_exits` 는 **기록 전용** — ② 에 따라 어떤 모드에서도 주문·청산에 닿지 않는다. 실효를 주려면
  이 원칙 ② 를 먼저 개정해야 하고 그것은 사용자 결정이다(registry `ai_exit_prereg_2026_10_26`).
  엘리엇 브리핑 등 '관찰 전용' 산출물을 매매에 쓰지 않는다는 규칙은 그대로다 — 예외는 아래 2026-10-28 개정의 AI 엘리엇 BTC 샌드박스 하나다.
- **매매 결정 — 2026-10-28 개정, AI 엘리엇 BTC 샌드박스 (사용자 결정 "엘리엇 파동에 따라 비트만 100usdt이하로 ai가 자율매매하도록
  변경 원칙 변경" + 설정 선택: 전용 포트 $100 · 3배 · 롱·숏 · 매시간 판단)**: 위 ①(AI 는 거르거나 줄일 수만)과 ②·⑤(청산 집행은
  코드)의 **예외를 `ai_elliott_btc` 하나에만** 둔다. 이 샌드박스에서는 AI 가 BTC 진입 방향·손절·익절 가격과 조기 청산을 **스스로 결정**하고
  동결 엘리엇 카운트(elliott_count.json)를 입력으로 읽는다. **한도는 계속 코드 몫이다**: BTC 하나 · 동시 1포지션 · 전용 포트 $100(건당 증거금
  min(포트, $100), $10 미만이면 진입 없음) · 3배 격리 · 손절·익절 필수(거래소 OCO, 손절 거리 0.3~8%) · OKX net 반대 방향 가드 · 킬스위치/
  trading_halt · 모든 판단 기록(ai_judgments kind=elliott_btc). '손절 주문 없으면 실거래 없음'은 이 샌드박스에도 그대로다. 한도(포트·레버리지·
  종목)와 켜고 끄기(universe.json `ai_traders`)는 사용자 결정이고 steward(운용 위임) 범위 밖이다. 다른 AI 레이어(ai_judge 진입 shadow·청산
  검토 기록)는 위 원칙 그대로 — 이 개정은 그쪽으로 넓어지지 않는다.
- **탐구 자율권 — 자율 연구 루프 (2026-10-26, 사용자 지적 "내가 말하는 것만 테스트하고 스스로 조사·탐구하지 않는다, 규칙도
  코드 원칙이라는 핑계로 진화하지 않는다")**: 가설의 **선택·사전 등록·실행·기록은 에이전트의 일**이다. 절차는 `RESEARCH_LOOP.md`,
  큐는 `research_backlog.json`(매일 KST 01:36 스포너 예약 작업이 레포를 체크아웃한 자식 세션을 띄워 한 사이클 = 한 가설을 돌리고,
  사이클마다 신규 가설 2개 이상을 추가한다 — 자식 프롬프트 원본은 `research_cycle_prompt.md` —
  출처는 실거래 장부 부검 / 레포의 '후속' 문구 / 외부 문헌 / 기각된 시험의 기전). '사용자 결정' 칸에 쌓여 있던 연구 항목
  (kp_volshare · port_mkt · three_soldiers top30 · D_close · 승률→복권형 지표 · 트레이더 규칙 생존 44건 등)은 전부 backlog 로 옮겨
  에이전트가 집는다. **사용자 결정으로 남는 것은 종전과 같다**: 위험 수준 · 수동 청산 · 자금 이동 · 게이트 문턱 · 원칙 ②(AI 청산 실효).
  그 영역의 시험도 돌리고 보고까지 하되 적용하지 않는다. 자율 반영 규칙(2026-09-05)·사전 등록·사후 선택 금지·손절 불변은 그대로다 —
  바뀐 것은 **누가 다음 가설을 고르느냐** 하나다. test_research_loop.py 가 backlog 스키마·불변 조항·자식 프롬프트 원본을 고정.
- **운용 위임 — 정지·시동 (2026-10-26, 사용자 결정 "ai 한테 아예 정지 및 시동 권한을 일임해서 투자하고 싶어")**:
  배포 단위의 **신규 진입 정지·재개·신규 배포**, **전체 신규 진입 정지(trading_halt)·해제**, **AI 판단 veto 전환**은 에이전트가
  사용자 확인 없이 집행한다. 판정은 registry `steward_rules_2026_10_26` 의 사전 등록 규칙(S1~S4·R1~R3·H)으로만 하고 — 그날의
  재량이 아니다 — 집행마다 PR·registry·CLAUDE.md 기록과 한 줄 보고(자율 사이클의 마지막 메시지)를 남긴다. 매일의 판정은
  `steward.py`/`steward.yml` 이 내고 자율 연구 사이클 0단계가 집행한다(RESEARCH_LOOP.md). 규칙을 바꿀 때는 새 판을 쓰고 이후 데이터에만
  적용한다. **사용자에게 남는 것**: 위험 수준(RISK_FRAC/LEV_CAP/MAX_POS/EQUITY_FLOOR·live_cap 증거금) · 열린 포지션 수동 청산 ·
  자금 이동 · 게이트 문턱 · 원칙 ②(AI 청산 실효). 정지는 신규 진입만 막는다 — 열린 포지션은 각자의 청산 규칙대로 끝까지 간다.
  위 '자율 반영 권한'의 '사용자 결정으로 남는 것' 목록은 이 범위로 읽는다(정지·재개는 이제 에이전트 몫).
- 손절 주문 없으면 실거래 절대 안 됨

## 주요 파일
- scheduler.py: 메인 스케줄러
- paper_executor.py: 페이퍼/실거래 체결 엔진
- exchange.py: OKX 연결
- regime_switch.py: 레짐 판정
- orchestrator.py: 패턴 검증 루프
- method_d.py: 방식A vs D 비교 + Calmar 게이트 (method_d.json 출력)
- paper_executor.eval_I / exchange.place_stop_algo(tp_px=): 하위TF ATR 배리어 청산
  + OKX OCO 브래킷. 라우팅은 registry.json 의 exit_spec 유무로만 결정
- test_intraday_exit.py: 청산 경로 테스트 (신규 경로 + 기존 경로 무변화 e2e)
- method_t.py: 고정 익절 arm 시험 (짝지음 비교 + 회전율 반영 자산곡선). 기각 기록용
- method_r.py: 방향 인지 레짐 청산 시험 (D vs R1/R2, 분기 거래·불리국면 진입 부분집합). 기각 기록용.
  report_regime_exit.md
- paper_executor.eval_R / shadow_r_records: 방식R(롱 한정) 그림자 장부 — 2026-09-03 이후 D 롱 거래에
  R 청산을 나란히 기록(주문 무관). test_shadow_r.py 가 검증 프레임과의 일치·기록 전용 성질을 고정
- validate_cascade_delay.py: 캐스케이드 진입 지연 민감도 (고정지연 + 실제 스케줄러 격자)
- validate_cascade_realistic.py: 실측 Actions 지연 분포(100건 내장) + 마찰 스윕.
  1h vs 4h 크론 비교로 '서버가 필요한가'에 답한다. report_cascade_deployment.md
- validate_ih_exit.py: 사후 선택된 셀의 반증 시험 3종 (시간분할/부트스트랩CI/대조군)
- detector_cascade_fade_1h.py: 캐스케이드 페이드 진입 디텍터 (동결 2.5ATR/3.0배/0.40).
  **evaluate 미노출** — 동결 ±10% 라벨은 1h에서 무의미해 orchestrator 오적용 방지
- test_cascade_detector.py: 신호 집합이 validate_cascade 조건과 일치 + 스케줄러 연동 검증
- test_method_t.py: method_t 로직 검증 (자산곡선이 회전율 차이를 잡는지 포함)
- detector_harmonic_base.py: 하모닉 공통 라이브러리 (find_pivots, check_ratios, make_detect)
- detector_gartley/bat/butterfly/crab/shark/cypher.py: 하모닉 6종 디텍터
- universe.json: 80종목 유니버스 (trading_universe, 2026-09-04 무기한 거래대금 기준, universe_basis_2026_09_04), data_short 75종목, rejected 20종목
- sizing.py: 실거래 사이징 원본 — risk_based_size(vol_scale=) + realized_vol/vol_scale(변동성 타겟팅,
  2026-09-04 채택) + min_equity_for(스킵 문턱). 연구 모듈이 이 함수들을 import 한다
- report_leverage_2026_09.md: 레버리지·위험 격자 — 레버리지 상향 권고 안 함, 위험은 낙폭 선호 문제
- sizing_vol.py: 변동성 타겟팅 사이징 시험 (risk/vol_raw/vol_matched, 노출 정합 가드). `--grid` 는
  (risk x lev) 격자(sizing_grid.json, 스킵을 슬롯/증거금으로 분리). `--routing` 은
  실거래 라우팅 복제 판(sizing_vol_routing.json) + s_norm·계좌규모별 스킵 비율 출력 — report_quant_batch1.md
- test_sizing_vol_live.py: 채택분 고정 — 연구/실거래 구현 동일성(`is`), 배율이 명목가에만 걸리는지,
  폴백 3종, 문턱 함수가 실제 스킵 경계와 일치, 동결 파라미터·상수
- validate_xsec_momentum.py: 횡단면 모멘텀 단독 진입 (동결 게이트 + 추세·포트폴리오 진단). 기각 기록용
- validate_short_exit.py: 숏 레짐 청산 반증 4종(시간분할/부트CI/롱 대조군/레짐층화). 기각 기록용
- method_s.py: 레짐 청산 소거 시험 (D vs 제거/보유상한/셔플 대조군). `--universe` 로 80종목 재확인. report_regime_exit_ablation.md
- regime_alt.py / regime_quality.py / method_q.py: 레짐 라벨러 후보·라벨 품질 벤치마크·짝지음 시험(기각 기록용). report_regime_quality.md
- validate_regime_split.py / validate_regime_split_all.py: 레짐별 분리 게이트(배포 6종 / 기각·정지 55종). report_regime_split(_all).md
- method_b.py: beta_slope 오버레이(B_skip/B_size) 짝지음 시험 — 기각 기록용. report_beta_overlay.md
- validate_band_rule.py: 고정 띠 규칙(손절 → 진입가 복귀 재매수)의 체결 마찰 3종 사전 등록 시험 — 지연 δ / 장중 재교차 / 바스켓. 판정 VIABLE, 배포 없음. test_band_rule.py(20)
- validate_breadth_state.py: 알트 폭 '상태'(며칠째·몇 %·몇 개) → 선행 60봉. 관측 단위가 하루라 에피소드 진행 중 적용 가능. 판정 NONE(넓은 프로필 IC 20셀 전부 음수). test_breadth_state.py(24)
- validate_episode_profile.py / validate_signal_profile.py: 상승 에피소드 승자 프로필(전 코인, data-long) / 신호봉 승자 프로필(배포 셀). 서술·후보 탐색용, 규칙 승격 없음
- build_data_long.py: 장기 1d 수집 — `--okx-all --shard i/n --skip-existing --out` 로 OKX 무기한 전 종목 병렬 수집(data-long 브랜치 248코인). master data_long/ 은 81
- xsec_features.py / validate_xsec_chars.py: 횡단면 특성 연구(24 상태 변수 fwd20 순위 IC, 인과 피처·PIT 유니버스·월 부트·Holm). rvol20 만 순위 예측, 선택 규칙 승격 없음. test_xsec_chars.py(57)
- validate_pit_cohort.py: PIT 코호트(월말 30일 거래대금 → 다음 달 적용) static vs PIT 재검증 + 코인별 분산 + 무조건부 스캔. test_pit_cohort.py(25)
- validate_guard_v4.py: 확인 프레임 v4 = 3중 대조(A 레짐·코호트 / B 같은 코인·월·레짐 / C 시간 OOS 2025-01-01) + 월 클러스터 부트 + Holm +
  비용 스트레스 + 진단 D1~D4. 사전 등록 registry guard_v4_prereg_draft_2026_09_06. DEPLOY_ON_PASS=False. test_guard_v4.py(41)
- validate_revival.py: 선별(validate_regime_split_all STRICT)을 통과한 후보를 **실거래 프레임**(방식D/ATR·레짐
  조건부·같은 청산 규칙 베이스라인·실거래 사이징)으로 확인. `--new` 는 신규 디텍터 전 셀. report_revival.md
- detector_ibs_low / rsi2_low / down_streak3 / donchian20.py: 2026-09-05 신규 후보 4종 — **전부 rejected**, 미등재
- validate_routing.py: 진입 **방향** 라우팅 arm 시험 (route/uncond/gated/route_bfl). 청산은 세 arm 모두 방식D 동일.
  arm 마다 신호 집합이 달라 짝지음이 안 되므로 **같은 시간 블록을 재표집**해 비교(paired_block_boot).
  자산곡선은 method_x.equity_curve 를 공통 창(span_days)으로 호출. report_routing_gate.md
- direction_switch.py: 레짐→방향 라우팅. ROUTING_OVERRIDES 가 코드 예외(bear fvg FLAT). test_direction_switch.py
- expand_universe.py: 유니버스 확대 스크립트 (업비트KRW∩OKX선물, 재실행 가능)
- report_universe_expansion.md: 유니버스 확대 리포트
- validate_funding_cost.py: 펀딩비를 손익에 부과 — OKX(+합치 게이트 통과 시 Bybit) 정산 이력을
  배포 집합 거래에 붙여 ret_net 재계산. 판정 MATERIAL/IMMATERIAL. test_funding_cost.py(50)
- validate_forming_bar.py: 형성 중인 봉 탐지 vs 닫힌 봉 검증 — 하위 TF 로 부분봉을 합성해
  슬로틱별 탐지를 재현하고 신호 집합·진입가·방식D 수익 차이를 측정. test_forming_bar.py(52)
- validate_closed_bar.py: 닫힌 봉 전환을 **포트폴리오 프레임**에서 — 기준선 current 는 실거래
  복제(1d 6셀 형성 중인 봉). 짝지음은 거래가 아니라 시간 블록 공유 추첨(`paired_slot_boot`).
  test_closed_bar.py(49) / closed_bar.yml
- scheduler.closed_bar_patterns / detect_idx: 닫힌 봉 탐지 **옵트인**(universe.json 목록, 기본 빈 목록).
  목록이 비면 종전 동작과 완전히 같다 — 실거래 전환은 10/06 이후 사용자 결정
- validate_altseason_fast.py: 알트 시즌 **저지속성(차분·백분위) 판** — level 판에서 타깃·귀무·judge 를
  그대로 import 하고 지표 구성만 바꾼다(테스트가 `is` 로 동일성 고정). accel 이 MDE 를 2~4배 낮췄으나
  그 해상도에서 IC 가 전부 자기 MDE 아래 — **검정력이 아니라 신호 부재**. 기각 기록용.
  test_altseason_fast.py(60) / report_altseason.md 부록 B
- power_curve.py: 알트 시즌 시험의 **검정력 곡선** — 판정이 아니라 계산이다(test 가 verdict/judge/DEPLOY
  부재를 소스로 고정). 부분창 길이를 키우며 회전 검정 MDE 를 재고 log-log 로 MDE=c·n^(-p) 적합,
  **p 를 가정하지 않고 측정해서 외삽**한다. 데이터 구매 전 '사면 답이 나오는가' 에 답하는 용도.
  test_power_curve.py(33) / report_altseason.md 부록 A
- validate_altseason.py / upbit_feat 무관, data_long 전용: 알트 시즌 선행 지표 120일 지평 사전 등록 시험.
  **회전 검정 귀무**(지표만 >=180일 원형 이동 — 자기상관 보존·짝만 파괴)로 중첩 라벨의 가짜 유의를 상쇄하고,
  **MDE(귀무 IC 95백분위)를 판정에 넣어 검정력 부족을 기각과 구분**한다. 음성 대조 2(AR(1)·사인파)가
  '자기상관만으로 |IC| 0.18' 을 보여 준다 — 기각 기록용. test_altseason.py(49) / report_altseason.md
- validate_upbit_bsqueeze.py: B형(무거래 수축) 전용 — A형 풀 제외 + 수축 오름차순 + 라벨 지평 20봉.
  앞선 판이 내림차순만 써서 못 본 자리. test_upbit_bsqueeze.py(40)
- upbit_feat.py / validate_upbit_shoot.py: 업비트 KRW 일봉 특성(참조 study_upbit_shooting.features 와 비트 일치,
  test §1 이 고정) + 슈팅 선행 신호 사전 등록 시험(일별 횡단면 상위 10% lift, 날짜별 순열 귀무를 12 특성이 공유,
  음성 대조 3종, 월 창 분할). 판정 REJECTED — 기각 기록용. test_upbit_shoot.py(54) / report_upbit_shoot.md
- validate_port_vol.py: 포트폴리오 단위 변동성 타겟팅 — validate_portfolio 프레임에서
  명목가 배율만 arm 별로. `vp.simulate(size_mult=)` 훅. test_port_vol.py(70)
- method_t.regmap_ready / outcome_d 1회성 경고: REGMAP 이 비면 레짐 전환 청산이 **조용히**
  사라지는 것(2026-09-21 결함)을 로그로 드러낸다. 동작 무변경
- validate_portfolio.py: 포트폴리오 단위 확인 프레임 — 배포 집합 전체를 한 자산곡선에 올려 **슬롯 배분 규칙**만
  바꿔 비교(current / cap4·6·8 / prio_edge / cohort20). 사이징·청산은 실거래 고정. 패턴 단독 C3 가 못 보는
  슬롯 경합이 대상. 사전 등록 registry portfolio_prereg_2026_09_10, DEPLOY_ON_PASS=False. test_portfolio.py
- paper_executor.slot_occupancy / occupancy_txt: 슬롯 점유 패턴 분포 — 진단 출력 전용(2026-09-10)
- steward.py / .github/workflows/steward.yml: 운용 점검(2026-10-26 정지·시동 위임) — 실거래 장부에 사전 등록 정지 규칙(S1·S2)을
  기계적으로 적용해 발동 목록을 낸다(읽기 전용, 판정은 check-run 주석으로도 낸다). 집행은 자율 연구 사이클 0단계가 PR 로. test_steward.py(59)
- paper_executor.trading_halt_state / universe.json `trading_halt`: 전체 신규 진입 정지 스위치(킬스위치 경로 재사용, 기본 꺼짐)
- paper_executor.program_exclude_set / program_excluded + scheduler.drop_program_excluded / universe.json `program_exclude`:
  프로그램 매매 신규 진입 제외 종목(2026-11-01 BTC — AI 엘리엇 전용). 신호 단계·주문 직전 두 곳, 판정 함수는 하나. test_program_exclude.py
- ai_elliott.py / test_ai_elliott.py: AI 엘리엇 BTC 자율매매(2026-10-28 사용자 결정) — 매시 판단·응답 검증·기록 행.
  v2(같은 날): 15m·1h·4h·1d 다중 시간대 입력(BTC_TFS/ETH_TFS), 작은 차수 셋업 매매, setup_tf 기록, 15m 짧은 창 FETCH_DAYS.
  v3(같은 날): rsi_series·ewo_series·divergence·tf_block(피벗에 RSI·EWO, 다이버전스 코드 계산), STRUCTURES·structure 기록.
  주문은 paper_executor 의 live_cap 경로(signal_barrier OCO, ledger 포트 cap_pot, ai_close, net_opposite_live). 스위치 universe.json `ai_traders`
  15분 진입 판단 시험(2026-10-29~11-12, 11-12 중단 — 설정 제거, 코드는 남음): entry_check_active·SYSTEM_Q15·ref_bar·signal_bar·entered
  v6(2026-11-16): trend_gate(4h EMA50·1d EMA20)·plan_gate(elliott_plan.json)·validate(1h 셋업·confidence 0.6·손절 1%·손익비 1.5·무효화) — 두 방향 다 막히면 호출 없음(gated)
- elliott_plan.json: AI 엘리엇 v6 매매 계획(브리핑이 갱신 — 방향별 트리거·무효화·목표·valid_until 36시간). 동결 카운트(elliott_count.json)와 별개
- .github/workflows/ai_quarter.yml: AI 엘리엇 15분 진입 판단(:18/:33/:48 — 2026-11-12 중단, 크론 gh_ai_quarter 해제·파일 유지) — 메인 스케줄러와 다른 concurrency
  그룹 + 게이트(시각 창·시험 기간·메인 실행 중·조회 실패). `python paper_executor.py aitick` = run(ai_only=True)
- supabase_schema_patch_2026_10_28.sql: trades.entry_ts(같은 날 반복 매매 구분) — 2026-10-28 적용 완료
- ai_judge.py: AI 판단 레이어 — 진입 judge(take/reduce/skip, MODE shadow) + 청산 검토 judge_exits(hold/exit, 기록 전용 배치).
  특성 v2(book_*/d1_*/stop_atr), prompt_version 집계 키, 토큰 기록. 주문·거래소·스케줄러 import 없음(test 고정)
- ai_judge_report.py / .github/workflows/ai_judge_report.yml: 그림자 기록의 사전 등록 기준 집계(읽기 전용, 주간 + dispatch, 텔레그램 요약).
  kind_of/pv_of/col_or_feat 가 확장 컬럼 없이 적재된 행을 decision·features 에서 복원(2026-10-26)
- supabase_schema_ai_judge.sql: ai_judgments 테이블 + positions ai_* 컬럼 + 2026-10-26 확장 컬럼 alter + 백필 update(멱등, GRANT 포함)
- supabase_fix_pnl_leverage_2026_10_26.sql: 엔진 청산 pnl_live_usd 레버리지 보정(x1.5, 2배 밴드 조건이라 멱등) — 1차 74건(2026-10-26).
  paper_executor.live_notional_of 가 실거래 명목가의 단일 원천(레버리지 유실 시 규격에서 복원)
- registry.json: 패턴 등록부 (2026-09-03: 하모닉 5종 + triple_bottom_1w suspended_lookahead → 배포 중
  1d×4(engulfing/fvg/ih/marubozu) + 4h×1(three_soldiers) + 1h×1(cascade))
- regime_multi.py / method_m.py: 레짐 스케일(주봉/4h) 연구 — 기각 기록용. report_regime_scale.md
- validate_confirm_bar.py / test_confirm_bar.py / revalidate_confirm_bar.yml: 룩어헤드 제거 재검증
- test_executor_safety.py / test_regime_determinism.py: 2026-09-03 점검 수정분 고정
- supabase_schema_patch_2026_09.sql: 매매 DB 컬럼 보강(사용자 실행)
- report_audit_2026_09.md: 전체 점검 결과·수정·보류 목록
- test_cron_split.py: 매시 크론이 배포 패턴 동작을 바꾸지 않음을 고정 (게이팅/닫힌봉/재정렬)
- supabase_external_trigger.sql: GitHub 크론 누락 대체 — Supabase pg_cron 이 매시/4h
  `workflow_dispatch` 호출. Vault PAT, gh_dispatch_log. test_external_trigger.py 가 레포와 정합 고정
- elliott_detect.py / terminal_detect.py: **미검증·실거래 미등재** (2026-09-04 파일 상단 주석으로 고정).
  게이트를 통과한 적이 없고 registry/universe/scheduler 어디에도 없다. 다만 죽은 코드는 아니다 —
  zigzag/Signal/Pivot 을 triple_bottom_volume(=triple_bottom_desc, rejected) · breakout_indicators ·
  reversal_patterns 가 import 한다. 엘리엇 하위구조(지그재그·플랫·다이애고널·삼각형)의 환원 개념은
  이미 별도 디텍터로 전부 시험해 기각(liquidity_sweep=가짜돌파반전, bb_squeeze·nr7=변동성수축돌파,
  rsi_divergence·macd_divergence=모멘텀 약화). **신규 검증 대상 아님.** 배포 목록 출처는 registry.json
- method_x.py: 청산 변형 시험 (ATR 손절/조건부 시간손절/구조적 손절). **자산곡선이 arm 의 stop_pct 를
  사이징에 반영** — method_t.equity_curve 와 달리 실거래 risk_based_size 를 쓴다. 기각 기록용
- regime_axis.py: 레짐 추가 축 1단계 진단 (adx/er/volpct/alt_breadth/beta_slope + 비교기준 avg_cap).
  3분위 A∧B∧C. 2단계는 통과 축이 나왔을 때 별도 사전등록
- triangle_census.py: 4파 삼각수렴 후보 **개수만** 세는 실현가능성 조사 (전략 구현 아님)
- funding_accrual.py / supabase_schema_funding.sql: 펀딩비 일별 적재 (시험용 축적 전용, 매매 무관)
- report_exit_regime_axis.md: 위 3종 판정 + 검토 중 확인한 레포 사실(docs/research 부재, Signal
  인터페이스 이중화, 봉 데이터 DB 미저장, OI 수집 없음)
- channel_watch.py / channel_watch.json / channel_watch.yml / supabase_schema_channel_alerts.sql: 채널·삼각수렴(BTC) 이탈 텔레그램 알림 봇
  (2026-11-13, 관찰 전용 — 매매와 import·시크릿·concurrency 전부 분리). test_channel_watch.py
- elliott_count.json / elliott_watch.py: BTC 엘리엇 카운트 동결 + 일일 판정 (브리핑 전용, 매매 무관).
  라벨은 JSON 에만 있고 코드는 판정만 한다 — 재라벨은 revisions 에 사유와 함께 커밋으로 남긴다. test_elliott_watch.py(33)
- nasdaq-terms/: **매매와 무관한 별도 웹페이지** (2026-12-15 사용자 요청) — 트럼프 1기·2기 나스닥 종합지수를 취임 직전 종가 = 100 으로 맞춰
  경과 월 기준으로 겹쳐 비교하는 대시보드. React·TypeScript·Recharts·Tailwind(Vite), 자체 README. 데이터는 Nasdaq 공식 COMP 일별 종가
  스냅샷(`src/data/ixic-daily.json`, 갱신 `npm run fetch-data`) — Yahoo·Stooq·FRED 는 수집 시점에 받지 못해 교차 검증 미실시(화면에 표시).
  수집(scripts/) · 계산(src/lib/) · 화면(src/components/) 분리, vitest 18건. 파이썬 매매·연구 코드와 import·시크릿·스케줄 연결 없음.
  CI 는 `.github/workflows/nasdaq_terms.yml`(그 폴더가 바뀔 때만, 스케줄 없음)
- research_log.csv: 106건 시험 기록
- RESEARCH_LOOP.md / research_backlog.json / test_research_loop.py: 자율 연구 루프 절차·가설 큐·장부 고정(2026-10-26).
- research_cycle_prompt.md / research_spawner_prompt.md: 자식 세션 프롬프트 **원본**(레포가 원본, 변경은 PR) / 스포너 예약 작업
  프롬프트 사본(예약 작업 재생성용). 예약 작업이 직접 만든 세션엔 레포가 없어 스포너가 create_session(source_url) 로 띄운다
  예약 세션이 매일 한 가설을 사전 등록해 돌리고 신규 가설을 보탠다. 사용자 결정 영역은 핵심 원칙 그대로
- detector_three_soldiers_4h.py: 3연속 장대 양봉 (4h, PASSED)
- detector_three_soldiers_1h.py / detector_three_crows_1h.py: 1h 버전 (검증용)
- detector_vwap_rev_long/short_1h.py / detector_breakout_retest_1h.py: 1h 기각
- report_4h_expansion.md: 4h 확장 + Three Crows 레짐 재검증 리포트
- report_1h_expansion.md: 1h 확장 리포트 (bat/butterfly 통과)
