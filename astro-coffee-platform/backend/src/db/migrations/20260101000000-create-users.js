'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    await queryInterface.createTable('users', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
      },
      email: { type: Sequelize.STRING(255), allowNull: false, unique: true },
      password_hash: { type: Sequelize.STRING(255), allowNull: false },
      display_name: { type: Sequelize.STRING(120) },
      language: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'en' },
      country: { type: Sequelize.STRING(2), allowNull: false, defaultValue: 'US' },
      currency: { type: Sequelize.STRING(3), allowNull: false, defaultValue: 'USD' },
      device_id: { type: Sequelize.STRING(255) },
      subscription_tier: {
        type: Sequelize.STRING(20),
        allowNull: false,
        defaultValue: 'FREE',
      },
      remaining_credits: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 },
      remaining_questions: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      last_free_fortune_at: { type: Sequelize.DATE },
      is_admin: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
      is_active: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: true },
      refresh_token_hash: { type: Sequelize.STRING(255) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('users', ['email']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('users');
  },
};
