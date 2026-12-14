---
description: Open the pull request for the current branch, or update its description if one exists
argument-hint: "[extra notes for reviewers]"
---

Open or update the pull request for the current branch against `master`.

1. Check the branch. If it is `master`, stop and say a feature branch is
   needed. If there are uncommitted changes, list them and ask whether to
   commit them first.
2. Read the full diff (`git diff master...HEAD`) and the commit messages.
3. Fill in `.github/pull_request_template.md` from what the diff actually does:
   - A one-sentence summary that leads with the purpose.
   - Tick only the layers and change types the diff touches.
   - In the verification checklist, tick only checks you ran in this session
     and saw pass. Otherwise leave the box unticked and say what was run or
     why it does not apply.
   - Under Notes for Reviewers, include anything that changes the library's
     public API or per-event work, and what it costs, plus decisions, open
     questions, and work not yet done. Add these notes from the user:
     $ARGUMENTS
4. Push the branch with `git push -u origin <branch>` (the pre-push hook runs
   the pre-commit checks first).
5. If the branch has no open pull request, create one with the GitHub CLI. If
   it has one, rewrite its description so it describes the whole branch as it
   is now, keeping accurate content from the existing description and any
   notes a person added. Show the link. Do not merge it.
