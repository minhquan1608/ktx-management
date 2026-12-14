import crypto from 'node:crypto';
import ExcelJS from 'exceljs';
import { db, transaction } from './db.js';
import { hashPasswordAsync } from './auth.js';
import { badRequest } from './errors.js';

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
export const MAX_IMPORT_ROWS = 1000;

const EXCEL_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const HEADER_SPECS = [
  { key: 'serial', label: 'số thứ tự', required: false },
  { key: 'mssv', label: 'mssv', required: true },
  { key: 'fullName', label: 'họ và tên', required: true },
  { key: 'gender', label: 'giới tính', required: false },
  { key: 'dateOfBirth', label: 'ngày sinh', required: false },
  { key: 'className', label: 'lớp', required: false },
  { key: 'faculty', label: 'khoa', required: false },
  { key: 'phone', label: 'sđt', required: false },
  { key: 'email', label: 'email', required: false },
  { key: 'address', label: 'địa chỉ', required: false },
];

const OUTPUT_HEADERS = ['số thứ tự', 'mssv', 'họ và tên', 'tài khoản', 'mật khẩu'];

const GENDER_VALUES = new Map([
  ['nam', 'male'],
  ['male', 'male'],
  ['nữ', 'female'],
  ['nu', 'female'],
  ['female', 'female'],
  ['khác', 'other'],
  ['khac', 'other'],
  ['other', 'other'],
]);

const PASSWORD_UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // bỏ I, O
const PASSWORD_LOWER = 'abcdefghijkmnopqrstuvwxyz'; // bỏ l
const PASSWORD_DIGIT = '23456789'; // bỏ 0, 1
const PASSWORD_ALL = PASSWORD_UPPER + PASSWORD_LOWER + PASSWORD_DIGIT;
const PASSWORD_LENGTH = 12;

class ImportRowError extends Error {}

function normalizeHeader(value) {
  return String(value ?? '')
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function randomInt(max) {
  const limit = Math.floor(0x100000000 / max) * max;
  let value;
  do {
    value = crypto.randomBytes(4).readUInt32BE(0);
  } while (value >= limit);
  return value % max;
}

function pick(alphabet) {
  return alphabet[randomInt(alphabet.length)];
}

export function generatePassword() {
  const chars = [pick(PASSWORD_UPPER), pick(PASSWORD_LOWER), pick(PASSWORD_DIGIT)];
  while (chars.length < PASSWORD_LENGTH) chars.push(pick(PASSWORD_ALL));
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function formatDate(date, utc = false) {
  const year = utc ? date.getUTCFullYear() : date.getFullYear();
  const month = utc ? date.getUTCMonth() + 1 : date.getMonth() + 1;
  const day = utc ? date.getUTCDate() : date.getDate();
  return `${year}-${pad(month)}-${pad(day)}`;
}

function parseDateString(raw) {
  const value = String(raw ?? '').trim();
  if (!value) return null;

  let year;
  let month;
  let day;
  let match = value.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
  if (match) {
    [, year, month, day] = match;
  } else {
    match = value.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (!match) return null;
    [, day, month, year] = match;
  }

  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  if (!Number.isInteger(y) || !Number.isInteger(m) || !Number.isInteger(d)) return null;
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() + 1 !== m ||
    date.getUTCDate() !== d
  ) {
    return null;
  }
  return `${y}-${pad(m)}-${pad(d)}`;
}

function parseDateCell(cell) {
  if (!cell || cell.value === null || cell.value === undefined) return null;
  const value = cell.value;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return formatDate(value, true);
  }
  if (typeof value === 'number') {
    // Ô ngày chưa được định dạng Date trong Excel: hỗ trợ cả serial number.
    if (!Number.isFinite(value) || value <= 0) return null;
    const millis = Math.round((value - 25569) * 86400 * 1000);
    const date = new Date(millis);
    if (Number.isNaN(date.getTime())) return null;
    return formatDate(date, true);
  }
  return parseDateString(textOf(cell));
}

function textOf(cell) {
  if (!cell) return '';
  const value = cell.value;
  if (value === null || value === undefined) return '';
  if (value instanceof Date) return '';
  if (typeof value === 'object') {
    if (Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text || '').join('').trim();
    }
    if (value.text !== undefined) return String(value.text).trim();
    if (value.result !== undefined) return String(value.result).trim();
    return '';
  }
  return String(value).trim();
}

