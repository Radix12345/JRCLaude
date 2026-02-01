const express = require('express');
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
  console.log(`\n🎯 The Rohn Wisdom Vault is running!\n`);
  console.log(`📍 Local: http://localhost:${PORT}`);
  console.log(`\n✨ Ready to transform lives with Jim Rohn's wisdom\n`);
});