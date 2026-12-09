require('dotenv').config();
const path = require('path');
const express = require('express');
const session = require('express-session');
const passport = require('passport');
const TwitchStrategy = require('passport-twitch-new').Strategy;
const PlaytestController = require('./controllers/playtestController');

const app = express();

// 1. Настройка шаблонизатора EJS и статики (CSS, JS, картинки)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

// 2. Настройка сессий и Twitch OAuth
app.use(session({
  secret: process.env.SESSION_SECRET || 'fallback_secret_key',
  resave: false,
  saveUninitialized: false
}));
app.use(passport.initialize());
app.use(passport.session());

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((obj, done) => done(null, obj));

passport.use(new TwitchStrategy({
    clientID: process.env.TWITCH_CLIENT_ID,
    clientSecret: process.env.TWITCH_CLIENT_SECRET,
    callbackURL: process.env.CALLBACK_URL,
    scope: "user:read:email"
  },
  (accessToken, refreshToken, profile, done) => done(null, profile)
));

// 3. Маршруты (Routes)
app.get('/', PlaytestController.renderHome);

app.get('/auth/twitch', passport.authenticate('twitch'));
app.get('/auth/twitch/callback', passport.authenticate('twitch', { failureRedirect: '/' }), (req, res) => {
  res.redirect('/');
});

app.get('/tos', (req, res) => res.redirect('/?legal=terms'));
app.get('/privacy', (req, res) => res.redirect('/?legal=privacy'));

// 4. Запуск сервера
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Сервер запущен на http://localhost:${PORT}`));
