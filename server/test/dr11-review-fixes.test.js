import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// --- Cấu hình CSDL tạm cho kiểm thử DR11 ---
const dbFile = path.join(os.tmpdir(), `ktx-dr11-test-${Date.now()}.db`);
process.env.DB_PATH = dbFile;
process.env.JWT_SECRET = 'test-secret-dr11';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { seedDatabase } = await import('../src/seed.js');
const { db } = await import('../src/db.js');

const app = createApp();
seedDatabase({ force: true });

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));
const base = `http://127.0.0.1:${server.address().port}/api`;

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
  const res = await req('/auth/login', { method: 'POST', body: { username, password } });
  assert.equal(res.status, 200, `Đăng nhập ${username} phải thành công`);
  return res.data.token;
}

const adminToken = await login('admin', 'Admin@123');
const managerToken = await login('quanly', 'QuanLy@123');

after(() => {
  server.close();
  try {
    db.close();
  } catch {
    /* ignore */
  }
  for (const suffix of ['', '-wal', '-shm']) {
    try {
      fs.unlinkSync(dbFile + suffix);
    } catch {
      /* ignore */
    }
  }
});

// =========================================================================
// F-D1 (BUG-02 — L3): Kiểm tra giới tính tòa nhà khi duyệt đơn, tạo HĐ, chuyển phòng
// =========================================================================
test('DR11-DR-D01: Chặn xếp sinh viên nam vào tòa nữ khi duyệt đơn, tạo hợp đồng và chuyển phòng', async () => {
  // Tìm giường trống ở tòa nữ (gender = 'female') và tòa nam (gender = 'male')
  const femaleBed = db
    .prepare(
      `SELECT bd.id, r.id AS room_id, b.code AS building_code
       FROM beds bd
       JOIN rooms r ON r.id = bd.room_id
       JOIN buildings b ON b.id = r.building_id
       WHERE b.gender = 'female' AND bd.status = 'available' AND r.status = 'available'
       LIMIT 1`,
    )
    .get();
  assert.ok(femaleBed, 'Seed phải có ít nhất 1 giường trống ở tòa nữ');

  const maleBed = db
    .prepare(
      `SELECT bd.id, r.id AS room_id, b.code AS building_code
       FROM beds bd
       JOIN rooms r ON r.id = bd.room_id
       JOIN buildings b ON b.id = r.building_id
       WHERE b.gender = 'male' AND bd.status = 'available' AND r.status = 'available'
       LIMIT 1`,
    )
    .get();
  assert.ok(maleBed, 'Seed phải có ít nhất 1 giường trống ở tòa nam');

  // Tạo 1 sinh viên nam mới chưa có giường + tài khoản sinh viên để gửi đơn
  const createSv = await req('/students', {
    method: 'POST',
    token: managerToken,
    body: {
      mssv: '20269901',
      fullName: 'Nguyễn Văn Nam Test',
      gender: 'male',
      className: 'CNTT-01',
      faculty: 'CNTT',
    },
  });
  assert.equal(createSv.status, 201);
  const maleStudentId = createSv.data.student.id;

  const createSvUser = await req('/users', {
    method: 'POST',
    token: adminToken,
    body: {
      username: 'sv_nam_dr11',
      password: 'Password@123',
      role: 'student',
      fullName: 'Nguyễn Văn Nam Test',
      studentId: maleStudentId,
    },
  });
  assert.equal(createSvUser.status, 201);
  const maleStudentToken = await login('sv_nam_dr11', 'Password@123');

  // 1a. Sinh viên nam gửi đơn đăng ký và quản lý duyệt vào giường tòa nữ -> phải bị từ chối (409)
  const createAppRes = await req('/applications', {
    method: 'POST',
    token: maleStudentToken,
    body: { preferredRoomId: femaleBed.room_id },
  });
  assert.equal(createAppRes.status, 201);
  const appId = createAppRes.data.application.id;

  const approveWrongGender = await req(`/applications/${appId}/approve`, {
    method: 'POST',
    token: managerToken,
    body: { bedId: femaleBed.id },
  });
  assert.equal(
    approveWrongGender.status,
    409,
    `Duyệt sinh viên nam vào tòa nữ (${femaleBed.building_code}) phải bị chặn 409, thực tế: ${approveWrongGender.status}`,
  );

  // 1b. Tạo hợp đồng trực tiếp cho sinh viên nam vào giường tòa nữ -> phải bị từ chối (409)
  const createContractWrongGender = await req('/contracts', {
    method: 'POST',
    token: managerToken,
    body: { studentId: maleStudentId, bedId: femaleBed.id },
  });
  assert.equal(
    createContractWrongGender.status,
    409,
    `Tạo hợp đồng trực tiếp cho nam vào tòa nữ phải bị chặn 409, thực tế: ${createContractWrongGender.status}`,
  );

  // 1c. Duyệt đúng vào giường tòa nam -> 200; sau đó thử chuyển phòng sang giường tòa nữ -> 409
  const approveRightGender = await req(`/applications/${appId}/approve`, {
    method: 'POST',
    token: managerToken,
    body: { bedId: maleBed.id },
  });
  assert.equal(approveRightGender.status, 200, 'Duyệt nam vào tòa nam phải thành công');

  const contract = db
    .prepare("SELECT id FROM contracts WHERE student_id = ? AND status = 'active'")
    .get(maleStudentId);
  assert.ok(contract, 'Phải sinh hợp đồng hiệu lực khi duyệt đúng giới tính');

  const changeRoomWrongGender = await req(`/contracts/${contract.id}/change-room`, {
    method: 'POST',
    token: managerToken,
    body: { bedId: femaleBed.id },
  });
  assert.equal(
    changeRoomWrongGender.status,
    409,
    `Chuyển phòng sinh viên nam sang tòa nữ phải bị chặn 409, thực tế: ${changeRoomWrongGender.status}`,
  );

  // 1d (Ca đối chứng): Chuyển phòng sinh viên nam sang tòa hỗn hợp (mixed) phải vẫn được phép (200)
  const createMixedBld = await req('/buildings', {
    method: 'POST',
    token: managerToken,
    body: { code: 'M-DR11', name: 'Tòa Hỗn Hợp DR11', gender: 'mixed', floors: 2 },
  });
  assert.equal(createMixedBld.status, 201);
  const createMixedRoom = await req('/rooms', {
    method: 'POST',
    token: managerToken,
    body: {
      buildingId: createMixedBld.data.building.id,
      code: 'M101',
      floor: 1,
      capacity: 4,
      pricePerMonth: 500000,
    },
  });
  assert.equal(createMixedRoom.status, 201);
  let mixedBed = db
    .prepare("SELECT id FROM beds WHERE room_id = ? AND status = 'available' LIMIT 1")
    .get(createMixedRoom.data.room.id);
  if (!mixedBed) {
    const createMixedBed = await req('/beds', {
      method: 'POST',
      token: managerToken,
      body: { roomId: createMixedRoom.data.room.id, code: 'M101-G1' },
    });
    assert.equal(createMixedBed.status, 201);
    mixedBed = { id: createMixedBed.data.bed.id };
  }

  const changeRoomMixed = await req(`/contracts/${contract.id}/change-room`, {
    method: 'POST',
    token: managerToken,
    body: { bedId: mixedBed.id },
  });
  assert.equal(
    changeRoomMixed.status,
    200,
    'Ca đối chứng: chuyển sinh viên nam sang tòa mixed phải vẫn thành công 200',
  );
});

