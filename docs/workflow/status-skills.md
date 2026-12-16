# Linear status to skill

Which skill to run for a ticket, by its status in Linear. Status names differ between workspaces; match by meaning.

| Ticket status (meaning) | Skill |
|---|---|
| Not refined yet (Backlog, Triage) | `/refine-ticket` |
| Refined, no spec (Todo) | `/create-spec` |
| Has a spec, not started | `/execute-spec` |
| In progress, work stopped | `/continue` |
| Change ready, not committed | `/review-diff`, then `/commit` |
| Committed, no pull request | `/open-pr` |
| In review, comments open | `/validate-comments`, then `/fix-pr` |
| Merged, waiting for release | `/release` |

With the team pack on: `/pr-status` for one pull request, `/babysit` for all of yours, `/review-pr` for someone else's.

## The statuses of this repository

The Linear team `OPS` and the field "Status" of the public GitHub project have the same 7 names, decided on 2026-11-30 (`docs/decisions.md`). `/sync-github-issue <ticket>` copies the ticket's status to the GitHub project; Linear's sync only opens and closes the issue.

| Status, in both places | Meaning | Who sets it | Skill |
|---|---|---|---|
| Backlog | Not refined yet | A person | `/refine-ticket` |
| Todo | Refined; the spec is written here | A person, after `/refine-ticket` | `/create-spec`, then `/execute-spec` |
| In Progress | Being built in its worktree | `/execute-spec` | `/continue` when the work stopped |
| In Review | The pull request is open | `/open-pr` | Wait for the reviewers |
| Changes Requested | A reviewer asked for changes | A person, or Linear's automation on a review | `/validate-comments`, then `/fix-pr` |
| Needs QA | Merged; the agent's work is finished (the profile's `finished_status`) | The agent, when its work is finished | A person tests it |
| Done | Tested by a person | A person, never an agent | `/release` when it waits for a release |

Canceled and Duplicate exist in Linear only. Linear closes the issue; the GitHub project gets no Status for them.
