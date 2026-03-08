# BTCUSDT Dual Signal Dashboard

A real-time dashboard that streams Binance spot data and surfaces two trading signals: a fast micro signal (5–10 sec) and a short-term minute signal. Built to run in the browser with no backend—just open `index.html` and it connects to Binance WebSocket + Polymarket RTDS.

## What it does

- **Micro signal** – Aggregates trades into 1-second bars, runs RSI, EMA spread, buy/sell pressure, and order book imbalance. Updates in near real time.
- **Short signal** – Same logic, but with longer windows (15s/40s/60s) for a slightly smoothed view. Good for “is this move lasting or noise?”.
- **Chainlink reference** – Polymarket RTDS Chainlink BTC price is shown for reference only. Signal logic uses Binance data exclusively.
- **Confidence bar** – A weighted score from bull vs bear factors. UP/DOWN/CHOP plus a 0–100% bar so you can see how strong the signal is.
- **Reasons** – Each panel shows up to 6 reasons (e.g. “RSI 62 > 56”, “Above VWAP”, “Book bid heavy 18%”). Helps explain why the signal flipped.

## Tech

- Vanilla JS, no build step
- Chart.js for the price and confidence charts
- Binance combined stream: `btcusdt@aggTrade` + `btcusdt@depth20@100ms`
- Polymarket WebSocket for Chainlink BTC price (reference)

## Project structure

```
edges/
├── index.html
├── css/styles.css
└── js/
    ├── config.js       # WebSocket URLs, topic/symbols
    ├── state.js        # Bars, book, indicator history
    ├── utils.js        # fmt, clamp, sma, rsi, ema, parseLevels
    ├── bar.js          # Bar aggregation + order book parsing
    ├── indicators.js   # Sample history + delta display
    ├── signals.js      # Micro/minute scoring logic
    ├── charts.js       # Chart.js setup
    ├── ui.js           # Signal styling + metric rendering
    ├── websocket.js    # Binance + Polymarket connections
    └── main.js         # DOM refs, self-tests, init
```

## Run locally

Open `index.html` in a browser. For WebSockets to work, serve over HTTP (e.g. `npx serve .` or `python -m http.server`).

## Notes

- First load needs ~40 bars before signals appear.
- Self-tests run in the console on startup; check for any failures.
- Chainlink latency is displayed when available.

---

**Disclaimer:** This project is for educational purposes only. It is not financial advice. Any trading or investment decisions you make based on this dashboard are solely your own responsibility. Past performance does not indicate future results, and you may lose money. We are not liable for any gains or losses.