function textPreserve(cell) {
  if (!cell) return '';
  const value = cell.value;
  if (value === null || value === undefined) return '';
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'number') {
    const formatted = cell.text;
    return String(formatted ?? value).trim();
  }
  return textOf(cell);
}

function serialOf(cell, rowNumber) {
  if (!cell) return rowNumber;
  const value = cell.value;
  if (value === null || value === undefined || value === '') return rowNumber;
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  const text = textOf(cell);
  return text || rowNumber;
}

function isCellEmpty(cell) {
  if (!cell) return true;
  return textOf(cell) === '' && !(cell.value instanceof Date);
}

function ensureFormulaFree(worksheet) {
  worksheet.eachRow({ includeEmpty: false }, (row) => {
    row.eachCell({ includeEmpty: false }, (cell) => {
      const value = cell.value;
      const hasFormula =
        Boolean(cell.formula) ||
        (value && typeof value === 'object' && Boolean(value.formula));
      if (hasFormula) {
        throw badRequest(
          `File Excel không được chứa công thức (ô ${cell.address || 'không xác định'}).`,
        );
      }
    });
  });
}

function readCellText(row, columns, key) {
  const index = columns[key];
  return index ? row.getCell(index) : null;
}

export async function parseImportWorkbook(buffer, filename) {
  const lowerName = String(filename || '').toLowerCase();
  if (lowerName && !lowerName.endsWith('.xlsx')) {
    throw badRequest('Chỉ chấp nhận file Excel định dạng .xlsx.');
  }
  if (!buffer || buffer.length === 0) {
    throw badRequest('File không có dữ liệu.');
  }
  if (buffer.length > MAX_IMPORT_BYTES) {
    throw badRequest('File vượt quá dung lượng cho phép (5 MB).');
  }
  if (!(buffer[0] === 0x50 && buffer[1] === 0x4b)) {
    throw badRequest('File không phải định dạng Excel .xlsx hợp lệ.');
  }
  if (buffer.includes(Buffer.from('vbaProject.bin'))) {
    throw badRequest('File Excel chứa macro/VBA không được phép.');
  }

  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(buffer);
  } catch {
    throw badRequest('Không đọc được file Excel. Vui lòng kiểm tra lại định dạng .xlsx.');
  }

  const worksheet = workbook.worksheets[0];
  if (!worksheet || worksheet.rowCount < 1) {
    throw badRequest('File Excel không có dữ liệu.');
  }

  workbook.worksheets.forEach((sheet) => ensureFormulaFree(sheet));

  const columns = {};
  const headerRow = worksheet.getRow(1);
  headerRow.eachCell({ includeEmpty: false }, (cell, columnNumber) => {
    const header = normalizeHeader(cell.text || cell.value);
    const spec = HEADER_SPECS.find((item) => item.label === header);
    if (spec && !columns[spec.key]) columns[spec.key] = columnNumber;
  });

  const missing = HEADER_SPECS.filter((item) => item.required && !columns[item.key]);
  if (missing.length) {
    throw badRequest(
      `File thiếu cột bắt buộc: ${missing.map((item) => item.label).join(', ')}. Vui lòng tải file mẫu.`,
    );
  }

  const rows = [];
  for (let rowNumber = 2; rowNumber <= worksheet.rowCount; rowNumber += 1) {
    const row = worksheet.getRow(rowNumber);
    const cells = {};
    for (const spec of HEADER_SPECS) {
      cells[spec.key] = readCellText(row, columns, spec.key);
    }
    const empty = HEADER_SPECS.every((spec) => isCellEmpty(cells[spec.key]));
    if (empty) continue;
    if (rows.length >= MAX_IMPORT_ROWS) {
      throw badRequest(
        `File có nhiều hơn ${MAX_IMPORT_ROWS} dòng dữ liệu. Vui lòng chia nhỏ file.`,
      );
    }
    rows.push({ rowNumber, cells });
  }

  if (rows.length === 0) {
    throw badRequest('File không có dòng dữ liệu nào. Vui lòng nhập ít nhất một sinh viên.');
  }

  return rows;
}