// =========================================================================
// DR-D02a (Lỗi chính — L3): Khóa hóa đơn đã thanh toán (paid), không cho PUT sửa/đảo trạng thái
// Căn cứ: docs/13-quy-tac-tinh-phi.md mục 4 (L58-L72): paid --> paid: Chỉ xem, không sửa chỉ số
// =========================================================================
test('DR11-DR-D02a: Chặn PUT đảo trạng thái hoặc sửa hóa đơn đã thanh toán (paid -> unpaid)', async () => {
  const activeContract = db
    .prepare("SELECT id FROM contracts WHERE status = 'active' LIMIT 1")
    .get();
  assert.ok(activeContract, 'Seed phải có ít nhất 1 hợp đồng đang hiệu lực');

  // Ca đối chứng 1: giữ đúng quy tắc docs/13 (end < start -> max(0, end - start) = 0, không lỗi)
  const validInv = await req('/invoices', {
    method: 'POST',
    token: managerToken,
    body: {
      contractId: activeContract.id,
      period: '2028-03',
      roomFee: 500000,
      electricityStart: 150,
      electricityEnd: 120,
      waterStart: 10,
      waterEnd: 15,
    },
  });
  assert.equal(validInv.status, 201, 'Ca đối chứng docs/13: end < start vẫn tạo được với tiền điện = 0');
  assert.equal(validInv.data.invoice.electricityFee, 0);
  const invoiceId = validInv.data.invoice.id;

  // Ca đối chứng 2: hóa đơn còn unpaid vẫn được PUT sửa bình thường
  const updateUnpaid = await req(`/invoices/${invoiceId}`, {
    method: 'PUT',
    token: managerToken,
    body: { electricityStart: 100, electricityEnd: 120, note: 'Cập nhật trước khi thanh toán' },
  });
  assert.equal(updateUnpaid.status, 200, 'Ca đối chứng: PUT sửa hóa đơn đang unpaid phải thành công 200');

  // Thanh toán hóa đơn -> status = 'paid'
  const payRes = await req(`/invoices/${invoiceId}/pay`, {
    method: 'POST',
    token: managerToken,
  });
  assert.equal(payRes.status, 200);
  assert.equal(payRes.data.invoice.status, 'paid');

  // Lỗi chính: PUT đảo trạng thái paid -> unpaid phải bị chặn 409
  const revertRes = await req(`/invoices/${invoiceId}`, {
    method: 'PUT',
    token: managerToken,
    body: { status: 'unpaid' },
  });
  assert.equal(
    revertRes.status,
    409,
    `PUT đảo hóa đơn đã thanh toán về unpaid phải bị chặn 409, thực tế: ${revertRes.status}`,
  );

  // Lỗi chính: PUT sửa chỉ số trên hóa đơn đã thanh toán cũng phải bị chặn 409
  const editPaidRes = await req(`/invoices/${invoiceId}`, {
    method: 'PUT',
    token: managerToken,
    body: { electricityEnd: 999 },
  });
  assert.equal(
    editPaidRes.status,
    409,
    `PUT sửa chỉ số trên hóa đơn đã thanh toán phải bị chặn 409, thực tế: ${editPaidRes.status}`,
  );
});

