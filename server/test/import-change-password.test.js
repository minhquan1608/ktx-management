import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import ExcelJS from 'exceljs';

// --- CSDL tạm riêng cho bộ kiểm thử nhập Excel / đổi mật khẩu ---
const dbFile = path.join(
  os.tmpdir(),
  `ktx-import-test-${Date.now()}-${Math.random().toString(16).slice(2)}.db`,
);
process.env.DB_PATH = dbFile;
process.env.JWT_SECRET = 'import-test-secret';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { seedDatabase } = await import('../src/seed.js');
const { db } = await import('../src/db.js');
const { verifyPassword } = await import('../src/auth.js');

const app = createApp();
seedDatabase({ force: true });

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;

const EXCEL_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const HEADERS = [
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

const importedCredentials = [];

async function req(pathname, { method = 'GET', token, body } = {}) {
  const res = await fetch(base + pathname, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { status: res.status, data };
}

async function login(username, password) {
  return req('/auth/login', { method: 'POST', body: { username, password } });
}

async function buildWorkbook(headers, rows) {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Danh sách sinh viên');
  sheet.addRow(headers);
  rows.forEach((row) => sheet.addRow(row));
  return Buffer.from(await workbook.xlsx.writeBuffer());
}

async function importFile(buffer, token, filename = 'danh_sach.xlsx') {
  const res = await fetch(`${base}/students/import`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': EXCEL_MIME,
      'X-File-Name': encodeURIComponent(filename),
    },
    body: buffer,
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }
  return { status: res.status, data };
}

async function readResult(data) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(data.resultFile, 'base64'));
  return workbook;
}

after(() => {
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
});

