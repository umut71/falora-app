'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('credit_transactions', {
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
      type: { type: Sequelize.STRING(20), allowNull: false },
      amount: { type: Sequelize.INTEGER, allowNull: false },
      reason: { type: Sequelize.STRING(255) },
      balance_after: { type: Sequelize.INTEGER, allowNull: false },
      created_by: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'SYSTEM' },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('credit_transactions', ['user_id']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('credit_transactions');
  },
};
