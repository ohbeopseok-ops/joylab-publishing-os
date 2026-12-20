import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const baseURL = process.env.QA_BASE_URL || 'http://127.0.0.1:4321';
const out = path.join(process.cwd(), 'qa-artifacts', 'responsive-visual-gate-v2');
await fs.mkdir(out, { recursive: true });

const viewports = [
  { name: 'iphone-390', width: 390, height: 844, touch: true },
  { name: 'iphone-430', width: 430, height: 932, touch: true },
  { name: 'ipad-820', width: 820, height: 1180, touch: true },
  { name: 'desktop-1280', width: 1280, height: 800, touch: false },
  { name: 'desktop-1440', width: 1440, height: 900, touch: false }
];

const pages = [
  {
    name: 'home',
    path: '/',
    selectors: ['.home-hero', '.home-pillars', '.home-guide', '.home-archive', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 18, 'iphone-430': 17, 'ipad-820': 12, 'desktop-1280': 19, 'desktop-1440': 18 }
  },
  {
    name: 'about',
    path: '/about',
    selectors: ['.about-v2-hero', '.about-official', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 11.5, 'iphone-430': 10.8, 'ipad-820': 8.5, 'desktop-1280': 9.5, 'desktop-1440': 9 }
  },
  {
    name: 'contact',
    path: '/contact',
    selectors: ['.contact-hero', '.contact-form-card', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 8.5, 'iphone-430': 8, 'ipad-820': 6.5, 'desktop-1280': 7.5, 'desktop-1440': 7 }
  },
  {
    name: 'books',
    path: '/books',
    selectors: ['.books-v2-launch-hero', '.books-v2-launch-hero__cover', '.books-v2-library', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 10.5, 'iphone-430': 9.8, 'ipad-820': 8, 'desktop-1280': 9.5, 'desktop-1440': 9 }
  },
  {
    name: 'articles-index',
    path: '/articles',
    selectors: ['main', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 38, 'iphone-430': 34, 'ipad-820': 16, 'desktop-1280': 19.1, 'desktop-1440': 18 }
  },
  {
    name: 'research-map',
    path: '/research-map',
    selectors: ['.grm-hero', '.grm-overview', '.grm-domain-section', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 14, 'iphone-430': 13, 'ipad-820': 10, 'desktop-1280': 11, 'desktop-1440': 10 }
  },
  {
    name: 'search',
    path: '/search?q=AI',
    selectors: ['.search-hero', '.search-main', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 18, 'iphone-430': 17, 'ipad-820': 13, 'desktop-1280': 16, 'desktop-1440': 15 }
  },
  {
    name: 'research',
    path: '/articles/china-us-treasury-holdings-2026',
    selectors: ['.research-cover', '.research-layout', '.research-v2-content', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 24, 'iphone-430': 23, 'ipad-820': 18, 'desktop-1280': 21, 'desktop-1440': 20 }
  },
  {
    name: 'giant-shoulder-research',
    path: '/articles/semiconductor-giant-shoulder-flow',
    selectors: ['.research-cover', '.research-layout', '.research-v2-content', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 28, 'iphone-430': 27, 'ipad-820': 21, 'desktop-1280': 24, 'desktop-1440': 23 }
  },
  {
    name: 'chatgpt-sponsored-agent',
    path: '/articles/chatgpt-sponsored-agent-advertising',
    selectors: ['.research-cover', '.research-layout', '.research-v2-content', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 28, 'iphone-430': 27, 'ipad-820': 21, 'desktop-1280': 24, 'desktop-1440': 23 }
  },
  {
    name: 'investing-guide',
    path: '/guides/investing',
    selectors: ['.sg-hero', '.sg-main', '.sg-path', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 13, 'iphone-430': 12, 'ipad-820': 9, 'desktop-1280': 11, 'desktop-1440': 10 }
  },
  {
    name: 'ai-component-guide',
    path: '/guides/ai-component-infrastructure',
    selectors: ['.aci-hero', '.aci-main', '.aci-score', '[data-research-map-v3]', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 20, 'iphone-430': 18, 'ipad-820': 12, 'desktop-1280': 13, 'desktop-1440': 12 }
  },
  {
    name: 'ai-productivity-guide',
    path: '/guides/ai-productivity',
    selectors: ['.sg-hero', '.sg-main', '.sg-path', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 17, 'iphone-430': 16, 'ipad-820': 12, 'desktop-1280': 14, 'desktop-1440': 13 }
  },
  {
    name: 'growth-leadership-guide',
    path: '/guides/growth-leadership',
    selectors: ['.sg-hero', '.sg-main', '.sg-path', '#site-footer-v2'],
    maxScreens: { 'iphone-390': 20, 'iphone-430': 19, 'ipad-820': 14, 'desktop-1280': 16, 'desktop-1440': 15 }
  }
];

