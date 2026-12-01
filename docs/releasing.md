# How to release the library

**English** | [Português](releasing.pt-BR.md)

The steps to publish a new version of `@toraline.tech/ui` and `@toraline.tech/tokens` to npm. A person does them. An agent may do steps 1 to 6 when asked. An agent never does step 7 or step 9, and never handles an npm token or a login.

## Context you need before reading

- **npm registry**: the public server at https://www.npmjs.com that stores packages. `npm install` downloads from it.
- **Publish**: send one version of a package to the registry. A published version can never be changed.
- **The two packages**: `@toraline.tech/tokens` (tokens and themes) and `@toraline.tech/ui` (components). They always have the same version and are always published together.
- **Version numbers**: the library is at `0.x`. A version that starts with `0` says: this is for testing in Toraline's own apps, and anything may still change. `1.0.0` comes after the full rebrand. A version with a dash, for example `0.2.0-beta.0`, is a **pre-release**: a test of one version before it is published.
- **npm tag** (also called dist-tag): a name on the registry that points to one version. `npm install @toraline.tech/ui` installs the version that the tag `latest` points to. A pre-release gets the tag `next`, so only `npm install @toraline.tech/ui@next` installs it.
- **Tarball**: the `.tgz` file that holds one package. It is exactly what npm publishes.
- **Workflow**: a list of steps that GitHub runs on its own machines. The release workflow is `.github/workflows/release.yml`, shown on GitHub as "Release".
- **Repository secret**: a value saved in the settings of the repository on GitHub. A workflow can use it, and nobody can read it back.
- **npm access token**: a password-like value, made on npmjs.com, that lets a workflow publish for an npm account.
- **Two-factor authentication (2FA)**: the 6-digit code from an app on your phone that npm asks for when you sign in or publish.
- **Provenance**: a signed note that npm shows on the page of a package. It says which commit and which workflow built it.
- **The old package**: `@toraline/toraline-ui`, versions 0 and 1. Nothing in this document changes it. See [The old package](#the-old-package).

## One-time setup

Do this once, before the first release. Only the owner of the npm organization `@toraline.tech` can do it.

1. Sign in on https://www.npmjs.com with the account that owns the organization `toraline.tech`.
2. Create an access token: your picture > **Access Tokens** > **Generate New Token** > **Granular Access Token**. Give it **Read and write** permission for packages, for the organization `toraline.tech`. Copy the token. npm shows it once.
3. On GitHub, open the repository `Toraline/toraline-ui` > **Settings** > **Secrets and variables** > **Actions** > **New repository secret**.
4. Name: `NPM_PUBLISH_TOKEN`. Secret: paste the token. Press **Add secret**.

Not verified: the exact names of the buttons on npmjs.com, and how long npm lets a token live. When the token ends, the workflow fails at the publish step, and you repeat steps 2 to 4.

Do not change or delete the secret `npm_token`. The workflow of the old package uses it.

## Steps of a release

The examples use `0.1.1` as the new version.

1. **Choose the version.**

   | What changed | Example |
   |---|---|
   | A fix, or something new that breaks no app | `0.1.0` becomes `0.1.1` |
   | A change that breaks an app (a renamed prop or token, a removed component) | `0.1.1` becomes `0.2.0` |
   | A test of a version before it is published | `0.2.0-beta.0` |
   | The full rebrand is done | `1.0.0` |

2. **Start a ticket and its worktree**, as for any change (`make worktree TICKET=<n> SLUG=release-<version>`). Steps 3 to 5 happen there.

3. **Set the version.** From the root of the worktree:

   ```bash
   make version VERSION=0.1.1
   ```

   It writes the version in `packages/tokens/package.json` and `packages/ui/package.json`, writes the same version as the dependency of `@toraline.tech/ui` on `@toraline.tech/tokens`, and updates `package-lock.json`.

4. **Write the change list.** Open `CHANGELOG.md`. Add a section above the newest one:

   ```markdown
   ## 0.1.1 (2026-11-20)

   - `@toraline.tech/ui`: <what an app developer sees that is new or different>.
   - `@toraline.tech/tokens`: <the same for the tokens>.
   ```

   Write what changes for an app, not the names of commits. Put a change that breaks an app first, with what the app must change. The heading of the section has the date of the release, in your local time: the date on your calendar when you start the release. A person in Brasília (UTC-3) who releases at 22:24 on 2026-11-15 writes `2026-11-15`, also when npm records `2026-11-16T01:24Z`. Any time that a machine writes (npm, GitHub, a log) is in UTC, and is not copied into the heading.

5. **Check, then look inside the tarballs.**

   ```bash
   make check
   make pack
   ```

   `make check` must end with no error. It also fails when the two versions differ or when `CHANGELOG.md` has no section for the version.

   `make pack` prints the files of each package and writes the tarballs into `.pack/tarballs/`. Read the two lists:

   - Each has `package.json`, `README.md`, `README.pt-BR.md`, `LICENSE`, a folder `css/` and a folder `dist/`.
   - No file name has `.test.`, `template` or `.map`.
   - The numbers are close to these: `@toraline.tech/tokens` 18 files, 38 kB; `@toraline.tech/ui` 178 files, 154 kB (version `0.3.1`, with the two README files and `LICENSE`). A new component adds about 4 files.

6. **Commit, open the pull request to `staging`, and merge it** after `Check` passes on GitHub. Then **open the pull request from `staging` to `main` and merge it with a merge commit.** Only Juliana does this second merge: the ruleset `main` refuses everyone else. From here on the branch `main` has the version.

7. **Publish. A person does this step, never an agent.**

   1. On GitHub open **Actions** > **Release** > **Run workflow**.
   2. **Use workflow from**: choose the branch `main`.
   3. **version**: type the version, for example `0.1.1`.
   4. Leave the box **publish** off. Press **Run workflow**. This is the test run: it does everything except send the packages. Wait for the green check mark.
   5. Run the workflow again with the same values and the box **publish** on.

   The workflow picks the npm tag by itself: `next` for a version with a dash, `latest` for a version without.

   When a run fails after `@toraline.tech/tokens` was published and before `@toraline.tech/ui` was, fix the cause and run it again with the same version. It skips a package whose version is already on npm.

8. **Check the result.** In a terminal, anywhere:

   ```bash
   npm view @toraline.tech/ui@0.1.1 version
   npm view @toraline.tech/tokens@0.1.1 version
   npm view @toraline.tech/ui dist-tags
   npm view @toraline.tech/tokens dist-tags
   ```

   - npm needs a few minutes after a publish. On 2026-11-15 it took about 5 minutes. Until then these commands answer `404 Not Found`. The workflow waits up to 10 minutes for the same reason.
   - The first two commands print the version.
   - `dist-tags` shows `latest: '0.1.1'`. For a version with a dash it shows `next`.

   Then install it in an app: `npm install @toraline.tech/ui @toraline.tech/tokens`, and open a page with a Button.

9. **Mark the commit with a git tag** (a person does this step):

   ```bash
   git fetch origin
   git tag v0.1.1 origin/main
   git push origin v0.1.1
   ```

   **Do not create a "Release" on the GitHub page for a tag of the new library.** Creating a GitHub release starts the workflow of the old package (see below). A plain git tag starts nothing.

10. **Update the version in the documentation**, in both languages: the sentence with the current version and its date in `README.md`, `docs/guide.md`, `packages/ui/README.md` and `packages/tokens/README.md`, and the names of the tarballs in guide 1 of `docs/guide.md`. An agent may do this step, in a pull request.

## Publishing from your own machine

Use this only when GitHub Actions cannot be used. The packages then have no provenance.

1. Be on the branch `main`, with nothing uncommitted, after `git pull`.
2. `npm login` (npm asks for your password and your 2FA code).
3. Run, with the real version and with `next` or `latest` as in step 7:

   ```bash
   make check
   TORALINE_RELEASE=0.1.1 npm publish --workspace @toraline.tech/tokens --tag latest --access public
   TORALINE_RELEASE=0.1.1 npm publish --workspace @toraline.tech/ui --tag latest --access public
   ```

   npm asks for a 2FA code for each command.

`npm publish` without `TORALINE_RELEASE`, on another branch, with uncommitted changes, or with the wrong tag stops with a message that says which of these is wrong. This is the guard against a publish by accident (`scripts/check-packages.mjs`).

## How to undo a wrong release

A published version cannot be changed, and its number cannot be used again, even after it is removed.

1. **The normal fix: publish a new version** with the correction (`0.1.2`), with the steps above.
2. **Warn about the wrong version** (a person with npm access runs this):

   ```bash
   npm deprecate @toraline.tech/ui@0.1.1 "Broken: use 0.1.2"
   npm deprecate @toraline.tech/tokens@0.1.1 "Broken: use 0.1.2"
   ```

   The version stays on npm. Everyone who installs it sees the message.
3. **When a tag points to the wrong version**, point it back:

   ```bash
   npm dist-tag add @toraline.tech/ui@0.1.0 latest
   npm dist-tag add @toraline.tech/tokens@0.1.0 latest
   ```

4. **Removing a version (`npm unpublish`) is limited by npm's rules.** It is allowed in the first 72 hours, when no other public package depends on the version. `@toraline.tech/ui` depends on `@toraline.tech/tokens`, so that version of `@toraline.tech/ui` must be removed first. After 72 hours it is allowed only when the package had fewer than 300 downloads in the last week, has one owner, and no other public package depends on it. It cannot be undone. When every version of a package is removed, npm blocks new versions of it for 24 hours. Use it only for a version that has a secret inside. The rules: https://docs.npmjs.com/policies/unpublish

## The old package

`@toraline/toraline-ui` is released by the workflow `.github/workflows/npm-publish.yml`, named "Node.js Package". This ticket did not change it.

- It starts when someone creates a **Release** on the GitHub page of the repository. It runs the file `npm-publish.yml` of the commit that the release's tag points to.
- On `old-package` it runs `npm ci`, `npm test` and `npm publish` at the repository root, with Node 16 and the secret `npm_token`.
- To release the old package: on `old-package`, raise `version` in `package.json` above the newest version on npm, merge, then create a GitHub Release whose tag is on `old-package`.
- A GitHub Release whose tag is on `main` runs the copy of that workflow on `main`, which works inside `legacy/` and tries to publish the old package from there. That is why step 9 forbids a GitHub Release for version 2.

Found on 2026-11-15, not changed: npm has `@toraline/toraline-ui` 1.1.5, published on 2023-04-27. `package.json` on `old-package` (and `legacy/package.json` on `main`) says 0.1.35, which is already on npm. The branch `v1` says 1.1.5. So a release from `old-package` as it is today fails, because 0.1.35 exists. `gh release list` showed no GitHub Release in the repository.

## Status

**Done**
- The packages build into tarballs that a new Next.js 16.4.6 app installs and renders (checked on 2026-11-15, see `docs/decisions.md`).
- `make pack`, `make version`, the guard on `npm publish`, the workflow file, `CHANGELOG.md` with the section `0.1.0`.

- Version `0.1.0` of both packages is on npm, published by the workflow "Release" on 2026-11-15. Version `0.2.0` followed on 2026-11-15 and version `0.3.0` on 2026-11-15 (the dates are in the local time of Brasília, where the releases were started; npm records `0.3.0` at 2026-11-16 01:24 UTC).

- The library is released under the MIT license (decided on 2026-11-16, `docs/decisions.md`, TOR-1200). The file `LICENSE` is at the repository root, and each package folder has a copy, which npm puts in the tarball. `make check` fails when a copy is missing, differs from the root file, or is not in a tarball. The first version with the license is `0.3.1`; the versions `0.1.0`, `0.2.0` and `0.3.0` on npm have no license file.

**Not done**
- Trusted Publishing is not set up. The workflow still uses the secret `NPM_PUBLISH_TOKEN`.

**What you must do**
1. Nothing for the license: it is chosen. When the text of the file `LICENSE` at the repository root changes (for example the years), copy the file into `packages/ui/` and `packages/tokens/`.
