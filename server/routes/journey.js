const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const user = req.session.user || { 
    progress: { conceptsExplored: 0, plansCompleted: 0, badges: [] },
    savedQuotes: [],
    xp: 0
  };
  
  res.render('journey/index', {
    title: 'My Growth Journey',
    user
  });
});

module.exports = router;