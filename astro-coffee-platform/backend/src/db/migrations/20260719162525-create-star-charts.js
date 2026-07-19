'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('star_charts', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
      },
      user_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      subject_name: { type: Sequelize.STRING(120), allowNull: false },
      relation: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'SELF' },
      birth_date: { type: Sequelize.DATEONLY, allowNull: false },
      birth_time: { type: Sequelize.STRING(8), allowNull: false },
      birth_time_known: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      birth_place: { type: Sequelize.STRING(200), allowNull: false },
      birth_lat: { type: Sequelize.DECIMAL(9, 6), allowNull: false },
      birth_lon: { type: Sequelize.DECIMAL(9, 6), allowNull: false },
      birth_timezone: { type: Sequelize.STRING(60), allowNull: false },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'PENDING' },
      chart_json: { type: Sequelize.JSONB },
      interpretation_text: { type: Sequelize.TEXT },
      language: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'en' },
      model_tier_used: { type: Sequelize.STRING(20), defaultValue: 'CHEAP' },
      error_message: { type: Sequelize.STRING(500) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('star_charts', ['user_id']);
    await queryInterface.addIndex('star_charts', ['status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('star_charts');
  },
};
