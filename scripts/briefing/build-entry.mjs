import { SYMBOLS,dateIn } from './validate-market-input.mjs';
const names={SPY:'미국 대형주 500',QQQ:'나스닥 100',TLT:'미국 장기국채 20년+',SCHD:'미국 배당주'};
const signed=(n,d=2)=>`${n>=0?'+':''}${n.toFixed(d)}`;
const average=values=>values.reduce((a,b)=>a+b,0)/values.length;
const clamp=n=>Math.max(0,Math.min(100,Math.round(n)));
const fmtKst=d=>new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',dateStyle:'short',timeStyle:'short',hour12:false}).format(d);
export const MODEL='JL-BRIEFING-OBSERVATION-V1';

// This is a transparent observation model, not a predictive or order-generation engine.
export function calculateEntry(market,treasury,now) {
  const rows=SYMBOLS.map(symbol=>{
    const closes=market.prices[symbol].map(p=>p.close);
    const price=closes.at(-1), previous=closes.at(-2), change=(price/previous-1)*100, ma200=average(closes), distance=(price/ma200-1)*100;
    return {symbol,name:names[symbol],price:price.toFixed(2),change:`${signed(change)}%`,up:change>=0,ma200:`${signed(distance)}%`,ma200Up:distance>=0,signal:distance>=0?'200일선 위':'200일선 아래',note:`정규장 종가 기준 · 200일 평균 ${ma200.toFixed(2)} USD`};
  });
  const spy=market.prices.SPY.map(p=>p.close);
  const trend=(spy.at(-1)/average(spy)-1)*100;
  const returns=spy.slice(-20).map((p,i)=>Math.log(p/spy[spy.length-21+i]));
  const mean=average(returns),vol=Math.sqrt(returns.reduce((s,r)=>s+(r-mean)**2,0)/(returns.length-1)*252)*100;
  const trendScore=trend<0?1:0,volScore=vol>=25?1:0,ratesScore=treasury.changeBp>=10?1:0;
  const score=trendScore+volScore+ratesScore;
  const regime=score===0?'안정':score===1?'주의':'방어';
  const weekday=new Intl.DateTimeFormat('ko-KR',{weekday:'short',timeZone:'UTC'}).format(new Date(market.session.date+'T12:00:00Z'));
  return {
    id:market.session.date,date:market.session.date.replaceAll('-','.'),weekday,publishedAt:`${fmtKst(now)} 검증`,regime,
    headline:`SPY 200일선 대비 ${signed(trend)}% · 20일 실현변동성 ${vol.toFixed(1)}%`,
    comment:`정규장 종가를 독립 공급자 두 곳에서 대조했습니다. 미국 10년물 국채 수익률은 ${treasury.current.toFixed(2)}%로, 직전 거래일 대비 ${signed(treasury.changeBp,0)}bp입니다. 국면은 JoyLab 관찰 규칙의 분류이며 공식 지표나 매매 신호가 아닙니다.`,
    indicators:[
      {label:'추세 신호',value:`${signed(trend)}% (SPY 200일선 대비)`,strength:clamp(50+trend*2)},
      {label:'변동성',value:`${vol.toFixed(1)}% (20일 연율화 실현변동성)`,strength:clamp(vol*2)},
      {label:'금리 방향',value:`${treasury.current.toFixed(2)}% · ${signed(treasury.changeBp,0)}bp`,strength:clamp(50+treasury.changeBp*2)}
    ],
    etfs:rows,
    notes:[
      `SPY·QQQ·TLT·SCHD 종가는 ${market.session.date} 미국 정규장 기준입니다. 배당 재투자를 포함하지 않은 가격 등락률입니다.`,
      `SPY의 200거래일 종가 평균 대비 괴리율은 ${signed(trend)}%이며, 20거래일 실현변동성은 ${vol.toFixed(1)}%입니다. VIX와 다른 지표입니다.`,
      `JoyLab 관찰 조건 3개 중 ${score}개가 충족되었습니다. ${regime} 분류는 시장 관측을 돕기 위한 자체 규칙이며 투자 결정을 보장하지 않습니다.`
    ],
    evidence:{model:MODEL,marketSession:market.session.date,closeUtc:market.session.closeUtc,verifiedAt:now.toISOString(),verifiedDateKst:dateIn(now,'Asia/Seoul'),providers:market.providers,sourceFetchedAt:market.fetchedAt,treasuryDate:market.session.date,treasury10y:treasury.current,treasuryChangeBp:Number(treasury.changeBp.toFixed(2)),marketPriceBasis:'USD regular-session official close, split adjusted',crossCheck:'200 sessions per ETF; max(USD 0.02, 0.1%)',score}
  };
}
