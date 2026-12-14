import { pathToFileURL } from 'node:url';
import { db, initSchema, transaction } from './db.js';
import { hashPassword } from './auth.js';
import { addMonths, createContract } from './contracts.js';
import { calculateInvoice } from './finance.js';
import { ELECTRICITY_PRICE, WATER_PRICE } from './config.js';

const TABLES = [
  'transfer_requests',
  'transfer_listings',
  'invoices',
  'contract_events',
  'bed_transfers',
  'contracts',
  'maintenance_requests',
  'notifications',
  'applications',
  'users',
  'students',
  'beds',
  'rooms',
  'buildings',
];

function daysAgo(days) {
  const date = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

function monthsAgo(months) {
  const date = new Date();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() - months);
  return date.toISOString().slice(0, 7);
}

function clearAll() {
  db.exec('PRAGMA foreign_keys = OFF;');
  try {
    for (const table of TABLES) {
      db.exec(`DELETE FROM ${table};`);
    }
    try {
      db.exec('DELETE FROM sqlite_sequence;');
    } catch {
      /* bảng sqlite_sequence chỉ tồn tại khi có AUTOINCREMENT */
    }
  } finally {
    db.exec('PRAGMA foreign_keys = ON;');
  }
}

export function seedDatabase({ force = false } = {}) {
  const existing = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (existing > 0 && !force) return { seeded: false };
  if (force) clearAll();

  transaction(() => {
    const insertBuilding = db.prepare(
      `INSERT INTO buildings (code, name, address, gender, floors, description)
       VALUES (?, ?, ?, ?, ?, ?)`,
    );
    const insertRoom = db.prepare(
      `INSERT INTO rooms
         (building_id, code, name, floor, capacity, room_type, price_per_month, status, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertBed = db.prepare(
      'INSERT INTO beds (room_id, code, status) VALUES (?, ?, ?)',
    );
    const insertStudent = db.prepare(
      `INSERT INTO students
         (mssv, full_name, gender, date_of_birth, class_name, faculty, phone, email, address, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertUser = db.prepare(
      `INSERT INTO users (username, password_hash, role, full_name, email, phone, student_id, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertApplication = db.prepare(
      `INSERT INTO applications
         (student_id, preferred_room_id, status, note, review_note, assigned_bed_id,
          reviewed_by, created_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );

    // --- Tòa nhà ---
    const buildingA = Number(
      insertBuilding.run('A', 'Tòa nhà A', 'Khu nội trú số 1', 'male', 5, 'Tòa dành cho nam').lastInsertRowid,
    );
    const buildingB = Number(
      insertBuilding.run('B', 'Tòa nhà B', 'Khu nội trú số 2', 'female', 5, 'Tòa dành cho nữ').lastInsertRowid,
    );
    const buildingC = Number(
      insertBuilding.run('C', 'Tòa nhà C', 'Khu nội trú số 3', 'mixed', 3, 'Tòa hỗn hợp').lastInsertRowid,
    );

    // --- Phòng + giường ---
    function addRoom(buildingId, code, floor, capacity, price, type = 'standard', status = 'available') {
      const roomId = Number(
        insertRoom.run(
          buildingId,
          code,
          `Phòng ${code}`,
          floor,
          capacity,
          type,
          price,
          status,
          null,
        ).lastInsertRowid,
      );
      const bedIds = [];
      for (let i = 1; i <= capacity; i += 1) {
        bedIds.push(Number(insertBed.run(roomId, `G${i}`, 'available').lastInsertRowid));
      }
      return { id: roomId, beds: bedIds, price };
    }

    const A101 = addRoom(buildingA, 'A101', 1, 4, 1200000);
    const A102 = addRoom(buildingA, 'A102', 1, 4, 1200000);
    const A103 = addRoom(buildingA, 'A103', 1, 4, 1200000);
    const A201 = addRoom(buildingA, 'A201', 2, 6, 1000000);
    const B101 = addRoom(buildingB, 'B101', 1, 4, 1200000);
    const B102 = addRoom(buildingB, 'B102', 1, 4, 1200000);
    const C101 = addRoom(buildingC, 'C101', 1, 6, 900000, 'service');
    addRoom(buildingC, 'C102', 1, 4, 900000, 'standard', 'maintenance');

    // --- Sinh viên ---
    const studentsData = [
      ['SV001', 'Nguyễn Văn An', 'male', '2005-01-12', 'CNTT01', 'Khoa Công nghệ Thông tin', '0912345671', 'an.nv@example.com', 'Hà Nội'],
      ['SV002', 'Trần Thị Bình', 'female', '2005-03-08', 'CNTT01', 'Khoa Công nghệ Thông tin', '0912345672', 'binh.tt@example.com', 'Hải Phòng'],
      ['SV003', 'Lê Văn Cường', 'male', '2004-11-21', 'KT01', 'Khoa Kinh tế', '0912345673', 'cuong.lv@example.com', 'Nam Định'],
      ['SV004', 'Phạm Thị Dung', 'female', '2005-07-02', 'KT02', 'Khoa Kinh tế', '0912345674', 'dung.pt@example.com', 'Thanh Hóa'],
      ['SV005', 'Hoàng Văn Em', 'male', '2005-09-15', 'CNTT02', 'Khoa Công nghệ Thông tin', '0912345675', 'em.hv@example.com', 'Nghệ An'],
      ['SV006', 'Đỗ Thị Phương', 'female', '2004-12-30', 'CNTT02', 'Khoa Công nghệ Thông tin', '0912345676', 'phuong.dt@example.com', 'Quảng Ninh'],
    ];

    const studentIds = studentsData.map((row) =>
      Number(insertStudent.run(...row, 'active').lastInsertRowid),
    );

    // --- Tài khoản demo ---
    const adminId = Number(
      insertUser.run(
        'admin',
        hashPassword('Admin@123'),
        'admin',
        'Quản trị viên hệ thống',
        'admin@ktx.edu.vn',
        '0900000000',
        null,
        1,
      ).lastInsertRowid,
    );
    const managerId = Number(
      insertUser.run(
        'quanly',
        hashPassword('QuanLy@123'),
        'manager',
        'Nguyễn Thị Quản Lý',
        'quanly@ktx.edu.vn',
        '0900000001',
        null,
        1,
      ).lastInsertRowid,
    );

    studentIds.forEach((studentId, index) => {
      insertUser.run(
        `sv0${index + 1}`,
        hashPassword('SinhVien@123'),
        'student',
        studentsData[index][1],
        studentsData[index][7],
        studentsData[index][6],
        studentId,
        1,
      );
    });

    // --- Xếp chỗ cho một số sinh viên ---
    const assignments = [
      [studentIds[0], A101.beds[0]],
      [studentIds[1], B101.beds[0]],
      [studentIds[2], A101.beds[1]],
      [studentIds[5], C101.beds[0]],
    ];
    for (const [studentId, bedId] of assignments) {
      db.prepare("UPDATE beds SET status = 'occupied' WHERE id = ?").run(bedId);
      db.prepare('UPDATE students SET bed_id = ? WHERE id = ?').run(bedId, studentId);
    }

    // --- Đơn đăng ký ---
    // Đơn đã duyệt (tương ứng với các sinh viên đã được xếp chỗ)
    const approved = [
      [studentIds[0], A101.id, A101.beds[0], A101.price],
      [studentIds[1], B101.id, B101.beds[0], B101.price],
      [studentIds[2], A101.id, A101.beds[1], A101.price],
      [studentIds[5], C101.id, C101.beds[0], C101.price],
    ];
    for (const [studentId, roomId, bedId] of approved) {
      insertApplication.run(
        studentId,
        roomId,
        'approved',
        'Đăng ký ở ký túc xá học kỳ 2026-2027',
        'Đã duyệt và xếp chỗ.',
        bedId,
        managerId,
        daysAgo(6),
        daysAgo(4),
      );
    }

    // Đơn đang chờ duyệt
    insertApplication.run(
      studentIds[3],
      B101.id,
      'pending',
      'Em muốn ở gần bạn cùng lớp.',
      null,
      null,
      null,
      daysAgo(2),
      null,
    );
    insertApplication.run(
      studentIds[4],
      A102.id,
      'pending',
      'Đăng ký ở kỳ đầu.',
      null,
      null,
      null,
      daysAgo(1),
      null,
    );

    // --- Sprint 2: Hợp đồng nội trú ---
    const contractStart = daysAgo(150).slice(0, 10);
    const contracts = approved.map(([studentId, roomId, bedId, price], index) => {
      const contractId = createContract({
        studentId,
        roomId,
        bedId,
        startDate: contractStart,
        endDate: addMonths(contractStart, 12),
        deposit: 500000,
        note: 'Hợp đồng nội trú năm học 2026-2027.',
        createdBy: managerId,
        eventNote: 'Tạo hợp đồng nội trú.',
      });
      return { id: contractId, studentId, roomId, bedId, price, index };
    });

    // Một hợp đồng sắp hết hạn (còn 12 ngày) để dashboard cảnh báo.
    const expiring = contracts[3];
    db.prepare('UPDATE contracts SET end_date = ? WHERE id = ?').run(
      daysAgo(-12).slice(0, 10),
      expiring.id,
    );

    // --- Hóa đơn: kỳ trước đã thu, kỳ hiện tại có công nợ ---
    const insertInvoice = db.prepare(
      `INSERT INTO invoices
         (contract_id, period, room_fee, electricity_fee, water_fee, total,
          electricity_start, electricity_end, water_start, water_end,
          electricity_price, water_price, note, status, paid_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const previousPeriod = monthsAgo(1);
    const currentPeriod = monthsAgo(0);
    contracts.forEach((contract, index) => {
      const readings = {
        electricityStart: 1200 + index * 90,
        electricityEnd: 1350 + index * 90,
        waterStart: 100 + index * 8,
        waterEnd: 115 + index * 8,
      };
      const values = calculateInvoice({
        roomFee: contract.price,
        ...readings,
        electricityPrice: ELECTRICITY_PRICE,
        waterPrice: WATER_PRICE,
      });
      insertInvoice.run(
        contract.id,
        previousPeriod,
        values.roomFee,
        values.electricityFee,
        values.waterFee,
        values.total,
        readings.electricityStart,
        readings.electricityEnd,
        readings.waterStart,
        readings.waterEnd,
        values.electricityPrice,
        values.waterPrice,
        'Hóa đơn tháng trước.',
        'paid',
        daysAgo(18),
        daysAgo(25),
      );

      const currentReadings = {
        electricityStart: readings.electricityEnd,
        electricityEnd: readings.electricityEnd + 160,
        waterStart: readings.waterEnd,
        waterEnd: readings.waterEnd + 16,
      };
      const currentValues = calculateInvoice({
        roomFee: contract.price,
        ...currentReadings,
        electricityPrice: ELECTRICITY_PRICE,
        waterPrice: WATER_PRICE,
      });
      const paid = index < 2;
      insertInvoice.run(
        contract.id,
        currentPeriod,
        currentValues.roomFee,
        currentValues.electricityFee,
        currentValues.waterFee,
        currentValues.total,
        currentReadings.electricityStart,
        currentReadings.electricityEnd,
        currentReadings.waterStart,
        currentReadings.waterEnd,
        currentValues.electricityPrice,
        currentValues.waterPrice,
        'Hóa đơn tháng hiện tại.',
        paid ? 'paid' : 'unpaid',
        paid ? daysAgo(3) : null,
        daysAgo(6),
      );
    });

    // --- Sprint 2: Thông báo ---
    const insertNotification = db.prepare(
      `INSERT INTO notifications (title, content, audience, is_pinned, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    insertNotification.run(
      'Lịch thu phí tháng 11/2026',
      'Đề nghị sinh viên kiểm tra hóa đơn và hoàn tất thanh toán trước ngày 30/11/2026. Hóa đơn được cập nhật tại mục Hóa đơn.',
      'all',
      1,
      managerId,
      daysAgo(3),
      daysAgo(3),
    );
    insertNotification.run(
      'Hướng dẫn gia hạn hợp đồng nội trú',
      'Sinh viên có hợp đồng sắp hết hạn vui lòng liên hệ văn phòng KTX để làm thủ tục gia hạn trước 15 ngày.',
      'student',
      0,
      managerId,
      daysAgo(5),
      daysAgo(5),
    );
    insertNotification.run(
      'Lịch bảo trì hệ thống điện tòa A',
      'Hệ thống điện tòa A sẽ được bảo trì từ 8:00 đến 11:00 ngày 28/11/2026. Mong sinh viên sắp xếp sinh hoạt phù hợp.',
      'manager',
      0,
      adminId,
      daysAgo(2),
      daysAgo(2),
    );

    // --- Sprint 2: Yêu cầu sửa chữa ---
    const insertMaintenance = db.prepare(
      `INSERT INTO maintenance_requests
         (student_id, room_id, title, description, status, response_note, handled_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    insertMaintenance.run(
      studentIds[0],
      A101.id,
      'Điều hòa không mát',
      'Điều hòa phòng A101 chạy nhưng không làm mát, có tiếng ồn lớn.',
      'pending',
      null,
      null,
      daysAgo(1),
      daysAgo(1),
    );
    insertMaintenance.run(
      studentIds[1],
      B101.id,
      'Vòi nước rò rỉ',
      'Vòi nước trong nhà vệ sinh bị rò rỉ, nước chảy liên tục.',
      'in_progress',
      'Đã cử kỹ thuật viên kiểm tra, dự kiến thay van trong hôm nay.',
      managerId,
      daysAgo(3),
      daysAgo(1),
    );
    insertMaintenance.run(
      studentIds[2],
      A101.id,
      'Bóng đèn hành lang hỏng',
      'Bóng đèn hành lang tầng 1 gần phòng A101 không sáng.',
      'done',
      'Đã thay bóng đèn mới.',
      managerId,
      daysAgo(8),
      daysAgo(6),
    );

    // --- Sprint 2: Yêu cầu nhượng chỗ ---
    const insertTransfer = db.prepare(
      `INSERT INTO bed_transfers
         (from_student_id, to_student_id, contract_id, status, reason, review_note,
          transfer_fee, reviewed_by, created_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    // Đang chờ duyệt: An (A101) nhượng cho Em (chưa có chỗ, cùng tòa nam).
    insertTransfer.run(
      studentIds[0],
      studentIds[4],
      contracts[0].id,
      'pending',
      'Em có nguyện vọng chuyển sang ở cùng bạn cùng lớp.',
      null,
      0,
      null,
      daysAgo(1),
      null,
    );
    // Đã từ chối: Bình (B101) nhượng cho Dung (chưa có chỗ, cùng tòa nữ).
    insertTransfer.run(
      studentIds[1],
      studentIds[3],
      contracts[1].id,
      'rejected',
      'Muốn chuyển chỗ cho bạn thân.',
      'Thời điểm hiện tại chưa đủ điều kiện, cần hoàn tất nghĩa vụ tài chính.',
      0,
      managerId,
      daysAgo(9),
      daysAgo(8),
    );

    // --- Sprint 3: Tin đăng nhượng chỗ công khai + yêu cầu nhận chỗ ---
    const insertListing = db.prepare(
      `INSERT INTO transfer_listings
         (student_id, contract_id, room_id, bed_id, title, description, status, expires_at,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const listingId = Number(
      insertListing.run(
        studentIds[1],
        contracts[1].id,
        B101.id,
        B101.beds[0],
        'Nhượng chỗ B101 · giường G1',
        'Mình chuyển sang ở cùng bạn nên cần nhượng lại chỗ tại B101. Phòng sạch sẽ, gần cầu thang, ưu tiên bạn nữ.',
        'open',
        daysAgo(-6).slice(0, 10),
        daysAgo(1),
        daysAgo(1),
      ).lastInsertRowid,
    );

    const insertListingRequest = db.prepare(
      `INSERT INTO transfer_requests
         (listing_id, requester_id, message, status, review_note, reviewed_by, created_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    insertListingRequest.run(
      listingId,
      studentIds[3],
      'Em muốn nhận chỗ tại B101, em ở cùng khoa Kinh tế với chị.',
      'pending',
      null,
      null,
      daysAgo(0),
      null,
    );

    // Giữ tham chiếu để tránh cảnh báo biến không dùng
    void adminId;
    void A102;
    void A103;
    void A201;
    void B102;
    void C101;
  });

  return { seeded: true };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  initSchema();
  const result = seedDatabase({ force: true });
  console.log(result.seeded ? 'Đã tạo lại dữ liệu mẫu.' : 'Không có dữ liệu để tạo.');
}
