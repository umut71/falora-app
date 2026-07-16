'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('fortunes', {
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
      image_url: { type: Sequelize.STRING(500), allowNull: false },
      status: { type: Sequelize.STRING(20), allowNull: false, defaultValue: 'PENDING' },
      vision_json: { type: Sequelize.JSONB },
      draft_text: { type: Sequelize.TEXT },
      final_text: { type: Sequelize.TEXT },
      language: { type: Sequelize.STRING(10), allowNull: false, defaultValue: 'en' },
      model_tier_used: { type: Sequelize.STRING(20), defaultValue: 'CHEAP' },
      quality_score: { type: Sequelize.DECIMAL(4, 2) },
      quality_meta: { type: Sequelize.JSONB },
      tts_url: { type: Sequelize.STRING(500) },
      error_message: { type: Sequelize.STRING(500) },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    });

    await queryInterface.addIndex('fortunes', ['user_id']);
    await queryInterface.addIndex('fortunes', ['status']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('fortunes');
  },
};
