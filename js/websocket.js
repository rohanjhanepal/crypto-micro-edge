function handleChainlinkMessage(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return;
  }
  if (data?.topic !== CHAINLINK_TOPIC) return;

  const payload = data?.payload || {};
  let symbol = String(payload?.symbol || '').toLowerCase().replace(/\s+/g, '');
  if (!CHAINLINK_BTC_SYMBOLS.has(symbol) && !CHAINLINK_BTC_SYMBOLS.has(symbol.replace('/', ''))) return;

  let priceRaw = payload?.value;
  let oracleTs = payload?.timestamp;

  if ((priceRaw === undefined || priceRaw === null || oracleTs === undefined || oracleTs === null) && Array.isArray(payload?.data) && payload.data.length) {
    const latest = payload.data[payload.data.length - 1] || {};
    priceRaw = latest?.value;
    oracleTs = latest?.timestamp;
  }

  const price = Number(priceRaw);
  const ts = Number(oracleTs);
  if (!Number.isFinite(price)) return;

  chainlinkPrice = price;
  chainlinkOracleTs = Number.isFinite(ts) ? ts : null;
  chainlinkReceivedTs = Date.now();
}

function connectPolymarket() {
  const ws = new WebSocket(POLYMARKET_RTDS_URL);
  let pingTimer = null;

  ws.onopen = () => {
    ws.send(JSON.stringify({ action: 'subscribe', subscriptions: [{ topic: CHAINLINK_TOPIC, type: '*' }] }));
    pingTimer = setInterval(() => {
      try {
        ws.send('ping');
      } catch (_) {}
    }, 5000);
  };

  ws.onmessage = (event) => {
    handleChainlinkMessage(event.data);
    updateUI();
  };

  ws.onclose = () => {
    if (pingTimer) clearInterval(pingTimer);
    setTimeout(connectPolymarket, 1000);
  };

  ws.onerror = () => {
    if (pingTimer) clearInterval(pingTimer);
    try {
      ws.close();
    } catch (_) {}
  };
}

function connect() {
  const ws = new WebSocket(STREAM_URL);
  ws.onmessage = (event) => {
    let payload;
    try {
      payload = JSON.parse(event.data);
    } catch {
      return;
    }
    const stream = payload?.stream;
    const data = payload?.data;
    if (!stream || !data) return;

    if (stream.includes('@aggTrade')) {
      const price = Number(data.p);
      const qty = Number(data.q);
      const time = Number(data.T);
      const isBuy = !Boolean(data.m);
      if (Number.isFinite(price) && Number.isFinite(qty) && Number.isFinite(time)) {
        updateBar(price, qty, time, isBuy);
      }
    }
    if (stream.includes('@depth')) updateBook(data);
    updateUI();
  };
  ws.onclose = () => setTimeout(connect, 1500);
  ws.onerror = () => {
    try {
      ws.close();
    } catch (_) {}
  };
}
