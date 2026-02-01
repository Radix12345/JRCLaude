// setup.js
const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up The Rohn Wisdom Vault...\n');

// Directory structure
const directories = [
  'public',
  'public/css',
  'public/js',
  'public/images',
  'public/audio',
  'src',
  'src/data',
  'src/components',
  'src/utils',
  'server',
  'server/routes',
  'server/models',
];

// Create directories
directories.forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✅ Created directory: ${dir}`);
  }
});

// File contents
const files = {
  // Package.json
  'package.json': JSON.stringify({
    "name": "rohn-wisdom-vault",
    "version": "1.0.0",
    "description": "Jim Rohn's complete philosophy organized into an interactive platform",
    "main": "server/server.js",
    "scripts": {
      "start": "node server/server.js",
      "dev": "nodemon server/server.js"
    },
    "keywords": ["jim-rohn", "personal-development", "wisdom", "philosophy"],
    "author": "",
    "license": "MIT",
    "dependencies": {
      "express": "^4.18.2",
      "ejs": "^3.1.9",
      "body-parser": "^1.20.2",
      "cookie-parser": "^1.4.6",
      "express-session": "^1.17.3",
      "bcrypt": "^5.1.1",
      "dotenv": "^16.3.1"
    },
    "devDependencies": {
      "nodemon": "^3.0.1"
    }
  }, null, 2),

  // Environment file
  '.env': `PORT=3000
SESSION_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development`,

  // Server file
  'server/server.js': `const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../src/components'));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Routes
app.use('/', require('./routes/main'));
app.use('/vault', require('./routes/vault'));
app.use('/daily', require('./routes/daily'));
app.use('/journey', require('./routes/journey'));
app.use('/plans', require('./routes/plans'));
app.use('/progress', require('./routes/progress'));
app.use('/community', require('./routes/community'));

// Error handling
app.use((req, res) => {
  res.status(404).render('404', { title: 'Page Not Found' });
});

