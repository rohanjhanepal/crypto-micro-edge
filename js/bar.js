function updateBar(price, qty, time, isBuy) {
  const bucket = Math.floor(time / 1000) * 1000;
  if (!currentBar || currentBar.t !== bucket) {
    if (currentBar) microBars.push(currentBar);
    currentBar = {
      t: bucket,
      close: price,
      volume: qty,
      buyVol: isBuy ? qty : 0,
      sellVol: isBuy ? 0 : qty,
      pv: price * qty
    };
    if (microBars.length > 400) microBars.shift();
  } else {
    currentBar.close = price;
    currentBar.volume += qty;
    currentBar.pv += price * qty;
    if (isBuy) currentBar.buyVol += qty;
    else currentBar.sellVol += qty;
  }
}

function updateBook(depthData) {
  if (!depthData || typeof depthData !== 'object') return;
  const bids = parseLevels(depthData.b ?? depthData.bids);
  const asks = parseLevels(depthData.a ?? depthData.asks);
  if (bids.length === 0 && asks.length === 0) return;
  const bestBid = bids[0]?.price ?? null;
  const bestAsk = asks[0]?.price ?? null;
  book.bestBid = bestBid;
  book.bestAsk = bestAsk;
  book.spread = Number.isFinite(bestBid) && Number.isFinite(bestAsk) ? bestAsk - bestBid : null;
  const bidVol = bids.slice(0, 8).reduce((sum, level) => sum + level.qty, 0);
  const askVol = asks.slice(0, 8).reduce((sum, level) => sum + level.qty, 0);
  book.imbalance = (bidVol + askVol) > 0 ? ((bidVol - askVol) / (bidVol + askVol)) * 100 : null;
}
