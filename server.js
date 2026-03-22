
const express = require('express');
const bodyParser = require('body-parser');
const webhook = require('./routes/webhook');

const app = express();
app.use(bodyParser.json());
app.use(express.static('public'));

app.use('/webhook', webhook);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('PRO bot running on ' + PORT));
