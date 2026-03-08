function buildSignals() {
  const bars = [...microBars, currentBar].filter(Boolean);
  if (bars.length < 40) return null;

  const closes = bars.map(bar => bar.close);
  const last = closes.at(-1);
  const momentum5 = sma(closes, 5);
  const momentum20 = sma(closes, 20);
  const momentum = (momentum5 !== null && momentum20 !== null) ? momentum5 - momentum20 : null;
  const trend15 = sma(closes, 15);
  const trend40 = sma(closes, 40);
  const trend60 = sma(closes, 60);
  const ema9 = ema(closes, 9);
  const ema21 = ema(closes, 21);
  const ema34 = ema(closes, 34);
  const emaSpread = (ema9 !== null && ema21 !== null) ? ema9 - ema21 : null;
  const r = rsi(closes);
  const rPrev = rsi(closes.slice(0, -1));
  const rSlope = (r !== null && rPrev !== null) ? r - rPrev : null;

  const recent20 = bars.slice(-20);
  const totalPV = recent20.reduce((sum, bar) => sum + (bar.pv || 0), 0);
  const totalVol = recent20.reduce((sum, bar) => sum + (bar.volume || 0), 0);
  const vwap = totalVol > 0 ? totalPV / totalVol : null;
  const vwapBias = (vwap !== null && Number.isFinite(last)) ? last - vwap : null;

  const buy10 = bars.slice(-10).reduce((sum, bar) => sum + bar.buyVol, 0);
  const sell10 = bars.slice(-10).reduce((sum, bar) => sum + bar.sellVol, 0);
  const buy30 = bars.slice(-30).reduce((sum, bar) => sum + bar.buyVol, 0);
  const sell30 = bars.slice(-30).reduce((sum, bar) => sum + bar.sellVol, 0);
  const pressure10 = buy10 - sell10;
  const pressure30 = buy30 - sell30;

  const ret10 = closes.length > 10 ? ((last / closes[closes.length - 11]) - 1) * 100 : null;
  const ret30 = closes.length > 30 ? ((last / closes[closes.length - 31]) - 1) * 100 : null;
  const ret60 = closes.length > 60 ? ((last / closes[closes.length - 61]) - 1) * 100 : null;

  const recent5Vol = bars.slice(-5).reduce((sum, bar) => sum + bar.volume, 0);
  const prev20VolAvg = bars.length >= 25
    ? [bars.slice(-25, -20), bars.slice(-20, -15), bars.slice(-15, -10), bars.slice(-10, -5)]
        .map(chunk => chunk.reduce((sum, bar) => sum + bar.volume, 0))
        .reduce((a, b) => a + b, 0) / 4
    : null;
  const volRatio = (prev20VolAvg && prev20VolAvg > 0) ? recent5Vol / prev20VolAvg : null;

  function scoreModel(mode) {
    let bull = 0;
    let bear = 0;
    const reasons = [];
    const add = (side, text, weight, cls) => {
      if (weight === undefined) weight = 1;
      if (cls === undefined) cls = side === 'bull' ? 'good' : 'bad';
      if (side === 'bull') bull += weight;
      else bear += weight;
      reasons.push({ text, cls, weight });
    };
    const note = (text) => reasons.push({ text, cls: 'warn', weight: 0 });

    if (mode === 'micro') {
      if (momentum !== null && momentum > 0) add('bull', 'Momentum + (' + fmt(momentum, 2) + ')', momentum > 8 ? 2 : 1);
      if (momentum !== null && momentum < 0) add('bear', 'Momentum - (' + fmt(momentum, 2) + ')', momentum < -8 ? 2 : 1);
      if (r !== null && r > 56) add('bull', 'RSI ' + fmt(r, 1) + ' > 56', r > 63 ? 2 : 1);
      if (r !== null && r < 44) add('bear', 'RSI ' + fmt(r, 1) + ' < 44', r < 37 ? 2 : 1);
      if (rSlope !== null && rSlope > 0.5) add('bull', 'RSI rising (' + fmt(rSlope, 1) + ')');
      if (rSlope !== null && rSlope < -0.5) add('bear', 'RSI falling (' + fmt(rSlope, 1) + ')');
      if (emaSpread !== null && emaSpread > 0) add('bull', 'EMA9 > EMA21 (' + fmt(emaSpread, 2) + ')');
      if (emaSpread !== null && emaSpread < 0) add('bear', 'EMA9 < EMA21 (' + fmt(emaSpread, 2) + ')');
      if (pressure10 > 0) add('bull', 'Buy flow +' + fmt(pressure10, 3), pressure10 > Math.abs(pressure30) * 0.35 ? 2 : 1);
      if (pressure10 < 0) add('bear', 'Sell flow ' + fmt(pressure10, 3), pressure10 < -Math.abs(pressure30) * 0.35 ? 2 : 1);
      if (book.imbalance !== null && book.imbalance > 10) add('bull', 'Book bid heavy ' + fmt(book.imbalance, 1) + '%', book.imbalance > 20 ? 2 : 1);
      if (book.imbalance !== null && book.imbalance < -10) add('bear', 'Book ask heavy ' + fmt(book.imbalance, 1) + '%', book.imbalance < -20 ? 2 : 1);
      if (vwapBias !== null && vwapBias > 0) add('bull', 'Above VWAP ' + fmt(vwapBias, 2));
      if (vwapBias !== null && vwapBias < 0) add('bear', 'Below VWAP ' + fmt(vwapBias, 2));
      if (volRatio !== null && volRatio > 1.15) note('Volume x' + fmt(volRatio, 2));
    } else {
      if (trend15 !== null && trend40 !== null && trend15 > trend40) add('bull', '15s avg > 40s avg', trend60 !== null && trend15 > trend60 ? 2 : 1);
      if (trend15 !== null && trend40 !== null && trend15 < trend40) add('bear', '15s avg < 40s avg', trend60 !== null && trend15 < trend60 ? 2 : 1);
      if (ret30 !== null && ret30 > 0) add('bull', '30s return +' + fmt(ret30, 3) + '%', ret60 !== null && ret60 > 0 ? 2 : 1);
      if (ret30 !== null && ret30 < 0) add('bear', '30s return ' + fmt(ret30, 3) + '%', ret60 !== null && ret60 < 0 ? 2 : 1);
      if (r !== null && r > 53) add('bull', 'RSI ' + fmt(r, 1) + ' > 53', r > 60 ? 2 : 1);
      if (r !== null && r < 47) add('bear', 'RSI ' + fmt(r, 1) + ' < 47', r < 40 ? 2 : 1);
      if (ema21 !== null && ema34 !== null && ema21 > ema34) add('bull', 'EMA21 > EMA34 (' + fmt(ema21 - ema34, 2) + ')');
      if (ema21 !== null && ema34 !== null && ema21 < ema34) add('bear', 'EMA21 < EMA34 (' + fmt(ema21 - ema34, 2) + ')');
      if (pressure30 > 0) add('bull', '30s buy flow +' + fmt(pressure30, 3), pressure30 > Math.abs(pressure10) ? 2 : 1);
      if (pressure30 < 0) add('bear', '30s sell flow ' + fmt(pressure30, 3), pressure30 < -Math.abs(pressure10) ? 2 : 1);
      if (vwapBias !== null && vwapBias > 0) add('bull', 'Holding above VWAP ' + fmt(vwapBias, 2));
      if (vwapBias !== null && vwapBias < 0) add('bear', 'Holding below VWAP ' + fmt(vwapBias, 2));
      if (book.imbalance !== null && book.imbalance > 6) add('bull', 'Book support ' + fmt(book.imbalance, 1) + '%');
      if (book.imbalance !== null && book.imbalance < -6) add('bear', 'Book resistance ' + fmt(book.imbalance, 1) + '%');
      if (ret10 !== null && ret30 !== null && Math.sign(ret10) !== Math.sign(ret30) && ret10 !== 0 && ret30 !== 0) note('Short-term conflict');
    }

    const score = bull - bear;
    let signal = 'CHOP';
    if (score >= 2) signal = 'UP';
    if (score <= -2) signal = 'DOWN';
    const conf = clamp(Math.round((Math.abs(score) / 10) * 100), 0, 100);
    return { bull, bear, score, signal, conf, reasons: reasons.slice(0, 6) };
  }

  return {
    last,
    momentum,
    r,
    emaSpread,
    vwapBias,
    pressure: pressure10,
    micro: scoreModel('micro'),
    minute: scoreModel('minute')
  };
}
