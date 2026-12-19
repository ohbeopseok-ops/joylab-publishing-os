export interface EtfProfile {
  ticker: string;
  name: string;
  tag: string;
  oneLiner: string;
  expense: string;
  dividend: string;
  volatility: string;
  listed: string;
  size: string;
  what: string;
  holds: string[];
  fit: string[];
  caution: string;
}

export const etfProfiles: EtfProfile[] = [
  {
    ticker: 'SPY',
    name: 'SPDR S&P 500 ETF Trust',
    tag: '미국 대형주 500',
    oneLiner: '미국을 대표하는 우량기업 500곳에 한 번에 투자하는 ETF',
    expense: '0.0945%',
    dividend: '약 1.2%',
    volatility: '보통',
    listed: '1993년',
    size: '약 6,300억 달러',
    what:
      '미국 증시에 상장된 우량기업 500곳을 담은 ETF입니다. 한 종목을 고르지 않아도 미국 경제 전체에 나눠 투자하는 효과가 있어, 처음 ETF를 시작하는 분들이 가장 먼저 살펴보는 기본 상품입니다.',
    holds: [
      '애플·마이크로소프트 같은 대형 기술 기업',
      'JP모건·비자 같은 금융·결제 기업',
      '존슨앤드존슨 같은 헬스케어 기업',
    ],
    fit: [
      '미국 시장 전체에 넓게 분산 투자하고 싶은 분',
      '어떤 종목을 고를지 아직 자신이 없는 분',
    ],
    caution:
      '기술주 비중이 30%를 넘습니다. 기술주가 조정을 받는 시기에는 이 ETF도 함께 흔들릴 수 있습니다.',
  },
  {
    ticker: 'QQQ',
    name: 'Invesco QQQ Trust',
    tag: '나스닥 100 · 기술 성장주',
    oneLiner: '미국 나스닥 대형 기술주 100곳에 투자하는 성장형 ETF',
    expense: '0.20%',
    dividend: '약 0.6%',
    volatility: '높음',
    listed: '1999년',
    size: '약 3,200억 달러',
    what:
      '나스닥에 상장된 대형 기술·성장 기업 100곳을 담습니다. 지난 20년 동안 미국 성장을 이끈 기업들이 모여 있어 장기 수익률은 높았지만, 그만큼 오르내림도 큰 상품입니다.',
    holds: [
      '엔비디아·마이크로소프트·애플 등 반도체·소프트웨어 기업',
      '아마존·알파벳 같은 플랫폼 기업',
      '테슬라·브로드컴 등 성장 산업 대표 기업',
    ],
    fit: [
      '10년 이상 길게 보며 성장에 투자하고 싶은 분',
      '중간에 -30% 하락이 와도 계획을 지킬 수 있는 분',
    ],
    caution:
      '하루에 2~3%씩 움직이는 일이 흔합니다. 생활비가 필요한 자산이라면 전체의 30%를 넘기지 않도록 권합니다.',
  },
  {
    ticker: 'TLT',
    name: 'iShares 20+ Year Treasury Bond ETF',
    tag: '미국 장기국채 20년 이상',
    oneLiner: '만기 20년 이상 미국 국채에 투자해 금리 흐름을 담는 ETF',
    expense: '0.15%',
    dividend: '약 4.0%',
    volatility: '높음 (금리에 민감)',
    listed: '2002년',
    size: '약 500억 달러',
    what:
      '미국 정부가 발행한 장기 국채 중 만기 20년이 넘는 채권을 담습니다. 주식이 흔들릴 때 완충 역할을 하고, 금리가 내려가면 가격이 오르는 성질이 있어 포트폴리오의 균형을 잡아 줍니다.',
    holds: [
      '미국 정부가 원금과 이자를 보장하는 20년 이상 국채',
      '금리가 내려가면 채권 가격이 올라가는 구조',
      '주식과 반대 방향으로 움직이는 경우가 많은 자산',
    ],
    fit: [
      '주식 하락을 완충할 방어 자산이 필요한 분',
      '금리 방향을 참고해 자산을 나누고 싶은 분',
    ],
    caution:
      '금리가 오르는 구간에서는 주식보다 더 크게 떨어질 수 있습니다. 짧게 사고파는 용도로는 적합하지 않습니다.',
  },
];

