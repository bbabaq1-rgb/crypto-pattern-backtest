/**
 * 출처 검토 기록 (사람이 적는 메모 — 수집 스크립트가 만드는 ixic-daily.json 과 구분).
 * 받지 못한 출처는 값을 채우지 않고 '확인 불가'로만 남긴다.
 */
export interface SourceReview {
  name: string;
  status: 'used' | 'unavailable';
  note: string;
}

export const SOURCE_REVIEW_DATE = '2026-12-15';

export const SOURCE_REVIEW: SourceReview[] = [
  { name: 'Nasdaq 공식 Historical Data (COMP)', status: 'used', note: '일별 Close/Last 전 구간 수집 — 이 페이지의 모든 수치가 여기서 나옵니다.' },
  { name: 'Yahoo Finance (^IXIC)', status: 'unavailable', note: '요청 제한(HTTP 429)으로 받지 못했습니다. 교차 검증 확인 불가.' },
  { name: 'Stooq (^NDQ)', status: 'unavailable', note: '자동 접근 확인 페이지만 돌아와 받지 못했습니다. 확인 불가.' },
  { name: 'FRED (NASDAQCOM)', status: 'unavailable', note: '연결이 응답 없이 끊겨 받지 못했습니다. 확인 불가.' },
];
