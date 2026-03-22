
const axios = require('axios');
const API_KEY = process.env.DATA_KEY;

exports.run = async (symbol, from, to) => {
  try {
    let url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=5min&outputsize=5000&apikey=${API_KEY}`;
    let res = await axios.get(url);

    let candles = res.data.values.reverse().map(c => ({
      time: new Date(c.datetime),
      open: +c.open,
      high: +c.high,
      low: +c.low,
      close: +c.close
    }));

    let fromDate = new Date(from);
    let toDate = new Date(to);

    candles = candles.filter(c => c.time >= fromDate && c.time <= toDate);

    let wins = 0, losses = 0;
    let equity = 0, peak = 0, maxDD = 0;
    let totalRR = 0;

    for (let i = 20; i < candles.length - 1; i++) {
      let slice = candles.slice(i - 20, i);
      let trend = slice[slice.length-1].close > slice[0].close ? "up" : "down";

      let entry = candles[i].close;
      let sl = trend === "up" ? entry * 0.998 : entry * 1.002;
      let tp = trend === "up" ? entry * 1.004 : entry * 0.996;

      let rr = Math.abs(tp - entry) / Math.abs(entry - sl);
      if (rr < 2) continue;

      let next = candles[i+1];
      let result = 0;

      if (trend === "up") {
        if (next.high >= tp) result = rr;
        else if (next.low <= sl) result = -1;
      } else {
        if (next.low <= tp) result = rr;
        else if (next.high >= sl) result = -1;
      }

      if (result === 0) continue;

      if (result > 0) {
        wins++;
        totalRR += result;
      } else losses++;

      equity += result;

      if (equity > peak) peak = equity;
      let dd = peak - equity;
      if (dd > maxDD) maxDD = dd;
    }

    let trades = wins + losses;
    let winrate = trades ? ((wins / trades) * 100).toFixed(1) : 0;
    let avgRR = wins ? (totalRR / wins).toFixed(2) : 0;

    return `📊 BACKTEST ${symbol}
Periode: ${from} → ${to}

Trades: ${trades}
Winrate: ${winrate}%
Avg RR: ${avgRR}

Profit: ${equity.toFixed(2)}R
Max DD: -${maxDD.toFixed(2)}R`;
  } catch (e) {
    return "❌ Backtest error";
  }
};
