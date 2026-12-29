#!/usr/bin/env bash
# Run by .github/workflows/new-entry.yml. Needs BODY, ISSUE, BRANCH, BASE, GH_TOKEN and GITHUB_REPOSITORY.
set -euo pipefail

work=$(mktemp -d)
comment() { gh issue comment "$ISSUE" --body-file "$1"; }

# Never overwrite a branch: it may hold fixes made during review.
if git ls-remote --exit-code --heads origin "$BRANCH" > /dev/null; then
  echo "The branch \`$BRANCH\` already exists, so this edit was ignored. Make changes there, or delete the branch and edit this issue to start again." > "$work/comment.md"
  comment "$work/comment.md"
  exit 0
fi

if ! printf '%s' "$BODY" | node tools/add-entry.mjs > "$work/summary.md" 2> "$work/problems.md"; then
  { echo "This entry was not added:"; echo; cat "$work/problems.md"; echo; echo "Paste this back to ChatGPT, then edit the issue with the corrected JSON."; } > "$work/comment.md"
  comment "$work/comment.md"
  exit 1
fi

# The simulator cannot run every sample, so a failed check gives a draft to look at, not a rejection.
draft=()
result="All checks passed."
if ! node tests/check.mjs > "$work/check.txt" 2>&1; then
  draft=(--draft)
  result="**The checks failed, so this is a draft.** Fix it on this branch before merging. If the message says the simulator does not know an instruction, add it in \`tests/check.mjs\`."
fi

{
  cat "$work/summary.md"
  printf '\n\n## Before merging\n\nRead the wording in the Files tab. The checks cover structure, sizes, cycles and flags, not whether an explanation is right.\n\n## Checks\n\n%s\n\n```text\n' "$result"
  tail -n 40 "$work/check.txt"
  printf '```\n\nCloses #%s\n' "$ISSUE"
} > "$work/pr.md"

git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
git switch -c "$BRANCH"
git add data
git commit -m "Add entry from issue #$ISSUE"
git push origin "$BRANCH"

if url=$(gh pr create --base "$BASE" --head "$BRANCH" --title "Add entry from issue #$ISSUE" --body-file "$work/pr.md" ${draft[@]+"${draft[@]}"}); then
  echo "Opened $url" > "$work/comment.md"
  comment "$work/comment.md"
else
  { echo "The entry is on a branch, but GitHub would not let the workflow open the pull request. [Open it yourself](https://github.com/$GITHUB_REPOSITORY/compare/$BASE...$BRANCH?expand=1)."
    echo; echo "To fix this for next time, turn on **Settings > Actions > General > Allow GitHub Actions to create and approve pull requests**."
    echo; echo "$result"; } > "$work/comment.md"
  comment "$work/comment.md"
fi
