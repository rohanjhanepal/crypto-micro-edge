let lastPrice = null;
let chainlinkPrice = null;
let chainlinkOracleTs = null;
let chainlinkReceivedTs = null;
let microBars = [];
let currentBar = null;
let book = { spread: null, imbalance: null, bestBid: null, bestAsk: null };

const indicatorHistory = {
  lastPrice: [],
  chainlinkPrice: [],
  momentum: [],
  rsi: [],
  emaSpread: [],
  vwapBias: [],
  pressure: [],
  imbalance: [],
  spread: []
};

const indicatorConfigs = {
  lastPrice: { betterUp: true, digits: 2, agoDigits: 2, deltaDigits: 2 },
  chainlinkPrice: { betterUp: true, digits: 2, agoDigits: 2, deltaDigits: 2 },
  momentum: { betterUp: true, digits: 2, agoDigits: 2, deltaDigits: 2 },
  rsi: { betterUp: true, digits: 1, agoDigits: 1, deltaDigits: 1 },
  emaSpread: { betterUp: true, digits: 2, agoDigits: 2, deltaDigits: 2 },
  vwapBias: { betterUp: true, digits: 2, agoDigits: 2, deltaDigits: 2 },
  pressure: { betterUp: true, digits: 3, agoDigits: 3, deltaDigits: 3 },
  imbalance: { betterUp: true, digits: 1, agoDigits: 1, deltaDigits: 1 },
  spread: { betterUp: false, digits: 2, agoDigits: 2, deltaDigits: 2 }
};
