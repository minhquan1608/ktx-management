import { db } from './db.js';
import { badRequest, conflict, notFound } from './errors.js';
import { transferDTO } from './serializers.js';
import { addMonths, createContract, logContractEvent, today } from './contracts.js';
import { TRANSFER_FEE } from './config.js';
import { notifyStudent } from './notify.js';

export const TRANSFER_SELECT = `
  SELECT t.*, fs.mssv AS from_mssv, fs.full_name AS from_name,
         ts.mssv AS to_mssv, ts.full_name AS to_name,
         c.contract_code,
         r.id AS room_id, r.code AS room_code,
         bd.id AS bed_id, bd.code AS bed_code,
         b.name AS building_name,
         u.full_name AS reviewer_name
  FROM bed_transfers t
  JOIN students fs ON fs.id = t.from_student_id
  JOIN students ts ON ts.id = t.to_student_id
  LEFT JOIN contracts c ON c.id = t.contract_id
  LEFT JOIN rooms r ON r.id = c.room_id
  LEFT JOIN beds bd ON bd.id = c.bed_id
  LEFT JOIN buildings b ON b.id = r.building_id
  LEFT JOIN users u ON u.id = t.reviewed_by
`;

export function getTransferRow(id) {
  const row = db.prepare('SELECT * FROM bed_transfers WHERE id = ?').get(Number(id));
  if (!row) throw notFound('Không tìm thấy yêu cầu nhượng chỗ.');
  return row;
}

export function getTransfer(id) {
  const row = db.prepare(`${TRANSFER_SELECT} WHERE t.id = ?`).get(Number(id));
  if (!row) throw notFound('Không tìm thấy yêu cầu nhượng chỗ.');
  return transferDTO(row);
}

/**
 * Nạp thông tin người nhượng và kiểm tra điều kiện phía người nhượng:
 * còn hoạt động, đang có giường, có hợp đồng hiệu lực và không còn nợ.
 */
export function loadTransferSource(studentId) {
  const from = db
    .prepare(
      `SELECT s.*, r.id AS room_id, r.code AS room_code, b.id AS building_id,
              b.code AS building_code, b.name AS building_name, b.gender AS building_gender,
              bd.id AS bed_id, bd.code AS bed_code
       FROM students s
       LEFT JOIN beds bd ON bd.id = s.bed_id
       LEFT JOIN rooms r ON r.id = bd.room_id
       LEFT JOIN buildings b ON b.id = r.building_id
       WHERE s.id = ?`,
    )
    .get(Number(studentId));
  if (!from) throw notFound('Không tìm thấy sinh viên nhượng chỗ.');
  if (from.status !== 'active') throw conflict('Sinh viên nhượng chỗ không còn hoạt động.');
  if (!from.bed_id) throw conflict('Sinh viên nhượng chỗ hiện không ở ký túc xá.');

  const contract = db
    .prepare("SELECT * FROM contracts WHERE student_id = ? AND status = 'active' ORDER BY id DESC")
    .get(from.id);
  if (!contract) throw conflict('Sinh viên nhượng chỗ không có hợp đồng hiệu lực.');

  const unpaid = db
    .prepare(
      `SELECT COUNT(*) AS count, COALESCE(SUM(total), 0) AS total
       FROM invoices WHERE contract_id = ? AND status = 'unpaid'`,
    )
    .get(contract.id);
  if (unpaid.count > 0) {
    throw conflict(
      `Không thể nhượng chỗ khi còn ${unpaid.count} hóa đơn chưa thanh toán (${unpaid.total.toLocaleString('vi-VN')} đ).`,
    );
  }

  return { from, contract };
}

/**
 * Kiểm tra điều kiện phía người nhận: còn hoạt động, chưa có chỗ,
 * chưa có hợp đồng hiệu lực và cùng giới tính với tòa nhà.
 */
export function assertRecipientEligible(toStudentId, from) {
  const to = db.prepare('SELECT * FROM students WHERE id = ?').get(Number(toStudentId));
  if (!to) throw notFound('Không tìm thấy sinh viên nhận chỗ.');
  if (to.status !== 'active') throw conflict('Sinh viên nhận chỗ không còn hoạt động.');
  if (to.bed_id) throw conflict('Sinh viên nhận chỗ đã được xếp chỗ.');
  const activeContract = db
    .prepare("SELECT id FROM contracts WHERE student_id = ? AND status = 'active'")
    .get(to.id);
  if (activeContract) throw conflict('Sinh viên nhận chỗ đang có hợp đồng hiệu lực.');

  if (from.building_gender !== 'mixed' && to.gender !== from.building_gender) {
    throw conflict(
      `Tòa nhà ${from.building_code} chỉ dành cho ${from.building_gender === 'male' ? 'nam' : 'nữ'}.`,
    );
  }
  return to;
}

/**
 * Kiểm tra đầy đủ điều kiện nhượng chỗ theo quy tắc đã thống nhất với KTX.
 */
export function assertEligible(fromStudentId, toStudentId, { ignoreTransferId = null } = {}) {
  if (!fromStudentId) throw badRequest('Vui lòng chọn sinh viên nhượng chỗ.');
  if (!toStudentId) throw badRequest('Vui lòng chọn sinh viên nhận chỗ.');
  if (Number(fromStudentId) === Number(toStudentId)) {
    throw badRequest('Không thể nhượng chỗ cho chính mình.');
  }

  const { from, contract } = loadTransferSource(fromStudentId);
  const to = assertRecipientEligible(toStudentId, from);

  const pending = db
    .prepare(
      `SELECT id FROM bed_transfers
       WHERE from_student_id = ? AND status = 'pending' AND id <> ?`,
    )
    .get(from.id, ignoreTransferId ?? -1);
  if (pending) throw conflict('Sinh viên này đã có yêu cầu nhượng chỗ đang chờ xử lý.');

  return { from, to, contract };
}

