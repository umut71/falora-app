'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('horoscopes', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
      },
      sign: { type: Sequelize.STRING(20), allowNull: false },
      language: { type: Sequelize.STRING(10), allowNull: false },
      for_date: { type: Sequelize.DATEONLY, allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: false },
      model_used: { type: Sequelize.STRING(50), allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('horoscopes', ['for_date', 'sign', 'language']);
    await queryInterface.addConstraint('horoscopes', {
      fields: ['sign', 'language', 'for_date'],
      type: 'unique',
      name: 'uniq_horoscope_sign_lang_date',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('horoscopes');
  },
};