const failures = [];
const results = [];
const browser = await chromium.launch({ headless: true });

for (const viewport of viewports) {
  for (const item of pages) {
    // A page whose only failed check is noPageErrors gets one more load.
    // Errors that come back on the second load still fail the gate;
    // the first load's errors are kept in the report and printed.
    let earlierErrors = [];
    for (let attempt = 1; attempt <= 2; attempt += 1) {
    const context = await browser.newContext({
      viewport: { width: viewport.width, height: viewport.height },
      deviceScaleFactor: 1
    });
    const page = await context.newPage();
    await page.route('**/__analytics/event', (route) => route.fulfill({ status: 204, body: '' }));

    const errors = [];
    let lastFundingChoicesCorsAt = 0;
    page.on('pageerror', (error) => errors.push(String(error)));
    page.on('console', (msg) => {
      if (msg.type() !== 'error') return;
      const text = msg.text();
      const benignGoogleReportOnlyFrameError =
        text.includes('[Report Only]') &&
        text.includes("Refused to frame 'https://www.google.com/'") &&
        text.includes("frame-ancestors 'self'");
      const benignFundingChoicesCors =
        text.includes('fundingchoicesmessages.google.com') &&
        text.includes('blocked by CORS policy');
      if (benignFundingChoicesCors) {
        lastFundingChoicesCorsAt = Date.now();
        return;
      }
      const benignFundingChoicesFollowup =
        text.includes('Failed to load resource: net::ERR_FAILED') &&
        Date.now() - lastFundingChoicesCorsAt < 2000;
      if (!benignGoogleReportOnlyFrameError && !benignFundingChoicesFollowup) errors.push('console: ' + text);
    });

    const response = await page.goto(baseURL + item.path, { waitUntil: 'networkidle' });
    const status = response?.status() ?? 0;

    await page.evaluate(async () => {
      document.documentElement.style.setProperty('scroll-behavior', 'auto', 'important');
      const step = Math.max(360, Math.floor(window.innerHeight * 0.8));
      for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((resolve) => setTimeout(resolve, 20));
      }
      window.scrollTo(0, 0);
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    });

    await page.waitForFunction(() => [...document.images].every((img) => img.complete), null, { timeout: 5000 }).catch(() => {});

    const metrics = await page.evaluate(({ selectors, height, touch, itemName, viewportWidth }) => {
      const doc = document.documentElement;
      const body = document.body;
      const visible = (el) => {
        if (!el) return false;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && s.opacity !== '0' &&
          s.pointerEvents !== 'none' && r.width > 0 && r.height > 0;
      };

      const selectorMetrics = Object.fromEntries(selectors.map((selector) => {
        const el = document.querySelector(selector);
        if (!el) return [selector, null];
        const r = el.getBoundingClientRect();
        return [selector, {
          width: Math.round(r.width),
          height: Math.round(r.height),
          visible: visible(el)
        }];
      }));

      const criticalSelector = [
        'button',
        'select',
        'textarea',
        'input:not([type="checkbox"]):not([type="radio"]):not([type="hidden"])',
        '.homepage-nav-toggle',
        '.mobile-nav-cta',
        '.site-footer-v2__socials a',
        '.about-official-link',
        '.contact-type-option span',
        '.books-v2-actions a',
        '.home-hero__cta',
        '.sg-card__cta',
        '.growth-hero__cta',
        '.growth-book-feature__actions a'
      ].join(',');

      const criticalTargets = [...document.querySelectorAll(criticalSelector)]
        .filter(visible)
        .map((el) => {
          const r = el.getBoundingClientRect();
          return {
            tag: el.tagName,
            width: Math.round(r.width),
            height: Math.round(r.height),
            text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 50)
          };
        });

      const tinyTargets = touch
        ? criticalTargets.filter((x) => x.width < 44 || x.height < 44)
        : [];

      const footer = document.querySelector('#site-footer-v2');
      const footerRect = footer?.getBoundingClientRect();
      const socialCards = [...document.querySelectorAll('.site-footer-v2__socials a')].filter(visible);
      const socialHeights = socialCards.map((el) => Math.round(el.getBoundingClientRect().height));
      const images = [...document.images].map((img) => ({
        src: img.getAttribute('src') || 'unknown',
        complete: img.complete,
        width: img.naturalWidth
      }));
      const docHeight = Math.max(doc.scrollHeight, body.scrollHeight);

      let articleAboveFold = null;
      if (itemName === 'giant-shoulder-research' && viewportWidth <= 430) {
        const cover = document.querySelector('.research-cover');
        const heroMedia = document.querySelector('.research-hero-media');
        const quote = document.querySelector('.research-quote');
        const layout = document.querySelector('.research-layout');
        const coverRect = cover?.getBoundingClientRect();
        const heroRect = heroMedia?.getBoundingClientRect();
        const quoteRect = quote?.getBoundingClientRect();
        const layoutRect = layout?.getBoundingClientRect();
        articleAboveFold = {
          coverHeight: coverRect ? Math.round(coverRect.height) : null,
          heroHeight: heroRect ? Math.round(heroRect.height) : null,
          quoteHeight: quoteRect ? Math.round(quoteRect.height) : null,
          bodyEntryTop: layoutRect ? Math.round(layoutRect.top + window.scrollY) : null
        };
      }

      let homepageCompact = null;
      if (itemName === 'home' && viewportWidth >= 1280) {
        const guide = document.querySelector('.home-guide');
        const books = document.querySelector('.home-books-v2__grid');
        const latest = document.querySelector('.home-section--latest');
        const guideRect = guide?.getBoundingClientRect();
        const booksRect = books?.getBoundingClientRect();
        // Measure visible latest content, not the outer section border: CSS
        // padding-top creates real whitespace before the first content row.
        const latestContent = latest?.querySelector('.home-latest-row') ?? latest;
        const latestRect = latestContent?.getBoundingClientRect();
        homepageCompact = {
          // Research-only home: ensure Books shelf is absent AND the remaining
          // Guide → Latest rhythm stays as compact as the retired two-gap layout.
          booksAbsent: booksRect == null,
          guideToLatest: guideRect && latestRect ? Math.round(latestRect.top - guideRect.bottom) : null
        };
      }

      return {
        overflow: Math.max(doc.scrollWidth, body.scrollWidth) - window.innerWidth,
        docHeight,
        screenCount: docHeight / height,
        selectorMetrics,
        tinyTargets: tinyTargets.slice(0, 15),
        footerHeight: footerRect ? Math.round(footerRect.height) : null,
        socialMinHeight: socialHeights.length ? Math.min(...socialHeights) : null,
        toggleVisible: visible(document.querySelector('.homepage-nav-toggle')),
        brokenImages: images.filter((img) => !img.complete || img.width === 0).map((img) => img.src),
        homepageCompact,
        articleAboveFold
      };
    }, { selectors: item.selectors, height: viewport.height, touch: viewport.touch, itemName: item.name, viewportWidth: viewport.width });

    const footerBudget = viewport.width <= 430 ? 720 : viewport.width <= 820 ? 680 : 620;
    const expectedToggle = viewport.width <= 640;
    const desktopHomepageCompact = item.name === 'home' && viewport.width >= 1280;
    const checks = {
      httpOk: status >= 200 && status < 400,
      noPageErrors: errors.length === 0,
      noHorizontalOverflow: metrics.overflow <= 1,
      noBrokenImages: metrics.brokenImages.length === 0,
      requiredSectionsPresent: item.selectors.every((selector) => {
        const section = metrics.selectorMetrics[selector];
        return Boolean(section && section.visible && section.width > 0 && section.height > 0);
      }),
      densityWithinContract: metrics.screenCount <= item.maxScreens[viewport.name],
      responsiveNav: metrics.toggleVisible === expectedToggle,
      footerWithinContract: metrics.footerHeight === null || metrics.footerHeight <= footerBudget,
      footerTouchTarget: !viewport.touch || metrics.socialMinHeight === null || metrics.socialMinHeight >= 48,
      criticalTouchTargets: metrics.tinyTargets.length === 0,
      homepageResearchOnly: !desktopHomepageCompact || metrics.homepageCompact?.booksAbsent === true,
      homepageGuideToLatestGap: !desktopHomepageCompact || (
        metrics.homepageCompact?.guideToLatest != null &&
        metrics.homepageCompact.guideToLatest >= 0 &&
        metrics.homepageCompact.guideToLatest <= 48
      ),
      homepageHeroHeight: !desktopHomepageCompact || (
        metrics.selectorMetrics['.home-hero']?.height != null &&
        metrics.selectorMetrics['.home-hero'].height <= 530
      ),
      homepagePillarsHeight: !desktopHomepageCompact || (
        metrics.selectorMetrics['.home-pillars']?.height != null &&
        metrics.selectorMetrics['.home-pillars'].height <= 370
      ),
      homepageGuideHeight: !desktopHomepageCompact || (
        metrics.selectorMetrics['.home-guide']?.height != null &&
        metrics.selectorMetrics['.home-guide'].height <= 380
      ),
      giantShoulderMobileCoverDensity: item.name !== 'giant-shoulder-research' || viewport.width > 430 || (
        metrics.articleAboveFold?.coverHeight != null &&
        metrics.articleAboveFold.coverHeight <= 390
      ),
      giantShoulderMobileHeroDensity: item.name !== 'giant-shoulder-research' || viewport.width > 430 || (
        metrics.articleAboveFold?.heroHeight != null &&
        metrics.articleAboveFold.heroHeight <= 225
      ),
      giantShoulderMobileBodyEntry: item.name !== 'giant-shoulder-research' || viewport.width > 430 || (
        metrics.articleAboveFold?.bodyEntryTop != null &&
        metrics.articleAboveFold.bodyEntryTop <= 820
      )
    };

    const passed = Object.values(checks).every(Boolean);
    const screenshot = path.join(out, item.name + '-' + viewport.name + '.png');
    await page.screenshot({ path: screenshot, fullPage: true });

    const onlyPageErrorsFailed = !passed &&
      Object.entries(checks).every(([name, ok]) => ok || name === 'noPageErrors');
    if (onlyPageErrorsFailed && attempt === 1) {
      earlierErrors = errors.slice();
      await context.close();
      continue;
    }

    const record = { viewport, page: item, status, metrics, errors, earlierErrors, attempts: attempt, checks, passed, screenshot };
    results.push(record);
    if (!passed) failures.push(item.name + '/' + viewport.name);
    await context.close();
    break;
    }
  }
}

