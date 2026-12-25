import { db } from './db.js';
import { conflict } from './errors.js';

export function assertBuildingGenderCompatible(studentGender, buildingGender, buildingName = '') {
  if (!buildingGender || buildingGender === 'mixed') return;
  if (studentGender !== buildingGender) {
    const targetLabel = buildingGender === 'male' ? 'nam' : 'nữ';
    const buildingSuffix = buildingName ? ` (${buildingName})` : '';
    throw conflict(
      `Giới tính sinh viên không phù hợp với khu tòa nhà dành cho ${targetLabel}${buildingSuffix}.`,
    );
  }
}

export function assertNoHistoricalLedger({ studentId, bedId, roomId, buildingId }) {
  let contractsCount = 0;
  let invoicesCount = 0;
  let label = 'dữ liệu';

  if (studentId !== undefined) {
    label = 'hồ sơ sinh viên';
    contractsCount = db.prepare('SELECT COUNT(*) AS c FROM contracts WHERE student_id = ?').get(studentId).c;
    invoicesCount = db
      .prepare(
        `SELECT COUNT(*) AS c FROM invoices i
         JOIN contracts c ON c.id = i.contract_id
         WHERE c.student_id = ?`,
      )
      .get(studentId).c;
  } else if (bedId !== undefined) {
    label = 'giường';
    contractsCount = db.prepare('SELECT COUNT(*) AS c FROM contracts WHERE bed_id = ?').get(bedId).c;
    invoicesCount = db
      .prepare(
        `SELECT COUNT(*) AS c FROM invoices i
         JOIN contracts c ON c.id = i.contract_id
         WHERE c.bed_id = ?`,
      )
      .get(bedId).c;
  } else if (roomId !== undefined) {
    label = 'phòng';
    contractsCount = db.prepare('SELECT COUNT(*) AS c FROM contracts WHERE room_id = ?').get(roomId).c;
    invoicesCount = db
      .prepare(
        `SELECT COUNT(*) AS c FROM invoices i
         JOIN contracts c ON c.id = i.contract_id
         WHERE c.room_id = ?`,
      )
      .get(roomId).c;
  } else if (buildingId !== undefined) {
    label = 'tòa nhà';
    contractsCount = db
      .prepare(
        `SELECT COUNT(*) AS c FROM contracts c
         JOIN rooms r ON r.id = c.room_id
         WHERE r.building_id = ?`,
      )
      .get(buildingId).c;
    invoicesCount = db
      .prepare(
        `SELECT COUNT(*) AS c FROM invoices i
         JOIN contracts c ON c.id = i.contract_id
         JOIN rooms r ON r.id = c.room_id
         WHERE r.building_id = ?`,
      )
      .get(buildingId).c;
  }

  if (contractsCount > 0 || invoicesCount > 0) {
    throw conflict(
      `Không thể xóa ${label} đã phát sinh ${contractsCount} hợp đồng và ${invoicesCount} hóa đơn lịch sử (cần lưu giữ để đối soát và truy thu công nợ).`,
    );
  }
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function addMonths(dateString, months) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}

function nextContractCode() {
  const year = new Date().getUTCFullYear();
  let sequence = db.prepare('SELECT COALESCE(MAX(id), 0) + 1 AS n FROM contracts').get().n;
  for (;;) {
    const code = `HD-${year}-${String(sequence).padStart(4, '0')}`;
    const exists = db.prepare('SELECT id FROM contracts WHERE contract_code = ?').get(code);
    if (!exists) return code;
    sequence += 1;
  }
}

export function logContractEvent({
  contractId,
  type,
  oldRoomId = null,
  oldBedId = null,
  newRoomId = null,
  newBedId = null,
  note = null,
  createdBy = null,
}) {
  db.prepare(
    `INSERT INTO contract_events
       (contract_id, type, old_room_id, old_bed_id, new_room_id, new_bed_id, note, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(contractId, type, oldRoomId, oldBedId, newRoomId, newBedId, note, createdBy);
}

export function createContract({
  studentId,
  roomId,
  bedId,
  startDate,
  endDate,
  deposit = 0,
  note = null,
  createdBy = null,
  eventType = 'created',
  eventNote = null,
}) {
  const code = nextContractCode();
  const info = db
    .prepare(
      `INSERT INTO contracts
         (contract_code, student_id, room_id, bed_id, start_date, end_date, deposit, note,
          status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', datetime('now'), datetime('now'))`,
    )
    .run(code, studentId, roomId, bedId, startDate, endDate || null, deposit, note);

  const contractId = Number(info.lastInsertRowid);
  logContractEvent({
    contractId,
    type: eventType,
    newRoomId: roomId,
    newBedId: bedId,
    note: eventNote || note,
    createdBy,
  });
  return contractId;
}

export function getActiveContractByStudent(studentId) {
  return db
    .prepare("SELECT * FROM contracts WHERE student_id = ? AND status = 'active' ORDER BY id DESC")
    .get(studentId);
}

export function getContractRoomBed(contract) {
  return db
    .prepare(
      `SELECT c.*, s.mssv, s.full_name AS student_name, s.gender AS student_gender,
              r.code AS room_code, r.building_id, r.price_per_month, r.status AS room_status,
              bd.code AS bed_code, bd.status AS bed_status,
              b.code AS building_code, b.name AS building_name, b.gender AS building_gender
       FROM contracts c
       JOIN students s ON s.id = c.student_id
       JOIN rooms r ON r.id = c.room_id
       JOIN beds bd ON bd.id = c.bed_id
       JOIN buildings b ON b.id = r.building_id
       WHERE c.id = ?`,
    )
    .get(contract.id);
}
