# toraline-ui: instructions for agents

The component library of Toraline, as a monorepo: `packages/tokens` (design tokens and themes), `packages/ui` (styled React components, published as `@toraline.tech/ui`) `apps/catalog` (Storybook) and `apps/playground` (a private Next.js app that is the test page for themes, fonts and the Tailwind preset). Version 2 is built on the branch `staging`, the default branch, and released from the branch `main` (named `v2` until 2026-11-15); the old library is unchanged in `legacy/` and on the branch `old-package`.

## Project profile

Skills and scripts read these values. They are the only place where this project's rules differ from another project's.

| Key | Value | Meaning |
|---|---|---|
| `packs` | `core` | Which skill packs are on |
| `ticket_prefix` | `OPS` | Linear team key, for example `TOR` |
| `base_branch` | `staging` | Branch that worktrees start from and pull requests target |
| `worktree_path` | `../<repo>-<prefix>-<n>` | Where a ticket's worktree is created |
| `main_checkout` | `protected` | `protected`: no git changes on the main checkout. `open`: allowed |
| `spec_location` | `both` | The Linear ticket is the source of truth; a local file tracks the data and linked tickets |
| `push` | `push` | `push`: push after committing and report. `ask`: ask first |
| `allow_no_verify` | `no` | May a commit skip the checks that run before it |
| `commit_format` | `type(scope): summary (OPS-N)` | Commit message pattern |
| `check_command` | `make check` | What must pass before a commit |
| `output_language` | `English` | Language of what the agent writes for people |
| `external_writes` | `GitHub: push, open pull request, set the milestone of a ticket's issue, set the Status of a ticket's issue in the GitHub project` | Outside tools the agent may write to without asking |
| `finished_status` | `Needs QA` | Linear status a ticket gets when the agent's work on it is finished |
| `github_project` | `2` | Number of the public GitHub project of the organization (the board), read by `/sync-github-issue` |

Extra values, used only when `packs` includes `team`:

| Key | Value | Meaning |
|---|---|---|
| `review_rules` | `<ask>` | Path of the file a code review checks against |
| `release_branches` | `staging -> main` | Release branches, as `source -> target` pairs; the first pair is the default |
| `required_reviewers` | `<ask>` | Who must review, for example the path of a CODEOWNERS file |

A value of `<ask>` is not set yet. The `start` skill asks for it the first time it runs here.

## Before working

- Read the three rule files: [writing](agent/rules/writing.md), [git safety](agent/rules/git-safety.md), [ask first](agent/rules/ask-first.md).
- The flow, in order: [docs/workflow/working-pattern.md](docs/workflow/working-pattern.md).
- Where each kind of thing lives: [docs/workflow/sources-of-truth.md](docs/workflow/sources-of-truth.md).
- **Start a ticket only when it is ready**: nothing blocks it, or exactly one ticket blocks it and that ticket has an open pull request, which the new branch starts from and targets (a stack). Otherwise the ticket waits; it is never built with stand-ins of the work it waits for. A dependency written only in a description is first added as a "blocked by" relation in Linear. The rule: [docs/workflow/working-pattern.md](docs/workflow/working-pattern.md), fixed rule 9.
- Technical decisions, newest first: [docs/decisions.md](docs/decisions.md). The plan and its phases are in the Linear project `toraline-ui`.
- The documentation is in two languages: English (`<name>.md`) and Brazilian Portuguese (`<name>.pt-BR.md`, in the same folder). The covered files are `README.md`, `docs/guide.md`, `docs/releasing.md`, `packages/ui/README.md` and `packages/tokens/README.md`; the guide page and the tokens page of the catalog have both languages in one MDX file. **A change in one language is made in the other in the same commit.** The English file is the source; code blocks, identifiers and commands are not translated. `make check` fails when a version is missing, or when the two versions differ in their headings or code blocks (`scripts/check-docs-languages.mjs`). The library itself is in English only. The decision: `docs/decisions.md`, TOR-1179.
- **Every ticket is public.** The Linear team of this repository is `OPS` (Open Source). Linear's GitHub Issues sync, set up on 2026-11-30, copies each new ticket of that team to an issue in this public repository: title, description, status, assignee, labels, sub-issues, comments and priority. So a ticket, a comment on it or a spec never holds a secret, a token, a password, an e-mail address, a phone number, a customer's name, or a link to a private document. Tickets made before 2026-11-30 keep their `TOR-` ids and are not copied. The mapping: a Linear project is the public GitHub project (the board); a Linear project milestone is a GitHub milestone with exactly the same name; a sub-ticket is a sub-issue, which Linear syncs. The statuses of the team `OPS` and the options of the field "Status" of the GitHub project are the same 7 names: Backlog, Todo, In Progress, In Review, Changes Requested, Needs QA, Done; the exact names and the skill for each are in [docs/workflow/status-skills.md](docs/workflow/status-skills.md). A Linear cycle `<n>` of the team is the iteration `Cycle <n>` of the field "Cycle" of the GitHub project, same start date and length. The sync does not carry the milestone, the Status or the Cycle: `/sync-github-issue <ticket>` sets the three, run after `/create-spec` and after `/open-pr`. A ticket's title is `<milestone> | <TYPE>: <title>`. The type is one of SPIKE (an investigation), PLAN (planning), FEAT (new behavior), BUG (a fix), CHORE (the repository, the process, the tools), DOCS (documentation only); a new type is added to this list when needed. For a component, the title starts with the component's name. Example: `Accessibility | FEAT: Modal closes on Escape only when it has the focus`. A pull request body never uses a closing keyword ("Closes", "Fixes", "Resolves") with an issue number: GitHub would close the issue on merge and the sync would set the ticket to Done, skipping Needs QA. It says `For #<n>`. The body of a pull request follows `.github/pull_request_template.md` (Tickets, Changes, How to test, Notes), the same file in every repository made from the boilerplate; its title is the ticket the branch belongs to, in the ticket's own format. How the sync works: [docs/workflow/sources-of-truth.md](docs/workflow/sources-of-truth.md). The decision: `docs/decisions.md`, 2026-11-30.
- Never change `legacy/`. It is the old library, kept until version 2 is fully released.
- Never run `npm publish` or `npm login`, and never handle an npm token. A person publishes, with the steps in [docs/releasing.md](docs/releasing.md).

