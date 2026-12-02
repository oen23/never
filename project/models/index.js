const path = require('path');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false,
});

const Category = require('./Category')(sequelize);
const Article = require('./Article')(sequelize);

Category.hasMany(Article, { foreignKey: 'categoryId' });
Article.belongsTo(Category, { foreignKey: 'categoryId' });

async function syncModels(options = {}) {
  await sequelize.sync(options);
}

module.exports = { sequelize, Category, Article, syncModels };
