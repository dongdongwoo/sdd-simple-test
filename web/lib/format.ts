// 표시용 도우미. DOM에 의존하지 않는다.

/** HTML에 넣을 문자열의 특수 문자를 바꾼다. */
export function esc(value: unknown): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** 숫자를 천 단위 구분과 고정 소수 자릿수로 표시한다. 예: fmt(4604.3) → "4,604.30" */
export function fmt(value: number | string, digits = 2): string {
  return Number(value).toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
