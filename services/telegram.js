
const axios = require('axios');
const TOKEN = process.env.TELEGRAM_TOKEN;

exports.send = async (chatId, text) => {
  await axios.post(`https://api.telegram.org/bot${TOKEN}/sendMessage`, {
    chat_id: chatId,
    text
  });
};
