---
name: sync-github-issue
description: toraline-ui - Compares one ticket of Linear (or every open ticket of the project) with its GitHub issue, the public copy made by Linear's GitHub Issues sync, and sets what the sync does not carry - the GitHub milestone from the ticket's project milestone, and the Status and the Cycle of the issue in the GitHub project from the ticket's status and cycle - then checks the title format and the parent and sub-issues and reports every difference. Use when the user says "set the milestone of OPS-12 in GitHub", "is the GitHub issue of OPS-12 up to date", "sync the GitHub issues of the project" or "/sync-github-issue".
disable-model-invocation: true
metadata:
  pack: project
  stage: Plan
---

# Sync a ticket with its GitHub issue

Linear's GitHub Issues sync copies each ticket of the team `OPS` to an issue in `Toraline/toraline-ui`, and keeps title, description, status, assignee, labels, sub-issues, comments and priority equal. It does not carry the ticket's project, its project milestone, or its status beyond open and closed. This skill sets the GitHub milestone from the ticket's project milestone, and the Status and the Cycle of the issue in the GitHub project from the ticket's status and cycle, and checks what the sync should have done. It leaves a report, and the GitHub issue with the right milestone, Status and Cycle.

The mapping, decided on 2026-11-30 (`docs/decisions.md`):

| Linear | GitHub |
|---|---|
| Project (for example "Toraline UI v2", `P-OPS-61`) | The public GitHub project (the board); its workflow "Auto-add to project" adds every issue |
| Project milestone (for example "Security") | A milestone of the repository with exactly the same name |
| Ticket | Issue |
| Status of the ticket (Backlog, Todo, In Progress, In Review, Changes Requested, Needs QA, Done) | The option with the same name of the field "Status" of the GitHub project; Linear only opens and closes the issue |
| Cycle of the ticket (Linear cycle `<n>`, with a start and an end) | The iteration `Cycle <n>` of the field "Cycle" of the GitHub project, same start date and length |
| Sub-ticket (a ticket whose parent is another ticket) | Sub-issue of the parent's issue; Linear syncs this |
| Label | Label; Linear syncs this |

## Words

- **Project milestone**: in Linear, a named step of a project, with an optional target date. A ticket belongs to at most one. The field is `projectMilestone` in the Linear tools.
- **GitHub milestone**: in GitHub, a named group of issues of one repository, with an optional due date and a progress bar. An issue has at most one.
- **Status**: the Linear team `OPS` and the field "Status" of the GitHub project have the same 7 names: Backlog, Todo, In Progress, In Review, Changes Requested, Needs QA, Done. A ticket in Canceled or Duplicate has no Status in GitHub: Linear closes the issue, and the skill reports it.
- **Cycle**: in Linear, a period of work of the team `OPS` (`list_cycles`: number, `startsAt`, `endsAt`). In the GitHub project, the field "Cycle" is an iteration field: each iteration has a title, a start date and a length in days. The iteration of Linear cycle `<n>` is titled `Cycle <n>`, starts on the date of `startsAt` in Brasília time (UTC-3; `2026-12-01T03:00:00Z` is 2026-12-01) and lasts the days between `startsAt` and `endsAt`. Linear is the source of truth: a cycle is created or changed in Linear, GitHub follows.
- **The GitHub project**: the public project (the board) of the organization. Its number is the profile's `github_project` in `AGENTS.md`. Reading and writing it needs the scope `project` on the `gh` token (`gh auth refresh -s project`).
- **The GitHub issue of a ticket**: the issue the sync made. Its link is an attachment of the ticket, of the form `https://github.com/Toraline/toraline-ui/issues/<number>`.
- **Title format**: A ticket's title is `<milestone> | <TYPE>: <title>`. The type is one of SPIKE (an investigation), PLAN (planning), FEAT (new behavior), BUG (a fix), CHORE (the repository, the process, the tools), DOCS (documentation only); a new type is added to this list when needed. For a component, the title starts with the component's name. Example: `Accessibility | FEAT: Modal closes on Escape only when it has the focus`. The sync copies the title to GitHub, so an outside person sees the milestone and the type in the title.

