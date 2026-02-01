const express = require('express');
const router = express.Router();
const quotes = require('../../src/data/quotes');

// Initialize user session data
const initUserData = (req) => {
  if (!req.session.user) {
    req.session.user = {
      streak: 0,
      lastVisit: null,
      savedQuotes: [],
      completedActions: [],
      progress: {
        conceptsExplored: 0,
        plansCompleted: 0,
        badges: []
      }
    };
  }
  
  // Update streak
  const today = new Date().toDateString();
  if (req.session.user.lastVisit !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (req.session.user.lastVisit === yesterday) {
      req.session.user.streak++;
    } else if (req.session.user.lastVisit !== null) {
      req.session.user.streak = 1;
    } else {
      req.session.user.streak = 1;
    }
    req.session.user.lastVisit = today;
  }
  
  return req.session.user;
};

// Home page
router.get('/', (req, res) => {
  const user = initUserData(req);
  const dailyQuote = quotes.daily[new Date().getDate() % quotes.daily.length];
  
  res.render('index', {
    title: 'The Rohn Wisdom Vault',
    user,
    dailyQuote,
    stats: {
      totalConcepts: 90,
      totalQuotes: 500,
      totalPlans: 12
    }
  });
});

// About page
router.get('/about', (req, res) => {
  const user = initUserData(req);
  res.render('about', { title: 'About Jim Rohn', user });
});

module.exports = router;