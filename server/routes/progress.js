const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const user = req.session.user || {
    streak: 0,
    xp: 0,
    progress: { conceptsExplored: 0, plansCompleted: 0, badges: [] }
  };
  
  res.render('progress/index', {
    title: 'Progress Tracker',
    user
  });
});

module.exports = router;