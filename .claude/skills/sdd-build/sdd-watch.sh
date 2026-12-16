#!/usr/bin/env bash
# Slack 답을 기다리는 스펙을 주기적으로 확인해 /sdd-build를 이어서 실행한다.
# 사용: sdd-watch.sh <SDD 전용 클론 경로>
#   /sdd-build가 브랜치를 바꾸므로, 평소 작업하는 폴더가 아니라 SDD 전용 클론에서만 쓴다.
#   sdd/<ID> 브랜치마다 specs/<ID>/slack-state.md의 "대기"가 없음·완료가 아니면 /sdd-build <ID>를 headless로 한 번 실행한다.
#   새 답이 없으면 /sdd-build가 "Slack 답 대기 중"으로 바로 끝난다.
# cron 예: */10 * * * * /bin/bash ~/.claude/skills/sdd-build/sdd-watch.sh ~/work/my-repo >> ~/sdd-watch.log 2>&1
set -u

REPO="${1:?레포 경로를 넣으세요}"
cd "$REPO" || exit 1
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"

# headless 실행에서 허용할 도구. 레포에 맞게 고친다.
ALLOWED=(
  "Read" "Edit" "Write" "Glob" "Grep" "Task" "Agent"
  "Bash(git:*)" "Bash(bash:*)" "Bash(npm:*)" "Bash(npx:*)" "Bash(node:*)" "Bash(pnpm:*)"
  "mcp__slack"
)

if [ -n "$(git status --porcelain)" ]; then
  echo "$(date '+%F %T') 작업 트리에 커밋되지 않은 변경이 있어 건너뜀: $REPO"
  exit 0
fi

# 한 클론에서 /sdd-build가 동시에 둘 돌면 브랜치가 엉킨다. 클론 단위로 잠근다.
lock="${TMPDIR:-/tmp}/sdd-watch-$(echo "$REPO" | tr '/ ' '__').lock"
if ! mkdir "$lock" 2>/dev/null; then
  echo "$(date '+%F %T') 이전 실행이 아직 진행 중이라 건너뜀"
  exit 0
fi
trap 'rmdir "$lock"' EXIT

for ref in $(git for-each-ref --format='%(refname:short)' 'refs/heads/sdd/'); do
  id="${ref#sdd/}"
  wait="$(git show "$ref:specs/$id/slack-state.md" 2>/dev/null | sed -n 's/^- 대기: //p')"
  case "$wait" in ""|"없음"|"완료") continue ;; esac

  echo "$(date '+%F %T') $id: 대기=$wait, /sdd-build 실행"
  claude -p "/sdd-build $id" --allowedTools "${ALLOWED[@]}" --output-format text
  echo "$(date '+%F %T') $id: 종료 코드 $?"
done
