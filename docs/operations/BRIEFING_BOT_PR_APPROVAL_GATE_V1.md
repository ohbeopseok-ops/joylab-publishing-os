# Briefing Bot PR Approval Gate V1

Status: ROOT CAUSE CONFIRMED / WORKFLOW FIX IN REVIEW (branch `fix/briefing-bot-pr-approval-20261231`) / PAT SECRET PENDING OWNER SETUP.

## Symptom (2026-12-21 … 2026-12-30)

- The daily `Briefing Market Refresh` workflow opened one draft PR per day: `#598`, `#603`, `#604`, `#605`, `#612`, `#613`, `#614` (`bot/briefing-market-treasury-<date>`), each changing only `src/data/briefing-treasury.json`.
- Every `pull_request` run on those PRs ended `completed / action_required` with zero jobs, e.g. on `#614` (head `37c02471fa13bb30640b9e3687e525c358efef9f`):
  - `52890219213` Build — actor `github-actions[bot]`, conclusion `action_required`
  - `52890219078` AdSense Site Readiness Gate V1 — actor `github-actions[bot]`, conclusion `action_required`
- The required status check `build` (repository ruleset, integration `github-actions` 15368) is read from the PR's check rollup, so it never reported and `mergeStateStatus` stayed `BLOCKED`.
- The `workflow_dispatch` Build the workflow sends itself (`gh workflow run build.yml --ref "$BRANCH"`) did succeed on the same head SHA (`52890215729` → check run `163740160407`, `success`), but a `workflow_dispatch` check run is not part of the PR's status-check rollup: `#612` and `#613` show an empty rollup even though their dispatch Build succeeded. It cannot satisfy the required check.

## Root cause

GitHub policy (changlog of 2026-06-11; documented on the `GITHUB_TOKEN` page and in "Events that trigger workflows"):

> When a workflow using `GITHUB_TOKEN` creates or updates a pull request, the resulting `pull_request` event (`opened`, `synchronize`, `reopened`) creates workflow runs in an approval-required state. A user with write access to the repository can start the runs by selecting "Approve workflows to run". Other `pull_request` activity types do not create workflow runs.

Key points:

- It applies to same-repository branches of bot-authored PRs in public repositories. It is not the fork-contributor approval setting and has no repository-level opt-out.
- `workflow_dispatch` runs sent with `GITHUB_TOKEN` still start, which is why the dispatched Build passed while the PR's own runs did not.
- The fix GitHub documents: "use a GitHub App installation access token or a personal access token instead of `GITHUB_TOKEN` when creating or updating the pull request."
- Why it did not bite in October: the other bot workflows (`rates-dashboard.yml`, `china-risk-data-adapter.yml`, `sync-rates-timeseries.yml`, `ai-capex-leader-runtime-v1.yml`) used the same `GITHUB_TOKEN` pattern and their `pull_request` runs executed normally on 2026-10-01 … 2026-10-21 with actor `github-actions[bot]`. The repository is public now; the most likely explanation is that it became public between 2026-10-21 and 2026-12-22 (not directly provable from the API).

### Verified on 2026-12-31

- `POST /repos/ohbeopseok-ops/joylab-publishing-os/actions/runs/{id}/approve` with a user token that has Actions write returned `201 Created` for both `#614` runs; the runs started. AdSense Site Readiness Gate V1 finished `success`.
- `GITHUB_TOKEN` (the Actions installation token) cannot do this: the approve endpoint needs a user token with write access and reports `403 Resource not accessible by integration` for installation tokens, so a "self-approve fallback" inside the workflow is not a viable design.

## Why the PRs accumulated (`#598`–`#614`)

1. Each scheduled run creates a new branch `bot/briefing-market-<mode>-<date>` and a draft PR; it never force-pushes and never reuses or closes an older candidate.
2. The approval gate kept the required `build` check from reporting, so none of the PRs could merge.
3. By design the workflow does not merge ("No automatic merge", draft only). Even when the checks are green, someone must mark the PR Ready and merge it.