## Input

- One ticket: `/sync-github-issue OPS-12`.
- Every open ticket of the project: `/sync-github-issue all`. The project is the one named in the description of the ticket, or "Toraline UI v2" when the person names none.

## Reads

- `agent/rules/ask-first.md`, `agent/rules/writing.md`.
- The ticket, through any tool or MCP server with `linear` in its name: `title`, `project`, `projectMilestone`, `parentId`, `cycleId`, `attachments`, and its sub-tickets (the tickets whose parent is this ticket). The project's milestones, with their target dates. The team's cycles (`list_cycles` for `OPS`), to turn `cycleId` into a number and dates. Without access: stop and say so.
- The profile in `AGENTS.md`: `github_project`, the number of the GitHub project. `<ask>`: ask the person for it once, and tell them to put it in the profile.
- GitHub, through `gh`: the issue (`gh issue view <number> --repo Toraline/toraline-ui --json number,title,state,milestone,labels,url`), the milestones of the repository (`gh api "repos/Toraline/toraline-ui/milestones?state=all"`), the project's fields (`gh project field-list <github_project> --owner Toraline --format json`: the id of the field "Status" and the id of each option), the project's items (`gh project item-list <github_project> --owner Toraline --format json --limit 500`: the item whose `content.number` is the issue), the iterations of the field "Cycle" (`gh project field-list` gives the field's id; then `gh api graphql -f query='{ node(id:"<Cycle field id>"){ ... on ProjectV2IterationField { configuration { startDay duration iterations { id title startDate duration } completedIterations { id title startDate duration } } } } }'`), and the parent and sub-issues of the issue:

  ```bash
  gh api graphql -F o=Toraline -F r=toraline-ui -F n=<number> -f query='query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n){parent{number title} subIssues(first:50){nodes{number title state}}}}}'
  ```

  When GitHub answers that `parent` or `subIssues` does not exist, write "parent and sub-issues: not checked" in the report.

## Steps

1. **Find the GitHub issue.** Read the ticket's attachments. Take the one whose URL is an issue of `Toraline/toraline-ui`. None: the ticket was made before 2026-11-30 (the sync copies only tickets made after it was set up), or the sync has not run yet. Say which one it is, and stop for this ticket. Do not create an issue by hand.
2. **Compare the milestone.** The GitHub issue's milestone must have exactly the name of the ticket's project milestone.
   - GitHub has none, or another one, and the ticket has one: set it. `gh issue edit <number> --repo Toraline/toraline-ui --milestone "<name>"`. The profile's `external_writes` allows this write.
   - The milestone does not exist in GitHub: ask one question, "Create the milestone "<name>" in GitHub?", and wait. After a yes: `gh api -X POST repos/Toraline/toraline-ui/milestones -f title="<name>"`, with `-f due_on="<date>T00:00:00Z"` when the Linear milestone has a target date. Then set it on the issue.
   - The ticket has no project milestone and GitHub has one: do not clear it. Report it, and ask which side is right.
   - The ticket has no project milestone and GitHub has none: report "no milestone on either side". A ticket of the project should have one; say so.
3. **Set the Status in the GitHub project.** The option of the field "Status" of the issue's item must have exactly the name of the ticket's status.
   - Without the scope `project` on the `gh` token (`gh auth status` lists the scopes): write "Status in the project: not checked, the token lacks the scope project" and go on.
   - The issue has no item in the project: the workflow "Auto-add to project" has not run yet. Report it, do not add the item by hand.
   - Different: `gh project item-edit --project-id <project id> --id <item id> --field-id <Status field id> --single-select-option-id <option id>`. The profile's `external_writes` allows this write.
   - The ticket is Canceled or Duplicate: no option matches; report "closed in GitHub by the sync, no Status set".
   - The project has no option with the ticket's status name: report it; the 7 options are a setting of the project, changed by a person.
4. **Set the Cycle in the GitHub project.** The iteration of the issue's item must be the one of the ticket's cycle: title `Cycle <n>`, same start date.
   - Without the scope `project`: write "Cycle in the project: not checked" and go on.
   - The ticket has no cycle: report "no cycle"; do not clear the item's iteration.
   - Different: `gh project item-edit --project-id <project id> --id <item id> --field-id <Cycle field id> --iteration-id <iteration id>`. The profile's `external_writes` allows this write.
   - No iteration has the title and the start date of the ticket's cycle: ask one question, "Add the iteration Cycle <n> (<start date>, <days> days) to the field Cycle?", and wait. After a yes, send the whole list again, the existing iterations plus the new one, because the mutation replaces the list:

     ```bash
     gh api graphql -F f=<Cycle field id> -f query='mutation($f:ID!){ updateProjectV2Field(input:{fieldId:$f, iterationConfiguration:{ startDate:"<first start>", duration:<days>, iterations:[ {title:"Cycle 1", startDate:"<date>", duration:<days>}, {title:"Cycle 2", startDate:"<date>", duration:<days>} ]}}){ projectV2Field { ... on ProjectV2IterationField { configuration { iterations { id title startDate } } } } } }'
     ```

     An iteration that already ended is in `completedIterations` and is not sent again. Then set the item.
   - An iteration whose title or dates differ from the Linear cycle of the same number: report it; a person decides which side changes, and Linear is the reference.
5. **Check the title.** The title must be `<milestone> | <TYPE>: <title>`: the milestone's name, ` | `, a type of the list in the Words section, `: `, the title. A type that is not in the list is reported as "unknown type", not changed. When the title does not match, propose the exact new title in a "Draft title" line. Change it in Linear only after a yes, never in GitHub: the sync copies it.
6. **Check the parent and the sub-tickets.** The parent of the ticket, when it has one, must be the parent of the issue in GitHub, and each sub-ticket that has a GitHub issue must be a sub-issue of this issue. A difference is a sync problem: report it with both links. Do not fix it in GitHub.
7. **Check what the sync owns**, and only report: the title and the state (open or closed) of the issue against the ticket's title and status. A difference means the sync is late or broken; say so, do not edit the issue.
8. **`all` mode.** Do steps 1 to 7 for every open ticket of the project, and give one table: ticket, issue, milestone before and after, Status before and after, Cycle before and after, title format (ok or draft), parent and sub-issues (ok, differs, not checked).
9. **Record.** When the ticket has a notes folder (`local-docs/notes/<feature>/<TICKET-ID>/` or `local-docs/notes/<TICKET-ID>/`), add one line at the top of its `log.md`: date, issue URL, milestone set, Status set, Cycle set.

## Output

- **Done:** the issue URL; the milestone set, or "already right"; the Status set, or "already right"; the Cycle set, or "already right"; parent and sub-issues: ok, or not checked; title format: ok.
- **Not done:** a ticket with no GitHub issue and why; a milestone missing in GitHub, waiting for a yes; the Status not set and why (no scope, no item, no matching option); the Cycle not set and why (no cycle, no iteration, waiting for a yes); a title that does not follow the format, with the draft; a difference in what the sync owns.
- **Next step:** `/execute-spec <ticket>` when the ticket has a spec and no worktree yet; otherwise what the person was doing.

## Do not

- Do not change the title, description, state, labels or assignee of the GitHub issue. Linear owns them through the sync; a change is made in Linear.
- Do not create a GitHub issue or a GitHub milestone without a yes.
- Do not close an issue, and do not comment on it.
- Do not add the issue to the GitHub project by hand. The project's workflow "Auto-add to project" does it.
- Do not change the options of the field "Status", and do not change a status of the Linear team. They are settings, changed by a person.
- Do not add or change an iteration of the field "Cycle" without a yes, and never change a cycle in Linear.
- Do not put a secret, a token, a password, an e-mail address, a phone number, a customer's name, or a link to a private document in a ticket, a title or a comment. Every ticket is public.