await browser.close();
await fs.writeFile(
  path.join(out, 'report.json'),
  JSON.stringify({ generatedAt: new Date().toISOString(), baseURL, results }, null, 2)
);

for (const r of results) {
  const failed = Object.entries(r.checks).filter(([, ok]) => !ok).map(([name]) => name);
  console.log(
    (r.passed ? 'PASS ' : 'FAIL ') +
    r.page.name + '/' + r.viewport.name +
    ' overflow=' + r.metrics.overflow +
    ' screens=' + r.metrics.screenCount.toFixed(2) +
    ' footer=' + r.metrics.footerHeight +
    ' failed=' + failed.join('|') +
    (r.metrics.homepageCompact ? ' compact=' + JSON.stringify(r.metrics.homepageCompact) : '') +
    (r.metrics.articleAboveFold ? ' aboveFold=' + JSON.stringify(r.metrics.articleAboveFold) : '') +
    (r.metrics.tinyTargets.length ? ' tiny=' + JSON.stringify(r.metrics.tinyTargets) : '') +
    (r.attempts > 1 ? ' attempts=' + r.attempts : '')
  );
  for (const text of r.earlierErrors) console.log('  first-load error: ' + text.slice(0, 500));
  if (!r.passed) for (const text of r.errors) console.log('  page error: ' + text.slice(0, 500));
}

if (failures.length) {
  console.error('Responsive Visual Gate V2 failed: ' + failures.join(', '));
  process.exit(1);
}
