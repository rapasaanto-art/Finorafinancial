const express = require('express')
const { getBot } = require('../telegram/bot')

const router = express.Router()

router.post('/telegram', express.json(), (req, res) => {
  const bot = getBot()
  if (bot) {
    bot.handleUpdate(req.body, res)
  } else {
    res.sendStatus(200)
  }
})

module.exports = router
