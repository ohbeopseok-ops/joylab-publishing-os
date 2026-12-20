---
title: "SDV와 자율주행, 자동차 구독 매출은 어디에서 확인할까"
description: "OTA 업데이트와 유료 구독을 구분하고, 유료 전환율·ARPU·이연수익·개발비가 자동차 소프트웨어 사업을 어떻게 보여주는지 살펴봅니다."
cardTitle: "SDV와 자율주행, 자동차 구독 매출은 어디에서 확인할까"
cardDescription: "OTA 업데이트와 유료 구독을 구분하고, 유료 전환율·ARPU·이연수익·개발비가 자동차 소프트웨어 사업을 어떻게 보여주는지 살펴봅니다."
category: "투자·경제"
tags: ["SDV","OTA","자율주행","자동차 구독","Physical AI"]
publishedAt: "2026-12-20"
author: "JoyLab Research"
featured: false
draft: false
seoTitle: "SDV와 자율주행, 자동차 구독 매출은 어디에서 확인할까"
canonical: "https://aijoylab.kr/articles/sdv-autonomy-software-subscription-economics"
heroImage: "/images/research/sdv-autonomy-software-subscription-economics-hero.webp"
heroAlt: "자동차와 소프트웨어 패널 사이에 차량 인도·기능 제공·유료 구독을 상징하는 노드를 배치한 일러스트"
heroCaption: "차량 기능이 제공되는 시점과 구독료가 매출로 잡히는 시점은 다를 수 있습니다."
ogImage: "/images/research/sdv-autonomy-software-subscription-economics-hero.webp"
series: "자동차·로봇 투자 리서치"
readingTime: "약 4분"
contentType: "industry-trend"
contentQuestion: "차량의 소프트웨어 기능이 실제 반복 매출로 이어지는지 어떻게 확인하나요?"
timeSensitive: true
investmentResearchType: "explainer"
investmentIndustries: ["mobility-robotics"]
investmentTheses: ["physical-ai"]
investmentValueChains: ["SDV","OTA"]
investmentKpis: ["SW 매출","유료 전환율","ARPU","개발비"]
trust:
  author: "JoyLab Research"
  authorPerspective: "기술 발표와 공개 재무·운영 증거를 구분하는 산업 리서치"
  humanReviewed: false
  researchedAt: "2026-12-20"
  methodology: ["제미나이 편집 기획을 바탕으로 공식 공시·기준·기술 자료를 대조했습니다.","한 회사나 제품 사례를 업계 전체로 일반화하지 않았습니다."]
  primarySources: [{"id":"source-1","title":"IFRS 15 고객과의 계약에서 생기는 수익","publisher":"IFRS Foundation","url":"https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/","supports":["evidence-1"],"accessedAt":"2026-12-20"},{"id":"source-2","title":"IFRS IAS 38","publisher":"IFRS Foundation","url":"https://www.ifrs.org/issued-standards/list-of-standards/ias-38-intangible-assets/","supports":["evidence-2"],"accessedAt":"2026-12-20"},{"id":"source-3","title":"테슬라 구독 안내","publisher":"Tesla","url":"https://www.tesla.com/support/full-self-driving-subscriptions","supports":["evidence-3"],"accessedAt":"2026-12-20"},{"id":"source-4","title":"Tesla 2025 Form 10-K","publisher":"Tesla / SEC","url":"https://www.sec.gov/Archives/edgar/data/1318605/000162828026003952/tsla-20251231.htm","supports":["evidence-3"],"accessedAt":"2026-12-20"},{"id":"source-5","title":"Tesla 2026년 3분기 Form 10-Q","publisher":"Tesla / SEC","url":"https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm","supports":["evidence-3"],"accessedAt":"2026-12-20"}]
  originalValue: [{"kind":"checklist","sectionId":"evidence-2","description":"공시와 운영 자료에서 확인할 지표와 한계를 비교했습니다."}]
  counterEvidenceSections: ["evidence-3"]
  conclusionSection: "conclusion"
  updateLog: [{"date":"2026-12-20","change":"자동차·로봇 투자 리서치 후속편 발행."}]
---

<span id="opening"></span>

차에 소프트웨어가 들어갔다고 매달 돈이 들어오는 것은 아닙니다. SDV는 소프트웨어로 기능을 구현하거나 개선하는 차량을 가리키는 말입니다. OTA는 무선으로 업데이트를 배포하는 방법이고, 구독은 고객이 계속 비용을 내는 계약 형태입니다. 셋을 분리해야 사업성을 볼 수 있습니다.

<span id="evidence-1"></span>

## 일회성 옵션과 반복 매출을 나눈다

