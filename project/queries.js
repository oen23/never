const { sequelize, Category, Article } = require('./models');

function printArticle(article) {
  const category = article.Category ? ` [${article.Category.name}]` : '';
  return `#${article.id} ${article.title}${category}`;
}

async function main() {
  console.log('\n=== 1. Все статьи (findAll + include) ===');
  const allArticles = await Article.findAll({
    include: Category,
    order: [['id', 'ASC']],
  });
  allArticles.forEach((a) => console.log(printArticle(a)));
  console.log(`Всего статей: ${allArticles.length}`);

  console.log('\n=== 2. Статья по id (findByPk) ===');
  const article = await Article.findByPk(1, { include: Category });
  if (article) {
    console.log(printArticle(article));
    console.log(`Содержание: ${article.content}`);
  } else {
    console.log('Статья с id=1 не найдена');
  }

  console.log('\n=== 3. Статьи категории «Спорт» (where + include) ===');
  const sportArticles = await Article.findAll({
    include: {
      model: Category,
      where: { name: 'Спорт' },
    },
  });
  sportArticles.forEach((a) => console.log(printArticle(a)));

  console.log('\n=== 4. Создание новой статьи (create) ===');
  const sport = await Category.findOne({ where: { name: 'Спорт' } });
  const created = await Article.create({
    title: 'Открытие нового стадиона отложено на месяц',
    content: 'Причина — дополнительные работы на трибунах.',
    categoryId: sport.id,
  });
  console.log(`Создана статья: #${created.id} ${created.title} (categoryId=${created.categoryId})`);

  console.log('\n=== 5. Все категории (findAll) ===');
  const categories = await Category.findAll({ order: [['id', 'ASC']] });
  categories.forEach((c) => console.log(`#${c.id} ${c.name}`));
}

main()
  .catch((err) => {
    console.error('Ошибка запросов:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await sequelize.close();
  });
