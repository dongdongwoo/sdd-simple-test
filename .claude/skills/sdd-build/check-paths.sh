#!/usr/bin/env bash
# SDD 경로 검사: 서브에이전트가 자기 몫이 아닌 파일을 건드렸는지 git으로 확인한다.
# 사용법: check-paths.sh <역할> <스펙ID> <호출 직전 커밋>
# 역할: spec-writer, spec-reviewer, developer, verifier, checker, release-helper
# 결과: 첫 줄에 "경로 검사: 통과" 또는 "경로 검사: 위반", 위반이면 파일 목록. 종료 코드 0 또는 1.
set -u

role="${1:-}"
id="${2:-}"
before="${3:-}"

if [ -z "$role" ] || [ -z "$id" ] || [ -z "$before" ]; then
  echo "경로 검사: 오류"
  echo "사용법: check-paths.sh <역할> <스펙ID> <호출 직전 커밋>"
  exit 2
fi
if ! git rev-parse --verify --quiet "$before^{commit}" >/dev/null; then
  echo "경로 검사: 오류"
  echo "커밋을 찾을 수 없다: $before"
  exit 2
fi

dir="specs/$id"

# 호출 직전 커밋 이후 커밋된 변경과 아직 커밋되지 않은 변경(추적되지 않는 파일 포함)을 합친다.
changed=$(
  {
    git -c core.quotepath=off diff --name-only "$before" HEAD
    git -c core.quotepath=off diff --name-only HEAD
    git -c core.quotepath=off ls-files --others --exclude-standard
  } | sort -u
)

is_verify_test() {
  # 검증 담당의 테스트 파일: 파일 이름에 verify가 있고 경로가 테스트 파일로 보이는 것
  local base
  base=$(basename "$1")
  case "$base" in
    *verify*) ;;
    *) return 1 ;;
  esac
  case "$1" in
    *test*|*spec*|*Test*|*Spec*) return 0 ;;
    *) return 1 ;;
  esac
}

violations=""
while IFS= read -r f; do
  [ -z "$f" ] && continue
  ok=0
  case "$role" in
    spec-writer)
      [ "$f" = "$dir/spec.md" ] && ok=1 ;;
    spec-reviewer)
      [ "$f" = "$dir/spec-review.md" ] && ok=1
      [ "$f" = "$dir/spec-review-2.md" ] && ok=1 ;;
    developer)
      ok=1
      case "$f" in
        "$dir/dev-notes.md") ok=1 ;;
        "$dir"/*) ok=0 ;;
        specs/_template.md|specs/_baseline.md) ok=0 ;;
      esac
      if is_verify_test "$f"; then ok=0; fi ;;
    verifier)
      [ "$f" = "$dir/verify-report.md" ] && ok=1
      if is_verify_test "$f"; then ok=1; fi ;;
    checker)
      [ "$f" = "$dir/conformance-report.md" ] && ok=1 ;;
    release-helper)
      [ "$f" = "$dir/release-notes.md" ] && ok=1 ;;
    *)
      echo "경로 검사: 오류"
      echo "모르는 역할: $role"
      exit 2 ;;
  esac
  if [ "$ok" -eq 0 ]; then
    violations="$violations$f"$'\n'
  fi
done <<EOF
$changed
EOF

if [ -n "$violations" ]; then
  echo "경로 검사: 위반"
  echo "역할 $role 이(가) 건드리면 안 되는 파일:"
  printf '%s' "$violations" | sed 's/^/- /'
  exit 1
fi

echo "경로 검사: 통과"
exit 0
