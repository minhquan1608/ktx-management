import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';

const enabled = process.env.RUN_IMPORT_PERF === '1';

test(
  '18. Hiệu năng: nhập 1000 sinh viên từ Excel trong khoảng 30 giây',
  { skip: !enabled, timeout: 180000 },
  async () => {
    const dbFile = path.join(
      os.tmpdir(),
      `ktx-perf-test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`,
    );
    process.env.DB_PATH = dbFile;
    process.env.JWT_SECRET = 'perf-test-secret';

    const { createApp } = await import('../src/app.js');
    const { seedDatabase } = await import('../src/seed.js');
    const { db } = await import('../src/db.js');
    const { verifyPassword } = await import('../src/auth.js');

    const app = createApp();
    seedDatabase({ force: true });
    const server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const base = `http://127.0.0.1:${server.address().port}/api`;

    try {
      const login = await fetch(`${base}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'quanly', password: 'QuanLy@123' }),
      });
      assert.equal(login.status, 200);
      const { token } = await login.json();

      const headers = [
        'số thứ tự',
        'mssv',
        'họ và tên',
        'giới tính',
        'ngày sinh',
        'lớp',
        'khoa',
        'sđt',
        'email',
        'địa chỉ',
      ];
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet('Danh sách sinh viên');
      sheet.addRow(headers);
      for (let i = 1; i <= 1000; i += 1) {
        const suffix = String(i).padStart(4, '0');
        sheet.addRow([
          i,
          `PERF${suffix}`,
          `Sinh viên hiệu năng ${i}`,
          i % 2 === 0 ? 'Nữ' : 'Nam',
          i % 3 === 0 ? '2003-05-06' : '06/05/2003',
          `CNTT${String((i % 10) + 1).padStart(2, '0')}`,
          'Khoa Công nghệ Thông tin',
          `09${String(10000000 + i).slice(-8)}`,
          `perf${suffix}@example.com`,
          `Địa chỉ ${i}`,
        ]);
      }
      const buffer = Buffer.from(await workbook.xlsx.writeBuffer());

      const startedAt = Date.now();
      const response = await fetch(`${base}/students/import`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type':
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          'X-File-Name': encodeURIComponent('1000_sinh_vien.xlsx'),
        },
        body: buffer,
      });
      const data = await response.json();
      const elapsedMs = Date.now() - startedAt;
      assert.equal(response.status, 200, JSON.stringify(data));
      assert.deepEqual(
        {
          total: data.summary.total,
          success: data.summary.success,
          skipped: data.summary.skipped,
          error: data.summary.error,
        },
        { total: 1000, success: 1000, skipped: 0, error: 0 },
      );
      assert.ok(elapsedMs < 30000, `Thời gian nhập ${elapsedMs}ms vượt quá 30 giây`);
      // Chỉ in thời gian, tuyệt đối không in mật khẩu.
      console.log(`1000 dòng: ${elapsedMs} ms (${(elapsedMs / 1000).toFixed(2)} giây)`);

      const resultWorkbook = new ExcelJS.Workbook();
      await resultWorkbook.xlsx.load(Buffer.from(data.resultFile, 'base64'));
      const accountSheet = resultWorkbook.getWorksheet('Tài khoản');
      assert.equal(accountSheet.rowCount, 1001);
      assert.equal(resultWorkbook.getWorksheet('Lỗi'), undefined);

      const credentials = [];
      for (const rowNumber of [2, 501, 1001]) {
        const row = accountSheet.getRow(rowNumber);
        credentials.push({
          username: row.getCell(4).text,
          password: row.getCell(5).text,
        });
        assert.equal(row.getCell(5).numFmt, '@');
      }

      for (const credential of credentials) {
        const account = await fetch(`${base}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(credential),
        });
        assert.equal(account.status, 200, `Đăng nhập ${credential.username} thất bại`);
        const accountData = await account.json();
        assert.equal(accountData.user.mustChangePassword, true);
      }

      const stored = db
        .prepare("SELECT password_hash FROM users WHERE username = 'PERF0001'")
        .get();
      assert.equal(credentials[0].username, 'PERF0001');
      assert.equal(verifyPassword(credentials[0].password, stored.password_hash), true);
      assert.notEqual(stored.password_hash, credentials[0].password);

      const count = db
        .prepare("SELECT COUNT(*) AS c FROM users WHERE username LIKE 'PERF%'")
        .get().c;
      assert.equal(count, 1000);
    } finally {
      server.close();
      try {
        db.close();
      } catch {
        /* ignore */
      }
      for (const suffix of ['', '-wal', '-shm']) {
        try {
          fs.rmSync(dbFile + suffix, { force: true });
        } catch {
          /* ignore */
        }
      }
    }
  },
);
