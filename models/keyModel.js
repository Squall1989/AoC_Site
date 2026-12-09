const pool = require('../config/db');

class KeyModel {
  // Создание таблицы
  static async initTable() {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS playtest_keys (
        id SERIAL PRIMARY KEY,
        steam_key VARCHAR(64) UNIQUE NOT NULL,
        twitch_id VARCHAR(64) UNIQUE
      );
    `);
  }

  // Проверка, получал ли пользователь ключ ранее
  static async findByTwitchId(twitchId) {
    const res = await pool.query(
      'SELECT id, steam_key FROM playtest_keys WHERE twitch_id = $1',
      [twitchId]
    );
    return res.rows[0] || null;
  }

  // Взятие следующего свободного ключа строго по порядку id (с защитой от одновременных кликов)
  static async claimNextKey(twitchId) {
    const res = await pool.query(`
      UPDATE playtest_keys
      SET twitch_id = $1
      WHERE id = (
        SELECT id FROM playtest_keys
        WHERE twitch_id IS NULL
        ORDER BY id ASC
        LIMIT 1
        FOR UPDATE SKIP LOCKED
      )
      RETURNING id, steam_key;
    `, [twitchId]);
    return res.rows[0] || null;
  }

  // Массовая вставка ключей из массива (используется скриптом импорта)
  static async bulkInsert(keys) {
    const client = await pool.connect();
    let insertedCount = 0;
    try {
      await client.query('BEGIN');
      for (const key of keys) {
        const res = await client.query(
          'INSERT INTO playtest_keys (steam_key) VALUES ($1) ON CONFLICT (steam_key) DO NOTHING',
          [key]
        );
        insertedCount += res.rowCount;
      }
      await client.query('COMMIT');
      return insertedCount;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = KeyModel;
