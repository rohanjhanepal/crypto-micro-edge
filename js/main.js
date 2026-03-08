const dom = {
  microWord: document.getElementById('microWord'),
  minuteWord: document.getElementById('minuteWord'),
  microConf: document.getElementById('microConf'),
  minuteConf: document.getElementById('minuteConf'),
  microFill: document.getElementById('microFill'),
  minuteFill: document.getElementById('minuteFill'),
  microBadge: document.getElementById('microBadge'),
  minuteBadge: document.getElementById('minuteBadge'),
  microSub: document.getElementById('microSub'),
  minuteSub: document.getElementById('minuteSub'),
  microReasons: document.getElementById('microReasons'),
  minuteReasons: document.getElementById('minuteReasons'),
  lastPrice: document.getElementById('lastPrice'),
  chainlinkPrice: document.getElementById('chainlinkPrice'),
  chainlinkMeta: document.getElementById('chainlinkMeta'),
  momentumVal: document.getElementById('momentumVal'),
  rsiVal: document.getElementById('rsiVal'),
  emaVal: document.getElementById('emaVal'),
  vwapVal: document.getElementById('vwapVal'),
  pressureVal: document.getElementById('pressureVal'),
  obiVal: document.getElementById('obiVal'),
  spreadVal: document.getElementById('spreadVal'),
  microPanel: document.getElementById('microPanel'),
  minutePanel: document.getElementById('minutePanel')
};

function runSelfTests() {
  console.assert(Array.isArray(parseLevels(undefined)) && parseLevels(undefined).length === 0, 'parseLevels handles undefined');
  console.assert(parseLevels([[100, 1], ['101', '2']]).length === 2, 'parseLevels parses valid levels');
  const oldBook = JSON.stringify(book);
  updateBook(undefined);
  console.assert(JSON.stringify(book) === oldBook, 'updateBook ignores undefined');
  updateBook({ b: [['100', '1.5']], a: [['100.5', '2.0']] });
  console.assert(book.spread === 0.5, 'spread computed');
  console.assert(Number.isFinite(book.imbalance), 'imbalance computed');

  handleChainlinkMessage(JSON.stringify({ topic: CHAINLINK_TOPIC, payload: { symbol: 'btc/usd', value: '101234.56', timestamp: 1234567890 } }));
  console.assert(chainlinkPrice === 101234.56, 'chainlink message parsed');
  handleChainlinkMessage(JSON.stringify({ topic: CHAINLINK_TOPIC, payload: { symbol: 'eth/usd', value: '3000', timestamp: 123 } }));
  console.assert(chainlinkPrice === 101234.56, 'non-btc chainlink ignored');

  pushIndicatorSample('spread', 1.2, 10000);
  pushIndicatorSample('spread', 1.0, 21000);
  const spreadSnap = getDeltaSnapshot('spread', 21000);
  console.assert(spreadSnap && spreadSnap.delta < 0, 'spread delta tracked');

  pushIndicatorSample('momentum', 5, 10000);
  pushIndicatorSample('momentum', 8, 21000);
  const momentumSnap = getDeltaSnapshot('momentum', 21000);
  console.assert(momentumSnap && momentumSnap.delta === 3, 'momentum delta tracked');
}

runSelfTests();
connect();
connectPolymarket();
