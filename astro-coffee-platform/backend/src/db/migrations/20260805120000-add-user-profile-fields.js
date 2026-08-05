'use strict';

// Profil sistemi için users tablosuna yeni alanlar ekler:
// avatar_url, bio, timezone. (display_name ve language zaten mevcut.)
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('users');

    if (!table.avatar_url) {
      await queryInterface.addColumn('users', 'avatar_url', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!table.bio) {
      await queryInterface.addColumn('users', 'bio', {
        type: Sequelize.STRING(500),
        allowNull: true,
      });
    }
    if (!table.timezone) {
      await queryInterface.addColumn('users', 'timezone', {
        type: Sequelize.STRING(64),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'avatar_url');
    await queryInterface.removeColumn('users', 'bio');
    await queryInterface.removeColumn('users', 'timezone');
  },
};