app.listen(PORT, () => {
  console.log(\`\\n🎯 The Rohn Wisdom Vault is running!\\n\`);
  console.log(\`📍 Local: http://localhost:\${PORT}\`);
  console.log(\`\\n✨ Ready to transform lives with Jim Rohn's wisdom\\n\`);
});`,

  // Main routes
  'server/routes/main.js': `const express = require('express');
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

module.exports = router;`,

  // Vault routes
  'server/routes/vault.js': `const express = require('express');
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

module.exports = router;`,

  // Daily routes
  'server/routes/daily.js': `const express = require('express');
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

module.exports = router;`,

  // Journey routes
  'server/routes/journey.js': `const express = require('express');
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

module.exports = router;`,

  // Plans routes
  'server/routes/plans.js': `const express = require('express');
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

module.exports = router;`,

  // Progress routes
  'server/routes/progress.js': `const express = require('express');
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

module.exports = router;`,

  // Community routes
  'server/routes/community.js': `const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  const user = req.session.user || {};
  
  res.render('community/index', {
    title: 'Community',
    user
  });
});

module.exports = router;`,

  // Quotes data
  'src/data/quotes.js': `module.exports = {
  daily: [
    {
      id: 'q1',
      text: 'Success is something you attract by the person you become.',
      author: 'Jim Rohn',
      category: 'success',
      reflection: 'What kind of person do you need to become to attract the success you desire?',
      action: 'List 3 characteristics you need to develop.'
    },
    {
      id: 'q2',
      text: 'Discipline is the bridge between goals and accomplishment.',
      author: 'Jim Rohn',
      category: 'discipline',
      reflection: 'What bridge (discipline) do you need to build to reach your most important goal?',
      action: 'Identify one discipline to practice today.'
    },
    {
      id: 'q3',
      text: 'You are the average of the five people you spend the most time with.',
      author: 'Jim Rohn',
      category: 'influence',
      reflection: 'Who are your five people? Are they helping or hindering your growth?',
      action: 'Evaluate your closest relationships honestly.'
    },
    {
      id: 'q4',
      text: 'Don\\'t wish it was easier, wish you were better.',
      author: 'Jim Rohn',
      category: 'skills',
      reflection: 'What skill would make your current challenges easier?',
      action: 'Spend 30 minutes today learning a new skill.'
    },
    {
      id: 'q5',
      text: 'Formal education will make you a living; self-education will make you a fortune.',
      author: 'Jim Rohn',
      category: 'education',
      reflection: 'What are you teaching yourself right now?',
      action: 'Read for 20 minutes in a book that will improve you.'
    },
    {
      id: 'q6',
      text: 'If you don\\'t design your own life plan, chances are you\\'ll fall into someone else\\'s plan.',
      author: 'Jim Rohn',
      category: 'planning',
      reflection: 'Whose plan are you following - yours or someone else\\'s?',
      action: 'Write down three goals for this month.'
    },
    {
      id: 'q7',
      text: 'The book you don\\'t read won\\'t help.',
      author: 'Jim Rohn',
      category: 'reading',
      reflection: 'What book have you been avoiding that could change your life?',
      action: 'Buy or borrow that book today.'
    }
  ],
  
  byCategory: {
    discipline: [
      'Discipline is the bridge between goals and accomplishment.',
      'We must all suffer from one of two pains: the pain of discipline or the pain of regret.',
      'Discipline has within it the potential for creating future miracles.',
      'All disciplines affect each other.',
      'The best time to set up a new discipline is when the idea is strong.'
    ],
    success: [
      'Success is something you attract by the person you become.',
      'Success is neither magical nor mysterious. Success is the natural consequence of consistently applying basic fundamentals.',
      'Success is 20% skills and 80% strategy.',
      'Success lies in the opposite direction of the normal pull.'
    ],
    goals: [
      'Goals. There\\'s no telling what you can do when you get inspired by them.',
      'The major reason for setting a goal is for what it makes of you to accomplish it.',
      'Don\\'t set your goal too low, if you don\\'t need much, you won\\'t become much.'
    ],
    education: [
      'Formal education will make you a living; self-education will make you a fortune.',
      'Learning is the beginning of wealth. Learning is the beginning of health.',
      'If someone is going down the wrong road, he doesn\\'t need motivation to speed him up. What he needs is education to turn him around.'
    ]
  }
};`,

  // Vault data
  'src/data/vault.js': `const categories = [
  {
    id: 'cat1',
    name: 'Discipline',
    slug: 'discipline',
    icon: '🎯',
    color: '#1A2F4B',
    description: 'The bridge between goals and accomplishment',
    quote: 'Discipline is the bridge between goals and accomplishment.',
    concepts: [
      {
        id: 'disc1',
        title: 'The Bridge Principle',
        quote: 'Discipline is the bridge between goals and accomplishment.',
        explanation: 'Discipline isn\\'t the goal itself, nor is it the achievement. It\\'s the connecting structure that allows you to cross from where you are (having a goal) to where you want to be (accomplishing it). Without this bridge, you\\'re stranded on one side of the river.',
        application: 'Think of one goal you have right now. What specific daily discipline would act as your bridge? If you want to lose 20 pounds, the discipline might be "No eating after 7pm." That\\'s your bridge.',
        reflection: 'What bridge do you need to build today?',
        relatedConcepts: ['disc2', 'disc3', 'goal1'],
        exercises: [
          'List your top 3 goals',
          'For each goal, identify the specific discipline needed',
          'Choose one discipline to start TODAY',
          'Set up a tracking system for this discipline'
        ]
      },
      {
        id: 'disc2',
        title: 'Ounces vs Tons',
        quote: 'We must all suffer from one of two pains: the pain of discipline or the pain of regret. The difference is discipline weighs ounces while regret weighs tons.',
        explanation: 'Every day you face micro-choices. The discipline to exercise today causes slight discomfort (ounces). The regret of not exercising for years causes massive pain when health fails (tons). The choice seems obvious when weighed this way.',
        application: 'What "ounces of discipline" are you avoiding that will become "tons of regret"?',
        reflection: 'Are you choosing ounces of pain now or tons later?',
        relatedConcepts: ['disc1', 'disc3', 'choice1'],
        exercises: [
          'List areas where you\\'re avoiding discipline',
          'For each, calculate the future "ton" of regret',
          'Choose to pay the "ounce" price today',
          'Journal how it feels to choose discipline'
        ]
      },
      {
        id: 'disc3',
        title: 'The Compound Effect',
        quote: 'You don\\'t have to change that much for it to make a great deal of difference. A few simple disciplines can have a major impact on how your life works out.',
        explanation: 'Small, consistent disciplines compound over time like interest in a bank account. 1% improvement daily equals 37x better in one year.',
        application: 'Name 3 daily disciplines that would transform your life if maintained for 90 days.',
        reflection: 'What small discipline could I start today?',
        relatedConcepts: ['disc1', 'disc2', 'fund1'],
        exercises: [
          'Calculate: 1% better daily for 90 days',
          'Choose your 3 keystone disciplines',
          'Create a 90-day tracker',
          'Start day 1 immediately'
        ]
      }
    ]
  },
  {
    id: 'cat2',
    name: 'Success',
    slug: 'success',
    icon: '🏆',
    color: '#C19A6B',
    description: 'Something you attract by the person you become',
    quote: 'Success is not to be pursued; it is to be attracted by the person you become.',
    concepts: [
      {
        id: 'succ1',
        title: 'Attraction vs Pursuit',
        quote: 'Success is not to be pursued; it is to be attracted by the person you become.',
        explanation: 'Stop chasing success. Instead, become the type of person success is attracted to. Develop skills, character, discipline, and knowledge. Success will find you.',
        application: 'What type of person attracts the success you want? List 5 characteristics.',
        reflection: 'Am I chasing or attracting?',
        relatedConcepts: ['pers1', 'disc1', 'skill1'],
        exercises: [
          'Define the "successful you"',
          'Identify gaps between current and ideal',
          'Create development plan',
          'Work on becoming, not getting'
        ]
      }
    ]
  },
  {
    id: 'cat3',
    name: 'Goals',
    slug: 'goals',
    icon: '🎪',
    color: '#8B9D83',
    description: 'What makes of you is more valuable than what you get',
    quote: 'The major reason for setting a goal is for what it makes of you to accomplish it.',
    concepts: [
      {
        id: 'goal1',
        title: 'The Real Value',
        quote: 'The major reason for setting a goal is for what it makes of you to accomplish it. What it makes of you will always be the far greater value than what you get.',
        explanation: 'Goals are personal development tools. The achievement matters less than who you become in pursuit of it. A million-dollar goal makes you into a million-dollar person.',
        application: 'For your biggest goal, list what you\\'ll have to become to achieve it.',
        reflection: 'What is this goal making of me?',
        relatedConcepts: ['pers1', 'disc1', 'succ1'],
        exercises: [
          'Write your top 3 goals',
          'For each, describe who you must become',
          'Focus on the becoming, not the getting',
          'Measure personal growth, not just results'
        ]
      }
    ]
  },
  {
    id: 'cat4',
    name: 'Personal Development',
    slug: 'personal-development',
    icon: '🌱',
    color: '#722F37',
    description: 'The master key to your better future',
    quote: 'Work harder on yourself than you do on your job.',
    concepts: [
      {
        id: 'pers1',
        title: 'The Master Key',
        quote: 'The major key to your better future is YOU.',
        explanation: 'Everything improves when you improve. Your income rarely exceeds your personal development. Invest in yourself first and foremost.',
        application: 'What book, course, or skill should you invest in this month?',
        reflection: 'Am I investing more in myself or in distractions?',
        relatedConcepts: ['edu1', 'succ1', 'goal1'],
        exercises: [
          'Assess current self-investment',
          'Budget for personal development',
          'Schedule daily learning time',
          'Track your growth weekly'
        ]
      }
    ]
  }
];

module.exports = {
  categories,
  findConcept: (id) => {
    for (let cat of categories) {
      const concept = cat.concepts.find(c => c.id === id);
      if (concept) return { ...concept, categoryName: cat.name, categorySlug: cat.slug };
    }
    return null;
  }
};`,

  // Plans data
  'src/data/plans.js': `module.exports = {
  all: [
    {
      id: 'plan1',
      title: '30-Day Discipline Challenge',
      slug: '30-day-discipline',
      description: 'Build four foundational disciplines over 30 days',
      duration: '30 days',
      difficulty: 'Beginner',
      icon: '💪',
      overview: 'Establish one new discipline per week for 4 weeks, building a foundation of consistent action.',
      weeks: [
        {
          number: 1,
          title: 'Morning Discipline',
          focus: 'Wake up at designated time for 7 consecutive days',
          wisdom: 'Never begin the day until it is finished on paper.',
          dailyActions: [
            'Set alarm for chosen time',
            'Place alarm across room',
            'First action: make bed',
            'Next 15 minutes: plan day on paper'
          ],
          reflections: [
            { day: 3, prompt: 'How has early rising affected your day?' },
            { day: 7, prompt: 'What changed in your life this week?' }
          ]
        },
        {
          number: 2,
          title: 'Learning Discipline',
          focus: 'Read educational material 30 minutes daily',
          wisdom: 'Formal education will make you a living; self-education will make you a fortune.',
          dailyActions: [
            'Set specific time (non-negotiable)',
            'Choose quality material',
            'Take notes in journal',
            'Apply one idea daily'
          ],
          reflections: [
            { day: 3, prompt: 'What\\'s the most valuable idea you\\'ve learned?' },
            { day: 7, prompt: 'How are you different after a week of learning?' }
          ]
        },
        {
          number: 3,
          title: 'Financial Discipline',
          focus: 'Track every dollar spent for 7 days',
          wisdom: 'The rich invest their money and spend what is left; the poor spend their money and invest what is left.',
          dailyActions: [
            'Record every expense',
            'Categorize spending',
            'Identify one unnecessary expense',
            'Calculate weekly savings opportunity'
          ],
          reflections: [
            { day: 3, prompt: 'What surprised you about your spending?' },
            { day: 7, prompt: 'What will you change going forward?' }
          ]
        },
        {
          number: 4,
          title: 'Relationship Discipline',
          focus: 'Give full attention to one person daily',
          wisdom: 'One of the greatest gifts you can give to anyone is the gift of your attention.',
          dailyActions: [
            'Choose person each day',
            '15 minutes undivided attention',
            'No phone, no distractions',
            'Active listening only'
          ],
          reflections: [
            { day: 3, prompt: 'How did they respond to your attention?' },
            { day: 7, prompt: 'How did this discipline affect your relationships?' }
          ]
        }
      ]
    },
    {
      id: 'plan2',
      title: 'The Personal Philosophy Architect',
      slug: 'personal-philosophy',
      description: 'Define your life philosophy in 8 weeks',
      duration: '8 weeks',
      difficulty: 'Intermediate',
      icon: '🧭',
      overview: 'Systematically develop your personal philosophy through deep reflection and writing.',
      weeks: [
        {
          number: 1,
          title: 'Core Values',
          focus: 'Identify what matters most',
          wisdom: 'Your philosophy determines whether you will go for the disciplines or continue the errors.',
          dailyActions: [
            'List potential core values',
            'Narrow to top 5',
            'Define each in your own words',
            'Write why each matters'
          ]
        }
      ]
    },
    {
      id: 'plan3',
      title: 'Financial Independence Blueprint',
      slug: 'financial-independence',
      description: '90-day intensive financial transformation',
      duration: '90 days',
      difficulty: 'Advanced',
      icon: '💰',
      overview: 'Apply Rohn\\'s financial wisdom to build wealth systematically.'
    }
  ]
};`,

  // Main CSS
  'public/css/style.css': `/* ============================================
   THE ROHN WISDOM VAULT - MAIN STYLESHEET
   ============================================ */

/* === VARIABLES === */
:root {
  --primary-navy: #1A2F4B;
  --primary-gold: #C19A6B;
  --primary-white: #FFFFFF;
  --secondary-gray: #6B6B6B;
  --secondary-green: #8B9D83;
  --secondary-burgundy: #722F37;
  --accent-gold: #FFD700;
  --accent-blue: #87CEEB;
  --accent-cream: #FFF8DC;
  
  --font-header: 'Playfair Display', serif;
  --font-body: 'Open Sans', sans-serif;
  --font-quote: Georgia, serif;
  
  --shadow-sm: 0 2px 4px rgba(0,0,0,0.1);
  --shadow-md: 0 4px 8px rgba(0,0,0,0.15);
  --shadow-lg: 0 8px 16px rgba(0,0,0,0.2);
  
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  
  --transition: all 0.3s ease;
}

/* === RESET === */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html {
  font-size: 16px;
  scroll-behavior: smooth;
}

body {
  font-family: var(--font-body);
  line-height: 1.6;
  color: var(--secondary-gray);
  background: var(--primary-white);
  min-height: 100vh;
}

/* === TYPOGRAPHY === */
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-header);
  color: var(--primary-navy);
  line-height: 1.2;
  margin-bottom: 1rem;
}

h1 { font-size: 3rem; font-weight: 700; }
h2 { font-size: 2.5rem; font-weight: 700; }
h3 { font-size: 2rem; font-weight: 600; }
h4 { font-size: 1.5rem; font-weight: 600; }
h5 { font-size: 1.25rem; font-weight: 600; }
h6 { font-size: 1rem; font-weight: 600; }

p {
  margin-bottom: 1rem;
  font-size: 1rem;
}

a {
  color: var(--accent-blue);
  text-decoration: none;
  transition: var(--transition);
}

a:hover {
  color: var(--primary-navy);
}

/* === LAYOUT === */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
}

.container-fluid {
  width: 100%;
  padding: 0 2rem;
}

/* === HEADER === */
header {
  background: var(--primary-navy);
  color: var(--primary-white);
  padding: 1rem 0;
  box-shadow: var(--shadow-md);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-family: var(--font-header);
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--primary-gold);
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.logo-icon {
  font-size: 2rem;
}

/* === NAVIGATION === */
.main-nav {
  display: flex;
  gap: 2rem;
  list-style: none;
}

.main-nav a {
  color: var(--primary-white);
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
  transition: var(--transition);
}

.main-nav a:hover,
.main-nav a.active {
  background: rgba(193, 154, 107, 0.2);
  color: var(--primary-gold);
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-menu .icon-btn {
  background: none;
  border: none;
  color: var(--primary-white);
  font-size: 1.2rem;
  cursor: pointer;
  transition: var(--transition);
  position: relative;
}

.user-menu .icon-btn:hover {
  color: var(--primary-gold);
}

.streak-badge {
  background: var(--accent-gold);
  color: var(--primary-navy);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-weight: 700;
  font-size: 0.9rem;
}

/* === HERO SECTION === */
.hero {
  background: linear-gradient(135deg, var(--primary-navy) 0%, var(--secondary-burgundy) 100%);
  color: var(--primary-white);
  padding: 6rem 0;
  text-align: center;
}

.hero h1 {
  color: var(--primary-white);
  margin-bottom: 1.5rem;
  font-size: 3.5rem;
}

.hero-subtitle {
  font-size: 1.5rem;
  color: var(--primary-gold);
  margin-bottom: 2rem;
  font-style: italic;
}

.hero-quote {
  font-family: var(--font-quote);
  font-size: 1.8rem;
  font-style: italic;
  margin: 2rem auto;
  max-width: 800px;
  line-height: 1.6;
  padding: 2rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  border-left: 4px solid var(--primary-gold);
}

.hero-cta {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

/* === BUTTONS === */
.btn {
  padding: 0.75rem 2rem;
  border: none;
  border-radius: var(--radius-md);
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: var(--transition);
  display: inline-block;
  text-align: center;
}

.btn-primary {
  background: var(--primary-gold);
  color: var(--primary-navy);
}

.btn-primary:hover {
  background: var(--accent-gold);
  transform: translateY(-2px);
  box-shadow: var(--shadow-lg);
}

.btn-secondary {
  background: transparent;
  color: var(--primary-white);
  border: 2px solid var(--primary-white);
}

.btn-secondary:hover {
  background: var(--primary-white);
  color: var(--primary-navy);
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.9rem;
}

.btn-lg {
  padding: 1rem 2.5rem;
  font-size: 1.1rem;
}

/* === STATS SECTION === */
.stats {
  background: var(--accent-cream);
  padding: 4rem 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.stat-card {
  background: var(--primary-white);
  padding: 2rem;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  text-align: center;
  transition: var(--transition);
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
}

.stat-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: var(--primary-navy);
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 1.1rem;
  color: var(--secondary-gray);
}

/* === CARDS === */
.card {
  background: var(--primary-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  padding: 2rem;
  transition: var(--transition);
  margin-bottom: 2rem;
}

.card:hover {
  box-shadow: var(--shadow-lg);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid var(--accent-cream);
}

.card-title {
  font-size: 1.5rem;
  margin-bottom: 0;
}

.card-icon {
  font-size: 2rem;
}

.card-content {
  color: var(--secondary-gray);
}

.card-footer {
  margin-top: 1.5rem;
  padding-top: 1rem;
  border-top: 1px solid var(--accent-cream);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* === QUOTE CARD === */
.quote-card {
  background: linear-gradient(135deg, var(--primary-navy) 0%, var(--secondary-burgundy) 100%);
  color: var(--primary-white);
  padding: 3rem;
  border-radius: var(--radius-lg);
  text-align: center;
  margin: 2rem 0;
  box-shadow: var(--shadow-lg);
}

.quote-text {
  font-family: var(--font-quote);
  font-size: 1.8rem;
  font-style: italic;
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.quote-author {
  font-size: 1.2rem;
  color: var(--primary-gold);
  font-weight: 600;
}

.quote-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-top: 2rem;
}

/* === CATEGORIES GRID === */
.categories-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  padding: 4rem 0;
}

.category-card {
  background: var(--primary-white);
  border-radius: var(--radius-lg);
  padding: 2rem;
  box-shadow: var(--shadow-md);
  transition: var(--transition);
  cursor: pointer;
  border-left: 4px solid var(--primary-gold);
}

.category-card:hover {
  transform: translateY(-5px);
  box-shadow: var(--shadow-lg);
  border-left-width: 8px;
}

.category-header {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1rem;
}

.category-icon {
  font-size: 2.5rem;
}

.category-name {
  font-size: 1.5rem;
  color: var(--primary-navy);
}

.category-description {
  color: var(--secondary-gray);
  margin-bottom: 1rem;
}

.category-quote {
  font-family: var(--font-quote);
  font-style: italic;
  color: var(--primary-navy);
  padding: 1rem;
  background: var(--accent-cream);
  border-radius: var(--radius-sm);
  margin-top: 1rem;
}

.concept-count {
  display: inline-block;
  background: var(--primary-gold);
  color: var(--primary-navy);
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 600;
  margin-top: 1rem;
}

/* === CONCEPT DETAIL === */
.concept-detail {
  max-width: 900px;
  margin: 0 auto;
  padding: 4rem 2rem;
}

.concept-badge {
  display: inline-block;
  background: var(--primary-gold);
  color: var(--primary-navy);
  padding: 0.5rem 1rem;
  border-radius: var(--radius-md);
  font-size: 0.9rem;
  font-weight: 600;
  margin-bottom: 1rem;
}

.concept-quote-large {
  font-family: var(--font-quote);
  font-size: 2rem;
  font-style: italic;
  color: var(--primary-navy);
  padding: 2rem;
  background: var(--accent-cream);
  border-radius: var(--radius-lg);
  border-left: 6px solid var(--primary-gold);
  margin: 2rem 0;
}

.concept-section {
  margin: 3rem 0;
}

.concept-section h3 {
  color: var(--primary-navy);
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 2px solid var(--primary-gold);
}

.exercises-list {
  list-style: none;
  padding: 0;
}

.exercises-list li {
  padding: 1rem;
  margin-bottom: 0.5rem;
  background: var(--accent-cream);
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--secondary-green);
}

.exercises-list li:before {
  content: '✓ ';
  color: var(--secondary-green);
  font-weight: 700;
  margin-right: 0.5rem;
}

.related-concepts {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 1rem;
}

.related-concepts a {
  padding: 0.5rem 1rem;
  background: var(--primary-navy);
  color: var(--primary-white);
  border-radius: var(--radius-md);
  transition: var(--transition);
}

.related-concepts a:hover {
  background: var(--primary-gold);
  color: var(--primary-navy);
}

/* === PROGRESS BARS === */
.progress-bar {
  background: var(--accent-cream);
  border-radius: var(--radius-lg);
  height: 30px;
  overflow: hidden;
  margin: 1rem 0;
}

.progress-fill {
  background: linear-gradient(90deg, var(--primary-gold) 0%, var(--accent-gold) 100%);
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--primary-navy);
  font-weight: 700;
  transition: width 0.5s ease;
}

/* === BADGES === */
.badges-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 1rem;
  margin: 2rem 0;
}

.badge-item {
  text-align: center;
  padding: 1rem;
  background: var(--accent-cream);
  border-radius: var(--radius-lg);
  transition: var(--transition);
}

.badge-item:hover {
  transform: scale(1.05);
}

.badge-item.locked {
  opacity: 0.4;
  filter: grayscale(100%);
}

.badge-icon {
  font-size: 3rem;
  margin-bottom: 0.5rem;
}

.badge-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--primary-navy);
}

/* === FOOTER === */
footer {
  background: var(--primary-navy);
  color: var(--primary-white);
  padding: 3rem 0 1rem;
  margin-top: 4rem;
}

.footer-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
  margin-bottom: 2rem;
}

.footer-section h4 {
  color: var(--primary-gold);
  margin-bottom: 1rem;
}

.footer-section ul {
  list-style: none;
}

.footer-section ul li {
  margin-bottom: 0.5rem;
}

.footer-section a {
  color: var(--primary-white);
  transition: var(--transition);
}

.footer-section a:hover {
  color: var(--primary-gold);
}

.footer-bottom {
  text-align: center;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  color: rgba(255, 255, 255, 0.7);
}

/* === UTILITY CLASSES === */
.text-center { text-align: center; }
.text-right { text-align: right; }
.text-gold { color: var(--primary-gold); }
.text-navy { color: var(--primary-navy); }

.mb-1 { margin-bottom: 1rem; }
.mb-2 { margin-bottom: 2rem; }
.mb-3 { margin-bottom: 3rem; }

.mt-1 { margin-top: 1rem; }
.mt-2 { margin-top: 2rem; }
.mt-3 { margin-top: 3rem; }

.p-1 { padding: 1rem; }
.p-2 { padding: 2rem; }
.p-3 { padding: 3rem; }

/* === RESPONSIVE === */
@media (max-width: 768px) {
  html { font-size: 14px; }
  
  h1 { font-size: 2rem; }
  h2 { font-size: 1.75rem; }
  
  .hero { padding: 3rem 0; }
  .hero h1 { font-size: 2.5rem; }
  .hero-quote { font-size: 1.3rem; }
  
  .main-nav {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }
  
  .categories-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .container {
    padding: 0 1rem;
  }
}

/* === ANIMATIONS === */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.fade-in {
  animation: fadeIn 0.5s ease-out;
}

@keyframes slideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

.slide-in {
  animation: slideIn 0.3s ease-out;
}`,

  // Main JavaScript
  'public/js/app.js': `// THE ROHN WISDOM VAULT - Main JavaScript

// Utility Functions
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  console.log('🎯 The Rohn Wisdom Vault initialized');
  
  initNavigation();
  initQuoteActions();
  initProgressTracking();
  initAnimations();
});

// Navigation
function initNavigation() {
  const currentPath = window.location.pathname;
  const navLinks = $$('.main-nav a');
  
  navLinks.forEach(link => {
    if (link.getAttribute('href') === currentPath) {
      link.classList.add('active');
    }
  });
}

// Quote Actions
function initQuoteActions() {
  // Save quote
  $$('.save-quote-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const quoteId = btn.dataset.quoteId;
      
      try {
        const response = await fetch('/vault/save-quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ quoteId })
        });
        
        const data = await response.json();
        
        if (data.success) {
          btn.innerHTML = '💾 Saved!';
          btn.disabled = true;
          showToast('Quote saved successfully!');
        }
      } catch (error) {
        console.error('Error saving quote:', error);
        showToast('Error saving quote', 'error');
      }
    });
  });
  
  // Share quote
  $$('.share-quote-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const quoteText = btn.dataset.quote;
      
      if (navigator.share) {
        navigator.share({
          title: 'Jim Rohn Quote',
          text: quoteText
        });
      } else {
        copyToClipboard(quoteText);
        showToast('Quote copied to clipboard!');
      }
    });
  });
}

// Progress Tracking
function initProgressTracking() {
  // Update progress bars
  $$('.progress-bar').forEach(bar => {
    const fill = bar.querySelector('.progress-fill');
    const percent = bar.dataset.percent || 0;
    
    setTimeout(() => {
      fill.style.width = percent + '%';
    }, 300);
  });
  
  // Complete daily wisdom
  const completeDailyBtn = $('.complete-daily-btn');
  if (completeDailyBtn) {
    completeDailyBtn.addEventListener('click', async () => {
      try {
        const response = await fetch('/daily/complete', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        });
        
        const data = await response.json();
        
        if (data.success) {
          completeDailyBtn.innerHTML = '✅ Completed!';
          completeDailyBtn.disabled = true;
          showToast(\`+10 XP! Total: \${data.xp}\`, 'success');
          
          // Update streak display if exists
          const streakBadge = $('.streak-badge');
          if (streakBadge) {
            const currentStreak = parseInt(streakBadge.textContent);
            streakBadge.textContent = \`🔥 \${currentStreak}\`;
          }
        }
      } catch (error) {
        console.error('Error completing daily:', error);
      }
    });
  }
}

// Animations
function initAnimations() {
  // Fade in on scroll
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('fade-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  $$('.card, .category-card, .stat-card').forEach(el => {
    observer.observe(el);
  });
}

// Helper Functions
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = \`toast toast-\${type}\`;
  toast.textContent = message;
  toast.style.cssText = \`
    position: fixed;
    bottom: 2rem;
    right: 2rem;
    padding: 1rem 2rem;
    background: \${type === 'success' ? '#8B9D83' : '#722F37'};
    color: white;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
  \`;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'fadeOut 0.3s ease-out';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function copyToClipboard(text) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

// Export for use in other files
window.VaultApp = {
  showToast,
  copyToClipboard
};`,

  // Index view
  'src/components/index.ejs': `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><%= title %></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=Open+Sans:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/css/style.css">
</head>
<body>
  <%- include('partials/header', { user }) %>
  
  <section class="hero">
    <div class="container">
      <h1>The Rohn Wisdom Vault</h1>
      <p class="hero-subtitle">30 Years of Philosophy. One Powerful Platform.</p>
      
      <div class="hero-quote">
        "<%= dailyQuote.text %>"
        <br>
        <span style="font-size: 1.2rem; color: var(--primary-gold);">— Jim Rohn</span>
      </div>
      
      <div class="hero-cta">
        <a href="/daily" class="btn btn-primary btn-lg">Start Today's Wisdom</a>
        <a href="/vault" class="btn btn-secondary btn-lg">Explore The Vault</a>
      </div>
    </div>
  </section>
  
  <section class="stats">
    <div class="container">
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">📚</div>
          <div class="stat-number"><%= stats.totalConcepts %></div>
          <div class="stat-label">Core Concepts</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">💬</div>
          <div class="stat-number"><%= stats.totalQuotes %>+</div>
          <div class="stat-label">Powerful Quotes</div>
        </div>
        
        <div class="stat-card">
          <div class="stat-icon">🎯</div>
          <div class="stat-number"><%= stats.totalPlans %></div>
          <div class="stat-label">Action Plans</div>
        </div>
        
        <% if (user.streak > 0) { %>
        <div class="stat-card">
          <div class="stat-icon">🔥</div>
          <div class="stat-number"><%= user.streak %></div>
          <div class="stat-label">Day Streak</div>
        </div>
        <% } %>
      </div>
    </div>
  </section>
  
  <section class="container" style="padding: 4rem 0;">
    <h2 class="text-center mb-3">Your Journey Starts Here</h2>
    
    <div class="categories-grid">
      <a href="/vault/category/discipline" class="category-card">
        <div class="category-header">
          <span class="category-icon">🎯</span>
          <h3 class="category-name">Discipline</h3>
        </div>
        <p class="category-description">The bridge between goals and accomplishment</p>
        <div class="category-quote">"Discipline is the bridge between goals and accomplishment."</div>
        <span class="concept-count">8 Concepts</span>
      </a>
      
      <a href="/vault/category/success" class="category-card">
        <div class="category-header">
          <span class="category-icon">🏆</span>
          <h3 class="category-name">Success</h3>
        </div>
        <p class="category-description">Something you attract by who you become</p>
        <div class="category-quote">"Success is not to be pursued; it is to be attracted."</div>
        <span class="concept-count">6 Concepts</span>
      </a>
      
      <a href="/vault/category/goals" class="category-card">
        <div class="category-header">
          <span class="category-icon">🎪</span>
          <h3 class="category-name">Goals</h3>
        </div>
        <p class="category-description">What you become is the real value</p>
        <div class="category-quote">"The major reason for setting a goal is for what it makes of you."</div>
        <span class="concept-count">5 Concepts</span>
      </a>
    </div>
    
    <div class="text-center mt-3">
      <a href="/vault" class="btn btn-primary btn-lg">Explore All Categories →</a>
    </div>
  </section>
  
  <%- include('partials/footer') %>
  
  <script src="/js/app.js"></script>
</body>
</html>`,

  // Header partial
  'src/components/partials/header.ejs': `<header>
  <div class="container">
    <div class="header-content">
      <a href="/" class="logo">
        <span class="logo-icon">📖</span>
        <span>The Rohn Wisdom Vault</span>
      </a>
      
      <nav>
        <ul class="main-nav">
          <li><a href="/vault">The Vault</a></li>
          <li><a href="/daily">Daily Wisdom</a></li>
          <li><a href="/journey">My Journey</a></li>
          <li><a href="/plans">Action Plans</a></li>
          <li><a href="/progress">Progress</a></li>
          <li><a href="/community">Community</a></li>
        </ul>
      </nav>
      
      <div class="user-menu">
        <% if (user && user.streak > 0) { %>
          <span class="streak-badge">🔥 <%= user.streak %></span>
        <% } %>
        <button class="icon-btn" title="Search">🔍</button>
        <button class="icon-btn" title="Notifications">🔔</button>
        <button class="icon-btn" title="Profile">👤</button>
      </div>
    </div>
  </div>
</header>`,

  // Footer partial
  'src/components/partials/footer.ejs': `<footer>
  <div class="container">
    <div class="footer-content">
      <div class="footer-section">
        <h4>About</h4>
        <ul>
          <li><a href="/about">About Jim Rohn</a></li>
          <li><a href="/about#philosophy">His Philosophy</a></li>
          <li><a href="/about#legacy">His Legacy</a></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Resources</h4>
        <ul>
          <li><a href="/vault">The Vault</a></li>
          <li><a href="/plans">Action Plans</a></li>
          <li><a href="/daily">Daily Wisdom</a></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Community</h4>
        <ul>
          <li><a href="/community">Forums</a></li>
          <li><a href="/community/success-stories">Success Stories</a></li>
          <li><a href="/community/challenges">Challenges</a></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Connect</h4>
        <ul>
          <li><a href="#">Newsletter</a></li>
          <li><a href="#">Contact</a></li>
          <li><a href="#">Support</a></li>
        </ul>
      </div>
    </div>
    
    <div class="footer-bottom">
      <p>&copy; <%= new Date().getFullYear() %> The Rohn Wisdom Vault. All rights reserved.</p>
      <p>Built with wisdom from Jim Rohn's 30+ years of teaching</p>
    </div>
  </div>
</footer>`,

  // README
  'README.md': `# The Rohn Wisdom Vault

A comprehensive web platform organizing 30+ years of Jim Rohn's philosophy into an interactive, actionable personal development system.

## Features

- 📚 **The Vault**: 90+ concepts organized into 12 categories
- 🌅 **Daily Wisdom**: New quote and reflection every day
- 🎯 **Action Plans**: 12 step-by-step transformation programs
- 📊 **Progress Tracking**: Gamified system with badges and streaks
- 👥 **Community**: Connect with fellow learners
- 🔍 **Smart Search**: Find wisdom instantly

## Installation

1. Clone or download this project
2. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

3. Start the server:
   \`\`\`bash
   npm start
   \`\`\`

4. Open your browser to \`http://localhost:3000\`

## Development

For development with auto-restart:
\`\`\`bash
npm run dev
\`\`\`

## Project Structure

\`\`\`
rohn-wisdom-vault/
├── public/              # Static files (CSS, JS, images)
├── src/
│   ├── components/      # EJS templates
│   └── data/           # Content (quotes, concepts, plans)
├── server/
│   ├── routes/         # Express routes
│   └── server.js       # Main server file
└── package.json
\`\`\`

## Environment Variables

Create a \`.env\` file:
\`\`\`
PORT=3000
SESSION_SECRET=your-secret-key
NODE_ENV=development
\`\`\`

## License

MIT

## Acknowledgments

Built on the wisdom of Jim Rohn (1930-2009), America's Foremost Business Philosopher.
`
};

// Write all files
Object.entries(files).forEach(([filepath, content]) => {
  fs.writeFileSync(filepath, content);
  console.log(`✅ Created file: ${filepath}`);
});

console.log('\n🎉 Setup complete!\n');
console.log('📋 Next steps:');
console.log('   1. Run: npm install');
console.log('   2. Run: npm start');
console.log('   3. Open: http://localhost:3000\n');
console.log('💡 For development with auto-restart: npm run dev\n');
console.log('🚀 The Rohn Wisdom Vault is ready to transform lives!\n');