test('14. Nhập Excel: phân quyền và tải file mẫu', async () => {
  const templateNoToken = await fetch(`${base}/students/import/template`);
  assert.equal(templateNoToken.status, 401);

  const studentToken = (await login('sv01', 'SinhVien@123')).data.token;
  const templateForbidden = await fetch(`${base}/students/import/template`, {
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(templateForbidden.status, 403);

  const managerToken = (await login('quanly', 'QuanLy@123')).data.token;
  const template = await fetch(`${base}/students/import/template`, {
    headers: { Authorization: `Bearer ${managerToken}` },
  });
  assert.equal(template.status, 200);
  assert.match(template.headers.get('content-type') || '', /spreadsheetml/);
  const templateBuffer = Buffer.from(await template.arrayBuffer());
  assert.equal(templateBuffer.subarray(0, 2).toString(), 'PK');

  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(templateBuffer);
  const sheet = workbook.worksheets[0];
  const headers = [];
  for (let i = 1; i <= HEADERS.length; i += 1) {
    headers.push(sheet.getRow(1).getCell(i).text);
  }
  assert.deepEqual(headers, HEADERS);

  const importNoToken = await fetch(`${base}/students/import`, { method: 'POST' });
  assert.equal(importNoToken.status, 401);
  const importForbidden = await fetch(`${base}/students/import`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${studentToken}` },
  });
  assert.equal(importForbidden.status, 403);
});

test('15. Nhập Excel: tạo tài khoản, báo lỗi từng dòng, giữ MSSV số 0 đầu', async () => {
  const managerToken = (await login('quanly', 'QuanLy@123')).data.token;

  // Hồ sơ có sẵn nhưng chưa có tài khoản -> chỉ tạo tài khoản, không ghi đè hồ sơ.
  const profileOnly = await req('/students', {
    method: 'POST',
    token: managerToken,
    body: { mssv: 'SV1008', fullName: 'Hồ sơ có sẵn' },
  });
  assert.equal(profileOnly.status, 201);

  const rows = [
    [1, '0012345', 'Nguyễn Văn Zero', 'nam', '15/09/2003', 'CNTT01', 'Khoa CNTT', '0912345678', 'zero@example.com', 'Hà Nội'],
    [2, 'SV1002', 'Trần Thị Hai', 'Nữ', '2004-12-02', 'CNTT02', 'Khoa CNTT', '0987654321', 'hai@example.com', 'Hải Phòng'],
    [3, 'SV1003', 'Lê Văn Lỗi Email', 'Nam', '2003-01-01', '', '', '', 'bad-email', ''],
    [4, 'SV1004', 'Phạm Thị Lỗi Giới Tính', 'Không', '2003-01-01', '', '', '', '', ''],
    [5, 'SV1005', 'Hoàng Văn Lỗi Ngày', 'Nam', '31/02/2004', '', '', '', '', ''],
    [6, 'SV1006', 'Đỗ Thị Lỗi SĐT', 'Nữ', '', '', '', 'abc', '', ''],
    [7, 'sv1002', 'Dòng trùng MSSV', 'Nam', '', '', '', '', '', ''],
    [8, 'SV001', 'Sinh viên đã có tài khoản', 'Nam', '', '', '', '', '', ''],
    [9, 'SV1008', 'Tên khác trong file', 'Nam', '', '', '', '', '', ''],
    [
      10,
      'SV1010',
      'Nguyễn Văn Excel Date',
      'Nam',
      new Date(Date.UTC(2005, 0, 2)),
      '',
      '',
      '',
      '',
      '',
    ],
  ];
  const buffer = await buildWorkbook(HEADERS, rows);
  const result = await importFile(buffer, managerToken);
  assert.equal(result.status, 200, JSON.stringify(result.data));

  assert.deepEqual(result.data.summary && {
    total: result.data.summary.total,
    success: result.data.summary.success,
    skipped: result.data.summary.skipped,
    error: result.data.summary.error,
  }, { total: 10, success: 4, skipped: 1, error: 5 });
  assert.match(result.data.resultFilename, /^tai_khoan_sinh_vien_\d{8}_\d{4}\.xlsx$/);

  const workbook = await readResult(result.data);
  assert.deepEqual(
    workbook.worksheets.map((sheet) => sheet.name),
    ['Tài khoản', 'Lỗi'],
  );

  const accountSheet = workbook.getWorksheet('Tài khoản');
  const accountHeaders = [];
  for (let i = 1; i <= 5; i += 1) {
    accountHeaders.push(accountSheet.getRow(1).getCell(i).text);
  }
  assert.deepEqual(accountHeaders, ['số thứ tự', 'mssv', 'họ và tên', 'tài khoản', 'mật khẩu']);
  assert.equal(accountSheet.rowCount, 5, 'Chỉ có 4 dòng thành công + 1 dòng tiêu đề');

  const successRows = [];
  for (let rowNumber = 2; rowNumber <= accountSheet.rowCount; rowNumber += 1) {
    const row = accountSheet.getRow(rowNumber);
    successRows.push({
      serial: row.getCell(1).text,
      mssv: row.getCell(2).text,
      fullName: row.getCell(3).text,
      username: row.getCell(4).text,
      password: row.getCell(5).text,
    });
    assert.equal(row.getCell(2).numFmt, '@');
    assert.equal(row.getCell(4).numFmt, '@');
    assert.equal(row.getCell(5).numFmt, '@');
  }

  assert.equal(successRows[0].mssv, '0012345', 'Giữ nguyên MSSV có số 0 đầu');
  assert.equal(successRows[0].username, '0012345', 'Tên đăng nhập = MSSV nguyên bản');
  assert.equal(successRows[0].serial, '1');
  successRows.forEach((credential) => {
    assert.equal(credential.password.length, 12);
    assert.match(credential.password, /^[A-Za-z0-9]+$/);
    assert.match(credential.password, /[A-Z]/);
    assert.match(credential.password, /[a-z]/);
    assert.match(credential.password, /\d/);
    assert.doesNotMatch(credential.password, /[0O1lI]/);
  });

  const errorSheet = workbook.getWorksheet('Lỗi');
  const errorHeaders = [];
  for (let i = 1; i <= 3; i += 1) {
    errorHeaders.push(errorSheet.getRow(1).getCell(i).text);
  }
  assert.deepEqual(errorHeaders, ['số dòng', 'mssv', 'lý do']);
  assert.equal(errorSheet.rowCount, 7, '5 lỗi + 1 bỏ qua + 1 dòng tiêu đề');
  const reasons = [];
  for (let rowNumber = 2; rowNumber <= errorSheet.rowCount; rowNumber += 1) {
    reasons.push(errorSheet.getRow(rowNumber).getCell(3).text);
  }
  assert.ok(reasons.some((reason) => /Email không hợp lệ/.test(reason)));
  assert.ok(reasons.some((reason) => /Giới tính không hợp lệ/.test(reason)));
  assert.ok(reasons.some((reason) => /Ngày sinh không hợp lệ/.test(reason)));
  assert.ok(reasons.some((reason) => /Số điện thoại không hợp lệ/.test(reason)));
  assert.ok(reasons.some((reason) => /MSSV trùng với dòng 3/.test(reason)));
  assert.ok(reasons.some((reason) => /MSSV đã tồn tại/.test(reason)));

  const zeroStudent = db.prepare('SELECT * FROM students WHERE mssv = ?').get('0012345');
  assert.ok(zeroStudent);
  assert.equal(zeroStudent.full_name, 'Nguyễn Văn Zero');
  assert.equal(zeroStudent.gender, 'male');
  assert.equal(zeroStudent.date_of_birth, '2003-09-15');

  const zeroUser = db.prepare('SELECT * FROM users WHERE username = ?').get('0012345');
  assert.ok(zeroUser);
  assert.equal(zeroUser.role, 'student');
  assert.equal(zeroUser.student_id, zeroStudent.id);
  assert.equal(zeroUser.must_change_password, 1);
  assert.equal(verifyPassword(successRows[0].password, zeroUser.password_hash), true);
  assert.notEqual(zeroUser.password_hash, successRows[0].password);
  assert.ok(!zeroUser.password_hash.includes(successRows[0].password));

  const profileOnlyRow = db.prepare('SELECT * FROM students WHERE mssv = ?').get('SV1008');
  assert.equal(profileOnlyRow.full_name, 'Hồ sơ có sẵn', 'Không ghi đè hồ sơ đã có');
  const profileOnlyUser = db.prepare('SELECT * FROM users WHERE student_id = ?').get(profileOnlyRow.id);
  assert.ok(profileOnlyUser);
  assert.equal(profileOnlyUser.username, 'SV1008');

  const excelDate = db.prepare('SELECT * FROM students WHERE mssv = ?').get('SV1010');
  assert.equal(excelDate.date_of_birth, '2005-01-02');

  const sv001 = db.prepare('SELECT * FROM students WHERE mssv = ?').get('SV001');
  const sv001Accounts = db.prepare('SELECT COUNT(*) AS c FROM users WHERE student_id = ?').get(sv001.id);
  assert.equal(sv001Accounts.c, 1, 'Không tạo thêm tài khoản cho MSSV đã tồn tại');

  importedCredentials.push(...successRows);
});

test('16. Đăng nhập tài khoản mới, bắt buộc đổi mật khẩu và vô hiệu hóa phiên cũ', async () => {
  assert.equal(importedCredentials.length, 4);

  const candidates = [
    importedCredentials[0],
    importedCredentials[2],
    importedCredentials[3],
  ];
  const logins = [];
  for (const credential of candidates) {
    const response = await login(credential.username, credential.password);
    assert.equal(response.status, 200, `Đăng nhập ${credential.username} phải thành công`);
    assert.equal(response.data.user.role, 'student');
    assert.equal(response.data.user.mustChangePassword, true);
    logins.push({ credential, token: response.data.token });
  }

  const { credential, token } = logins[0];

  const blocked = await req('/students', { token });
  assert.equal(blocked.status, 403);
  assert.equal(blocked.data.details?.code, 'PASSWORD_CHANGE_REQUIRED');

  const me = await req('/auth/me', { token });
  assert.equal(me.status, 200);
  assert.equal(me.data.user.mustChangePassword, true);

  const wrongCurrent = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: 'sai-mat-khau',
      newPassword: 'MatKhauMoi123',
      confirmPassword: 'MatKhauMoi123',
    },
  });
  assert.equal(wrongCurrent.status, 400);
  assert.match(wrongCurrent.data.error, /hiện tại không đúng/);

  const shortPassword = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: credential.password,
      newPassword: 'Abc123',
      confirmPassword: 'Abc123',
    },
  });
  assert.equal(shortPassword.status, 400);
  assert.match(shortPassword.data.error, /8 ký tự/);

  const noDigit = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: credential.password,
      newPassword: 'MatKhauMoiKhongSo',
      confirmPassword: 'MatKhauMoiKhongSo',
    },
  });
  assert.equal(noDigit.status, 400);
  assert.match(noDigit.data.error, /chữ cái và chữ số/);

  const mismatch = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: credential.password,
      newPassword: 'MatKhauMoi123',
      confirmPassword: 'MatKhauMoi456',
    },
  });
  assert.equal(mismatch.status, 400);
  assert.match(mismatch.data.error, /không khớp/);

  const samePassword = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: credential.password,
      newPassword: credential.password,
      confirmPassword: credential.password,
    },
  });
  assert.equal(samePassword.status, 400);
  assert.match(samePassword.data.error, /không được trùng/);

  const newPassword = 'MatKhauMoi123';
  const changed = await req('/auth/change-password', {
    method: 'POST',
    token,
    body: {
      currentPassword: credential.password,
      newPassword,
      confirmPassword: newPassword,
    },
  });
  assert.equal(changed.status, 200);
  assert.equal(changed.data.requireRelogin, true);

  const oldToken = await req('/auth/me', { token });
  assert.equal(oldToken.status, 401, 'Token cũ phải hết hiệu lực');

  const oldPasswordLogin = await login(credential.username, credential.password);
  assert.equal(oldPasswordLogin.status, 401, 'Mật khẩu cũ không còn dùng được');

  const newLogin = await login(credential.username, newPassword);
  assert.equal(newLogin.status, 200);
  assert.equal(newLogin.data.user.mustChangePassword, false);

  const allowed = await req('/students', { token: newLogin.data.token });
  assert.equal(allowed.status, 200, 'Sau khi đổi mật khẩu được dùng hệ thống bình thường');

  const userRow = db.prepare('SELECT * FROM users WHERE username = ?').get(credential.username);
  assert.equal(userRow.must_change_password, 0);
  assert.equal(userRow.token_version, 1);
  assert.equal(verifyPassword(newPassword, userRow.password_hash), true);
});

test('17. Nhập Excel: từ chối file sai định dạng, thiếu cột, quá số dòng, công thức, macro', async () => {
  const managerToken = (await login('quanly', 'QuanLy@123')).data.token;

  const validBuffer = await buildWorkbook(HEADERS, [
    [1, 'SV3001', 'Nguyễn Văn Hợp Lệ', 'Nam', '', '', '', '', '', ''],
  ]);

  const wrongExtension = await importFile(validBuffer, managerToken, 'danh_sach.csv');
  assert.equal(wrongExtension.status, 400);
  assert.match(wrongExtension.data.error, /\.xlsx/);

  const wrongContent = await importFile(
    Buffer.from('day khong phai file excel'),
    managerToken,
    'danh_sach.xlsx',
  );
  assert.equal(wrongContent.status, 400);
  assert.match(wrongContent.data.error, /không phải định dạng Excel/);

  const emptyFile = await importFile(Buffer.alloc(0), managerToken, 'rong.xlsx');
  assert.equal(emptyFile.status, 400);
  assert.match(emptyFile.data.error, /không có dữ liệu/i);

  const missingColumn = await buildWorkbook(
    ['số thứ tự', 'mssv', 'giới tính', 'ngày sinh'],
    [[1, 'SV3002', 'Nam', '']],
  );
  const missing = await importFile(missingColumn, managerToken);
  assert.equal(missing.status, 400);
  assert.match(missing.data.error, /thiếu cột bắt buộc/i);
  assert.match(missing.data.error, /họ và tên/i);

  const headerOnly = await buildWorkbook(HEADERS, []);
  const emptyRows = await importFile(headerOnly, managerToken);
  assert.equal(emptyRows.status, 400);
  assert.match(emptyRows.data.error, /không có dòng dữ liệu/i);

  const tooManyRows = [];
  for (let i = 1; i <= 1001; i += 1) {
    tooManyRows.push([i, `SV${5000 + i}`, `Sinh viên ${i}`, 'Nam', '', '', '', '', '', '']);
  }
  const tooMany = await importFile(
    await buildWorkbook(HEADERS, tooManyRows),
    managerToken,
  );
  assert.equal(tooMany.status, 400);
  assert.match(tooMany.data.error, /1000 dòng/);

  const formulaWorkbook = new ExcelJS.Workbook();
  const formulaSheet = formulaWorkbook.addWorksheet('Danh sách sinh viên');
  formulaSheet.addRow(HEADERS);
  formulaSheet.addRow([1, 'SV3003', 'Có công thức', 'Nam', '', '', '', '', '', '']);
  formulaSheet.getCell('K2').value = { formula: '1+1', result: 2 };
  const formulaBuffer = Buffer.from(await formulaWorkbook.xlsx.writeBuffer());
  const formula = await importFile(formulaBuffer, managerToken);
  assert.equal(formula.status, 400);
  assert.match(formula.data.error, /công thức/);

  const macroBuffer = Buffer.concat([validBuffer, Buffer.from('vbaProject.bin')]);
  const macro = await importFile(macroBuffer, managerToken);
  assert.equal(macro.status, 400);
  assert.match(macro.data.error, /macro/i);

  // Header không phân biệt hoa/thường và khoảng trắng thừa.
  const upperHeaders = [
    ' SỐ THỨ TỰ ',
    'MSSV',
    'Họ Và Tên',
    'GIỚI TÍNH',
    'Ngày Sinh',
    'LỚP',
    'KHOA',
    'SĐT',
    'EMAIL',
    'ĐỊA CHỈ',
  ];
  const upper = await importFile(
    await buildWorkbook(upperHeaders, [
      [1, 'SV3004', 'Nguyễn Văn Hoa Thường', 'Nữ', '01/02/2004', '', '', '', '', ''],
    ]),
    managerToken,
  );
  assert.equal(upper.status, 200, JSON.stringify(upper.data));
  assert.equal(upper.data.summary.success, 1);
});
