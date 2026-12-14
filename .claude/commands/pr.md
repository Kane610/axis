---
description: Open a pull request for the current branch using the repository template
argument-hint: "[extra notes for reviewers]"
---

Open a pull request for the current branch against `master`.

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
     public API or per-event work, and what it costs. Add these notes from the
     user: $ARGUMENTS
4. Push the branch with `git push -u origin <branch>`, then create the pull
   request with the GitHub CLI. Show the link. Do not merge it.
