# JoyLab Research Publishing Fast Lane V1

Status: Candidate / human-and-agent editorial procedure
Purpose: Publish a verified research article without letting unrelated scheduled Actions block authoring or silently labeling an unverified release as published.

## One-request route

Input: "이 주제를 조사하고 JoyLab에 게시해 줘."

1. Research and verify using dated, attributable primary sources. Separate verified facts from interpretation and future scenarios. Identify stale, conflicting, or unverified numerical claims; never release as fact without confirmation.
1a. Editorialize the verified draft under `docs/EDITORIAL_VOICE_CONTRACT_V1.md`: use a natural professional column voice, select the appropriate existing content type, and preserve tables/numbers when needed for investment, comparisons, or reproducibility. Do not invent personal experience or erase source uncertainty. For a material rewrite of an existing article, preserve its publishedAt and canonical URL and update updatedAt only when appropriate.
2. Produce an original Markdown article under `src/data/articles/<slug>.md` with valid `src/content.config.ts` frontmatter, source links, appropriate author/research/trust metadata, correct `publishedAt`, a real canonical URL, and the image package below.
3. For investment company research, satisfy the Company Research auto-enrollment contract in `AGENTS.md`: article + `config/company-compact-specs/<articleId>.json` and relevant checks in the same PR. Do not bypass source or financial-content gates.
4. Create a scoped GitHub PR using the connected GitHub API. Article generation, evidence review, diff review, and opening the PR do not need an Actions run or a Cloudflare deploy.
5. Approve/merge only after the repository's required `Build` and any other required checks are GREEN for that exact head SHA; do not bypass protected main, security, monetization, or the release gate. Keep draft or BLOCKED when facts and sources cannot be validated.
6. The currently authorized production deployment owner is `deploy-cloudflare.yml` (main push); do not enable a second Cloudflare-native production deploy before preview asset parity and controlled cutover.
7. Verify production: canonical article GET 200, article title/body and cited sources, archive listing, correct publication date, metadata and images, mobile/PC readability, Worker-specific routes and asset availability. Verify production smoke, Studio smoke and the exact deployment SHA. Record status `PUBLISHED VERIFIED` only after the authoritative `docs/RELEASE_GATE_V1.md` checks succeed.

## Required image package

- Every first publication (including a draft promoted to public) must include a topic-specific Hero and sharing image (Open Graph). Do not use the site's default image or a placeholder. Keep the article in draft if the image is not ready.
- Commit the asset with the article under `public/images/`; prefer 1600×900 (16:9) WebP. Use clear Korean alt text; verify rights/source and label generated illustrations as conceptual when applicable. Avoid logos, facts or figures not supported by the article.
- Set `heroImage` and `heroAlt` or register the effective Hero in the research image manifest/override. `ogImage` may point to a separate image; if omitted, it inherits the effective Hero. If the manifest/override already has a Hero, update that entry rather than leaving it to override the new frontmatter. Preserve existing supporting visuals and continue to meet the series requirement (two, or two to three for comparisons/value chains).
- The required Build checks the new publication's effective Hero/alt and OG. Cloudflare repeats the check on both automatic and manual deployments, using the same fixed publication baseline so redeployments cannot skip it. The existing rendered image contract checks Hero/OG presence and asset quality. Existing published articles with older default art are not retroactively blocked; replace those separately.
- After deploying, open the article on mobile and desktop; confirm the visible Hero, rendered OG metadata and image URL all work.

## Prepublication data refresh

Scheduled GSC/report/market/visual data jobs are manual-first; when a research article needs live inputs, explicitly invoke the relevant `workflow_dispatch` and verify both completion and observation date. Never treat the latest stored snapshot as today's market data without checking timestamps. Unrelated GSC and promotion-report work should not be a publishing prerequisite.

## Failure / recovery rule

- Fact/source/asset gate failed: keep in Draft; provide the precise remediation.
- Required Build failed or queued: do not merge or claim publication.
- Production deployment failed: preserve the last working production; identify the failed step and repair in a new protected PR.
- Production smoke or release gate failed: mark BLOCKED, investigate, and do not claim GOLD.
- Do not change publication dates to simulate freshness; follow `docs/CONTENT_DATE_CONTRACT_V1.md`.

## Cloudflare-native cutover

A migration to Workers Builds is conditional, not assumed. Verify isolated preview, Workers binding/custom domains, Studio EPUB/PDF/provenance binary parity, dry-run, and rollback. Switch to exactly one production deploy owner only after these pass. Cloudflare account/dashboard configuration is a separately authorized operational action.


## Research presentation (2026-10-21)
- Keep Books/Studio compatibility URLs for inbound links without promoting them on the homepage or primary navigation.
- WorkLab /library is now the future-facing archive catalog. Binary transfer has not happened; see docs/operations/RESEARCH_WORKLAB_BOUNDARY_V1.md.
