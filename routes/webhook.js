
const express = require('express');
const router = express.Router();
const backtest = require('../services/backtest');
const telegram = require('../services/telegram');

router.post('/', async (req, res) => {
  const msg = req.body.message;
  if (!msg || !msg.text) return res.sendStatus(200);

  const chatId = msg.chat.id;
  const text = msg.text;

  if (text.startsWith("/backtest")) {
    const parts = text.split(" ");
    const symbol = parts[1] || "EUR/USD";
    const from = parts[2] || "2024-01-01";
    const to = parts[3] || "2024-03-01";

    const result = await backtest.run(symbol, from, to);
    await telegram.send(chatId, result);
  }

  res.sendStatus(200);
});

module.exports = router;
