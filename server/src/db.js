import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { DB_PATH } from './config.js';

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

export function initSchema() {
  const sql = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8');
  db.exec(sql);
  migrateSchema();
}

function hasColumn(table, column) {
  return db
    .prepare(`PRAGMA table_info(${table})`)
    .all()
    .some((item) => item.name === column);
}

function addColumn(table, column, definition) {
  if (!hasColumn(table, column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

// Nâng cấp CSDL cũ lên schema Sprint 2 mà không mất dữ liệu hiện có.
function migrateSchema() {
  addColumn('contracts', 'contract_code', 'TEXT');
  addColumn('contracts', 'deposit', 'REAL NOT NULL DEFAULT 0');
  addColumn('contracts', 'note', 'TEXT');
  addColumn('contracts', 'terminated_at', 'TEXT');
  addColumn('contracts', 'updated_at', 'TEXT');

  addColumn('invoices', 'electricity_start', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'electricity_end', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'water_start', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'water_end', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'electricity_price', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'water_price', 'REAL NOT NULL DEFAULT 0');
  addColumn('invoices', 'note', 'TEXT');
  addColumn('invoices', 'paid_at', 'TEXT');

  addColumn('notifications', 'audience', "TEXT NOT NULL DEFAULT 'all'");
  addColumn('notifications', 'student_id', 'INTEGER');
  addColumn('notifications', 'is_pinned', 'INTEGER NOT NULL DEFAULT 0');
  addColumn('notifications', 'updated_at', 'TEXT');

  addColumn('maintenance_requests', 'title', 'TEXT');
  addColumn('maintenance_requests', 'response_note', 'TEXT');
  addColumn('maintenance_requests', 'handled_by', 'INTEGER');
  addColumn('maintenance_requests', 'updated_at', 'TEXT');

  // Sprint 3 (bổ sung 3.5): đổi mật khẩu lần đầu và vô hiệu hóa phiên đăng nhập cũ.
  addColumn('users', 'must_change_password', 'INTEGER NOT NULL DEFAULT 0');
  addColumn('users', 'token_version', 'INTEGER NOT NULL DEFAULT 0');

  db.exec(
    `UPDATE contracts
     SET contract_code = 'HD-' || printf('%04d', id)
     WHERE contract_code IS NULL OR contract_code = ''`,
  );
  db.exec('UPDATE contracts SET updated_at = COALESCE(updated_at, created_at)');
  db.exec(
    `UPDATE notifications
     SET audience = COALESCE(audience, 'all'),
         is_pinned = COALESCE(is_pinned, 0)`,
  );
  db.exec(
    'UPDATE maintenance_requests SET updated_at = COALESCE(updated_at, created_at)',
  );
  db.exec(
    `CREATE UNIQUE INDEX IF NOT EXISTS ux_contracts_code
       ON contracts(contract_code) WHERE contract_code IS NOT NULL`,
  );
  db.exec(
    'CREATE INDEX IF NOT EXISTS ix_notifications_student ON notifications(student_id)',
  );
}

export function transaction(fn) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = fn();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    try {
      db.exec('ROLLBACK');
    } catch {
      /* ignore rollback error */
    }
    throw error;
  }
}