function validateRow(raw) {
  const errors = [];
  const { rowNumber, cells } = raw;

  const mssv = textPreserve(cells.mssv);
  const fullName = textOf(cells.fullName);
  const genderRaw = textOf(cells.gender);
  const email = textOf(cells.email);
  const phoneRaw = textOf(cells.phone);
  const serial = serialOf(cells.serial, rowNumber);

  if (!mssv) errors.push('Thiếu MSSV.');
  if (!fullName) errors.push('Thiếu họ và tên.');

  let gender = null;
  if (genderRaw) {
    gender = GENDER_VALUES.get(genderRaw.toLowerCase()) || null;
    if (!gender) errors.push('Giới tính không hợp lệ (chỉ nhận Nam hoặc Nữ).');
  }

  let dateOfBirth = null;
  try {
    dateOfBirth = parseDateCell(cells.dateOfBirth);
    if (textOf(cells.dateOfBirth) && !dateOfBirth) {
      errors.push('Ngày sinh không hợp lệ (dd/mm/yyyy hoặc yyyy-mm-dd).');
    }
  } catch {
    errors.push('Ngày sinh không hợp lệ (dd/mm/yyyy hoặc yyyy-mm-dd).');
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push('Email không hợp lệ.');
  }

  let phone = null;
  if (phoneRaw) {
    phone = phoneRaw.replace(/[\s.()-]/g, '');
    if (!/^\+?\d{9,15}$/.test(phone)) {
      errors.push('Số điện thoại không hợp lệ.');
    }
  }

  return {
    rowNumber,
    serial,
    mssv,
    fullName,
    gender,
    dateOfBirth,
    className: textOf(cells.className),
    faculty: textOf(cells.faculty),
    phone,
    email,
    address: textOf(cells.address),
    errors,
  };
}

function findExisting(mssv) {
  const profile = db
    .prepare('SELECT * FROM students WHERE mssv COLLATE NOCASE = ?')
    .get(mssv);
  if (!profile) {
    const username = db
      .prepare('SELECT id FROM users WHERE username COLLATE NOCASE = ?')
      .get(mssv);
    if (username) {
      return {
        kind: 'error',
        reason: 'Tên đăng nhập (MSSV) đã được một tài khoản khác sử dụng.',
      };
    }
    return { kind: 'new' };
  }

  const account = db.prepare('SELECT id FROM users WHERE student_id = ?').get(profile.id);
  if (account) {
    return { kind: 'skipped', reason: 'MSSV đã tồn tại (hồ sơ và tài khoản đã có).' };
  }

  const username = db
    .prepare('SELECT id FROM users WHERE username COLLATE NOCASE = ?')
    .get(mssv);
  if (username) {
    return {
      kind: 'error',
      reason: 'Tên đăng nhập (MSSV) đã được một tài khoản khác sử dụng.',
    };
  }
  return { kind: 'account-only', profile };
}

