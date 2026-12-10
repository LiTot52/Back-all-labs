const Database = require('better-sqlite3');
const console = require('console');
const fs = require('fs')

const db = new Database('lab4.db');
db.pragma('foreign_keys = ON');

const sql = fs.readFileSync('init_db.sql', 'utf8');
db.exec(sql)
console.log('База создана из файла init_db.sql');


// db.exec('DROP TABLE IF EXISTS recipes');

// db.exec(`
//   CREATE TABLE recipes  (
//   id INTEGER PRIMARY KEY AUTOINCREMENT,
//   title TEXT NOT NULL,
//   time INTEGER,
//   difficulty TEXT)`)

// console.log('Таблица создана');


//! INSERT
// const insert = db.prepare('INSERT INTO recipes (title, time, difficulty) VALUES (?,?,?)')

// insert.run('Омлет', 10, 'легко');
// insert.run('Борщ', 90, 'средне');
// insert.run("Блины", 40, "легко");
// insert.run("Плов", 120, "сложно");
// insert.run("Салат Цезарь", 25, "легко");
// insert.run("Лазанья", 100, "сложно");
// insert.run("Сырники", 30, "средне");
// insert.run("Салат Оливье", 35, "средне");

// console.log('Данные добавлены');

//! SELECT
console.log('\n ---Все рецепты---');
const all = db.prepare('SELECT * FROM recipes').all();
console.log(all);

//! SELECT WHERE
console.log('\n ---Рецепты быстрее 40 минут ---');
const fast = db.prepare('SELECT * FROM recipes WHERE time < ?').all(40);
console.log(fast);

//! UPDATE
const upd = db.prepare('UPDATE recipes SET time = ? WHERE id = ?').run(120, 2);
console.log('\n Изменено строк:', upd.changes);

console.log('\n ---После UPDATE---');
console.log(db.prepare('SELECT * FROM recipes WHERE id = ?').get(2));

//! DELETE
const del = db.prepare('DELETE FROM recipes WHERE id = ?').run(3);
console.log('\n Удалено строк:', del.changes);

console.log('\n ---После DELETE---');
console.log(db.prepare(' SELECT * FROM recipes').all());

//! ORDER BY
console.log('\n ---Сортировка (по времени, возрастание)---');
console.log(db.prepare('SELECT * FROM recipes ORDER BY time ASC').all());
console.log('\n ---Сортировка (По названию, по убыванию)---');
console.log(db.prepare('SELECT * FROM recipes ORDER BY title DESC').all());

//! LIMIT / OFFSET
console.log('\n ---Страница 1---');
console.log(db.prepare('SELECT * FROM recipes ORDER BY id LIMIT ? OFFSET ?').all(3, 0));
console.log('\n ---Страница 2---');
console.log(db.prepare('SELECT * FROM recipes ORDER BY id LIMIT ? OFFSET ?').all(3, 3));


//! LIKE
console.log('\n ---Поиск: название содержит "Салат"---');
console.log(db.prepare('SELECT * FROM recipes WHERE title LIKE ?').all('%Салат%'));
//! BETWEEN
console.log('\n ---Время от 30 до 100 минут---');
console.log(db.prepare('SELECT * FROM recipes WHERE time BETWEEN ? AND ?').all(30, 100));



//! IN
// console.log('\n ---Сложность: легко или сложно---');
// console.log(db.prepare('SELECT * FROM recipes WHERE difficulty IN (?,?)').all('легко', 'сложно'));

//! IN (join)
console.log('\n ---Сложность: легко и сложно---');
console.log(db.prepare(`
  SELECT r.title, d.name AS difficulty 
  FROM recipes r
  JOIN difficulty d ON r.difficulty_id = d.id
  WHERE d.name IN (?, ?)
  `).all('легко', 'сложно'));


//! AGREGATE
console.log('\n ---Статистика---');
const stats = db.prepare(`
  SElECT 
    COUNT(*) AS total,
    SUM(time) AS totalTime,
    AVG(time) AS avgTime,
    MAX(time) AS maxTime,
    MIN(time) AS minTime
  FROM recipes
  `).get();
console.log(stats);


//! GROUP BY
// console.log('\n ---Рецепты по сложности---');
// const grouped = db.prepare(`
//   SELECT difficulty, 
//   COUNT(*) AS count, 
//   AVG(time) AS avgTime 
//   FROM recipes
//   GROUP BY difficulty
//   `).all();
// console.log(grouped)

//! GROUP BY (join)
console.log('\n ---Рецепты по сложности---');
console.log(db.prepare(`
  SELECT d.name AS difficulty, COUNT(*) AS count, AVG(r.time) AS avgTime
  FROM recipes r
  JOIN difficulty d ON r.difficulty_id = d.id
  GROUP BY d.name
  `).all());


//! INNER JOIN
console.log('\n ---Рецепты с названием сложности---');
const joined = db.prepare(`
  SELECT r.id, r.title, r.time, d.name AS difficulty
  FROM recipes r
  INNER JOIN difficulty d ON r.difficulty_id = d.id
  `).all();
  console.log(joined);


//! LEFT JOIN
console.log('\n ---Все сложности и количество рецептов---');
console.log(db.prepare(`
  SELECT d.name AS difficulty, COUNT(r.id) AS count
  FROM difficulty d
  LEFT JOIN recipes r ON r.difficulty_id = d.id
  GROUP BY d.name
  `).all());


//! HAVING 
console.log('\n ---Сложности, где больше 2 рецептов---');
console.log(db.prepare(`
  SELECT d.name AS difficulty, COUNT(r.id) AS count
  FROM difficulty d
  JOIN recipes r ON r.difficulty_id = d.id
  GROUP BY d.name
  HAVING COUNT(r.id) > ?
  `).all(2));

//! ПОДЗАПРОС
console.log('\n ---Рецепты дольше среднего времени---');
console.log(db.prepare(`
  SELECT title, time
  FROM recipes
  WHERE time > (SELECT AVG(time) FROM recipes)
`).all());

//! ТРАНЗАКЦИЯ: COMMIT
console.log('\n ---Транзакция: COMMIT---');
db.exec('BEGIN');
db.prepare('INSERT INTO recipes (title, time, difficulty_id) VALUES (?, ?, ?)').run('Пельмени', 60, 2);
db.prepare('UPDATE recipes SET time = ? WHERE title = ?').run(50, 'Пельмени');
db.exec('COMMIT');
console.log(db.prepare('SELECT * FROM recipes WHERE title = ?').get('Пельмени'));


//! ТРАНЗАКЦИЯ: ROLLBACK
console.log('\n ---Транзакция: ROLLBACK---');
db.exec('BEGIN');
db.prepare('DELETE FROM recipes').run();
console.log('Внутри транзакции рецептов', db.prepare('SELECT COUNT(*) AS c FROM recipes').get().c);
db.exec('ROLLBACK')
console.log('После отката рецептов', db.prepare('SELECT COUNT(*)AS c FROM recipes').get().c);

//! INDEX 
console.log('\n ---План запроса с индексом---');
console.log(db.prepare('EXPLAIN QUERY PLAN SELECT * FROM recipes WHERE time > ?').all(50));






console.log(db.prepare(`
  SELECT r.title, d.name AS difficulty
  FROM recipes r
  JOIN difficulty d ON r.difficulty_id = d.id
  WHERE d.name IN (?)
  `).all('сложно'));

db.close();