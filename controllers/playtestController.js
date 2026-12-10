const KeyModel = require('../models/keyModel');
const locales = {
  ru: require('../locales/ru.json'),
  en: require('../locales/en.json')
};

class PlaytestController {
  static getLanguage(req) {

    const queryLang = req.query.lang;
    if (queryLang === 'en' || queryLang === 'ru') {
      return queryLang;
    }

    const acceptLang = req.headers['accept-language'] || '';
    return acceptLang.toLowerCase().includes('ru') ? 'ru' : 'en';
  }

  static async renderHome(req, res) {
    const lang = PlaytestController.getLanguage(req);
    const t = locales[lang];

    if (!req.isAuthenticated()) {
      return res.render('index', {
        user: null,
        keyData: null,
        error: null,
        lang,
        t
      });
    }

    const twitchId = req.user.id;
    try {
      let keyData = await KeyModel.findByTwitchId(twitchId);

      if (!keyData) {
        keyData = await KeyModel.claimNextKey(twitchId);
      }

      res.render('index', {
        user: req.user,
        keyData: keyData,
        error: null,
        lang,
        t
      });
    } catch (err) {
      console.error('Ошибка контроллера:', err);
      res.status(500).render('index', {
        user: req.user,
        keyData: null,
        error: t.errors.dbError,
        lang,
        t
      });
    }
  }
}

module.exports = PlaytestController;
