# SEO Index Quality Gate V1 — P0 recovery and diagnosis

Date: 2026-12-20 (KST). Owner: JoyLab Publishing OS. Status: proposed on draft PR; no production release authorization.

## 1. Evidence and scope

- Google Search Console domain property (web): 2026-09-19–12-18, 64 clicks / 2,402 impressions / 2.7% CTR / average position 9.7; latest 28 days: 0 clicks / 2 impressions / average position 63.
- Index coverage: 186 excluded and 14 indexed across the property (one indexed subdomain). The current 195-URL sitemap matched 178 excluded (109 crawled, 69 discovered), 13 indexed and 4 unknown. Eight excluded URLs were off-sitemap. These are dated UI snapshots, not a fresh API export or future guarantee.
- HBM URL inspection: not indexed; Google last crawled 10/24, fetch succeeded, crawling/indexing allowed, declared canonical correct. Referring sitemap not detected at that inspection. This does not establish the reason for exclusion.
- Manual actions and security report: no detected issues on the inspected property. Temporary removals: no requests submitted in the last six months.
- GSC Crawl Stats (last updated 12/18): 3,680 requests property-wide, 3,665 to the apex host; 97% status 200, average response 95 ms, discovery 4% vs refresh 96%. No host problems in the preceding 90 days; robots fetch, DNS and server connection failure rates acceptable. Robots files reported valid. Google Search generative AI setting included. This strongly weakens a persistent site-wide availability/robots hypothesis but does not exclude historical isolated issues.
- GSC Links snapshot: 123 reported external links (122 naver.com, one youtube.com) all pointing to the homepage; 11 reported internal links also only to the homepage. This is Google's sampled/limited report, not a count of actual HTML links (20 pages visibly have internal destinations). It highlights the lack of reported deep-page link/discovery signals; it is not proof of causation or a recommendation to manufacture backlinks.
- 20 P0 URLs below were individually opened on production, inspecting rendered DOM title/description/canonical/robots/H1/schema/content/links. Every URL rendered its expected page, with nonempty title/description, exact canonical, index,follow, and one H1. This does not prove HTTP headers, Google-selected canonical, crawl behavior, ranking or content accuracy.
- Article body character counts are DOM measurements of the selected editorial container (including page header on some templates), not unique-text or quality scores. Guide counts use the full main region, not the first embedded article card. Internal link counts are distinct destinations in these regions, not inbound graph degree. Sources were detected, not independently fact-checked.
- All 12 articles have Article and BreadcrumbList structured data and external links. Existing About already identifies founder 오법석 / AIJoyLab and editorial approach; do not invent qualifications, reviews, performance or financial authority.

## 2. P0 page-by-page assessment

All rows have baseline technical DOM PASS. R = editorial improvement/verification, not evidence of Google penalty. Internal = distinct in-region paths.

| URL | Body chars | Internal | External evidence / observed content | Next review |
|---|---:|---:|---|---|
| /articles/what-is-hbm | 6,389 | 10 | JEDEC, Samsung IR, SK hynix IR; FAQ and illustrative calculation | Link precise standard/release dates; compact answer + author/editor trail |
| /articles/korea-shipbuilding-companies-compare | 5,191 | 6 | Four companies' sites; multi-factor comparison | Align period/units and link exact earnings documents; comparison conclusion |
| /articles/aside-vs-chatgpt-work-vs-playwright | 6,838 | 5 | Aside, OpenAI/help, Playwright; one-line conclusion | Date product capabilities and benchmark conditions; use current product naming |
| /articles/codex-non-developer-automation-10 | 5,443 | 6 | OpenAI developer docs; inputs and completion criteria | Add reproducible sanitized example, elapsed time and failure cases |
| /articles/china-semiconductor-equipment-localization | 4,878 | 7 | BIS external link; process matrix | Add exact NAURA/AMEC/SMEE corporate disclosures where available; separate claims from unknowns |
| /articles/optical-dsp-lpo-lro-1-6t | 7,894 | 6 | Marvell, Broadcom; 30-second answer and verification items | Identify source date/test condition for each comparative specification |
| /articles/semiconductor-cycle | 5,085 | 9 | Samsung/SK hynix IR, KRX; seven indicators | Add dated worked cycle example and source-specific indicators |
| /articles/bess-ups-bbu-data-center | 4,995 | 5 | IEA and Uptime Institute; role comparisons | Add concise answer and time/range matrix with cited conditions |
| /articles/foreign-investor-flow | 4,997 | 7 | KRX; five signals | Worked KRX observation with as-of dates and appropriate caveats |
| /articles/hbm3e-hbm4-zhbm | 3,923 | 9 | Samsung semiconductor/news, SK hynix news | **Observed duplicate title suffix JoyLab twice**; distinguish standard vs vendor concept, date specs |
| /articles/samsung-vs-sk-hynix-ai-memory | 6,330 | 6 | Samsung, SK hynix IR and news | Align comparison date and units; verify exact filings/quarterly releases |
| /articles/codex-automation-gold-cases-5 | 4,521 | 7 | OpenAI developer docs; prompts/criteria/results | Include sanitized execution evidence, dates and limitations; no internal customer data |
| /guides/semiconductor-investing | 3,191 | 9 | Integrated demand-to-valuation map; no external main links | Define guide's own standalone takeaway and link dated primary evidence |
| /guides/ai-economics | 4,639 | 7 | Reuters, OpenAI, Samsung news; capital-to-FCF map | Attach dated metric definitions and citations to claims |
| /guides/ai-infrastructure | 2,563 | 11 | Bottleneck sequence; no external main links | Standalone layer definitions, value-chain diagram cited at source |
| /guides/shipbuilding | 2,765 | 6 | Demand-to-valuation map; no external main links | Clarify guide purpose and link primary disclosures for each case |
| /guides/codex | 4,604 | 8 | Eight-part learning roadmap; no external main links | Link official docs and dated version checks; clarify entry path |
| /guides/ai-power | 2,953 | 11 | Power flow and listed companies; no external main links | Cite grid/energy reports plus dated disclosures; qualify investment claims |
| /research-map | 4,286 | 38 | CollectionPage schema and three graph domains | Explain graph evidence and how to start; distinguish relationship vs causation |
| /about | 2,667 | 6 | Founder, standards, official channels | Add factual experience and correction/review policy after owner confirmation; link from home/articles |

