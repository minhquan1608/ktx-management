import { Router } from 'express';
import { db, transaction } from '../db.js';
import { authenticate, authorize } from '../middleware.js';
import { badRequest, conflict, forbidden } from '../errors.js';
import { transferDTO } from '../serializers.js';
import {
  TRANSFER_SELECT,
  applyApproval,
  applyRejection,
  createTransfer,
  getTransfer,
  getTransferRow,
} from '../transferService.js';
import { notifyStudent } from '../notify.js';

const router = Router();
router.use(authenticate);

router.get('/', (req, res) => {
  const where = [];
  const params = [];

  if (req.user.role === 'student') {
    if (!req.userRow.student_id) return res.json({ transfers: [] });
    where.push('(t.from_student_id = ? OR t.to_student_id = ?)');
    params.push(req.userRow.student_id, req.userRow.student_id);
  }
  if (req.query.status) {
    where.push('t.status = ?');
    params.push(String(req.query.status));
  }
  if (req.query.q) {
    const like = `%${String(req.query.q).trim()}%`;
    where.push('(fs.mssv LIKE ? OR fs.full_name LIKE ? OR ts.mssv LIKE ? OR ts.full_name LIKE ?)');
    params.push(like, like, like, like);
  }

  const sql = `${TRANSFER_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
               ORDER BY CASE t.status WHEN 'pending' THEN 0 ELSE 1 END,
                        t.created_at DESC, t.id DESC`;
  res.json({ transfers: db.prepare(sql).all(...params).map(transferDTO) });
});

router.get('/:id', (req, res) => {
  const transfer = getTransfer(Number(req.params.id));
  if (
    req.user.role === 'student' &&
    transfer.fromStudentId !== req.userRow.student_id &&
    transfer.toStudentId !== req.userRow.student_id
  ) {
    throw forbidden('Bạn chỉ có thể xem yêu cầu nhượng chỗ liên quan đến mình.');
  }
  res.json({ transfer });
});

router.post('/', (req, res) => {
  const body = req.body || {};
  let fromStudentId;
  if (req.user.role === 'student') {
    fromStudentId = req.userRow.student_id;
    if (!fromStudentId) throw badRequest('Tài khoản chưa được liên kết với hồ sơ sinh viên.');
  } else {
    fromStudentId = Number(body.fromStudentId);
  }
  const toStudentId = Number(body.toStudentId);

  const transfer = createTransfer({
    fromStudentId,
    toStudentId,
    reason: body.reason,
  });

  notifyStudent(
    toStudentId,
    'Bạn nhận được yêu cầu nhượng chỗ',
    `${transfer.fromName} (${transfer.fromMssv}) muốn nhượng chỗ tại phòng ${transfer.roomCode ?? ''} · giường ${transfer.bedCode ?? ''}. Vui lòng chờ quản lý KTX duyệt.`,
    req.userRow.id,
  );

  res.status(201).json({ transfer });
});

router.post('/:id/approve', authorize('manager', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const transfer = transaction(() =>
    applyApproval(id, {
      reviewNote: req.body?.reviewNote,
      reviewedBy: req.userRow.id,
    }),
  );
  res.json({ transfer });
});

router.post('/:id/reject', authorize('manager', 'admin'), (req, res) => {
  const id = Number(req.params.id);
  const transfer = transaction(() =>
    applyRejection(id, {
      reviewNote: req.body?.reviewNote,
      reviewedBy: req.userRow.id,
    }),
  );
  res.json({ transfer });
});

router.post('/:id/cancel', (req, res) => {
  const id = Number(req.params.id);
  const transfer = getTransferRow(id);
  if (transfer.status !== 'pending') throw conflict('Chỉ có thể hủy yêu cầu đang chờ xử lý.');
  if (
    req.user.role === 'student' &&
    transfer.from_student_id !== req.userRow.student_id
  ) {
    throw forbidden('Bạn chỉ có thể hủy yêu cầu nhượng chỗ của mình.');
  }

  db.prepare(
    "UPDATE bed_transfers SET status = 'cancelled', reviewed_at = datetime('now') WHERE id = ?",
  ).run(id);

  notifyStudent(
    transfer.to_student_id,
    'Yêu cầu nhượng chỗ đã được hủy',
    'Yêu cầu nhượng chỗ bạn đang chờ đã được người nhượng hủy.',
    req.userRow.id,
  );

  res.json({ transfer: getTransfer(id) });
});

export default router;
