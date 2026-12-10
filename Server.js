const path = require('path');
const express = require('express');

const locales = {
  ru: require('./locales/ru.json'),
  en: require('./locales/en.json')
};

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

function getLanguage(req) {
  const queryLang = req.query.lang;
  if (queryLang === 'ru' || queryLang === 'en') {
    return queryLang;
  }
  const acceptLang = req.headers['accept-language'] || '';
  return acceptLang.toLowerCase().includes('ru') ? 'ru' : 'en';
}

app.get('/', (req, res) => {
  const lang = getLanguage(req);
  res.render('index', {
    lang,
    t: locales[lang],
    steamUrl: 'https://store.steampowered.com/app/3966280/Army_of_Chat/'
  });
});

app.get('/tos', (req, res) => res.redirect('/?lang=en&legal=terms'));
app.get('/privacy', (req, res) => res.redirect('/?lang=en&legal=privacy'));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Сайт запущен на http://localhost:${PORT}`));