The existing homepage title is brand/category-led; do not select a final search keyword without query/page impressions and CTR. A candidate editorial change is a query-driven title only after adequate GSC recovery data. Do not make universal word-count claims or promise AI citation via llms.txt. Google explicitly says it does not use llms.txt for Search or generative AI visibility; see [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide?hl=ko) and [people-first content guidance](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). A self-contained summary can aid readers; test it against actual retrieval and engagement rather than treating a length target as ranking requirement.

### Search intent and actual AI visibility baseline

GSC web queries (09/19–12/18; sorted by impressions, selected relevant rows; click / impressions / CTR / position):

| Query | Clicks | Impressions | CTR | Avg position |
|---|---:|---:|---:|---:|
| 외국인 순매수 보는 법 | 0 | 21 | 0% | 9.4 |
| hbm common api | 0 | 21 | 0% | 30.2 |
| joylab | 0 | 19 | 0% | 5.9 |
| 한국조선해양 현대중공업 차이 | 0 | 19 | 0% | 10.9 |
| hbm | 1 | 17 | 5.9% | 58.2 |
| 치과 ax | 0 | 12 | 0% | 10.8 |
| aside vs playwright | 1 | 10 | 10% | 6.2 |
| hbm asp | 0 | 10 | 0% | 5.9 |
| 코덱스 개인 맞춤 설정 | 0 | 10 | 0% | 6.2 |

These are historical candidate signals, not final keywords: sample sizes are tiny and recent impressions nearly vanished. Verify query-page match before revising titles.

GSC generative AI features (beta) report, same three months: **6 clicks, 358 impressions, 1.7% CTR**. Selected page-level evidence: shipbuilding comparison 1/56, HBM introduction 1/44, US-China chip export control timeline 1/28, optical DSP/LPO/LRO 0/23, semiconductor cycle 0/15, China equipment localization 0/11. Latest 28 days (11/21–12/18): **0 clicks, 0 impressions**, no page rows. This is measured Google generative AI visibility, not cross-platform ChatGPT/Claude citations or a count of distinct citations. Track the AI report alongside web performance; do not infer zero historical AI appearance from the Readdy score.

P0 coverage snapshot: 14 crawled-not-indexed (12 article URLs, ai-economics and about); 6 discovered-not-indexed (semiconductor-investing, ai-infrastructure, shipbuilding, codex, ai-power and research-map). All 20 were sitemap members.

## 3. Search visibility vs deployment timeline

GSC dates below are displayed dates; GitHub commit times shown in KST. Do not equate the two time zones or infer causal attribution.

| GSC date | Impressions |
|---|---:|
| 10/21 | 91 |
| 10/22 | 94 |
| 10/23 | 77 |
| 10/24 | 58 |
| 10/25 | 101 |
| 10/26 | 107 |
| 10/27 | 46 |
| 10/28 | 2 |
| 10/29 | 0 |
| 10/30 | 1 |
| 10/31 | 2 |
| 11/01 | 2 |

Actual GitHub Actions push history (run URLs; step evidence, not just commit messages):

