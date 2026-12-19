export type Regime = '안정' | '주의' | '방어';
export type Signal = '유지' | '점검' | '자제' | '200일선 위' | '200일선 아래';

export interface EtfCheckRow {
  symbol: string;
  name: string;
  price: string;
  change: string;
  up: boolean;
  ma200: string;
  ma200Up: boolean;
  signal: Signal;
  note: string;
}

export interface Indicator {
  label: string;
  value: string;
  strength: number;
}

export interface Briefing {
  id: string;
  date: string;
  weekday: string;
  publishedAt: string;
  regime: Regime;
  headline: string;
  comment: string;
  indicators: Indicator[];
  etfs: EtfCheckRow[];
  notes: string[];
}

export const briefings: Briefing[] = [
  { id: '2026-12-18', date: '2026.12.18', weekday: '목', publishedAt: '오전 07:30 발행', regime: '주의', headline: '기술주 변동성 확대, 현금 비중을 점검할 구간', comment: '나스닥 대형 기술주가 하루 만에 방향을 두 번 바꿀 만큼 흔들렸습니다. 미국 10년물 금리가 4.2% 위로 다시 올라선 점이 부담이라, 새로 사는 것보다 이미 담아 둔 비중을 확인하는 편이 좋습니다.', indicators: [ { label: '추세 신호', value: '혼조', strength: 52 }, { label: '변동성', value: '높음', strength: 74 }, { label: '금리 방향', value: '상승', strength: 66 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '593.82', change: '-0.24%', up: false, ma200: '+8.1%', ma200Up: true, signal: '유지', note: '200일선 위 흐름은 유지. 정기 분할 매수만 이어가세요.', }, { symbol: 'QQQ', name: '나스닥 100', price: '518.40', change: '-1.12%', up: false, ma200: '+9.4%', ma200Up: true, signal: '점검', note: '하루 낙폭이 커졌습니다. 추가 매수는 천천히 나눠서.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '87.95', change: '-0.53%', up: false, ma200: '-2.7%', ma200Up: false, signal: '점검', note: '금리 상승으로 약세. 방어 자산 비중은 그대로 두세요.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.74', change: '+0.18%', up: true, ma200: '+4.6%', ma200Up: true, signal: '유지', note: '생활비 현금 흐름용. 배당락 일정만 확인해 두세요.', }, ], notes: [ '금리가 다시 오르면 성장주가 먼저 흔들립니다. QQQ 비중이 전체의 30%를 넘지 않는지 확인해 보세요.', '주식이 흔들리는 날일수록 매매보다 계좌의 현금 비중을 먼저 보는 것이 안전합니다.', '오늘은 새 종목을 찾기보다 지난달 정한 자산배분 비율이 그대로인지 점검하는 날입니다.', ],
  },
  { id: '2026-12-17', date: '2026.12.17', weekday: '수', publishedAt: '오전 07:30 발행', regime: '주의', headline: '반도체 실적 기대와 금리 부담이 맞서는 장', comment: '기술주가 실적 기대감으로 올랐지만, 장기 금리가 함께 오르며 상승 폭을 반납했습니다. 지수는 아직 안전 구간이지만 하루 변동 폭이 커져 추격 매수는 삼가는 편이 좋습니다.', indicators: [ { label: '추세 신호', value: '상승', strength: 61 }, { label: '변동성', value: '보통', strength: 58 }, { label: '금리 방향', value: '상승', strength: 63 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '595.24', change: '+0.42%', up: true, ma200: '+8.4%', ma200Up: true, signal: '유지', note: '완만한 상승 추세. 정기 분할 매수 리듬을 유지하세요.', }, { symbol: 'QQQ', name: '나스닥 100', price: '524.28', change: '+0.86%', up: true, ma200: '+10.2%', ma200Up: true, signal: '점검', note: '상승 폭이 컸던 날입니다. 몰아서 사지 마세요.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '88.42', change: '+0.31%', up: true, ma200: '-2.1%', ma200Up: false, signal: '유지', note: '금리 4.1% 부근에서 안정. 방어 자산 역할 유지.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.69', change: '+0.24%', up: true, ma200: '+4.2%', ma200Up: true, signal: '유지', note: '배당 수익률 3.5% 수준. 현금 흐름용으로 적절합니다.', }, ], notes: [ '지수가 올라도 내 계좌의 비중이 흐트러졌다면, 오르는 자산을 조금 덜어 균형을 맞추는 것이 원칙입니다.', '리밸런싱은 연 1~2회, 정해진 날짜에 기계적으로 하는 편이 감정에 휘둘리지 않습니다.', '반도체 한 종목의 뉴스로 전체 계획을 바꾸지 마세요.', ],
  },
  { id: '2026-12-16', date: '2026.12.16', weekday: '화', publishedAt: '오전 07:30 발행', regime: '안정', headline: '지수는 200일선 위, 기존 비중 유지가 유효한 구간', comment: '세 대표 지수가 모두 200일 평균선 위에서 움직이고 있고, 변동성도 평소 수준입니다. 무리하게 비중을 늘릴 필요는 없지만, 정해 둔 분할 매수 계획은 그대로 진행해도 좋습니다.', indicators: [ { label: '추세 신호', value: '상승', strength: 72 }, { label: '변동성', value: '낮음', strength: 32 }, { label: '금리 방향', value: '보합', strength: 48 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '592.76', change: '+0.61%', up: true, ma200: '+7.9%', ma200Up: true, signal: '유지', note: '추세·변동성 모두 안정적입니다.', }, { symbol: 'QQQ', name: '나스닥 100', price: '519.82', change: '+0.44%', up: true, ma200: '+9.6%', ma200Up: true, signal: '유지', note: '성장주 흐름 양호. 비중 상한만 지키세요.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '88.15', change: '+0.12%', up: true, ma200: '-2.4%', ma200Up: false, signal: '유지', note: '금리 보합으로 가격 안정. 완충 역할 유지.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.62', change: '+0.31%', up: true, ma200: '+4.0%', ma200Up: true, signal: '유지', note: '꾸준한 배당 흐름. 생활비 계획에 활용하세요.', }, ], notes: [ '안정 구간에서는 계획한 금액을 정한 날짜에 나눠 사는 것이 가장 단순하고 효과적입니다.', '오늘 같은 날일수록 매매를 줄이고 계좌 명세서를 한 번 정리해 보세요.', '채권 비중이 40%보다 많이 줄었다면 다시 채워 넣을 시점입니다.', ],
  },
  { id: '2026-12-15', date: '2026.12.15', weekday: '월', publishedAt: '오전 07:30 발행', regime: '안정', headline: '조용한 출발, 지표는 모두 정상 범위', comment: '주말 사이 특별한 악재 없이 지수가 완만하게 올랐습니다. 세 지표가 모두 정상 범위에 있어 기존 자산배분 비율을 그대로 유지하시면 됩니다.', indicators: [ { label: '추세 신호', value: '상승', strength: 68 }, { label: '변동성', value: '낮음', strength: 29 }, { label: '금리 방향', value: '보합', strength: 45 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '589.18', change: '+0.28%', up: true, ma200: '+7.3%', ma200Up: true, signal: '유지', note: '완만한 우상향. 계획대로 진행하세요.', }, { symbol: 'QQQ', name: '나스닥 100', price: '517.55', change: '+0.35%', up: true, ma200: '+9.1%', ma200Up: true, signal: '유지', note: '변동성 낮음. 특별한 조정 필요 없습니다.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '88.04', change: '-0.08%', up: false, ma200: '-2.6%', ma200Up: false, signal: '유지', note: '보합권. 방어 자산 비중은 유지하세요.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.53', change: '+0.14%', up: true, ma200: '+3.7%', ma200Up: true, signal: '유지', note: '배당 일정 외 특이사항 없습니다.', }, ], notes: [ '지표가 조용한 날은 공부하기 가장 좋은 날입니다. ETF 기초가이드 한 챕터를 읽어 보세요.', '수익률보다 먼저 확인할 것은 "내가 감당할 수 있는 하락 폭"입니다.', '한 달에 한 번은 보유 ETF의 총보수를 확인해 보시길 권합니다.', ],
  },
  { id: '2026-12-12', date: '2026.12.12', weekday: '금', publishedAt: '오전 07:30 발행', regime: '방어', headline: '금리 급등과 기술주 급락, 리스크 관리 우선', comment: '미국 10년물 금리가 하루 만에 큰 폭으로 뛰면서 기술주가 일제히 밀렸습니다. 이런 날은 새로 사는 것보다 이미 담아 둔 위험 자산을 줄이고 현금을 확보하는 쪽이 안전합니다.', indicators: [ { label: '추세 신호', value: '이탈', strength: 84 }, { label: '변동성', value: '매우 높음', strength: 92 }, { label: '금리 방향', value: '급등', strength: 88 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '584.62', change: '-1.84%', up: false, ma200: '+6.2%', ma200Up: true, signal: '자제', note: '200일선 위지만 낙폭 큼. 추격 매수 금지.', }, { symbol: 'QQQ', name: '나스닥 100', price: '509.31', change: '-2.96%', up: false, ma200: '+7.4%', ma200Up: true, signal: '자제', note: '기술주 낙폭 집중. 비중 축소를 검토하세요.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '87.62', change: '-2.21%', up: false, ma200: '-3.4%', ma200Up: false, signal: '점검', note: '주식·채권 동반 약세. 현금 비중을 확보하세요.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.31', change: '-0.92%', up: false, ma200: '+2.1%', ma200Up: true, signal: '점검', note: '낙폭은 상대적으로 작음. 방어 역할 유지.', }, ], notes: [ '급락일에는 화면을 자주 보지 않는 것이 도움이 됩니다. 정해 둔 규칙만 확인하세요.', '현금 비중이 10% 미만이라면 채권·현금을 조금 늘려 두는 편이 좋습니다.', '저점을 맞히려는 시도보다, 다음 분할 매수 날짜를 정해 두는 편이 안전합니다.', ],
  },
  { id: '2026-12-11', date: '2026.12.11', weekday: '목', publishedAt: '오전 07:30 발행', regime: '주의', headline: '연준 발언 앞두고 관망, 비중 점검 구간', comment: '연준 인사 발언을 앞두고 지수가 좁은 범위에서 움직였습니다. 방향이 정해지기 전까지는 현금 비중과 위험 자산 비율을 한 번 점검해 두시길 권합니다.', indicators: [ { label: '추세 신호', value: '혼조', strength: 55 }, { label: '변동성', value: '보통', strength: 57 }, { label: '금리 방향', value: '상승', strength: 62 }, ], etfs: [ { symbol: 'SPY', name: '미국 대형주 500', price: '595.24', change: '+0.11%', up: true, ma200: '+8.3%', ma200Up: true, signal: '유지', note: '좁은 박스권. 관망이 유효합니다.', }, { symbol: 'QQQ', name: '나스닥 100', price: '524.88', change: '-0.06%', up: false, ma200: '+10.6%', ma200Up: true, signal: '점검', note: '발언 결과에 따라 변동 커질 수 있습니다.', }, { symbol: 'TLT', name: '미국 장기국채 20년+', price: '89.60', change: '-0.22%', up: false, ma200: '-1.4%', ma200Up: false, signal: '점검', note: '금리 민감도 높은 구간. 비중 확인 필요.', }, { symbol: 'SCHD', name: '미국 배당주', price: '28.75', change: '+0.09%', up: true, ma200: '+4.4%', ma200Up: true, signal: '유지', note: '변동성 낮아 안정적입니다.', }, ], notes: [ '큰 발표를 앞둔 날은 매매를 미루고 계획만 확인하는 것으로 충분합니다.', '금리와 기술주는 반대 방향으로 움직이는 경우가 많다는 점을 기억해 두세요.', '발표 이후 하루 이틀은 데이터를 지켜본 뒤 판단하시길 권합니다.', ],
  },
];