| 같은 차량에서 생기는 매출 | 확인할 점 |
| --- | --- |
| 차량에 포함된 기본 기능 | 차량 판매 가격에 묶였는지, 별도 이행 의무가 있는지 |
| 한 번 결제하는 옵션 | 결제액 전부가 즉시 매출인지, 기능 제공에 따라 인식되는지 |
| 월·연 구독 | 유료 가입자 수와 갱신, 해지, 직접 운영비를 확인할 수 있는지 |

선불로 현금이 들어와도 아직 제공하지 않은 의무에 해당하는 금액은 이연될 수 있습니다. 반대로 업데이트 자체가 무료면 유료 구독 매출로 볼 수 없습니다. 인식 시점은 계약과 이행 내용에 따라 달라집니다. [IFRS 15 고객과의 계약에서 생기는 수익](https://www.ifrs.org/issued-standards/list-of-standards/ifrs-15-revenue-from-contracts-with-customers/)

<span id="evidence-2"></span>

## 공시에서 확인할 네 가지 숫자

1. <strong>소프트웨어·서비스 매출 비중:</strong> 금융·정비·충전이 한 사업부에 섞여 있다면 해당 매출 전체를 소프트웨어로 세지 않습니다.
2. <strong>유료 전환율과 유지율:</strong> 체험을 끝낸 고객 중 유료가 된 비율과, 기존 유료 고객이 남은 비율은 다른 지표입니다. 분모와 관찰 기간을 적습니다.
3. <strong>가입자당 평균 매출(ARPU):</strong> 유료 가입자 기준인지 활성 차량 기준인지, 할인과 환불을 반영했는지 먼저 봅니다. 판매가에 누적 출고량을 곱해 구독 매출을 계산하지 않습니다.
4. <strong>개발비 자산화:</strong> 당기 비용과 자산으로 쌓인 개발비, 이후 상각·손상을 같이 봅니다. IFRS에서 연구비는 비용이며, 개발비는 요건 충족 시 자산으로 인식됩니다. 미국 공시와 비교할 때는 적용 회계 기준과 정책 차이를 먼저 확인하세요. [IFRS IAS 38](https://www.ifrs.org/issued-standards/list-of-standards/ias-38-intangible-assets/)

<span id="evidence-3"></span>

## 사례: 테슬라의 구독 상품과 공시는 같은 숫자가 아니다

테슬라는 공식 지원 페이지에서 FSD (Supervised) 구독 방법을 안내합니다. 이름대로 감독형 기능이며, 이를 무인 운행 허가나 로보택시 유료 운송과 같다고 볼 수 없습니다. 2025년 Form 10-K의 자동차 관련 이연수익 설명에는 FSD 기능 이용뿐 아니라 인터넷 연결, 일부 슈퍼차징 프로그램, OTA 업데이트 등이 함께 포함됩니다. 그 합계를 FSD 구독 매출이나 유료 전환율로 바꿔 읽으면 안 됩니다. [테슬라 구독 안내](https://www.tesla.com/support/full-self-driving-subscriptions) · [Tesla 2025 Form 10-K](https://www.sec.gov/Archives/edgar/data/1318605/000162828026003952/tsla-20251231.htm)

[Tesla 2026년 3분기 Form 10-Q](https://www.sec.gov/Archives/edgar/data/1318605/000162828026066775/tsla-20260930.htm)에서도 여러 이행 의무를 합산해 2026년 9월 말 40.8억 달러를 공시했습니다(2025년 말 38.7억 달러). 이는 결산일의 이연수익 잔액이며, FSD 구독만의 매출도 분기 매출도 아닙니다.

반복 매출이 실제 이익의 완충재인지 판단하려면 유지율과 서비스 운영비까지 봐야 합니다. 그 숫자가 분리되지 않는다면 결론은 ‘구독 상품은 확인, 사업부 수익성은 확인 못 함’입니다.

<span id="conclusion"></span>

## 다음 실적에서 확인할 한 가지

기능 제공과 과금은 별개입니다. 유료 전환과 운영비가 독립적으로 보이기 전에는 반복 이익을 단정하지 않습니다.

[투자 리서치 허브에서 자동차·로봇 보기](/guides/investing#gap-mobility-robotics)

## 자동차·로봇 투자 리서치 시리즈

1. [자동차에서 Physical AI로 넘어가는 투자 지도](/articles/physical-ai-mobility-robotics-investment-map)
2. [전기차와 배터리, 물량보다 마진을 읽는 4가지 기준](/articles/ev-battery-margin-investment-checklist)
3. SDV와 자율주행, 자동차 구독 매출은 어디에서 확인할까 (현재 글)
4. [휴머노이드보다 먼저 보는 산업용 로봇·액추에이터 병목](/articles/industrial-robot-actuator-gearbox-bottlenecks)
5. [로봇·자율주행 테마의 5가지 오해와 양산 리스크](/articles/robotics-autonomy-commercialization-risk-checklist)

*이 글은 공개 자료를 읽기 위한 산업 리서치이며, 특정 종목 매매나 목표주가를 제시하지 않습니다.*
