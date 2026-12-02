# Вариант 1. Новостной портал — Next.js + Sequelize

`Category 1:N Article`. Учебное задание: модели, связь «один ко многим», `sync()`,
тестовые данные и 5 базовых запросов.

## Стек

- Node.js 24, npm 11
- Sequelize 6 (ORM)
- SQLite (файл `database.sqlite`, ничего дополнительно устанавливать не нужно)

SQLite выбран, чтобы задание запускалось «из коробки». Для MySQL/PostgreSQL
достаточно поменять блок подключения в `models/index.js` — код моделей и
запросов останется тем же.

## Структура

```
project/
├── models/
│   ├── index.js
│   ├── Category.js
│   └── Article.js
├── seed.js
├── queries.js
├── package.json
└── README.md
```

## Запуск

```bash
cd project
npm install
npm run seed      # создаёт database.sqlite и наполняет таблицы
npm run queries   # выполняет 5 запросов и печатает результат
# или одной командой:
npm start
```

`npm run seed` можно запускать повторно: `sync({ force: true })` пересоздаёт
таблицы с нуля, поэтому данные не дублируются.

## Модели и связь

**Category** (`models/Category.js`)

| Поле | Тип | Ограничения |
|------|-----|-------------|
| id | INTEGER | PK, autoIncrement |
| name | STRING | `allowNull: false`, `unique: true` |

**Article** (`models/Article.js`)

| Поле | Тип | Ограничения |
|------|-----|-------------|
| id | INTEGER | PK, autoIncrement |
| title | STRING | `allowNull: false` |
| content | TEXT | — |
| categoryId | INTEGER | FK → `categories.id` |

Связь 1:N задаётся в `models/index.js`:

```js
Category.hasMany(Article, { foreignKey: 'categoryId' });
Article.belongsTo(Category, { foreignKey: 'categoryId' });
```

`hasMany` добавляет к категории методы `getArticles()` / `createArticle()`,
`belongsTo` — к статье `getCategory()`. Именно благодаря `belongsTo`
работает `include: Category` в запросах.

`sync()` создаёт таблицы по описаниям моделей (`CREATE TABLE IF NOT EXISTS`).
В задании он вызывается через хелпер `syncModels()` с `{ force: true }` в
`seed.js`.

## Пять запросов (`queries.js`)

1. **Все статьи** — `Article.findAll({ include: Category })`. Вложенная
   категория приходит в свойстве `Article.Category`.
2. **Статья по id** — `Article.findByPk(1, { include: Category })`.
3. **Статьи категории «Спорт»** — `where` по связанной модели:
   ```js
   Article.findAll({
     include: { model: Category, where: { name: 'Спорт' } },
   });
   ```
   `where` внутри `include` превращается в `INNER JOIN ... WHERE categories.name = 'Спорт'`.
4. **Создать статью** — `Article.create({ title, content, categoryId })`.
5. **Все категории** — `Category.findAll()`.

### Фактический вывод

```
Категории: 1 — Спорт, 2 — Технологии, 3 — Культура, 4 — Наука
Статьи созданы: 5
=== 1. Все статьи ===
#1 Сборная России выиграла товарищеский матч [Спорт]
#2 Новый флагманский смартфон: обзор [Технологии]
#3 Открылась выставка современного искусства [Культура]
#4 Учёные обнаружили новый вид глубоководных рыб [Наука]
#5 Итоги чемпионата города по лёгкой атлетике [Спорт]
=== 3. Статьи категории «Спорт» ===
#1 Сборная России выиграла товарищеский матч [Спорт]
#5 Итоги чемпионата города по лёгкой атлетике [Спорт]
=== 4. Создание новой статьи ===
Создана статья: #6 Открытие нового стадиона отложено на месяц (categoryId=1)
```

## Соответствие критериям

| Критерий | Баллы | Где выполнено |
|----------|-------|---------------|
| 2–3 модели с правильными типами | 20 | `models/Category.js`, `models/Article.js` — типы, `notNull`, `unique`, `text` |
| Связь 1:N работает (include) | 20 | `models/index.js` + запросы 1 и 3 |
| `sync()` создаёт таблицы | 10 | `models/index.js` → `syncModels()`, вызов в `seed.js` |
| 3–5 тестовых записей | 10 | `seed.js`: 4 категории, 5 статей (`bulkCreate`) |
| 4–5 запросов выполняются | 25 | `queries.js`: 5 запросов |
| **Итого** | **85** | |

## Где здесь Next.js

Модели — обычный Node-модуль, поэтому их можно подключать прямо в route
handlers Next.js (App Router, `app/api/articles/route.js`):

```js
import { Article, Category } from '@/models';

export async function GET() {
  const articles = await Article.findAll({ include: Category });
  return Response.json(articles);
}
```

Важно: в Next.js лучше создать **один** экземпляр Sequelize и
переиспользовать его (иначе dev-режим с hot reload плодит подключения).
Обычно выносят `models/index.js` в `lib/` и кешируют в `globalThis`. Для
учебного задания достаточно `node seed.js` + `node queries.js` — именно это
и проверяется по критериям.

## Как переделать под другой вариант

Меняются только три файла:

1. `models/Category.js` и `models/Article.js` → ваши две модели с полями из
   варианта (например, `Team`/`Player`, `Genre`/`Movie`, `User`/`Ad`);
2. `models/index.js` → одна строка `hasMany` / `belongsTo` с нужным `foreignKey`;
3. `seed.js` и `queries.js` → тестовые данные и 5 запросов из вашего варианта.

Структура проекта, `sync()`, `include` и остальная обвязка не меняются.

## Возможные вопросы на защите

- **Зачем нужны обе стороны связи?** `hasMany` даёт методы категории
  (`getArticles`), `belongsTo` добавляет к статье свойство `Category` при
  `include` и внешний ключ при создании.
- **Почему `categoryId` объявлен явно?** Чтобы имя колонки в БД точно
  совпадало с `foreignKey` в ассоциации и не зависело от настроек.
- **Что делает `force: true`?** `DROP TABLE` + `CREATE TABLE`; без него
  `sync()` только создаёт отсутствующие таблицы.
