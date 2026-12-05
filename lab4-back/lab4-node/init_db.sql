DROP TABLE IF EXISTS recipes;

DROP TABLE IF EXISTS difficulty;

CREATE TABLE
	difficulty (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE
	);

CREATE TABLE
	recipes (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		time INTEGER,
		difficulty_id INTEGER NOT NULL,
		FOREIGN KEY (difficulty_id) REFERENCES difficulty(id)
	);

INSERT INTO difficulty (name) VALUES ('легко'),('средне'), ('сложно'), ('экспертно');

INSERT INTO recipes (title, time, difficulty_id) VALUES
  ('Омлет', 10, 1),
  ('Борщ', 90, 2),
  ('Блины', 40, 1),
  ('Плов', 120, 3),
  ('Салат Цезарь', 25, 1),
  ('Лазанья', 100, 3),
  ('Сырники', 30, 2),
  ('Салат Оливье', 35, 2);

CREATE INDEX idx_recipes_time ON recipes (time);
