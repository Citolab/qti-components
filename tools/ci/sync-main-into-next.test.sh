#!/usr/bin/env bash
# Tests tools/ci/sync-main-into-next.sh against throwaway repositories: a bare `origin` with main
# and next, a clone of it to run the script in, and a pre-receive hook in `origin` to refuse pushes
# or move next mid-push. Run by the `static` job in .github/workflows/ci.yml.
#
#   bash tools/ci/sync-main-into-next.test.sh
set -uo pipefail

script="$(cd "$(dirname "$0")" && pwd)/sync-main-into-next.sh"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT

# Leave the user's git config (signing, hooks, default branch) out of it.
touch "$tmp/gitconfig"
export GIT_CONFIG_GLOBAL="$tmp/gitconfig" GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.com
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.com

failures=0
fail() {
  echo "  FAIL: $1"
  failures=$((failures + 1))
}

# setup <case> [conflict]: origin.git with main and next diverged, work/ a clone of it. With
# `conflict`, main and next change the same line.
setup() {
  local dir="$tmp/$1" seed="$tmp/$1/seed"
  mkdir -p "$dir"
  git init -q --bare -b main "$dir/origin.git"
  git init -q -b main "$seed"
  echo base >"$seed/shared.txt"
  git -C "$seed" add . && git -C "$seed" commit -qm base
  git -C "$seed" checkout -qb next
  if [ "${2:-}" = conflict ]; then echo next >"$seed/shared.txt"; else echo next >"$seed/next.txt"; fi
  git -C "$seed" add . && git -C "$seed" commit -qm "on next"
  git -C "$seed" checkout -q main
  if [ "${2:-}" = conflict ]; then echo main >"$seed/shared.txt"; else echo main >"$seed/main.txt"; fi
  git -C "$seed" add . && git -C "$seed" commit -qm "on main"
  git -C "$seed" push -q "$dir/origin.git" main next
  git clone -q -b next "$dir/origin.git" "$dir/work"
}

# hook <case> <body>: a pre-receive hook in origin.git that counts each push in push-count.
hook() {
  local hooks="$tmp/$1/origin.git/hooks"
  printf '#!/bin/sh\necho push >>"%s"\n%s\n' "$tmp/$1/push-count" "$2" >"$hooks/pre-receive"
  chmod +x "$hooks/pre-receive"
}

# run <case>: runs the script in work/, sets $code and $out.
run() {
  out=$(cd "$tmp/$1/work" && bash "$script" 2>&1)
  code=$?
}

pushes() { [ -f "$tmp/$1/push-count" ] && wc -l <"$tmp/$1/push-count" | tr -d ' ' || echo 0; }
origin() { git -C "$tmp/$1/origin.git" "${@:2}"; }

echo "a clean merge is pushed, and a second run has nothing to do"
setup clean
run clean
[ "$code" -eq 0 ] || fail "exit $code, expected 0: $out"
origin clean merge-base --is-ancestor main next || fail "origin's next does not contain main"
run clean
[ "$code" -eq 0 ] || fail "second run: exit $code, expected 0: $out"
[[ "$out" == *"Nothing to do"* ]] || fail "second run did not report nothing to do: $out"

echo "a conflict exits 10, pushes nothing and leaves the working tree clean"
setup conflict conflict
before=$(origin conflict rev-parse next)
run conflict
[ "$code" -eq 10 ] || fail "exit $code, expected 10: $out"
[ "$(origin conflict rev-parse next)" = "$before" ] || fail "origin's next changed"
[ -z "$(git -C "$tmp/conflict/work" status --porcelain)" ] || fail "working tree not clean"

echo "a refused push fails at once, without retrying or blaming a moved next"
setup refused
hook refused 'echo "refusing to allow a Personal Access Token to update next (test hook)"; exit 1'
before=$(origin refused rev-parse next)
run refused
[ "$code" -eq 1 ] || fail "exit $code, expected 1: $out"
[ "$(pushes refused)" -eq 1 ] || fail "$(pushes refused) push attempts, expected 1"
[[ "$out" == *"next moved"* ]] && fail "blamed a moved next: $out"
[[ "$out" == *"test hook"* ]] || fail "git's refusal is not in the output: $out"
[[ "$out" == *"refused, and next did not move"* ]] || fail "no refusal message: $out"
[ "$(origin refused rev-parse next)" = "$before" ] || fail "origin's next changed"

echo "when next moves during the push, it merges again and pushes"
setup moved
# A commit on top of next for the hook to move next to: no new objects inside the hook.
git -C "$tmp/moved/seed" checkout -q next
echo moved >"$tmp/moved/seed/moved.txt"
git -C "$tmp/moved/seed" add . && git -C "$tmp/moved/seed" commit -qm "moved next"
git -C "$tmp/moved/seed" push -q "$tmp/moved/origin.git" next:refs/test/moved
moved=$(git -C "$tmp/moved/seed" rev-parse HEAD)
# First push: move next and refuse. Ref updates are forbidden inside the push's quarantine.
hook moved "if [ \$(wc -l <\"$tmp/moved/push-count\") -eq 1 ]; then
  env -u GIT_QUARANTINE_PATH git update-ref refs/heads/next $moved
  echo 'next moved under you (test hook)'; exit 1
fi"
run moved
[ "$code" -eq 0 ] || fail "exit $code, expected 0: $out"
[ "$(pushes moved)" -eq 2 ] || fail "$(pushes moved) push attempts, expected 2"
[[ "$out" == *"next moved. Trying again"* ]] || fail "did not report the retry: $out"
origin moved merge-base --is-ancestor main next || fail "origin's next does not contain main"
origin moved merge-base --is-ancestor "$moved" next || fail "origin's next lost the commit that moved it"

if [ "$failures" -gt 0 ]; then
  echo "$failures check(s) failed."
  exit 1
fi
echo "All sync checks passed."
