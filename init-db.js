require('dotenv').config();
const { Pool } = require('pg');

const isCloudSocket = process.env.DB_HOST && process.env.DB_HOST.startsWith('/cloudsql');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  // Для локального подключения по IP часто нужен SSL, а для Unix-сокета в облаке он не требуется
  ssl: isCloudSocket ? false : { rejectUnauthorized: false }
});

async function setupDatabase() {
  const client = await pool.connect();
  try {
    console.log(`Подключение к базе "${process.env.DB_NAME}" установлено...`);

    await client.query(`
      CREATE TABLE IF NOT EXISTS playtest_keys (
        id SERIAL PRIMARY KEY,
        steam_key VARCHAR(64) UNIQUE NOT NULL,
        twitch_id VARCHAR(64) UNIQUE
      );
    `);
    console.log('Таблица "playtest_keys" готова к работе.');
  } catch (err) {
    console.error('Ошибка подключения или создания таблицы:', err);
  } finally {
    client.release();
    await pool.end();
  }
}

setupDatabase();
