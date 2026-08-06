'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('fortunes');
    if (!table.credit_charged) {
      await queryInterface.addColumn('fortunes', 'credit_charged', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }
    if (!table.credit_refunded) {
      await queryInterface.addColumn('fortunes', 'credit_refunded', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable('fortunes');
    if (table.credit_charged) {
      await queryInterface.removeColumn('fortunes', 'credit_charged');
    }
    if (table.credit_refunded) {
      await queryInterface.removeColumn('fortunes', 'credit_refunded');
    }
  },
};