## Skills

Skills are in [`agent/skills/`](agent/skills/). `.claude/skills` and `.cursor/skills` are links to that folder, so Claude Code and Cursor read the same files. The catalog is [docs/workflow/skills.md](docs/workflow/skills.md). When the person calls a skill (`/create-spec`, `/execute-spec`), read its `SKILL.md` and follow it. Not sure where to begin: `/start`.

Linear is reached through any tool or MCP server with `linear` in its name. Without access, ask the person for the ticket's content. Never invent it.

This repository has 7 skills of its own (pack `project`). Their descriptions start with `toraline-ui`.

`/sync-github-issue <ticket>` sets the GitHub milestone of the ticket's public issue from its project milestone in Linear, sets the Status and the Cycle of the issue in the GitHub project from the ticket's status and cycle, and checks the title format and the sub-issues. Run it after `/create-spec` and after `/open-pr`, for every ticket. `/sync-github-issue all` does it for every open ticket of the project.

The other 6 are for the design and the build of one component or screen. The order for one component:

1. `/design-component <ticket>`: the design brief, approved by the person. For a screen of an app: `/design-screen <ticket>`.
2. `/figma-component <ticket>`: the component in the library's Figma file.
3. `/build-component <ticket>`: the component in code.
4. `/review-component <ticket>`: brief, Figma, code and Intraweb compared.

`/sync-tokens-figma` compares the tokens in code with the variables in Figma, at any time.

Figma is reached through any tool or MCP server with `figma` in its name. Without access, a skill says what it could not check. It never says a Figma change was made when it was not.

## Commands

```bash
make setup       # first time on this machine: npm install, hooks, local-docs, doctor
make doctor      # check the machine and the project
make worktree TICKET=123 SLUG=short-slug
make check       # what must pass before a commit
make docs-check  # check that the documentation exists in English and in Portuguese (part of make check)
make workflows-check # check the workflows of GitHub: actions named by a commit id, a permissions block (part of make check)
make catalog     # open the catalog (Storybook) on http://localhost:6006
make catalog-build # build the static catalog into apps/catalog/storybook-static
make catalog-test  # run every story as a test, in each theme, with the accessibility check
make pack        # build the two published packages, write their tarballs into .pack/tarballs/, list their files
make version VERSION=0.1.1 # set the version of the two published packages
make sync-skills # copy the current core from the boilerplate
```

Setup guide for people: [docs/setup-guide.md](docs/setup-guide.md).