export const compareRows = [
  { ticker: 'SPY', target: '미국 대형주 전체', expense: '0.0945%', dividend: '1.2%', risk: '보통', role: '핵심 성장 자산' },
  { ticker: 'QQQ', target: '나스닥 기술주 100', expense: '0.20%', dividend: '0.6%', risk: '높음', role: '추가 성장 자산' },
  { ticker: 'TLT', target: '미국 장기국채 20년+', expense: '0.15%', dividend: '4.0%', risk: '높음(금리)', role: '방어·완충 자산' },
];

export const principles = [
  {
    no: '01',
    icon: 'ri-wallet-3-line',
    title: '지킬 돈과 굴릴 돈을 먼저 나눕니다',
    desc:
      '3년 안에 써야 할 생활비는 예금·현금으로 따로 두고, 그 외 여유 자금만 ETF로 운용합니다. 시장이 흔들려도 생활이 흔들리지 않게 하는 첫 단계입니다.',
  },
  {
    no: '02',
    icon: 'ri-layout-grid-line',
    title: '한 종목이 아니라 자산 종류로 나눕니다',
    desc:
      '주식·채권·현금처럼 성격이 다른 자산을 섞으면 한쪽이 떨어질 때 다른 쪽이 버텨 줍니다. 종목을 많이 담는 것보다 자산을 나누는 것이 훨씬 중요합니다.',
  },
  {
    no: '03',
    icon: 'ri-equalizer-line',
    title: '비중은 숫자로 정하고, 감정으로 바꾸지 않습니다',
    desc:
      '매수 전에 "주식 50%, 채권 40%, 현금 10%"처럼 비율을 종이에 적어 둡니다. 뉴스가 좋아도 나빠도 이 숫자를 그날의 기분으로 고치지 않는 것이 원칙입니다.',
  },
  {
    no: '04',
    icon: 'ri-calendar-check-line',
    title: '한 번에 사지 않고 날짜를 나눠 담습니다',
    desc:
      '매월 정해진 날에 같은 금액을 나눠 사면, 비싼 날과 싼 날의 평균 가격으로 담게 됩니다. 고점을 피하려 애쓰지 않아도 되는 가장 단순한 방법입니다.',
  },
  {
    no: '05',
    icon: 'ri-refresh-line',
    title: '1년에 1~2번, 정해진 날에 다시 맞춥니다',
    desc:
      '오르는 자산은 조금 덜어내고 줄어든 자산은 채워 원래 비율로 되돌립니다. 리밸런싱은 연말이나 생일처럼 기억하기 쉬운 날에 기계적으로 하시면 됩니다.',
  },
];

export const allocationModels = [
  {
    name: '안정형',
    forWho: '은퇴 후 생활비가 필요한 분',
    stock: 30,
    bond: 50,
    cash: 20,
    drawdown: '약 -10%',
    note: '생활비 인출을 우선하고, 주식 비중은 낮게 유지합니다.',
  },
  {
    name: '균형형',
    forWho: '은퇴를 5~10년 앞둔 분',
    stock: 50,
    bond: 40,
    cash: 10,
    drawdown: '약 -15%',
    note: '성장과 방어를 함께 가져가는 가장 일반적인 비율입니다.',
  },
  {
    name: '성장형',
    forWho: '은퇴가 10년 이상 남은 분',
    stock: 70,
    bond: 25,
    cash: 5,
    drawdown: '약 -25%',
    note: '기간이 길어 하락을 기다릴 여유가 있을 때 선택합니다.',
  },
];

export const rebalanceSteps = [
  { no: '01', title: '기준일을 정합니다', desc: '연말이나 생일처럼 해마다 기억하기 쉬운 날을 정합니다.' },
  { no: '02', title: '현재 비중을 계산합니다', desc: '계좌의 자산별 평가금액을 더해 비율을 확인합니다.' },
  { no: '03', title: '5%p 이상 벌어졌을 때만 조정합니다', desc: '작은 차이는 그냥 두어도 됩니다. 매매 수수료와 세금을 아끼는 편이 낫습니다.' },
];

export const startChecklist = [
  '3년 안에 써야 할 생활비를 ETF 계좌와 분리했다',
  '내가 감당할 수 있는 최대 하락 폭을 종이에 적어 두었다',
  '목표 비중(주식·채권·현금)을 숫자로 정했다',
  '매월 나눠 살 금액과 날짜를 정했다',
  '리밸런싱할 날짜를 1년에 1~2번 정했다',
];