function fmt(n, d) {
  if (d === undefined) d = 2;
  return Number.isFinite(n) ? n.toFixed(d) : '-';
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

function sma(arr, n) {
  if (!Array.isArray(arr) || arr.length < n) return null;
  return arr.slice(-n).reduce((a, b) => a + b, 0) / n;
}

function rsi(values, period) {
  if (period === undefined) period = 14;
  if (!Array.isArray(values) || values.length < period + 1) return null;
  let gains = 0, losses = 0;
  for (let i = values.length - period; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    if (diff > 0) gains += diff;
    else losses -= diff;
  }
  if (losses === 0) return 100;
  const rs = (gains / period) / (losses / period);
  return 100 - (100 / (1 + rs));
}

function ema(arr, period) {
  if (!Array.isArray(arr) || arr.length < period) return null;
  const k = 2 / (period + 1);
  let out = arr.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < arr.length; i++) out = arr[i] * k + out * (1 - k);
  return out;
}

function parseLevels(levels) {
  if (!Array.isArray(levels)) return [];
  return levels
    .filter(level => Array.isArray(level) && level.length >= 2)
    .map(level => ({ price: Number(level[0]), qty: Number(level[1]) }))
    .filter(level => Number.isFinite(level.price) && Number.isFinite(level.qty));
}
