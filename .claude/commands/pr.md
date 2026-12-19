---
description: Publish the plan as a draft pull request, or open or update the pull request for the current branch
argument-hint: "[plan] [extra notes for reviewers]"
---

Open or update the pull request for the current branch against `master`.
Arguments: `$ARGUMENTS`

1. Check the branch. If it is `master`, stop and say a feature branch is
   needed. If there are uncommitted changes, list them and ask whether to
   commit them first.
2. **If the arguments start with `plan`**, publish the plan before any code:
   - If the branch has no commits beyond `master`, create one with
     `git commit --allow-empty -m "Start <feature>"`.
   - Write the description with a `## Plan` section: the goal, the approach,
     the files and layers it touches, the planned commits as a checklist, the
     tests, and open questions. Fill in the rest of
     `.github/pull_request_template.md` as far as it applies, leaving the
     verification checklist unticked.
   - Push, open the pull request as a **draft**, and show the link.
3. **Otherwise**, read the full diff (`git diff master...HEAD`) and the commit
   messages, and fill in `.github/pull_request_template.md` from what the diff
   actually does:
   - A one-sentence summary that leads with the purpose.
   - Tick only the layers and change types the diff touches.
   - In the verification checklist, tick only checks you ran in this session
     and saw pass. Otherwise leave the box unticked and say what was run or
     why it does not apply.
   - Keep the `## Plan` section if there is one: tick finished items and update
     it where the work changed course, saying why.
   - Under Notes for Reviewers, include anything that changes the library's
     public API or per-event work, and what it costs, plus decisions, open
     questions, and work not yet done, the documents updated (or why none
     needed it), and any notes from the arguments.
4. Push the branch with `git push -u origin <branch>` (the pre-push hook runs
   the pre-commit checks first).
5. If the branch has no open pull request, create one with the GitHub CLI. If
   it has one, rewrite its description so it describes the whole branch as it
   is now, keeping accurate content from the existing description and any
   notes a person added. Show the link. Mark a draft ready for review only
   when finishing the work (step 6 of the feature workflow in `CLAUDE.md`),
   and never merge unless asked.
