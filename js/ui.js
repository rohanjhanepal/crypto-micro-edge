function styleSignal(panelEl, wordEl, fillEl, badgeEl, signal, conf) {
  const alpha = clamp(0.22 + conf / 100 * 0.82, 0.22, 1);
  let rgb = getComputedStyle(document.documentElement).getPropertyValue('--warn-rgb').trim();
  if (signal === 'UP') rgb = getComputedStyle(document.documentElement).getPropertyValue('--good-rgb').trim();
  if (signal === 'DOWN') rgb = getComputedStyle(document.documentElement).getPropertyValue('--bad-rgb').trim();
  wordEl.style.color = 'rgba(' + rgb + ', ' + alpha + ')';
  wordEl.style.textShadow = '0 0 ' + (10 + conf * 0.4) + 'px rgba(' + rgb + ', ' + Math.min(alpha, 0.9) + ')';
  wordEl.style.transform = 'scale(' + (1 + conf * 0.0013) + ')';
  wordEl.style.opacity = String(alpha);
  panelEl.style.borderColor = 'rgba(' + rgb + ', ' + Math.min(0.25 + alpha * 0.35, 0.75) + ')';
  panelEl.style.boxShadow = '0 0 ' + (14 + conf * 0.4) + 'px rgba(' + rgb + ', ' + Math.min(alpha * 0.22, 0.38) + '), 0 12px 35px rgba(0,0,0,.25)';
  panelEl.style.background = signal === 'UP'
    ? 'radial-gradient(circle at top, rgba(46,204,113,' + (0.08 + conf / 100 * 0.18) + '), rgba(18,25,51,.95))'
    : signal === 'DOWN'
    ? 'radial-gradient(circle at top, rgba(255,92,122,' + (0.08 + conf / 100 * 0.18) + '), rgba(18,25,51,.95))'
    : 'radial-gradient(circle at top, rgba(245,185,66,.10), rgba(18,25,51,.95))';
  fillEl.style.width = conf + '%';
  fillEl.style.background = 'linear-gradient(90deg, rgba(' + rgb + ', .28), rgba(' + rgb + ', ' + Math.min(alpha, .95) + '))';
  fillEl.style.boxShadow = '0 0 ' + (8 + conf * 0.2) + 'px rgba(' + rgb + ', ' + Math.min(alpha, .8) + ')';
  badgeEl.textContent = conf + '%';
  badgeEl.style.color = 'rgba(' + rgb + ', .95)';
}

function renderReasons(target, reasons) {
  target.innerHTML = '';
  reasons.forEach(item => {
    const div = document.createElement('div');
    div.className = 'reason ' + item.cls;
    div.textContent = item.text;
    target.appendChild(div);
  });
}

function updateUI() {
  const signals = buildSignals();
  const nowTs = Date.now();

  if (Number.isFinite(chainlinkPrice)) {
    pushIndicatorSample('chainlinkPrice', chainlinkPrice, nowTs);
    renderMetricValue(dom.chainlinkPrice, 'chainlinkPrice', chainlinkPrice, nowTs);
    const latencyMs = Number.isFinite(chainlinkOracleTs) && Number.isFinite(chainlinkReceivedTs)
      ? Math.max(0, chainlinkReceivedTs - chainlinkOracleTs)
      : null;
    dom.chainlinkMeta.textContent = latencyMs !== null
      ? 'Polymarket RTDS reference · latency ' + Math.round(latencyMs) + ' ms'
      : 'Polymarket RTDS reference only';
  } else {
    renderMetricValue(dom.chainlinkPrice, 'chainlinkPrice', null, nowTs);
    dom.chainlinkMeta.textContent = 'Connecting to Polymarket RTDS…';
  }

  if (!signals) return;
  lastPrice = signals.last;

  pushIndicatorSample('lastPrice', signals.last, nowTs);
  pushIndicatorSample('momentum', signals.momentum, nowTs);
  pushIndicatorSample('rsi', signals.r, nowTs);
  pushIndicatorSample('emaSpread', signals.emaSpread, nowTs);
  pushIndicatorSample('vwapBias', signals.vwapBias, nowTs);
  pushIndicatorSample('pressure', signals.pressure, nowTs);
  pushIndicatorSample('imbalance', book.imbalance, nowTs);
  pushIndicatorSample('spread', book.spread, nowTs);

  renderMetricValue(dom.lastPrice, 'lastPrice', signals.last, nowTs);
  renderMetricValue(dom.momentumVal, 'momentum', signals.momentum, nowTs);
  renderMetricValue(dom.rsiVal, 'rsi', signals.r, nowTs);
  renderMetricValue(dom.emaVal, 'emaSpread', signals.emaSpread, nowTs);
  renderMetricValue(dom.vwapVal, 'vwapBias', signals.vwapBias, nowTs);
  renderMetricValue(dom.pressureVal, 'pressure', signals.pressure, nowTs);
  renderMetricValue(dom.obiVal, 'imbalance', book.imbalance, nowTs);
  renderMetricValue(dom.spreadVal, 'spread', book.spread, nowTs);

  dom.microWord.textContent = signals.micro.signal;
  dom.minuteWord.textContent = signals.minute.signal;
  dom.microConf.textContent = signals.micro.conf + '%';
  dom.minuteConf.textContent = signals.minute.conf + '%';
  dom.microSub.textContent = signals.micro.signal === 'UP' ? 'Fast upside pressure now' : signals.micro.signal === 'DOWN' ? 'Fast downside pressure now' : 'No clean micro edge';
  dom.minuteSub.textContent = signals.minute.signal === 'UP' ? 'Short trend bias points higher' : signals.minute.signal === 'DOWN' ? 'Short trend bias points lower' : 'Short trend is mixed';

  styleSignal(dom.microPanel, dom.microWord, dom.microFill, dom.microBadge, signals.micro.signal, signals.micro.conf);
  styleSignal(dom.minutePanel, dom.minuteWord, dom.minuteFill, dom.minuteBadge, signals.minute.signal, signals.minute.conf);
  renderReasons(dom.microReasons, signals.micro.reasons);
  renderReasons(dom.minuteReasons, signals.minute.reasons);

  const bars = [...microBars, currentBar].filter(Boolean);
  const view = bars.slice(-80);
  priceChart.data.labels = view.map(() => '');
  priceChart.data.datasets[0].data = view.map(bar => bar.close);
  priceChart.update('none');

  scoreChart.data.labels.push('');
  scoreChart.data.datasets[0].data.push(signals.micro.conf);
  if (scoreChart.data.labels.length > 60) {
    scoreChart.data.labels.shift();
    scoreChart.data.datasets[0].data.shift();
  }
  scoreChart.update('none');
}
