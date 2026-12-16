#!/usr/bin/env bash
# SDD 추적 검사: 스펙 항목(AC, EX, E)마다 그 ID를 이름이나 주석에 적은 테스트가 있는지 확인한다.
# 사용법: check-trace.sh <스펙ID>
# 결과: 첫 줄에 "추적 검사: 통과" 또는 "추적 검사: 누락", 이어서 항목 수와 누락 목록. 종료 코드 0 또는 1.
# 테스트에 ID가 적혀 있는지만 본다. 그 테스트가 항목을 제대로 검사하는지는 변이 테스트와 정합 체크가 본다.
set -u

id="${1:-}"
if [ -z "$id" ]; then
  echo "추적 검사: 오류"
  echo "사용법: check-trace.sh <스펙ID>"
  exit 2
fi
spec="specs/$id/spec.md"
manual="specs/$id/manual-checks.md"
if [ ! -f "$spec" ]; then
  echo "추적 검사: 오류"
  echo "스펙 파일이 없다: $spec"
  exit 2
fi

# 스펙 표에서 행의 첫 칸이 AC1, EX1, E1 같은 ID인 것을 모은다.
ids=$(grep -oE '^\| *(AC|EX|E)[0-9]+ *\|' "$spec" | grep -oE '(AC|EX|E)[0-9]+' | awk '!seen[$0]++')
if [ -z "$ids" ]; then
  echo "추적 검사: 오류"
  echo "스펙에서 항목 ID를 찾지 못했다."
  exit 2
fi

# 테스트 파일: specs/ 밖에서 경로나 이름이 테스트로 보이는 추적 파일과 아직 추적되지 않은 파일
tests=$(
  {
    git -c core.quotepath=off ls-files
    git -c core.quotepath=off ls-files --others --exclude-standard
  } | grep -v '^specs/' | grep -v 'node_modules/' \
    | grep -E '(^|/)(tests?|__tests__|e2e|spec)/|[._-](test|spec)\.|(^|/)test_[^/]*$|_test\.[A-Za-z]+$' \
    | sort -u
)

total=0
missing=""
manual_only=""
for item in $ids; do
  total=$((total + 1))
  pattern="(^|[^A-Za-z0-9])${item}([^0-9]|\$)"
  found=0
  if [ -n "$tests" ]; then
    while IFS= read -r f; do
      [ -f "$f" ] || continue
      if grep -qE "$pattern" "$f"; then found=1; break; fi
    done <<EOF
$tests
EOF
  fi
  if [ "$found" -eq 0 ]; then
    if [ -f "$manual" ] && grep -qE "$pattern" "$manual"; then
      manual_only="$manual_only $item"
    else
      missing="$missing $item"
    fi
  fi
done

missing_count=$(printf '%s' "$missing" | wc -w | tr -d ' ')
manual_count=$(printf '%s' "$manual_only" | wc -w | tr -d ' ')

if [ "$missing_count" -gt 0 ]; then
  echo "추적 검사: 누락"
else
  echo "추적 검사: 통과"
fi
echo "스펙 항목 $total개, 테스트 없음 $missing_count개, 수동 확인만 있음 $manual_count개"
if [ "$missing_count" -gt 0 ]; then
  echo "테스트에 ID가 없는 항목:$missing"
fi
if [ "$manual_count" -gt 0 ]; then
  echo "수동 확인 기록에만 있는 항목:$manual_only"
fi
[ "$missing_count" -gt 0 ] && exit 1
exit 0
