'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('pricing_table', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('uuid_generate_v4()'),
        primaryKey: true,
      },
      tier: { type: Sequelize.STRING(20), allowNull: false },
      country: { type: Sequelize.STRING(2), allowNull: false },
      currency: { type: Sequelize.STRING(3), allowNull: false },
      base_price: { type: Sequelize.DECIMAL(10, 2), allowNull: false },
      tax_rate: { type: Sequelize.DECIMAL(5, 4), allowNull: false, defaultValue: 0 },
      commission_rate: { type: Sequelize.DECIMAL(5, 4), allowNull: false, defaultValue: 0.3 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('pricing_table', ['tier', 'country']);
    await queryInterface.addConstraint('pricing_table', {
      fields: ['tier', 'country'],
      type: 'unique',
      name: 'uniq_pricing_tier_country',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('pricing_table');
  },
};
