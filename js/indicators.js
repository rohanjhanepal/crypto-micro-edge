function pushIndicatorSample(key, value, ts) {
  if (!Number.isFinite(value)) return;
  const list = indicatorHistory[key];
  if (!Array.isArray(list)) return;
  list.push({ ts, value });
  while (list.length && ts - list[0].ts > 15000) list.shift();
}

function getDeltaSnapshot(key, nowTs) {
  const list = indicatorHistory[key];
  if (!Array.isArray(list) || !list.length) return null;
  const current = list[list.length - 1];
  const targetTs = nowTs - 10000;
  let prior = list[0];
  for (let i = list.length - 1; i >= 0; i--) {
    if (list[i].ts <= targetTs) {
      prior = list[i];
      break;
    }
  }
  if (!prior || !Number.isFinite(current.value) || !Number.isFinite(prior.value)) return null;
  return { now: current.value, ago: prior.value, delta: current.value - prior.value };
}

function renderMetricValue(el, key, currentValue, nowTs) {
  const cfg = indicatorConfigs[key];
  const snap = getDeltaSnapshot(key, nowTs);
  const baseText = fmt(currentValue, cfg?.digits ?? 2);
  if (!el) return;
  if (!snap || !Number.isFinite(snap.delta) || Math.abs(snap.delta) < 1e-12) {
    el.innerHTML = '<span class="value-main">' + baseText + '</span><span class="delta-wrap"><span class="delta-arrow warn">→</span><span class="delta-text">10s: ' + baseText + ' vs ' + baseText + '<br>Δ ' + fmt(0, cfg?.deltaDigits ?? 2) + '</span></span>';
    return;
  }
  const movedUp = snap.delta > 0;
  const goodMove = cfg?.betterUp ? movedUp : !movedUp;
  const arrow = movedUp ? '▲' : '▼';
  const arrowClass = goodMove ? 'good' : 'bad';
  const deltaPrefix = snap.delta > 0 ? '+' : '';
  el.innerHTML = '<span class="value-main">' + baseText + '</span><span class="delta-wrap"><span class="delta-arrow ' + arrowClass + '">' + arrow + '</span><span class="delta-text">10s: ' + fmt(snap.ago, cfg?.agoDigits ?? 2) + ' → ' + fmt(snap.now, cfg?.digits ?? 2) + '<br>Δ ' + deltaPrefix + fmt(snap.delta, cfg?.deltaDigits ?? 2) + '</span></span>';
}
