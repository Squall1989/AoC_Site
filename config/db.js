const { Pool } = require('pg');

const isCloudSocket = process.env.DB_HOST && process.env.DB_HOST.startsWith('/cloudsql');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  ssl: isCloudSocket ? false : { rejectUnauthorized: false }
});

module.exports = pool;
