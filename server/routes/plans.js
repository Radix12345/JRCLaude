const express = require('express');
const router = express.Router();
const plans = require('../../src/data/plans');

router.get('/', (req, res) => {
  const user = req.session.user || {};
  
  res.render('plans/index', {
    title: 'Action Plans',
    user,
    plans: plans.all
  });
});

router.get('/:slug', (req, res) => {
  const user = req.session.user || {};
  const plan = plans.all.find(p => p.slug === req.params.slug);
  
  if (!plan) {
    return res.redirect('/plans');
  }
  
  res.render('plans/detail', {
    title: plan.title,
    user,
    plan
  });
});

module.exports = router;