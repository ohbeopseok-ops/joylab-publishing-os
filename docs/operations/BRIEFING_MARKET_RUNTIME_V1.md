# JoyLab Briefing Market Runtime V1

Status: IMPLEMENTED / LIVE EQUITY SOURCE NOT CONNECTED / RELEASE HOLD.

## Cost and data rights

Daily end-of-day analysis does not need real-time market data. Prefer no-cost official or licensed historical feeds if they permit the intended use; free API access alone does not establish permission for public display on a monetized website. No payment, subscription, credentials, production settings or rights approvals were created.
- Treasury XML official public feed: https://home.treasury.gov/treasury-daily-interest-rate-xml-feed (HTTP 200 verified on 2026-12-19).
- Alpaca SIP historical API can support delayed research queries but the customer agreement restricts redistribution without written approval. https://files.alpaca.markets/disclosures/library/AcctAppMarginAndCustAgmt.pdf
- Alpha Vantage offers a free tier; its terms generally restrict standard access to personal/noncommercial use absent written agreement. https://www.alphavantage.co/terms_of_service/
- No free commercial/public display entitlement for the chosen stock feed was verified; never claim otherwise.

## Feed contract (two independently sourced, permitted providers)

GitHub Actions Secrets: BRIEFING_PRIMARY_URL, BRIEFING_PRIMARY_TOKEN, BRIEFING_VERIFY_URL, BRIEFING_VERIFY_TOKEN (HTTPS endpoint; bearer tokens optional for an authorized no-key feed). Repository variable BRIEFING_PUBLICATION_APPROVED must be set to true by the authorized owner only after both sources' public display, storage and derived output rights are documented. Distinct hosts, provider IDs and upstream IDs required. No direct vendor access is assumed; each endpoint must expose this normalized structure:

```json
{
  "schemaVersion": 1,
  "provider": "actual-provider-id",
  "upstream": "actual-independent-upstream-id",
  "priceBasis": "USD_REGULAR_SESSION_OFFICIAL_CLOSE_SPLIT_ADJUSTED",
  "fetchedAt": "<ISO-8601 retrieval time>",
  "calendarThrough": "<YYYY-MM-DD>",
  "sessions": [
    {"date":"<NY trading date>","closeUtc":"<official regular-session close ISO UTC>"}
  ],
  "bars": {"SPY":[{"date":"<NY trading date>","close":0}],"QQQ":[],"TLT":[],"SCHD":[]}
}
```
Schema example only; 0 is invalid. At least 200 completed exchange sessions with all four ETFs, recent source retrieval time (30 min), calendar covering current NY date, no duplicate dates, USD split-adjusted regular-session official closes, both sources agreeing on dates and prices (max $0.02 / 0.1%). Same-session prior/current 10Y rates from official Treasury XML mandatory. Missing data, provider error, stale data, corporate action outlier or calendar disagreement => HOLD and no archive mutation. Dates use America/New_York and Asia/Seoul; weekend/holiday no duplicate. Retain latest 60 verified entries, no raw bar history or tokens committed.

## Observational formula

- session close vs previous split-adjusted close: percentage price change, not total return.
- 200 session simple moving mean, close deviation.
- SPY 20 log-return sample standard deviation × sqrt(252), annualized realized volatility (not VIX).
- 10Y Treasury current yield minus prior session yield in bp.
- Model JL-BRIEFING-OBSERVATION-V1: 1 point each for SPY below 200-session mean, realized volatility >=25%, 10Y increase >=10bp; 0 안정, 1 주의, 2–3 방어. Heuristic unvalidated, not official indicators or trading advice. UI descriptions are observational.
- Price, dates, source labels, UTC retrieval time and KST verification time appear in public UI; when archive empty, no illustrative numbers displayed. Source mock file stays unchanged in values and is not the public feed.

## Schedule and release

07:30 KST = 22:30 UTC previous calendar day. GitHub Actions scheduled workflow is only effective once merged into default branch and may be delayed by GitHub scheduling. It checks latest completed US session with 30 min settling margin. No cron build loops, no forced branch updates, no direct main commits or auto-merge. For a newly verified session, data-only draft PR and required Build workflow are triggered. Review and merge per repo rules only after actual authorized sources are tested and all gates are green. A private ChatGPT readiness check may run during rollout; stop when the production workflow operates reliably to avoid duplicate work.

## Local tests

`node scripts/test-briefing-market.mjs` tests synthetic fixtures only, including mismatched closing values, stale/missing prices and calendars, duplicate records, wrong basis, Treasury dates, formula, ET/KST date. `node scripts/sync-briefing-market.mjs` without authorization exits 2, writes no file. `--dry-run` verifies but does not write. No actual ETF price data was available in the current environment (Alpaca connector failed, Financial Datasets reports zero credit); live integration requires actual permitted feeds.

## Zero-cost public display alternative

TradingView official free widgets (https://www.tradingview.com/widget/ and https://en.tradingview.com/widget-docs/getting-started/) are intended for embedding financial displays with their branding and provider-dependent delay. They are not a market data API and must not be scraped or used as a numerical input to the briefing engine. If the owner prefers a zero-cost launch before licensed EOD endpoints are available, consider an explicitly approved display-only embed with attribution and mobile/privacy/CSP review, or source links; keep automated data archive unpopulated until an eligible feed exists. No widget script was inserted in this change.
