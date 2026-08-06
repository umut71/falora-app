'use strict';

// Profil sistemi için users tablosuna yeni alanlar ekler:
// first_name, last_name, avatar_url, bio, timezone, birth_date, birth_time,
// birth_time_known ve birth_place. (display_name ve language zaten mevcut.)
module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('users');

    if (!table.first_name) {
      await queryInterface.addColumn('users', 'first_name', {
        type: Sequelize.STRING(80),
        allowNull: true,
      });
    }
    if (!table.last_name) {
      await queryInterface.addColumn('users', 'last_name', {
        type: Sequelize.STRING(80),
        allowNull: true,
      });
    }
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
    if (!table.birth_date) {
      await queryInterface.addColumn('users', 'birth_date', {
        type: Sequelize.DATEONLY,
        allowNull: true,
      });
    }
    if (!table.birth_time) {
      await queryInterface.addColumn('users', 'birth_time', {
        type: Sequelize.STRING(8),
        allowNull: true,
      });
    }
    if (!table.birth_time_known) {
      await queryInterface.addColumn('users', 'birth_time_known', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      });
    }
    if (!table.birth_place) {
      await queryInterface.addColumn('users', 'birth_place', {
        type: Sequelize.STRING(200),
        allowNull: true,
      });
    }
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('users', 'first_name');
    await queryInterface.removeColumn('users', 'last_name');
    await queryInterface.removeColumn('users', 'avatar_url');
    await queryInterface.removeColumn('users', 'bio');
    await queryInterface.removeColumn('users', 'timezone');
    await queryInterface.removeColumn('users', 'birth_date');
    await queryInterface.removeColumn('users', 'birth_time');
    await queryInterface.removeColumn('users', 'birth_time_known');
    await queryInterface.removeColumn('users', 'birth_place');
  },
};
