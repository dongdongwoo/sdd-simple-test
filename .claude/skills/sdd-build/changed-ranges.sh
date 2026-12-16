#!/usr/bin/env bash
# SDD 변이 범위: 기준 브랜치 이후 바뀐 소스 파일의 줄 범위를 "파일:시작-끝" 목록으로 내놓는다.
# 변이 테스트를 이번 스펙이 바꾼 줄에만 돌리기 위해 쓴다.
# 사용법: changed-ranges.sh <기준 브랜치> [확장자 목록, 쉼표로 구분. 기본 js,jsx,ts,tsx,mjs,cjs]
# 결과: 쉼표로 이은 한 줄. 새로 추가된 파일은 파일 이름만. 테스트 파일과 specs/ 는 뺀다.
set -u
base="${1:-}"
exts="${2:-js,jsx,ts,tsx,mjs,cjs}"
if [ -z "$base" ]; then
  echo "사용법: changed-ranges.sh <기준 브랜치> [확장자 목록]" >&2
  exit 2
fi
mb=$(git merge-base "$base" HEAD) || exit 2
ext_re="\\.($(printf '%s' "$exts" | sed 's/,/|/g'))\$"
out=""
while IFS=$'\t' read -r status path; do
  [ -z "$path" ] && continue
  printf '%s' "$path" | grep -qE "$ext_re" || continue
  case "$path" in specs/*) continue ;; esac
  if printf '%s' "$path" | grep -qE '(^|/)(tests?|__tests__|e2e|spec)/|[._-](test|spec)\.|(^|/)test_[^/]*$|_test\.[A-Za-z]+$'; then continue; fi
  if [ "$status" = "A" ]; then
    out="$out,$path"
    continue
  fi
  # 바뀐 줄 범위: diff의 "@@ -a,b +c,d @@"에서 새 쪽 범위를 읽는다. d가 0이면 삭제만 한 곳이라 건너뛴다.
  ranges=$(git diff -U0 "$mb" HEAD -- "$path" | grep -E '^@@ ' | sed -E 's/^@@ -[0-9,]+ \+([0-9]+)(,([0-9]+))? @@.*/\1 \3/' | while read -r start count; do
    [ -z "$count" ] && count=1
    [ "$count" -eq 0 ] && continue
    printf ',%s:%s-%s' "$path" "$start" "$((start + count - 1))"
  done)
  out="$out$ranges"
done <<EOF2
$(git diff --name-status --diff-filter=AM "$mb" HEAD)
EOF2
printf '%s\n' "${out#,}"
