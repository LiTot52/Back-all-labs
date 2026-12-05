# Лабораторная работа №4:
## Тема: Основы SQL. Работа с SQLite

**Студент:** Геграев Ислам Русланович  
**Группа:** ПИЖ-б-о-25-2  
**Вариант:** 11  
**Уровень:** Продвинутый  
**Технологии:** Node.js + better-sqlite3 + SQLite


## Содержание
- [Лабораторная работа №4:](#лабораторная-работа-4)
	- [Тема: Основы SQL. Работа с SQLite](#тема-основы-sql-работа-с-sqlite)
	- [Содержание](#содержание)
	- [Цель работы](#цель-работы)
	- [Теоретическое обоснование](#теоретическое-обоснование)
	- [Структура проекта](#структура-проекта)
	- [Выполнение практического примера](#выполнение-практического-примера)
		- [Команды для запуска](#команды-для-запуска)
	- [Выполнение индивидуального задания](#выполнение-индивидуального-задания)
	- [Результаты работы](#результаты-работы)
	- [Ответы на контрольные вопросы](#ответы-на-контрольные-вопросы)
	- [Вывод](#вывод)
	- [Рекомендуемые источники](#рекомендуемые-источники)


## Цель работы
Освоить базовые операции SQL: научиться создавать таблицы, наполнять их данными, выполнять выборку, обновление и удаление записей. Понять разницу между SQL-запросами и работой с данными в памяти, а также использовать SQLite как локальную СУБД для прототипирования и обучения.


## Теоретическое обоснование
**SQL** (Structured Query Language) — язык структурированных запросов к реляционным базам данных. С его помощью описывают структуру данных и выполняют операции над записями. В работе используются:

- **DDL** — создание и удаление таблиц (`CREATE TABLE`, `DROP TABLE`);
- **DML** — добавление, выборка, изменение и удаление записей (`INSERT`, `SELECT`, `UPDATE`, `DELETE`);
- **TCL** — управление транзакциями (`BEGIN`, `COMMIT`, `ROLLBACK`).

**SQLite** — встраиваемая реляционная СУБД, которая хранит данные в файле и не требует отдельного сервера. В проекте доступ к SQLite из Node.js выполняется с помощью библиотеки `better-sqlite3`. Запросы с параметрами (`?`) позволяют передавать значения отдельно от SQL-текста.

В практической части рассматриваются фильтрация (`WHERE`), сортировка (`ORDER BY`), ограничение и постраничная выборка (`LIMIT` / `OFFSET`), поиск по шаблону (`LIKE`), диапазоны (`BETWEEN`), агрегатные функции, группировка (`GROUP BY` / `HAVING`), соединение таблиц (`JOIN`) и подзапросы. Внешний ключ связывает записи рецептов с таблицей сложностей; для поля времени приготовления создаётся индекс, а план запроса по этому полю выводится отдельно.


## Структура проекта

| Файл | Назначение |
| ---- | ---------- |
| `lab4-node/app.js` | Практический пример SQL-операций на таблице городов |
| `lab4-node/app_individual.js` | Индивидуальное задание на таблицах рецептов и сложностей |
| `lab4-node/init_db.sql` | Создание и заполнение таблиц, а также создание индекса |
| `lab4-node/lab4.db` | Файл базы данных SQLite |
| `lab4-node/package.json` | Зависимости проекта: `better-sqlite3` и `express` |


## Выполнение практического примера
В файле `app.js` создаётся таблица `cities` с полями `id`, `name`, `population`, `country` и `area`. Перед заполнением таблица очищается, затем добавляются шесть городов. Для запросов используются подготовленные выражения и параметры.

Пример создания таблицы и выборки городов с населением больше указанного значения:

```js
db.exec(`
  CREATE TABLE IF NOT EXISTS cities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    population INTEGER,
    country TEXT DEFAULT 'Россия',
    area REAL
  )
`);

const big = db
  .prepare('SELECT * FROM cities WHERE population > ?')
  .all(1500000);
```

В примере также выполняются сортировка по населению, выборка первых трёх строк, обновление населения города с `id = 1`, удаление записи с `id = 6`, агрегирование общей и средней численности населения, а также поиск названий по шаблону `%бург%`.

### Команды для запуска
Команды выполняются из каталога `lab4-node`:

```bash
node app.js
node app_individual.js
```

`app.js` создаёт или открывает файл `lab4.db` относительно текущего каталога. Индивидуальный пример сначала выполняет SQL-команды из `init_db.sql`, после чего последовательно выводит результаты запросов в консоль.


## Выполнение индивидуального задания
**Вариант 11, продвинутый уровень.** В индивидуальном примере предметная область — рецепты. Данные разделены на две таблицы:

| Таблица | Поля |
| ------- | ---- |
| `recipes` | `id`, `title`, `time`, `difficulty_id` |
| `difficulty` | `id`, `name` |

Поле `recipes.difficulty_id` — внешний ключ на `difficulty.id`. Названия сложностей уникальны. В `init_db.sql` создаются четыре уровня сложности и восемь исходных рецептов, а также индекс `idx_recipes_time` по полю `recipes.time`.

```sql
CREATE TABLE difficulty (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE
);

CREATE TABLE recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  time INTEGER,
  difficulty_id INTEGER NOT NULL,
  FOREIGN KEY (difficulty_id) REFERENCES difficulty(id)
);

CREATE INDEX idx_recipes_time ON recipes (time);
```

В `app_individual.js` соединение открывается через `better-sqlite3`, включается проверка внешних ключей и выполняется SQL-скрипт инициализации. Затем реализованы:

- выборка всех рецептов и фильтр рецептов быстрее 40 минут;
- изменение времени приготовления рецепта и удаление записи по `id`;
- сортировка по времени и названию, выбор страниц с помощью `LIMIT` и `OFFSET`;
- поиск названий через `LIKE` и отбор по диапазону времени через `BETWEEN`;
- соединение рецептов со сложностями, фильтрация по нескольким сложностям через `IN`;
- агрегирование общего количества и времени, группировка по сложности;
- `INNER JOIN` и `LEFT JOIN`, группировка с условием `HAVING`;
- подзапрос для поиска рецептов, время которых больше среднего.

**Полный листинг индивидуальной реализации (`app_individual.js`):**

```js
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
console.log('\n ---Сложность: легко или сложно---');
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
  GROUP By d.name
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

db.close();
```


## Результаты работы
В реализации показаны операции создания таблиц и наполнения их начальными данными, выборки и изменения записей. Для рецептов проверяются запросы с фильтрами, сортировкой, пагинацией, агрегатами, соединением таблиц и подзапросом; отдельно демонстрируются фиксация и откат транзакций. База хранится в локальном файле `lab4.db`, а результаты запросов выводятся в консоль Node.js.


## Ответы на контрольные вопросы

**1. Что такое SQL и для чего он используется?**  
SQL — язык для описания структуры реляционной базы данных и выполнения запросов к её данным: добавления, чтения, изменения и удаления записей.

**2. Чем SQLite отличается от серверной СУБД?**  
SQLite хранит базу в файле и работает как встроенная библиотека приложения; отдельный сервер для локальной работы не требуется.

**3. Для чего нужны первичный и внешний ключи?**  
Первичный ключ однозначно идентифицирует строку таблицы. Внешний ключ связывает строку с записью в другой таблице. В этой работе `recipes.difficulty_id` ссылается на `difficulty.id`.

**4. Для чего используются `WHERE`, `ORDER BY` и `LIMIT`?**  
`WHERE` фильтрует строки, `ORDER BY` задаёт порядок сортировки, а `LIMIT` ограничивает число возвращаемых строк. Вместе с `OFFSET` он используется для постраничной выборки.

**5. Чем отличаются `INNER JOIN` и `LEFT JOIN`?**  
`INNER JOIN` возвращает строки с совпадениями в обеих таблицах. `LEFT JOIN` сохраняет все строки левой таблицы, даже если соответствующая запись справа отсутствует.

**6. Для чего нужны транзакции?**  
Транзакция объединяет несколько операций в единый блок: `COMMIT` фиксирует изменения, а `ROLLBACK` отменяет их. В примере это показано на добавлении и пробном удалении рецептов.

**7. Для чего создаётся индекс?**  
Индекс помогает СУБД быстрее находить строки по индексированному столбцу. В проекте индекс создан для поля `time`; план выполнения запроса выводится через `EXPLAIN QUERY PLAN`.


## Вывод
Освоил базовые операции SQL и работу с SQLite из Node.js. Научился создавать связанные таблицы, выполнять параметризованные запросы, фильтрацию, сортировку, агрегирование и соединение данных. На примере транзакций изучил фиксацию и отмену изменений, а на индексе — способ оптимизации поиска по столбцу.


## Рекомендуемые источники

1. **Методические указания. Лабораторная работа №4. Основы SQL. Работа с SQLite.**
2. **SQLite — язык SQL:** https://www.sqlite.org/lang.html
3. **SQLite — оператор SELECT:** https://www.sqlite.org/lang_select.html
4. **better-sqlite3 — репозиторий и документация:** https://github.com/WiseLibs/better-sqlite3
