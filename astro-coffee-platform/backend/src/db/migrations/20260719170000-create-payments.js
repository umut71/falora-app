'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payments', {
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
      provider: { type: Sequelize.STRING(20), allowNull: false },
      package_code: { type: Sequelize.STRING(30), allowNull: false },
      credits_granted: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      questions_granted: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      amount_gross: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      amount_net: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      commission_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      tax_amount: { type: Sequelize.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
      currency: { type: Sequelize.STRING(3), allowNull: false },
      provider_transaction_id: { type: Sequelize.STRING(255) },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'PENDING' },
      raw_payload: { type: Sequelize.JSONB },
      failure_reason: { type: Sequelize.STRING(500) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('payments', ['user_id']);
    await queryInterface.addIndex('payments', ['status']);
    await queryInterface.addIndex('payments', ['provider', 'provider_transaction_id'], {
      unique: true,
      name: 'uniq_payments_provider_txn',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('payments');
  },
};
