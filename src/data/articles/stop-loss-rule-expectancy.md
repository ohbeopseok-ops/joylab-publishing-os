---
title: "손절 규칙은 언제 손실을 줄이고, 언제 수익을 깎을까?"
description: "50% 손실은 100%가 올라야 회복됩니다. 손절이 필요한 이유와, 추세가 없을 때 손절이 기대수익을 낮추는 조건을 계산과 연구로 정리했습니다."
category: "투자·경제"
tags: [손절매, 추적손절, 기대값, 손실회피, 투자원칙]
publishedAt: 2027-01-02
author: "JoyLab"
contentType: "concept-explainer"
draft: false
investmentTheses: ["macro-liquidity"]
seoTitle: "손절매는 언제 효과가 있을까｜손실 회복률과 기대값"
readingTime: "약 5분"
sourceList:
  - label: "Kaminski & Lo, When Do Stop-Loss Rules Stop Losses? (2014)"
    url: "https://dspace.mit.edu/bitstream/handle/1721.1/114876/Lo_When%20Do%20Stop-Loss.pdf"
  - label: "Odlyzko, Isaac Newton and the perils of the financial South Sea"
    url: "https://physicstoday.aip.org/features/isaac-newton-and-the-perils-of-the-financial-south-sea"
  - label: "Tversky & Kahneman, Advances in Prospect Theory (1992)"
    url: "https://psych.fullerton.edu/mbirnbaum/psych466/articles/Tversky_Kahneman_JRU_92.pdf"
  - label: "NPR, S&P 500 closes at all-time high (2013-03-28)"
    url: "https://www.npr.org/sections/thetwo-way/2013/03/28/175610809/1-569-s-p-closes-at-all-time-high-rising-above-oct-2007-mark"
contentQuestion: "손절 규칙은 어떤 조건에서 손실을 줄이고, 어떤 조건에서 기대수익을 낮추는가?"
heroImage: "/images/research/stop-loss-rule-expectancy-hero.webp"
heroAlt: "50% 손실 뒤에는 100%가 올라야 본전이라는 손실과 회복률 막대그래프"
ogImage: "/images/research/stop-loss-rule-expectancy-hero.webp"
riskFactors:
  - "추세가 없거나 하락 뒤 반등이 잦은 대상에서는 손절이 성과를 낮출 수 있음"
  - "거래비용, 세금, 가격 급변을 넣으면 기대값이 달라질 수 있음"
