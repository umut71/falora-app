'use strict';

// Admin denetim kaydı tablosu. Supabase şemasında (supabase/schema.sql)
// benzer bir audit_logs tablosu zaten tanımlı olabilir; bu migration
// tablo mevcutsa eksik kolonları ekler, yoksa sıfırdan oluşturur.
module.exports = {
  async up(queryInterface, Sequelize) {
    const tables = await queryInterface.showAllTables();
    const exists = tables.map((t) => (typeof t === 'string' ? t : t.tableName)).includes('audit_logs');

    if (!exists) {
      await queryInterface.createTable('audit_logs', {
        id: {
          type: Sequelize.UUID,
          defaultValue: Sequelize.literal('uuid_generate_v4()'),
          primaryKey: true,
        },
        admin_user_id: { type: Sequelize.UUID, allowNull: true },
        action: { type: Sequelize.STRING(100), allowNull: false },
        target_type: { type: Sequelize.STRING(50) },
        target_id: { type: Sequelize.STRING(255) },
        payload: { type: Sequelize.JSONB },
        created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
      });
    } else {
      // Supabase schema.sql'deki eski sürümde actor_user_id/details isimleri
      // kullanılmış olabilir — Sequelize modeliyle uyumlu kolonları garanti et.
      const table = await queryInterface.describeTable('audit_logs');
      if (!table.admin_user_id) {
        await queryInterface.addColumn('audit_logs', 'admin_user_id', {
          type: Sequelize.UUID,
          allowNull: true,
        });
      }
      if (!table.target_type) {
        await queryInterface.addColumn('audit_logs', 'target_type', {
          type: Sequelize.STRING(50),
          allowNull: true,
        });
      }
      if (!table.target_id) {
        await queryInterface.addColumn('audit_logs', 'target_id', {
          type: Sequelize.STRING(255),
          allowNull: true,
        });
      }
      if (!table.payload) {
        await queryInterface.addColumn('audit_logs', 'payload', {
          type: Sequelize.JSONB,
          allowNull: true,
        });
      }
    }

    await queryInterface.addIndex('audit_logs', ['admin_user_id'], {
      name: 'idx_audit_logs_admin_user_id',
    }).catch(() => {});
    await queryInterface.addIndex('audit_logs', ['action'], {
      name: 'idx_audit_logs_action',
    }).catch(() => {});
  },

  async down(queryInterface) {
    await queryInterface.dropTable('audit_logs');
  },
};