function insertStudent(row) {
  const info = db
    .prepare(
      `INSERT INTO students
         (mssv, full_name, gender, date_of_birth, class_name, faculty, phone, email, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
    )
    .run(
      row.mssv,
      row.fullName,
      row.gender,
      row.dateOfBirth,
      row.className || null,
      row.faculty || null,
      row.phone || null,
      row.email || null,
      row.address || null,
    );
  return Number(info.lastInsertRowid);
}

function insertAccount({ username, passwordHash, fullName, email, phone, studentId }) {
  db.prepare(
    `INSERT INTO users
       (username, password_hash, role, full_name, email, phone, student_id, is_active,
        must_change_password, token_version)
     VALUES (?, ?, 'student', ?, ?, ?, ?, 1, 1, 0)`,
  ).run(
    username,
    passwordHash,
    fullName,
    email || null,
    phone || null,
    studentId,
  );
}

function saveRow(row, passwordHash) {
  return transaction(() => {
    const profile = db
      .prepare('SELECT * FROM students WHERE mssv COLLATE NOCASE = ?')
      .get(row.mssv);

    if (profile) {
      const linked = db
        .prepare('SELECT id FROM users WHERE student_id = ?')
        .get(profile.id);
      if (linked) {
        return { skipped: true, reason: 'MSSV đã tồn tại (hồ sơ và tài khoản đã có).' };
      }
      const usernameTaken = db
        .prepare('SELECT id FROM users WHERE username COLLATE NOCASE = ?')
        .get(row.mssv);
      if (usernameTaken) {
        throw new ImportRowError(
          'Tên đăng nhập (MSSV) đã được một tài khoản khác sử dụng.',
        );
      }
      insertAccount({
        username: profile.mssv,
        passwordHash,
        fullName: profile.full_name,
        email: profile.email || row.email,
        phone: profile.phone || row.phone,
        studentId: profile.id,
      });
      return { username: profile.mssv };
    }

    const usernameTaken = db
      .prepare('SELECT id FROM users WHERE username COLLATE NOCASE = ?')
      .get(row.mssv);
    if (usernameTaken) {
      throw new ImportRowError(
        'Tên đăng nhập (MSSV) đã được một tài khoản khác sử dụng.',
      );
    }

    const studentId = insertStudent(row);
    insertAccount({
      username: row.mssv,
      passwordHash,
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      studentId,
    });
    return { username: row.mssv };
  });
}

function safeCell(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number') return value;
  const text = String(value);
  // Chống Excel/CSV injection: buộc nội dung bắt đầu bằng ký tự nguy hiểm thành text.
  return /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
}

function styleHeader(sheet, color = 'FF1F4E79') {
  const header = sheet.getRow(1);
  header.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: color } };
    cell.alignment = { vertical: 'middle', horizontal: 'center' };
  });
  header.height = 22;
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
}

function applyTextFormat(sheet, columnNumbers) {
  columnNumbers.forEach((column) => {
    sheet.getColumn(column).numFmt = '@';
  });
}

function sanitizeFilenameDate(date = new Date()) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}_${pad(
    date.getHours(),
  )}${pad(date.getMinutes())}`;
}

async function buildResultWorkbook(successRows, errorRows) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'QLKTX - Nhóm 10';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Tài khoản');
  sheet.columns = [
    { header: OUTPUT_HEADERS[0], key: 'serial', width: 11 },
    { header: OUTPUT_HEADERS[1], key: 'mssv', width: 18 },
    { header: OUTPUT_HEADERS[2], key: 'fullName', width: 30 },
    { header: OUTPUT_HEADERS[3], key: 'username', width: 20 },
    { header: OUTPUT_HEADERS[4], key: 'password', width: 20 },
  ];
  styleHeader(sheet);
  successRows.forEach((row) => {
    sheet.addRow({
      serial: safeCell(row.serial),
      mssv: safeCell(row.mssv),
      fullName: safeCell(row.fullName),
      username: safeCell(row.username),
      password: safeCell(row.password),
    });
  });
  applyTextFormat(sheet, [1, 2, 4, 5]);

  if (errorRows.length) {
    const errorSheet = workbook.addWorksheet('Lỗi');
    errorSheet.columns = [
      { header: 'số dòng', key: 'rowNumber', width: 11 },
      { header: 'mssv', key: 'mssv', width: 18 },
      { header: 'lý do', key: 'reason', width: 62 },
    ];
    styleHeader(errorSheet, 'FF9C0006');
    errorRows.forEach((row) => {
      errorSheet.addRow({
        rowNumber: safeCell(row.rowNumber),
        mssv: safeCell(row.mssv),
        reason: safeCell(row.reason),
      });
    });
    applyTextFormat(errorSheet, [2]);
  }

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

export async function processStudentImport(buffer, filename) {
  const startedAt = Date.now();
  const rows = await parseImportWorkbook(buffer, filename);

  const seen = new Map();
  const prepared = rows.map((raw) => {
    const row = validateRow(raw);
    const key = row.mssv ? row.mssv.toLowerCase() : '';
    if (key && seen.has(key)) {
      row.errors.push(`MSSV trùng với dòng ${seen.get(key)} trong file.`);
    } else if (key) {
      seen.set(key, row.rowNumber);
    }
    if (row.errors.length) {
      return { kind: 'error', row, reason: row.errors.join(' ') };
    }
    const existing = findExisting(row.mssv);
    if (existing.kind === 'skipped' || existing.kind === 'error') {
      return { kind: existing.kind, row, reason: existing.reason };
    }
    return { kind: existing.kind, row, password: null, passwordHash: null };
  });

  // Băm mật khẩu song song trên threadpool của Node (scrypt, cùng tham số với
  // hashPassword đồng bộ) để đạt mục tiêu 1000 dòng trong khoảng 30 giây.
  await Promise.all(
    prepared
      .filter((item) => item.kind === 'new' || item.kind === 'account-only')
      .map(async (item) => {
        item.password = generatePassword();
        item.passwordHash = await hashPasswordAsync(item.password);
      }),
  );

  const successRows = [];
  const errorRows = [];
  let success = 0;
  let skipped = 0;
  let error = 0;

  for (const item of prepared) {
    if (item.kind === 'error') {
      error += 1;
      errorRows.push({ rowNumber: item.row.rowNumber, mssv: item.row.mssv, reason: item.reason });
      continue;
    }
    if (item.kind === 'skipped') {
      skipped += 1;
      errorRows.push({ rowNumber: item.row.rowNumber, mssv: item.row.mssv, reason: item.reason });
      continue;
    }

    try {
      const saved = saveRow(item.row, item.passwordHash);
      if (saved.skipped) {
        skipped += 1;
        errorRows.push({
          rowNumber: item.row.rowNumber,
          mssv: item.row.mssv,
          reason: saved.reason,
        });
        continue;
      }
      success += 1;
      successRows.push({
        serial: item.row.serial,
        mssv: item.row.mssv,
        fullName: item.row.fullName,
        username: saved.username,
        password: item.password,
      });
    } catch (err) {
      error += 1;
      const reason =
        err instanceof ImportRowError
          ? err.message
          : /UNIQUE constraint/i.test(String(err?.message || ''))
            ? 'MSSV hoặc tên đăng nhập đã tồn tại.'
            : 'Không thể lưu dòng này. Vui lòng kiểm tra dữ liệu.';
      errorRows.push({ rowNumber: item.row.rowNumber, mssv: item.row.mssv, reason });
    }
  }

  const resultFile = await buildResultWorkbook(successRows, errorRows);

  return {
    summary: {
      total: rows.length,
      success,
      skipped,
      error,
      durationMs: Date.now() - startedAt,
    },
    errors: errorRows,
    resultFilename: `tai_khoan_sinh_vien_${sanitizeFilenameDate()}.xlsx`,
    resultFile: resultFile.toString('base64'),
  };
}

export async function buildTemplateWorkbook() {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'QLKTX - Nhóm 10';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Danh sách sinh viên');
  sheet.columns = [
    { header: 'số thứ tự', key: 'serial', width: 11 },
    { header: 'mssv', key: 'mssv', width: 18 },
    { header: 'họ và tên', key: 'fullName', width: 30 },
    { header: 'giới tính', key: 'gender', width: 12 },
    { header: 'ngày sinh', key: 'dateOfBirth', width: 14 },
    { header: 'lớp', key: 'className', width: 14 },
    { header: 'khoa', key: 'faculty', width: 28 },
    { header: 'sđt', key: 'phone', width: 16 },
    { header: 'email', key: 'email', width: 30 },
    { header: 'địa chỉ', key: 'address', width: 34 },
  ];
  styleHeader(sheet);

  const samples = [
    {
      serial: 1,
      mssv: '20210001',
      fullName: 'Nguyễn Văn An',
      gender: 'Nam',
      dateOfBirth: '15/09/2003',
      className: 'CNTT01',
      faculty: 'Khoa Công nghệ Thông tin',
      phone: '0912345678',
      email: 'an.nv@example.com',
      address: 'Hà Nội',
    },
    {
      serial: 2,
      mssv: '20210002',
      fullName: 'Trần Thị Bình',
      gender: 'Nữ',
      dateOfBirth: '2003-12-02',
      className: 'CNTT02',
      faculty: 'Khoa Công nghệ Thông tin',
      phone: '0987654321',
      email: 'binh.tt@example.com',
      address: 'Hải Phòng',
    },
  ];
  samples.forEach((row) => sheet.addRow(row));
  applyTextFormat(sheet, [1, 2, 8]);

  const guide = workbook.addWorksheet('Hướng dẫn');
  guide.columns = [{ header: 'Nội dung', key: 'text', width: 100 }];
  styleHeader(guide, 'FF0E7490');
  [
    'Nhập dữ liệu vào trang "Danh sách sinh viên" (sheet đầu tiên). Không đổi tên/ thứ tự cột.',
    'Cột bắt buộc: mssv, họ và tên. Các cột còn lại có thể để trống.',
    'Giới tính: Nam hoặc Nữ (không phân biệt hoa/thường).',
    'Ngày sinh: dd/mm/yyyy hoặc yyyy-mm-dd, hoặc ô định dạng ngày của Excel.',
    'MSSV và số điện thoại nên định dạng Text để giữ số 0 ở đầu.',
    'Mỗi dòng tạo một hồ sơ sinh viên và một tài khoản (tên đăng nhập = MSSV).',
    'Tối đa 1000 dòng dữ liệu, dung lượng file tối đa 5 MB, chỉ nhận file .xlsx.',
    'Không sử dụng công thức, macro hoặc file .xlsm.',
    'Nếu MSSV đã có hồ sơ và tài khoản, dòng đó sẽ bị bỏ qua và ghi vào sheet "Lỗi".',
  ].forEach((text) => guide.addRow({ text }));

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

export { EXCEL_MIME };
