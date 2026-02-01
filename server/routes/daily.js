const express = require('express');
const router = express.Router();
const quotes = require('../../src/data/quotes');

router.get('/', (req, res) => {
  const user = req.session.user || {};
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  const dailyQuote = quotes.daily[dayOfYear % quotes.daily.length];
  
  res.render('daily/index', {
    title: 'Daily Wisdom',
    user,
    quote: dailyQuote,
    date: new Date().toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  });
});

router.post('/complete', (req, res) => {
  if (!req.session.user) {
    req.session.user = { completedDaily: [] };
  }
  
  const today = new Date().toDateString();
  if (!req.session.user.completedDaily) {
    req.session.user.completedDaily = [];
  }
  
  if (!req.session.user.completedDaily.includes(today)) {
    req.session.user.completedDaily.push(today);
    
    // Award XP
    if (!req.session.user.xp) req.session.user.xp = 0;
    req.session.user.xp += 10;
  }
  
  res.json({ success: true, xp: req.session.user.xp });
});

module.exports = router;