const express = require('express');
const router = express.Router();
const vaultData = require('../../src/data/vault');

// Vault home
router.get('/', (req, res) => {
  const user = req.session.user || {};
  res.render('vault/index', {
    title: 'The Vault - All Wisdom',
    user,
    categories: vaultData.categories
  });
});

// Category page
router.get('/category/:slug', (req, res) => {
  const user = req.session.user || {};
  const category = vaultData.categories.find(c => c.slug === req.params.slug);
  
  if (!category) {
    return res.redirect('/vault');
  }
  
  res.render('vault/category', {
    title: category.name,
    user,
    category
  });
});

// Concept page
router.get('/concept/:id', (req, res) => {
  const user = req.session.user || {};
  const concept = vaultData.findConcept(req.params.id);
  
  if (!concept) {
    return res.redirect('/vault');
  }
  
  // Mark as explored
  if (user.progress && !user.progress.exploredConcepts) {
    user.progress.exploredConcepts = [];
  }
  if (user.progress && !user.progress.exploredConcepts.includes(req.params.id)) {
    user.progress.exploredConcepts.push(req.params.id);
    user.progress.conceptsExplored = user.progress.exploredConcepts.length;
  }
  
  res.render('vault/concept', {
    title: concept.title,
    user,
    concept
  });
});

// Save quote
router.post('/save-quote', (req, res) => {
  if (!req.session.user) {
    req.session.user = { savedQuotes: [] };
  }
  
  const quoteId = req.body.quoteId;
  if (!req.session.user.savedQuotes.includes(quoteId)) {
    req.session.user.savedQuotes.push(quoteId);
  }
  
  res.json({ success: true, saved: req.session.user.savedQuotes.length });
});

module.exports = router;