import assert from 'node:assert/strict';
import { withBrandSuffix, stripBrandSuffix, collapseBrandSuffix } from '../src/lib/seo-title.mjs';

// Plain title gets exactly one suffix.
assert.equal(withBrandSuffix('AI 에이전트가 HBM 수요를 늘리는 이유'), 'AI 에이전트가 HBM 수요를 늘리는 이유 | JoyLab');

// A seoTitle that already ends with "| JoyLab" (or "｜JoyLab") does not duplicate the suffix.
assert.equal(withBrandSuffix('AI 에이전트가 HBM 수요를 늘리는 이유 | JoyLab'), 'AI 에이전트가 HBM 수요를 늘리는 이유 | JoyLab');
assert.equal(withBrandSuffix('제목｜JoyLab'), '제목 | JoyLab');
assert.equal(withBrandSuffix('제목 | JoyLab | JoyLab'), '제목 | JoyLab');

// Mid-title brand words are left untouched.
assert.equal(withBrandSuffix('Codex 자동화 GOLD CASE 5개｜JoyLab 실무 기준'), 'Codex 자동화 GOLD CASE 5개｜JoyLab 실무 기준 | JoyLab');

// Existing single-suffix titles (all static pages/guides pass through BaseLayout) stay unchanged.
assert.equal(collapseBrandSuffix('AI 데이터센터 네트워크는 어떻게 확장되는가｜800G·1.6T·CPO·Silicon Photonics | JoyLab'), 'AI 데이터센터 네트워크는 어떻게 확장되는가｜800G·1.6T·CPO·Silicon Photonics | JoyLab');
assert.equal(collapseBrandSuffix('업무를 시스템으로 바꾸는 법 | JoyLab Books'), '업무를 시스템으로 바꾸는 법 | JoyLab Books');
assert.equal(collapseBrandSuffix('Series 02 | JoyLab Studio'), 'Series 02 | JoyLab Studio');

// The 2026-12-31 regression: duplicated suffix collapses to one.
assert.equal(collapseBrandSuffix('AI 에이전트가 HBM 수요를 늘리는 이유｜KV Cache·추론 메모리 병목 | JoyLab | JoyLab'), 'AI 에이전트가 HBM 수요를 늘리는 이유｜KV Cache·추론 메모리 병목 | JoyLab');
assert.equal(collapseBrandSuffix('A | JoyLab Books | JoyLab Books'), 'A | JoyLab Books');
assert.equal(stripBrandSuffix('A | JoyLab'), 'A');

console.log('SEO title suffix test PASS');
