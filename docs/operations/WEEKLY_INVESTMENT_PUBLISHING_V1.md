# Weekly Investment Publishing Pipeline V1 — phase 1
Status: CANDIDATE / preflight only.
Baseline: 90eaacdf6181ba6814cf3d4331ed3f7bcdad6f8a.
This public module contains synthetic tests and no private source data. It is a pure structural check, not a verifier of evidence, approval service, or permission gateway. REVIEW_READY means only that supplied assertions are structurally complete; it never grants a write. A trusted private runner must independently authenticate evidence, establish source provenance and immutable pre-market locks, recompute V3 verdicts, check unique prediction/event IDs, validate public disclosure and reserve an atomic publication key before requesting human approval. Do not accept AI-generated assertions as proof. No actual W49 data is included.

## Integration contract
Use src/data/articles/investment-prediction-review-YYYY-wWW.md, category 투자·경제, contentType investment-analysis, trust and faqs per src/content.config.ts. Use existing ArticleSeoSchema, no duplicate JSON-LD. The existing article architecture checker derives heading IDs via github-slugger and checks source URLs appear in body. Preserve content date and identity contracts, real hero/OG assets and existing company research gate where applicable. Private staging only until public disclosure approval; draft in a public repository is still public.
Use existing Build and deploy-cloudflare.yml; no new production deployer. Human approval bound to exact payload/base/head, expiry, actor and nonce; never auto-merge. Production verification requires existing Release Gate V1 and exact SHA.
Private runner, market/Drive adapters, independent evidence verification, renderer, authenticated approvals, audit vault, durable lease/fencing, PR writer, release observer and scheduler are NOT implemented in phase 1. All remain HOLD. No market claim or article is published by this change.
## Test
node --test scripts/weekly-investment-preflight-v1.test.mjs
Read-only CI only; no secrets, network services, scheduled runs or deployment.
