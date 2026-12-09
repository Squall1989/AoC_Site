require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../config/db');
const KeyModel = require('../models/keyModel');

async function runImport() {
  // Путь к файлу можно передать аргументом (node scripts/importKeys.js mykeys.txt) или использовать keys.txt по умолчанию
  const fileName = process.argv[2] || 'keys.txt';
  const filePath = path.resolve(process.cwd(), fileName);

  if (!fs.existsSync(filePath)) {
    console.error(`Файл не найден: ${filePath}`);
    process.exit(1);
  }

  try {
    // Читаем файл и разбиваем построчно (поддерживает и Windows \r\n, и Linux \n)
    const rawContent = fs.readFileSync(filePath, 'utf-8');
    const keys = rawContent
      .split(/\r?\n/)
      .map(line => line.trim().replace(/^["']|["']$/g, '')) // Убираем пробелы и кавычки
      .filter(line => line.length > 0); // Игнорируем пустые строки

    if (keys.length === 0) {
      console.log('В файле не найдено ни одного ключа.');
      return;
    }

    console.log(`Найдено ключей в файле: ${keys.length}. Начинаю загрузку в БД...`);
    await KeyModel.initTable(); // На случай, если таблица еще не создана
    const addedCount = await KeyModel.bulkInsert(keys);

    console.log(`Готово! Успешно добавлено новых ключей: ${addedCount} (дубликаты пропущены).`);
  } catch (err) {
    console.error('Ошибка при импорте ключей:', err);
  } finally {
    await pool.end();
  }
}

runImport();
