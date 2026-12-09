const KeyModel = require('../models/keyModel');

class PlaytestController {
  // Рендер главной страницы
  static async renderHome(req, res) {
    if (!req.isAuthenticated()) {
      return res.render('index', { user: null, keyData: null, error: null });
    }

    const twitchId = req.user.id;
    try {
      // 1. Проверяем наличие уже выданного ключа
      let keyData = await KeyModel.findByTwitchId(twitchId);

      // 2. Если ключа нет — выдаем следующий по порядку
      if (!keyData) {
        keyData = await KeyModel.claimNextKey(twitchId);
      }

      res.render('index', {
        user: req.user,
        keyData: keyData, // Содержит { id, steam_key } или null, если ключи кончились
        error: null
      });
    } catch (err) {
      console.error('Ошибка контроллера:', err);
      res.status(500).render('index', {
        user: req.user,
        keyData: null,
        error: 'Ошибка сервера при обращении к базе данных.'
      });
    }
  }

  // API-метод для кнопки инициализации БД
  static async initDatabase(req, res) {
    try {
      await KeyModel.initTable();
      res.json({ success: true, message: 'Подключение успешно! Таблица playtest_keys готова.' });
    } catch (err) {
      console.error('Ошибка БД:', err);
      res.status(500).json({ success: false, message: 'Ошибка подключения: ' + err.message });
    }
  }
}

module.exports = PlaytestController;