trust:
  author: "JoyLab"
  authorPerspective: "개인 투자 규칙을 기록으로 점검하는 관점"
  humanReviewed: false
  researchedAt: "2027-01-02"
  methodology:
    - "손실 회복 수익률과 기대값 예시는 산식으로 직접 계산"
    - "공개된 논문, 해설, 보도에서 수치와 조건을 대조"
  primarySources:
    - id: kaminski-lo
      title: "When Do Stop-Loss Rules Stop Losses?"
      publisher: "MIT DSpace"
      url: "https://dspace.mit.edu/bitstream/handle/1721.1/114876/Lo_When%20Do%20Stop-Loss.pdf"
      accessedAt: "2027-01-02"
      supports: ["손절이-기대수익을-낮추는-조건"]
    - id: odlyzko
      title: "Isaac Newton and the perils of the financial South Sea"
      publisher: "Physics Today"
      url: "https://physicstoday.aip.org/features/isaac-newton-and-the-perils-of-the-financial-south-sea"
      accessedAt: "2027-01-02"
      supports: ["알면서도-못-파는-이유"]
    - id: tk1992
      title: "Advances in Prospect Theory: Cumulative Representation of Uncertainty"
      publisher: "Journal of Risk and Uncertainty"
      url: "https://psych.fullerton.edu/mbirnbaum/psych466/articles/Tversky_Kahneman_JRU_92.pdf"
      accessedAt: "2027-01-02"
      supports: ["알면서도-못-파는-이유"]
    - id: npr2013
      title: "S&P 500 closes at all-time high"
      publisher: "NPR"
      url: "https://www.npr.org/sections/thetwo-way/2013/03/28/175610809/1-569-s-p-closes-at-all-time-high-rising-above-oct-2007-mark"
      accessedAt: "2027-01-02"
      supports: ["손실이-커질수록-회복은-더-빨리-멀어집니다"]
    - id: sec-stop-order
      title: "Stop Order"
      publisher: "U.S. Securities and Exchange Commission"
      url: "https://www.sec.gov/answers/stopord.htm"
      accessedAt: "2027-01-02"
      supports: ["그래서-규칙은-기록으로-검증합니다"]
    - id: sec-trailing-stop
      title: "Stop, Stop-Limit, and Trailing Stop Orders"
      publisher: "U.S. Securities and Exchange Commission"
      url: "https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15"
      accessedAt: "2027-01-02"
      supports: ["그래서-규칙은-기록으로-검증합니다"]
  originalValue:
    - kind: calculation
      sectionId: "손실이-커질수록-회복은-더-빨리-멀어집니다"
      description: "손실률별 회복 필요 수익률 표"
    - kind: checklist
      sectionId: "그래서-규칙은-기록으로-검증합니다"
      description: "기대값 산식과 30회 기록 점검"
  counterEvidenceSections: ["손절이-기대수익을-낮추는-조건", "이-판단이-틀릴-조건"]
  conclusionSection: "이-판단이-틀릴-조건"
---

100만 원이 50만 원이 됐습니다. 다시 100만 원이 되려면 50%가 아니라 100%가 올라야 합니다.

손실과 회복은 대칭이 아닙니다. 그래서 손절 규칙이 필요해 보입니다. 다만 손절이 언제나 유리한 것은 아닙니다.

▶ 46초 요약 영상: https://youtube.com/shorts/4TRE0Mxc0P8

## 손실이 커질수록 회복은 더 빨리 멀어집니다

필요 수익률은 `1 ÷ (1 − 손실률) − 1`입니다.

| 손실률 | 본전까지 필요한 수익률 |
|---:|---:|
| −10% | +11.1% |
| −20% | +25.0% |
| −30% | +42.9% |
| −50% | +100% |
| −80% | +400% |