// =========================================================================
// DR-D02b (Lỗi phụ): Chặn tiền phòng âm khi tạo hóa đơn
// =========================================================================
test('DR11-DR-D02b: Chặn tiền phòng âm (roomFee < 0) trả 400 Bad Request', async () => {
  const activeContract = db
    .prepare("SELECT id FROM contracts WHERE status = 'active' LIMIT 1")
    .get();
  assert.ok(activeContract, 'Seed phải có ít nhất 1 hợp đồng đang hiệu lực');

  const negFee = await req('/invoices', {
    method: 'POST',
    token: managerToken,
    body: {
      contractId: activeContract.id,
      period: '2028-04',
      roomFee: -500000,
      electricityStart: 10,
      electricityEnd: 20,
      waterStart: 5,
      waterEnd: 10,
    },
  });
  assert.equal(negFee.status, 400, `Tiền phòng âm phải bị từ chối 400, thực tế: ${negFee.status}`);
});

// =========================================================================
// F-D3 (SEC-02 — L3): Admin đặt lại mật khẩu phải thu hồi JWT cũ
// =========================================================================
test('DR11-DR-D03: Admin đặt lại mật khẩu phải tăng token_version và vô hiệu hóa JWT cũ', async () => {
  const oldToken = await login('sv01', 'SinhVien@123');
  const otherUserToken = await login('sv02', 'SinhVien@123');
  const meBefore = await req('/auth/me', { token: oldToken });
  assert.equal(meBefore.status, 200, 'Token cũ ban đầu phải hợp lệ');
  const sv01UserId = meBefore.data.user.id;

  // Admin đặt lại mật khẩu cho sv01
  const resetRes = await req(`/users/${sv01UserId}/reset-password`, {
    method: 'POST',
    token: adminToken,
    body: { password: 'NewReset@123' },
  });
  assert.equal(resetRes.status, 200);

  // Token cũ của sv01 PHẢI bị từ chối 401
  const meAfterReset = await req('/auth/me', { token: oldToken });
  assert.equal(
    meAfterReset.status,
    401,
    `Token cũ sau khi Admin reset mật khẩu phải bị từ chối 401, thực tế: ${meAfterReset.status}`,
  );

  // Ca đối chứng: Token của tài khoản khác (sv02) KHÔNG bị ảnh hưởng
  const otherUserMe = await req('/auth/me', { token: otherUserToken });
  assert.equal(
    otherUserMe.status,
    200,
    'Ca đối chứng: token của tài khoản khác (sv02) phải vẫn hợp lệ 200',
  );

  // Đăng nhập bằng mật khẩu mới phải hoạt động bình thường
  const newToken = await login('sv01', 'NewReset@123');
  const meWithNew = await req('/auth/me', { token: newToken });
  assert.equal(meWithNew.status, 200);
});

