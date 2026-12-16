# Working pattern

The flow of one piece of work, in order. Each step is one skill. Each skill ends by naming the next one.

| # | Step | Skill | What exists after it |
|---|---|---|---|
| 1 | Decide what to do now | `/start` | You know which skill to run |
| 2 | Plan the week | `/plan-cycle`, then `/cycle-mode` each day | A cycle plan with estimates |
| 3 | Understand the ticket | `/refine-ticket` | A discovery file: what exists, what is new, what is unclear |
| 4 | Write the instruction | `/create-spec` | The spec, in the Linear ticket and in the local tracking file |
| 5 | Build | `/execute-spec` | A worktree, a branch, the change, the checks passing |
| 6 | Check your own change | `/review-diff` | A list of problems, or none |
| 7 | Save | `/commit` | One commit in the profile's format |
| 8 | Publish | `/open-pr` | A pull request, reviewed against the ticket |
| 9 | Handle review | `/validate-comments`, then `/fix-pr` | Every comment checked, the confirmed ones fixed |
| 10 | Ship | `/release` | A release ticket and pull request text |

Stopped in the middle: `/continue <ticket>` reads the ticket's folder and says what is left.

## Fixed rules

1. One ticket, one worktree, one branch: `make worktree TICKET=<n> SLUG=<short-slug>`.
2. Linear is the source of truth for a ticket. The local files in `local-docs/notes/` track the data and the linked tickets.
3. A new module needs an approved model before any code (`/new-module`).
4. The rules in `agent/rules/` apply to every step.
5. When the agent's work on a ticket is finished, the ticket moves to the profile's `finished_status` (default `Needs QA`). An agent never moves a ticket to done by itself.
6. Every ticket is public: Linear copies it to the GitHub Issues of this public repository. Never put a secret, a token, a password, an e-mail address, a phone number, a customer's name, or a link to a private document in a ticket, a comment or a spec. How the copy works: [sources-of-truth.md](sources-of-truth.md).
7. A ticket's title is `<milestone> | <TYPE>: <title>`. The type is one of SPIKE (an investigation), PLAN (planning), FEAT (new behavior), BUG (a fix), CHORE (the repository, the process, the tools), DOCS (documentation only); a new type is added to this list when needed. For a component, the title starts with the component's name. Example: `Accessibility | FEAT: Modal closes on Escape only when it has the focus`. After `/create-spec` and after `/open-pr`, run `/sync-github-issue <ticket>`: it sets the GitHub milestone of the ticket's issue from the ticket's project milestone, and the Status of the issue in the GitHub project from the ticket's status; the sync carries neither.
8. A pull request body never uses a closing keyword ("Closes", "Fixes", "Resolves") with an issue number: GitHub would close the issue on merge and the sync would set the ticket to Done, skipping Needs QA. It says `For #<n>`.
9. A ticket is ready to start only when one of these is true:
   - nothing blocks it;
   - exactly one ticket blocks it, and that ticket already has an open pull request. The new branch starts from that pull request's branch, and the new pull request targets it (a stack). When the first one merges, the second is updated to target the base branch.

   In every other case the ticket waits, even when the person asked for a group of tickets at once. It is never built with copies or stand-ins of the work it waits for. A dependency written only in the description counts too: before a ticket starts, every ticket whose result it uses is a "blocked by" relation in Linear. When several tickets are asked for, start the ready ones and list the others with what each waits for.

## Words

| Word | Meaning |
|---|---|
| ticket | One unit of work in Linear, in the team `OPS` |
| GitHub issue | The public copy of a ticket in the Issues of the repository, kept in sync by Linear |
| sub-ticket | A ticket whose parent is another ticket; in GitHub, a sub-issue |
| project milestone | A named step of a Linear project; in GitHub, a milestone with the same name |
| parent ticket | A ticket that groups sub-tickets |
| feature | A named area of work that can hold several tickets |
| spec | The instruction an agent executes for one ticket |
| cycle | One period of planned work, 4 weeks in the team `OPS` (Linear); in the GitHub project, the iteration `Cycle <n>` of the field "Cycle" |
| log | Append-only record of what happened, newest first |
| decisions | Dated list of decisions |
| open questions | Things not decided yet |