지수에서도 같은 산수가 적용됐습니다. S&P 500은 2007년 10월 9일 고점에서 2009년 3월 9일 저점까지 56.8% 내렸습니다. 이 낙폭을 되돌리려면 약 131%가 올라야 했고, 종가가 2007년 고점을 다시 넘은 날은 [2013년 3월 28일](https://www.npr.org/sections/thetwo-way/2013/03/28/175610809/1-569-s-p-closes-at-all-time-high-rising-above-oct-2007-mark)이었습니다.

## 알면서도 못 파는 이유

[Tversky와 Kahneman의 1992년 실험](https://psych.fullerton.edu/mbirnbaum/psych466/articles/Tversky_Kahneman_JRU_92.pdf)에서 손실회피 계수의 중앙값은 2.25였습니다. 같은 크기라면 손실을 이익보다 두 배 넘게 무겁게 받아들였다는 뜻입니다. 모든 사람이 정확히 2.25배라는 뜻은 아닙니다.

뉴턴도 비슷한 함정을 지났습니다. [역사학자 Odlyzko의 복원](https://physicstoday.aip.org/features/isaac-newton-and-the-perils-of-the-financial-south-sea)에 따르면 뉴턴은 1720년 4월 남해회사 주식을 팔아 이익을 냈고, 6월에 훨씬 높은 가격에 거의 전 재산을 다시 넣었습니다. 그해 10월 주가는 고점의 4분의 1에도 못 미쳤습니다.

## 손절이 기대수익을 낮추는 조건

[Kaminski와 Lo](https://dspace.mit.edu/bitstream/handle/1721.1/114876/Lo_When%20Do%20Stop-Loss.pdf)는 수익률이 서로 독립이고 같은 분포를 따른다면(추세가 없다면), 손절 규칙은 항상 기대수익을 낮춘다는 결과를 냈습니다. 손절 신호에 다음 가격에 대한 정보가 없는데, 위험자산에서 빠져 있는 동안의 위험 프리미엄만 놓치기 때문입니다.

반대로 하락이 이어지는 성질(모멘텀)이 충분히 강하면 손절이 가치를 더할 수 있었습니다. 같은 논문의 선물 데이터(1993~2011년) 검증에서도 일부 손절 규칙은 긴 주기에서 기대수익을 높이고 변동성을 낮췄습니다. 주식과 국채 선물 사이의 배분 실험이므로 개별 종목에 그대로 옮길 수는 없습니다.

## 그래서 규칙은 기록으로 검증합니다

손절은 손실의 폭을 제한하는 장치입니다. 추적손절은 주가가 오를 때 기준선을 함께 올려 이익의 일부를 지키는 장치입니다. 미국 증권거래위원회(SEC) 안내에 따르면 [손절 주문은 정한 가격에 닿는 순간 시장가 주문으로 바뀝니다](https://www.sec.gov/answers/stopord.htm). 그래서 [정한 가격이 체결 가격을 보장하지는 않고, 추적손절은 짧은 출렁임에도 실행될 수 있습니다](https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15). 둘 다 수익을 보장하는 장치가 아닙니다.

내 규칙이 맞는지는 기대값으로 봅니다.

`기대값 = 승률 × 평균이익 − 패률 × 평균손실`

가상의 예입니다. 승률 40%, 평균이익 15%, 평균손실 7%라면 한 번당 +1.8%입니다. 승률과 이익이 같아도 평균손실이 14%로 늘면 −2.4%가 됩니다. 수수료와 세금은 빠진 계산입니다.

기록표는 거래 한 번에 한 줄이면 됩니다. 산 이유, 미리 정한 손절 기준, 실제로 판 가격, 손익률을 적습니다. 기준을 지키지 못한 거래는 지우지 말고 그대로 표시합니다. 그래야 규칙이 문제였는지, 규칙을 안 지킨 것이 문제였는지를 나눠 볼 수 있습니다. 거래 방식이 바뀌면 이전 기록과 섞지 말고 따로 셉니다.

30번을 기록하면 내 기대값이 어느 쪽인지 가늠하기 시작할 수 있습니다. 확정하기에는 적은 표본입니다. 숫자가 바뀌면 판단도 다시 확인합니다.

## 이 판단이 틀릴 조건

- 내가 거래하는 대상에 추세가 거의 없거나, 하락 뒤 반등이 잦다면 손절은 성과를 깎을 수 있습니다.
- 거래비용, 세금, 가격 급변을 넣으면 계산상 양(+)이던 기대값이 음(−)이 될 수 있습니다.

다시 볼 지표는 네 가지입니다. 승률, 평균이익, 평균손실, 손절 뒤 20거래일 안의 반등 비율입니다. 손절선을 고르기 전에, 이 네 칸을 적을 표부터 준비하세요.

## 함께 읽기

매수 전에 보는 기준은 [외국인 수급 보는 법](/articles/foreign-investor-flow)과 [복리기업은 어떻게 만들어지는가](/articles/compounder-roic-reinvestment-moat)에서 이어집니다. 전체 글 목록은 [투자 가이드](/guides/investing)에 있습니다.

---

근거 수준: 🟢 손실 회복 산식, S&P 500 낙폭, 추세 없는 가정의 이론 결과 / 🟡 손실회피 계수(실험 추정치), 뉴턴의 매매(사료 복원) / ⚠️ 30회 기록(통계적 증명이 아닌 점검 기준)

확인일 2027-01-02. 이 글은 개인 기록과 일반 정보이며 투자 권유가 아닙니다.
