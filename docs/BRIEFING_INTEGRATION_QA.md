# Briefing integration — QA record

Status: REVIEW BLOCKED (source/spec discrepancies and production prerequisites).

Source: project-16986102.zip, AIJOYLAB_INTEGRATION_SPEC.md. Main baseline: d6d89086.

## Evidence

- Original briefing, ETF guide, and video archive exports were imported from both source and target under Node 24 and compared with deepStrictEqual: all exported runtime values identical. Only whitespace formatting changed for the line limit. Original YouTube URL helper copied unchanged.
- Source contains 6 briefings, 3 ETF profiles and 31 videos. Briefing data is mock data, not verified market quotes. Example label is displayed on briefing and home. Production publication requires verification of prices, dates/weekdays, claims, publication schedule, and video metadata/rights.
- `npm ci`, `npm run build`: PASS. Generated `dist/briefing/index.html`, `dist/briefing/etf/index.html`, `dist/briefing/videos/index.html`, `dist/404.html`.
- Canonical and OG URL share slashless form; sitemap includes all new URLs; robots permits them; no new redirect, global Astro or Wrangler change.
- Local built-output HTTP server + Chromium: all six direct URLs (with/without slash) resolve to correct page; invalid URL uses 404; local server is not production Cloudflare.
- Chromium at 375, 390, 768, 1280, 1440: no document-level horizontal overflow on home and all three briefing pages. Internal date and table scrolling permitted.
- Browser interaction: mobile navigation; date change and reset; ETF tabs; guide checklist completion/reset; initial 6, more 12; AND search; search retained on filtering; 0-result message/search preserved/reset; refresh default; no page errors. External resource requests blocked during local QA, so remote thumbnails and ad delivery not verified.
- Run `node --experimental-strip-types scripts/check-briefing-video-filters.mjs` for repeatable original-data tests. All six representative records and 19/21 documented count cases match. Two document mismatches deliberately not corrected by changing source data or filter semantics. `--strict-doc` exits nonzero until the spec is reconciled.

| Condition | Spec | Original data (AND) |
|---|---:|---:|
| 자산배분 + ETF | 1 | 3 |
| 뉴스 데스크 + 엔비디아 | 1 | 2 |
| 엔비디아 반도체 | 2 | 2 |
| 뉴스 데스크 + 자산배분 | 0 | 0 |

First mismatch IDs: spy-tlt-6-4, start-age-50-vs-55, rebalancing-howto.
Second mismatch IDs: nvidia-eps-2027, nvidia-10q-delay.

## Release decisions / residual checks

- Home card placed *after* Latest (before archive) to preserve repository's existing Research Guide → Latest 0–48px vertical budget. Spec's placement above Latest is a recommendation, not mandatory.
- Existing header/footer markup and CSS remain unchanged apart from additive navigation links. New component names PascalCase per section 4.4; route paths/files lowercase. All new components and data files ≤200 lines; pre-existing large layout/page not refactored.
- One dormant allowed location per page (ad-briefing-2, ad-etf-1, ad-videos-2), all six intended config keys reserved with no invented slot IDs. No extra AdSense library script. Ready/CMP and real placement ID verification mandatory before activation. CLS and real ad delivery not verified. Video zero results suppress slot; no request when slot unconfigured.
- No existing email subscription form found. CTA preserves required copy and leads to existing official channels; it explicitly states email signup is not ready. Do not represent RSS as an email newsletter.
- Production deployment, main merge, official release workflow and production smoke pending. Draft PR only. No GOLD claim. No workflow/branch protection/header/brand token changes.