Each PR is a snapshot of the same file for its own date (`asOf`: `#598` 2026-12-21 … `#614` 2026-12-30; `main` is still at `asOf` 2026-12-18). They supersede one another: once `#614` lands, `#598`–`#613` are obsolete and can be closed as superseded (owner's decision).

## Fix in this branch (Option A — user-owned token opens the PR)

`.github/workflows/briefing-market-refresh.yml`, step "Open data-only draft PR for new verified session":

- `GH_TOKEN: ${{ secrets.BRIEFING_BOT_PR_TOKEN || github.token }}`
- `BOT_PR_USES_PAT: ${{ secrets.BRIEFING_BOT_PR_TOKEN != '' }}`
- With the secret: the PR is authored by the token owner, the `opened` event runs Build and the PR gates by themselves, and the explicit `gh workflow run build.yml` dispatch is skipped (no duplicate Build).
- Without the secret: the previous behaviour is kept and the run emits a `::warning::` naming the secret and the manual approval path.

### Owner setup (one time, about two minutes)

1. Create a fine-grained personal access token on `ohbeopseok-ops`:
   - Repository access: Only select repositories → `ohbeopseok-ops/joylab-publishing-os`
   - Repository permissions: Contents `Read and write`, Pull requests `Read and write`
   - (Metadata `Read-only` is added automatically.)
   - URL: https://github.com/settings/personal-access-tokens/new
2. Add it as repository secret `BRIEFING_BOT_PR_TOKEN`:
   - https://github.com/ohbeopseok-ops/joylab-publishing-os/settings/secrets/actions/new
3. Nothing else: the next 07:30 KST run picks the secret up. Rotate the token before its expiry; when it is missing or expired the workflow falls back to `GITHUB_TOKEN` and warns again.

### Operator runbook while the gate is active (no secret yet)

- On the bot PR, open the merge box → "Approve workflows to run", or
- `gh api -X POST repos/ohbeopseok-ops/joylab-publishing-os/actions/runs/<run_id>/approve` with a user token that has Actions write.
- Held runs expire after 30 days and are then marked failed.

## Alternatives considered

| Option | What it does | Verdict |
| --- | --- | --- |
| A. Fine-grained PAT (or GitHub App installation token) opens the PR | PR event is attributed to a user / App, gates start without approval | CHOSEN. GitHub's documented fix, smallest change, no security relaxation, no new secret exposure (only `gh pr create` uses it) |
| A'. `GITHUB_TOKEN` approves its own held runs | Workflow calls the approve endpoint itself | REJECTED. Installation token gets 403; the endpoint requires a user with write access |
| B. Cloudflare Cron Trigger + KV serves the Treasury snapshot | Worker fetches the Treasury XML on its own schedule and serves the data; GitHub Actions and the PR leave the data path entirely | NOT NOW — viable Phase 2, see below |
| C. Approve each day by hand / merge daily | Keep today's pipeline | Immediate fallback only; the manual step is exactly what this document removes |
| D. Direct push to `main`, `pull_request_target`, auto-merge | Bypass the PR | REJECTED. Ruleset forbids direct main pushes; `pull_request_target` runs untrusted code with a write token; repo rule is "no automatic merge" |

### Option B — Cloudflare Cron Trigger + KV (draft, not implemented)

Feasible on the current setup: the site already runs as a Cloudflare Worker with static assets (`wrangler.jsonc`: `main: ./worker/index.js`, `assets.directory: ./dist`, custom domain `aijoylab.kr`).

- `wrangler.jsonc` additions: `"triggers": { "crons": ["30 22 * * *"] }` and a KV binding, e.g. `"kv_namespaces": [{ "binding": "BRIEFING_KV", "id": "<id>" }]`.
- `worker/index.js`: add a `scheduled` handler that fetches the official Treasury daily yield-curve XML, takes the latest completed US session and the prior one, computes 10Y/30Y and bp changes, validates (no future date, newer than stored, no duplicate observation) and writes one KV key `briefing-treasury:v1`; the `fetch` handler serves `/briefing-treasury.json` from KV (with `stale-while-revalidate` and fallback to today's static file).
- Front end: `src/components/briefing/TreasurySnapshot.astro` imports `briefing-treasury.json` at build time, so the page would need a small runtime fetch of that endpoint (or Worker-side injection) to show the KV snapshot. That is the real size of the change.
- Free tier (checked 2026-12-31): Workers Free 100,000 requests/day per account (shared with the whole site), 10 ms CPU per invocation including Cron Triggers, 5 Cron Triggers per account; KV 100,000 reads/day, 1,000 writes/day, 1 GB storage. One cron a day and one KV write per day sit far inside these; the XML parse must fit in 10 ms CPU and the site's daily request budget is unaffected except for the small JSON reads.
- Trade-offs: removes the daily PR, the approval click and the Actions minutes; data updates on Cloudflare's clock at 07:30 KST without any merge. But it moves the source of truth out of the repository (second copy of the data), needs Cloudflare API credentials to create the KV namespace and deploy, needs the front-end change plus its gates, and bypasses the repository's review/evidence trail for data. Not chosen now: this environment has the GitHub connection only (no Cloudflare token, no wrangler login).