| Commit (KST) | Deploy run | Deployment and QA evidence |
|---|---|---|
| 872b09a7, 10/21 10:00 | [39524798765](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/39524798765) | Overall success; publishing workflow consolidation |
| 50bcc940, 10/21 13:51 | [39546361040](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/39546361040) | Worker deployment, custom domain and smoke passed; post-deploy responsive QA and release gate failed |
| 5aaec04c, 10/21 18:03 | [39573961310](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/39573961310) | Editorial V2 home; full workflow success |
| 764f88e1, 10/22 07:40 | [39688149973](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/39688149973) | Research links, registry, archive density; full workflow success |
| 2f454f9c, 10/27 07:12 | [40410617577](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/40410617577) | Worker deployed, domain and smoke passed; post-deploy QA runtime installation failed; release gate failed |
| eceadaad, 10/29 23:04 | [40887945125](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/40887945125) | Worker deployed, domain and smoke passed; QA runtime/release gate failed |
| 8d797555, 10/29 23:17 | [40890076013](https://github.com/ohbeopseok-ops/joylab-publishing-os/actions/runs/40890076013) | Taxonomy/QA fix; full workflow success |

The robots source (src/pages/robots.txt.ts), sitemap source (src/pages/sitemap.xml.ts), and worker/index.js had identical blob SHA from 872b09a7 through 8d797555. BaseLayout changed on 10/21 but still had index,follow as default and generated canonical; it was unchanged between 5aaec04c and 8d797555. No static evidence of an October robots/canonical switch. A single 10/27 deployment remains temporally adjacent to the loss, but its successful worker and smoke steps disprove the simplistic claim that the site did not deploy. Google crawl logs, response headers, Google-selected canonical and historical rendered output are still unverified; content/algorithm changes, inbound discovery, crawler response and other site-wide causes remain hypotheses. Do not roll back based on date correlation.

## 4. Runtime contract

Run locally:

    npm run seo:index-quality:self-test
    npm run build
    npm run seo:index-quality

No network, credentials, external API, publication or cost. The existing npm postbuild first keeps its distribution-mobile generation, then runs this self-test and gate. This covers existing Build and Cloudflare deploy workflows using npm run build, **before** the deploy step; the existing independent Indexability and Search Growth gates remain unchanged. The gate writes qa-artifacts/seo-index-quality-v1/report.json (local/CI runner; not public dist) and logs P0 outcomes and summary. The existing Build workflow uploads the SEO report artifact with 30-day retention (if generated), without changing required check names, branch protection or deploy permissions.

BLOCK (nonzero exit): missing/empty sitemap, invalid/duplicate sitemap URL, missing built canonical HTML, canonical mismatch/count or robots/googlebot noindex/none on any sitemap entry, missing pilot in sitemap, missing robots.txt or sitemap directive, missing title/description/H1 or empty body on P0 pages. On other pages, missing title/description/H1 are REVIEW initially to avoid introducing an unmeasured backwards incompatibility. Deliberately retiring a P0 URL requires a documented redirect/replacement and pilot list update in a reviewed PR.

REVIEW (not automatic block): duplicate branding/title, multiple H1, missing detectable Article schema/source heading/external link/summary heading, malformed JSON-LD, no inbound HTML link from another sitemap URL, non-P0 content defects. Links are static anchors, not crawling proof; nav links can count. The HTML scan targets static Astro output; it is not a semantic HTML validator, full robots parser, Googlebot simulation or factual claim checker. Summary and source checks are heuristic, not truth or ranking signals. A reviewer must verify citation relevance, dates, original analysis, permitted identity, author/editor transparency and user usefulness.

PASS: no applicable defects or detected advisory flags, not indexed/ranked/cited. Gate-wide PASS means no BLOCK, not all pages are free of REVIEW.

## 5. Operating cadence / recovery decision

- D0: existing GSC snapshot baseline; preserve 186 excluded URL evidence and 20 P0 list. Fix actual defects; manually verify claims against primary sources. Do not submit every URL blindly.
- D1–7: review gate JSON per build, compare before/after and ensure production URL Inspection works; verify P0 HTTP status, response canonical/header, Google-selected canonical and sitemap association when available. Request indexing only for materially improved priority URLs with owner approval (not included in this PR).
- D7/14/28: existing GSC 7-day Visibility report is the read-only source for impressions/clicks; record P0 indexed count from URL Inspection, current sitemap membership, crawled/discovered exclusions, impression-weighted CTR, position and query/page pairs. Use consistent dates; GSC delay means no instant measurement.
- Proposed operational alert (not a Google rule): compare rolling seven days with prior seven using at least 20 baseline impressions; if down >=70%, triage a deployment/runtime/sitemap/crawl change. Separate recurrence from an already low baseline. Do not treat zero impressions as proof of zero indexing.
- No new keyword selection until GSC yields meaningful query/page exposure. Review high-impression low-CTR results against actual search intent first; do not overfit 2 impressions.
- Proposed release decision: retain existing GOLD approval process; do not merge, publish, modify Google account, request indexing or change Cloudflare configuration without explicit approval.

## 6. Validation

Local Node syntax and fixture self-test were run. Fixture checks include HTML entity and quoted > handling, source/schema extraction, Googlebot noindex, missing H1, duplicate branding, missing P0 membership, canonical mismatch and duplicate sitemap membership. Full Astro build and GitHub CI must be verified on the draft PR before merge. Existing GSC report, Search Growth and production smoke remain the operational systems of record.
