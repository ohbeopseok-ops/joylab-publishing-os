# JoyLab YouTube Archive Sync V1

Owner: 행복이 (GPT). Source: official channel @JoyLabResearchKR, ID UCL-5q1LqsWJf1vtuQYGs1hA. Destination: https://aijoylab.kr/briefing/videos only.

The scheduled Action runs lightweight official Atom reconciliation four times daily (23 minutes past 00, 06, 12 and 18 UTC), requiring no paid model/API. A new video's public description must contain a QA_PASS block authored from its matching reviewed master script. This is an extractive, not generative, importer: the block is copied, not inferred. Missing or malformed blocks, foreign/future uploads, possible duplicates and feed errors HOLD. No fabricated duration or views. Feed only covers recent uploads; more than 15 intervening uploads may require manual backfill. The existing latest-video widget still handles unreviewed videos.

### Upload kit contract

After actual script/fact QA, append the following block to the public video description. The writer checks the summary and three takeaways against the approved narration and source table. Only then mark QA_PASS. The example below is illustrative and must not be uploaded as-is.

```text
[JOYLAB_ARCHIVE_V1]
{"qa":"QA_PASS","category":"50대 AI활용 교실","tags":["AI"],"summary":"영상의 검증된 요약 한 문장","takeaways":["핵심 첫 문장","핵심 두 번째 문장","핵심 세 번째 문장"]}
[/JOYLAB_ARCHIVE_V1]
```

Allowed categories: 자산배분, 시장 읽기, ETF 기초, 50대 AI활용 교실. Tags: 엔비디아, 반도체, AI, 금리, ETF, 배당, 투자 원칙. Optional series: 뉴스 데스크. Exactly three distinct plain-text takeaways. Do not enter private or unlisted material. Do not use this QA flag until content QA has passed.

### Release gate

A data-only PR is produced on a dedicated bot branch; Build runs explicitly via workflow_dispatch because token-created PR events may require approval. Auto merge is attempted only for the exact checked SHA, after successful Build, subject to Protect main. The action never uses admin bypass, changes repo policy, issues new credentials or changes other schedules. If approval/permissions block it, report HOLD. After successful merge, dispatch the existing Cloudflare deploy workflow (no alternate deploy owner). Verify live media-feed.json contains the ID before PUBLISHED_VERIFIED. No automatic YouTube publication, Telegram or payment.

### Initial rollout

Main merge and Actions dry-run must precede actual operation. Existing videos without QA block need owner-reviewed backfill; do not invent summaries. Maintain the legacy 31 records and incremental JSON. Happy maintains source-format QA; uploader authors (척척이·든든이) supply the reviewed block. Monitor job summary and report HOLD reasons. If the supplied source is absent, no public archive change occurs.
