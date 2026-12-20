import type { CollectionEntry } from 'astro:content';

export const pilotTopics = {
  'ai-power': { label: 'AI 전력', href: '/guides/ai-power', description: '발전부터 냉각까지, 병목과 기업 실적을 연결합니다.' },
  financials: { label: '금융·주주환원', href: '/guides/financials-value-up', description: '자본 여력, 배당과 실제 소각을 함께 봅니다.' },
} as const;

export const pilotTypes = {
  guide: '입문 가이드',
  industry: '산업 분석',
  company: '기업 분석',
  etf: 'ETF 분석',
  compare: '비교 분석',
  checklist: '분기 점검표',
} as const;

type Topic = keyof typeof pilotTopics;
type Kind = keyof typeof pilotTypes;
type Article = CollectionEntry<'articles'>;

const powerSeries = new Set(['AI 전력 투자 가이드', 'AI 전력 기업 분석', 'AI Power Infrastructure']);
const powerFollowups = new Set([
  'ai-data-center-power-to-cash-map',
  'nuclear-smr-gas-power-comparison',
  'grid-ess-backlog-quality',
  'nuclear-supply-chain-uranium-enrichment-epc',
]);
const researchTypes: Record<string, Kind> = {
  pillar: 'guide', company: 'company', compare: 'compare', scenario: 'industry',
  macro: 'industry', explainer: 'industry',
};
const editorialTypes: Record<string, Kind> = {
  'ai-power-next-bottleneck': 'guide',
  'ai-power-value-chain-compare': 'compare',
  'korea-ai-power-companies-compare': 'compare',
  'bess-ups-bbu-data-center': 'compare',
  'nuclear-smr-gas-power-comparison': 'compare',
  'kodex-ai-power-core-equipment': 'etf',
  'bank-roe-cet1-guide': 'guide',
  'total-shareholder-return-buyback-cancellation-guide': 'guide',
  'financials-quarterly-update-checklist': 'checklist',
};

export function classifyPilot(article: Article): { topic: Topic; kind: Kind } | undefined {
  const { id, data } = article;
  const series = data.series ?? '';
  const topic: Topic | undefined = data.investmentIndustries.includes('financials-value-up')
    ? 'financials'
    : powerSeries.has(series) || powerFollowups.has(id) ? 'ai-power' : undefined;
  if (!topic) return;
  const kind = editorialTypes[id]
    ?? researchTypes[data.investmentResearchType ?? '']
    ?? (series === 'AI 전력 기업 분석' ? 'company' : 'industry');
  return { topic, kind };
}

const dateFormatter = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium' });
export const archiveDate = (date: Date) => dateFormatter.format(date);

export function pilotLatest(articles: Article[], topic: Topic) {
  const timestamp = (item: Article) => Math.max(+item.data.publishedAt, +(item.data.updatedAt ?? item.data.publishedAt));
  return articles.filter((a) => classifyPilot(a)?.topic === topic)
    .sort((a, b) => timestamp(b) - timestamp(a) || +b.data.publishedAt - +a.data.publishedAt || a.id.localeCompare(b.id))[0];
}