// =========================================================================
// DR-D04 (L4 — Kiến trúc CSDL & phân tầng xóa): Chặn ON DELETE CASCADE xóa sổ
// hợp đồng/hóa đơn lịch sử và thu hồi tài khoản liên kết khi xóa sinh viên sạch
// =========================================================================
test('DR11-DR-D04 (L4): Chặn xóa sinh viên/giường/phòng đã có lịch sử hợp đồng-hóa đơn và không tạo tài khoản mồ côi', async () => {
  // 1) Kết thúc hợp đồng SV006 (id=6) với force:true (còn hóa đơn chưa thu + đã thu)
  const c6 = db
    .prepare("SELECT id, bed_id, room_id FROM contracts WHERE student_id = 6 AND status = 'active' LIMIT 1")
    .get();
  assert.ok(c6, 'Seed phải có hợp đồng hiệu lực cho SV006');

  const invBefore = db
    .prepare('SELECT COUNT(*) AS c FROM invoices WHERE contract_id = ?')
    .get(c6.id).c;
  assert.ok(invBefore > 0, 'SV006 phải có hóa đơn lịch sử để đối soát');

  const termRes = await req(`/contracts/${c6.id}/terminate`, {
    method: 'POST',
    token: managerToken,
    body: { force: true, reason: 'Kiểm thử truy thu công nợ DR-D04' },
  });
  assert.equal(termRes.status, 200);

  // 2) Thử xóa hồ sơ SV006 -> PHẢI bị chặn 409, KHÔNG được cascade xóa hóa đơn/hợp đồng!
  const delStuRes = await req('/students/6', { method: 'DELETE', token: managerToken });
  assert.equal(
    delStuRes.status,
    409,
    `Xóa sinh viên đã phát sinh hợp đồng/hóa đơn phải bị chặn 409, thực tế: ${delStuRes.status}`,
  );

  // 3) Thử xóa giường vừa trả (c6.bed_id) -> PHẢI bị chặn 409, KHÔNG được cascade xóa hợp đồng/hóa đơn!
  const delBedRes = await req(`/beds/${c6.bed_id}`, { method: 'DELETE', token: managerToken });
  assert.equal(
    delBedRes.status,
    409,
    `Xóa giường đã có hợp đồng/hóa đơn lịch sử phải bị chặn 409, thực tế: ${delBedRes.status}`,
  );

  // 4) Sổ hóa đơn của hợp đồng SV006 phải còn nguyên vẹn 100%
  const invAfter = db
    .prepare('SELECT COUNT(*) AS c FROM invoices WHERE contract_id = ?')
    .get(c6.id).c;
  assert.equal(invAfter, invBefore, 'Số lượng hóa đơn lịch sử phải giữ nguyên, không bị ON DELETE CASCADE xóa mất');

  // 5) Ca đối chứng: sinh viên mới chưa từng có hợp đồng/hóa đơn vẫn xóa được 200,
  //    đồng thời tài khoản liên kết PHẢI bị khóa & thu hồi JWT cũ ngay lập tức (không để mồ côi đăng nhập được)
  const freshStu = await req('/students', {
    method: 'POST',
    token: managerToken,
    body: {
      mssv: '20269988',
      fullName: 'Sinh Viên Sạch DR04',
      gender: 'female',
      className: 'CNTT-02',
      faculty: 'CNTT',
    },
  });
  assert.equal(freshStu.status, 201);
  const freshId = freshStu.data.student.id;

  const freshUser = await req('/users', {
    method: 'POST',
    token: adminToken,
    body: {
      username: 'sv_sach_dr04',
      password: 'Password@123',
      role: 'student',
      fullName: 'Sinh Viên Sạch DR04',
      studentId: freshId,
    },
  });
  assert.equal(freshUser.status, 201);
  const freshToken = await login('sv_sach_dr04', 'Password@123');

  const delFresh = await req(`/students/${freshId}`, { method: 'DELETE', token: managerToken });
  assert.equal(delFresh.status, 200, 'Ca đối chứng: sinh viên chưa có lịch sử hợp đồng vẫn phải xóa được 200');

  const orphanMe = await req('/auth/me', { token: freshToken });
  assert.equal(
    orphanMe.status,
    401,
    `Token của tài khoản sinh viên sau khi xóa hồ sơ phải bị thu hồi 401, thực tế: ${orphanMe.status}`,
  );
  const orphanLogin = await req('/auth/login', {
    method: 'POST',
    body: { username: 'sv_sach_dr04', password: 'Password@123' },
  });
  assert.equal(
    orphanLogin.status,
    401,
    `Tài khoản sinh viên sau khi xóa hồ sơ không được phép đăng nhập lại (401), thực tế: ${orphanLogin.status}`,
  );
});