export function insertTransfer({
  fromStudentId,
  toStudentId,
  contractId,
  reason = null,
  status = 'pending',
  transferFee = TRANSFER_FEE,
}) {
  const info = db
    .prepare(
      `INSERT INTO bed_transfers
         (from_student_id, to_student_id, contract_id, status, reason, transfer_fee, created_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
    )
    .run(fromStudentId, toStudentId, contractId, status, reason, transferFee);
  return Number(info.lastInsertRowid);
}

export function createTransfer({ fromStudentId, toStudentId, reason = null }) {
  const { from, contract } = assertEligible(fromStudentId, toStudentId);
  const id = insertTransfer({
    fromStudentId: from.id,
    toStudentId,
    contractId: contract.id,
    reason: reason ? String(reason).trim() : null,
  });
  return getTransfer(id);
}

/**
 * Thực hiện duyệt nhượng chỗ: kết thúc hợp đồng cũ, chuyển giường,
 * tạo hợp đồng mới và ghi lịch sử. Hàm phải được gọi trong transaction.
 */
export function applyApproval(transferId, { reviewNote = null, reviewedBy = null } = {}) {
  const transfer = getTransferRow(transferId);
  if (transfer.status !== 'pending') throw conflict('Chỉ có thể duyệt yêu cầu đang chờ xử lý.');

  const { from, to, contract } = assertEligible(
    transfer.from_student_id,
    transfer.to_student_id,
    { ignoreTransferId: transfer.id },
  );

  const endedOn = today();
  db.prepare(
    `UPDATE contracts
     SET status = 'terminated', end_date = ?, terminated_at = datetime('now'),
         updated_at = datetime('now')
     WHERE id = ?`,
  ).run(endedOn, contract.id);
  logContractEvent({
    contractId: contract.id,
    type: 'transferred_out',
    oldRoomId: contract.room_id,
    oldBedId: contract.bed_id,
    note: `Nhượng chỗ cho ${to.full_name} (${to.mssv}).`,
    createdBy: reviewedBy,
  });

  db.prepare(
    "UPDATE students SET bed_id = NULL, updated_at = datetime('now') WHERE id = ?",
  ).run(from.id);
  db.prepare(
    "UPDATE students SET bed_id = ?, updated_at = datetime('now') WHERE id = ?",
  ).run(contract.bed_id, to.id);

  const endDate =
    contract.end_date && contract.end_date > endedOn
      ? contract.end_date
      : addMonths(endedOn, 12);
  createContract({
    studentId: to.id,
    roomId: contract.room_id,
    bedId: contract.bed_id,
    startDate: endedOn,
    endDate,
    note: `Nhận nhượng chỗ từ ${from.full_name} (${from.mssv}).`,
    createdBy: reviewedBy,
    eventType: 'transferred_in',
    eventNote: `Nhận nhượng chỗ từ ${from.full_name} (${from.mssv}).`,
  });

  db.prepare(
    `UPDATE bed_transfers
     SET status = 'approved', review_note = ?, reviewed_by = ?, reviewed_at = datetime('now'),
         transfer_fee = ?
     WHERE id = ?`,
  ).run(
    reviewNote ? String(reviewNote).trim() : null,
    reviewedBy,
    transfer.transfer_fee ?? TRANSFER_FEE,
    transfer.id,
  );

  notifyStudent(
    from.id,
    'Yêu cầu nhượng chỗ đã được duyệt',
    `Yêu cầu nhượng chỗ tại phòng ${from.room_code ?? ''} cho ${to.full_name} (${to.mssv}) đã được duyệt. Hợp đồng của bạn đã kết thúc.`,
    reviewedBy,
  );
  notifyStudent(
    to.id,
    'Bạn đã nhận chỗ ở',
    `Bạn đã nhận nhượng chỗ từ ${from.full_name} (${from.mssv}) tại phòng ${from.room_code ?? ''} · giường ${from.bed_code ?? ''}. Hợp đồng mới đã được tạo.`,
    reviewedBy,
  );

  return getTransfer(transfer.id);
}

export function applyRejection(transferId, { reviewNote = null, reviewedBy = null } = {}) {
  const transfer = getTransferRow(transferId);
  if (transfer.status !== 'pending') throw conflict('Chỉ có thể từ chối yêu cầu đang chờ xử lý.');

  db.prepare(
    `UPDATE bed_transfers
     SET status = 'rejected', review_note = ?, reviewed_by = ?, reviewed_at = datetime('now')
     WHERE id = ?`,
  ).run(reviewNote ? String(reviewNote).trim() : null, reviewedBy, transfer.id);

  notifyStudent(
    transfer.from_student_id,
    'Yêu cầu nhượng chỗ bị từ chối',
    `Yêu cầu nhượng chỗ của bạn đã bị từ chối.${reviewNote ? ` Lý do: ${String(reviewNote).trim()}` : ''}`,
    reviewedBy,
  );

  return getTransfer(transfer.id);
}
