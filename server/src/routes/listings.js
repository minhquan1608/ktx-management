import { Router } from 'express';
import { db, transaction } from '../db.js';
import { authenticate, authorize } from '../middleware.js';
import { badRequest, conflict, forbidden, notFound } from '../errors.js';
import { transferListingDTO, transferRequestDTO } from '../serializers.js';
import {
  applyApproval,
  assertEligible,
  assertRecipientEligible,
  getTransfer,
  insertTransfer,
  loadTransferSource,
} from '../transferService.js';
import { notifyManagers, notifyStudent } from '../notify.js';
import { today } from '../contracts.js';

const router = Router();
router.use(authenticate);

const LISTING_SELECT = `
  SELECT l.*,
         s.mssv AS owner_mssv, s.full_name AS owner_name, s.gender AS owner_gender,
         s.class_name AS owner_class_name,
         c.contract_code,
         r.code AS room_code, r.building_id,
         bd.code AS bed_code,
         b.code AS building_code, b.name AS building_name, b.gender AS building_gender,
         (SELECT COUNT(*) FROM transfer_requests tr WHERE tr.listing_id = l.id) AS request_count,
         (SELECT COUNT(*) FROM transfer_requests tr
           WHERE tr.listing_id = l.id AND tr.status = 'pending') AS pending_request_count
  FROM transfer_listings l
  JOIN students s ON s.id = l.student_id
  JOIN contracts c ON c.id = l.contract_id
  LEFT JOIN rooms r ON r.id = l.room_id
  LEFT JOIN beds bd ON bd.id = l.bed_id
  LEFT JOIN buildings b ON b.id = r.building_id
`;

const REQUEST_SELECT = `
  SELECT tr.*,
         l.title AS listing_title, l.status AS listing_status, l.expires_at AS listing_expires_at,
         l.student_id AS owner_student_id,
         os.mssv AS owner_mssv, os.full_name AS owner_name,
         l.room_id, r.code AS room_code, l.bed_id, bd.code AS bed_code,
         b.code AS building_code, b.name AS building_name,
         rs.mssv AS requester_mssv, rs.full_name AS requester_name,
         rs.gender AS requester_gender, rs.class_name AS requester_class_name,
         u.full_name AS reviewer_name
  FROM transfer_requests tr
  JOIN transfer_listings l ON l.id = tr.listing_id
  JOIN students os ON os.id = l.student_id
  JOIN students rs ON rs.id = tr.requester_id
  LEFT JOIN rooms r ON r.id = l.room_id
  LEFT JOIN beds bd ON bd.id = l.bed_id
  LEFT JOIN buildings b ON b.id = r.building_id
  LEFT JOIN users u ON u.id = tr.reviewed_by
`;

function getListingRow(id) {
  const row = db.prepare('SELECT * FROM transfer_listings WHERE id = ?').get(Number(id));
  if (!row) throw notFound('Không tìm thấy tin nhượng chỗ.');
  return row;
}

function getListing(id) {
  const row = db.prepare(`${LISTING_SELECT} WHERE l.id = ?`).get(Number(id));
  if (!row) throw notFound('Không tìm thấy tin nhượng chỗ.');
  return transferListingDTO(row);
}

function getRequestRow(id) {
  const row = db.prepare('SELECT * FROM transfer_requests WHERE id = ?').get(Number(id));
  if (!row) throw notFound('Không tìm thấy yêu cầu nhận chỗ.');
  return row;
}

function getRequest(id) {
  const row = db.prepare(`${REQUEST_SELECT} WHERE tr.id = ?`).get(Number(id));
  if (!row) throw notFound('Không tìm thấy yêu cầu nhận chỗ.');
  return transferRequestDTO(row);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Tự động đóng các tin đã quá hạn và từ chối các yêu cầu còn chờ.
 * Chạy trước mỗi thao tác đọc/ghi để dữ liệu luôn nhất quán.
 */
function expireListings() {
  const rows = db
    .prepare(
      `SELECT id, student_id, title FROM transfer_listings
       WHERE status = 'open' AND date(expires_at) < date('now')`,
    )
    .all();
  if (rows.length === 0) return;

  transaction(() => {
    for (const row of rows) {
      db.prepare(
        "UPDATE transfer_listings SET status = 'expired', updated_at = datetime('now') WHERE id = ?",
      ).run(row.id);

      const pending = db
        .prepare("SELECT id, requester_id FROM transfer_requests WHERE listing_id = ? AND status = 'pending'")
        .all(row.id);
      for (const request of pending) {
        db.prepare(
          `UPDATE transfer_requests
           SET status = 'rejected', review_note = ?, reviewed_at = datetime('now')
           WHERE id = ?`,
        ).run('Tin đăng đã hết hạn.', request.id);
        notifyStudent(
          request.requester_id,
          'Tin nhượng chỗ đã hết hạn',
          `Tin "${row.title}" mà bạn gửi yêu cầu đã hết hạn.`,
        );
      }

      notifyStudent(
        row.student_id,
        'Tin nhượng chỗ đã hết hạn',
        `Tin "${row.title}" của bạn đã hết hạn và được đóng tự động.`,
      );
    }
  });
}

function ensureListingOpen(listing) {
  if (listing.status !== 'open') {
    throw conflict('Tin nhượng chỗ không còn mở để nhận yêu cầu.');
  }
  if (String(listing.expires_at).slice(0, 10) < today()) {
    throw conflict('Tin nhượng chỗ đã hết hạn.');
  }
}

function assertCanCreateListing(studentId) {
  const { from, contract } = loadTransferSource(studentId);
  const open = db
    .prepare("SELECT id FROM transfer_listings WHERE student_id = ? AND status = 'open'")
    .get(studentId);
  if (open) throw conflict('Bạn đã có một tin nhượng chỗ đang mở.');
  const pending = db
    .prepare("SELECT id FROM bed_transfers WHERE from_student_id = ? AND status = 'pending'")
    .get(studentId);
  if (pending) throw conflict('Bạn đang có yêu cầu nhượng chỗ trực tiếp chờ xử lý.');
  return { from, contract };
}

function assertCanRequest(listing, requesterId) {
  if (Number(listing.student_id) === Number(requesterId)) {
    throw badRequest('Bạn không thể gửi yêu cầu nhận chỗ cho tin của chính mình.');
  }
  const { from } = loadTransferSource(listing.student_id);
  const requester = assertRecipientEligible(requesterId, from);

  const duplicate = db
    .prepare(
      `SELECT id FROM transfer_requests
       WHERE listing_id = ? AND requester_id = ? AND status = 'pending'`,
    )
    .get(listing.id, requesterId);
  if (duplicate) throw conflict('Bạn đã gửi yêu cầu cho tin này và đang chờ xử lý.');

  const other = db
    .prepare(
      `SELECT id FROM transfer_requests
       WHERE requester_id = ? AND status = 'pending' AND listing_id <> ?`,
    )
    .get(requesterId, listing.id);
  if (other) throw conflict('Bạn đang có yêu cầu nhận chỗ khác chờ xử lý.');

  return { from, requester };
}

function attachMyRequest(listing, studentId) {
  if (!studentId) return { ...listing, isMine: false, myRequest: null };
  const row = db
    .prepare(
      `${REQUEST_SELECT} WHERE tr.listing_id = ? AND tr.requester_id = ?
       ORDER BY tr.id DESC LIMIT 1`,
    )
    .get(listing.id, studentId);
  return {
    ...listing,
    isMine: Number(listing.studentId) === Number(studentId),
    myRequest: row ? transferRequestDTO(row) : null,
  };
}

router.get('/', (req, res) => {
  expireListings();

  const studentId = req.user.role === 'student' ? req.userRow.student_id : null;
  const where = [];
  const params = [];

  if (req.user.role === 'student') {
    if (!studentId) return res.json({ listings: [] });
    if (String(req.query.mine) === 'true') {
      where.push('l.student_id = ?');
      params.push(studentId);
    } else {
      where.push("(l.status = 'open' OR l.student_id = ?)");
      params.push(studentId);
    }
  }
  if (req.query.status) {
    where.push('l.status = ?');
    params.push(String(req.query.status));
  }
  if (req.query.buildingId) {
    where.push('r.building_id = ?');
    params.push(Number(req.query.buildingId));
  }
  if (req.query.q) {
    const like = `%${String(req.query.q).trim()}%`;
    where.push('(l.title LIKE ? OR l.description LIKE ? OR r.code LIKE ? OR s.full_name LIKE ? OR s.mssv LIKE ?)');
    params.push(like, like, like, like, like);
  }

  const sql = `${LISTING_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
               ORDER BY CASE l.status WHEN 'open' THEN 0 ELSE 1 END,
                        l.created_at DESC, l.id DESC`;
  const listings = db
    .prepare(sql)
    .all(...params)
    .map((row) => attachMyRequest(transferListingDTO(row), studentId));
  res.json({ listings });
});

router.get('/requests', (req, res) => {
  expireListings();

  const where = [];
  const params = [];
  if (req.user.role === 'student') {
    if (!req.userRow.student_id) return res.json({ requests: [] });
    where.push('tr.requester_id = ?');
    params.push(req.userRow.student_id);
  }
  if (req.query.status) {
    where.push('tr.status = ?');
    params.push(String(req.query.status));
  }
  if (req.query.listingId) {
    where.push('tr.listing_id = ?');
    params.push(Number(req.query.listingId));
  }

  const sql = `${REQUEST_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
               ORDER BY CASE tr.status WHEN 'pending' THEN 0 ELSE 1 END,
                        tr.created_at DESC, tr.id DESC`;
  res.json({ requests: db.prepare(sql).all(...params).map(transferRequestDTO) });
});

router.get('/:id', (req, res) => {
  expireListings();
  const listing = getListing(req.params.id);
  const studentId = req.user.role === 'student' ? req.userRow.student_id : null;

  if (req.user.role === 'student' && listing.status !== 'open' && listing.studentId !== studentId) {
    throw forbidden('Bạn chỉ có thể xem tin nhượng chỗ đang mở hoặc tin của mình.');
  }

  let requests = [];
  if (req.user.role !== 'student') {
    requests = db
      .prepare(`${REQUEST_SELECT} WHERE tr.listing_id = ? ORDER BY tr.created_at DESC, tr.id DESC`)
      .all(listing.id)
      .map(transferRequestDTO);
  } else if (listing.studentId === studentId) {
    requests = db
      .prepare(`${REQUEST_SELECT} WHERE tr.listing_id = ? ORDER BY tr.created_at DESC, tr.id DESC`)
      .all(listing.id)
      .map(transferRequestDTO);
  } else {
    const mine = db
      .prepare(`${REQUEST_SELECT} WHERE tr.listing_id = ? AND tr.requester_id = ?`)
      .all(listing.id, studentId)
      .map(transferRequestDTO);
    requests = mine;
  }

  res.json({
    listing: attachMyRequest(listing, studentId),
    requests,
  });
});

router.post('/', authorize('student'), (req, res) => {
  expireListings();
  const studentId = req.userRow.student_id;
  if (!studentId) throw badRequest('Tài khoản chưa được liên kết với hồ sơ sinh viên.');

  const { from, contract } = assertCanCreateListing(studentId);
  const body = req.body || {};

  const title =
    body.title && String(body.title).trim()
      ? String(body.title).trim()
      : `Nhượng chỗ phòng ${from.room_code} · giường ${from.bed_code}`;
  const description = body.description ? String(body.description).trim() : null;

  const defaultExpiry = addDays(today(), 7);
  let expiresAt = body.expiresAt ? String(body.expiresAt).slice(0, 10) : defaultExpiry;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) {
    throw badRequest('Thời hạn tin đăng không hợp lệ (định dạng YYYY-MM-DD).');
  }
  if (expiresAt < today()) throw badRequest('Thời hạn tin đăng phải từ hôm nay trở đi.');
  const maxExpiry = addDays(today(), 90);
  if (expiresAt > maxExpiry) throw badRequest('Thời hạn tin đăng tối đa là 90 ngày.');

  const info = db
    .prepare(
      `INSERT INTO transfer_listings
         (student_id, contract_id, room_id, bed_id, title, description, status, expires_at,
          created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 'open', ?, datetime('now'), datetime('now'))`,
    )
    .run(studentId, contract.id, from.room_id, from.bed_id, title, description, expiresAt);

  notifyManagers(
    'Tin nhượng chỗ mới',
    `${from.full_name} (${from.mssv}) đăng tin nhượng chỗ tại phòng ${from.room_code} · giường ${from.bed_code}, hết hạn ${expiresAt}.`,
  );

  res.status(201).json({ listing: getListing(Number(info.lastInsertRowid)) });
});

router.post('/:id/close', (req, res) => {
  expireListings();
  const listing = getListingRow(req.params.id);
  if (listing.status !== 'open') throw conflict('Chỉ có thể đóng tin đang mở.');
  const isOwner = Number(listing.student_id) === Number(req.userRow.student_id);
  if (req.user.role === 'student' && !isOwner) {
    throw forbidden('Bạn chỉ có thể đóng tin nhượng chỗ của mình.');
  }

  transaction(() => {
    db.prepare(
      `UPDATE transfer_listings
       SET status = 'closed', closed_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ?`,
    ).run(listing.id);

    const pending = db
      .prepare("SELECT id, requester_id FROM transfer_requests WHERE listing_id = ? AND status = 'pending'")
      .all(listing.id);
    for (const request of pending) {
      db.prepare(
        `UPDATE transfer_requests
         SET status = 'rejected', review_note = ?, reviewed_by = ?, reviewed_at = datetime('now')
         WHERE id = ?`,
      ).run('Tin đăng đã được đóng.', req.userRow.id, request.id);
      notifyStudent(
        request.requester_id,
        'Tin nhượng chỗ đã được đóng',
        `Tin "${listing.title}" bạn gửi yêu cầu đã được đóng.`,
        req.userRow.id,
      );
    }

    if (!isOwner) {
      notifyStudent(
        listing.student_id,
        'Tin nhượng chỗ đã bị đóng',
        `Tin "${listing.title}" của bạn đã bị quản lý KTX đóng.`,
        req.userRow.id,
      );
    }
  });

  res.json({ listing: getListing(listing.id) });
});

router.post('/:id/requests', authorize('student'), (req, res) => {
  expireListings();
  const studentId = req.userRow.student_id;
  if (!studentId) throw badRequest('Tài khoản chưa được liên kết với hồ sơ sinh viên.');

  const listing = getListingRow(req.params.id);
  ensureListingOpen(listing);
  assertCanRequest(listing, studentId);

  const message = req.body?.message ? String(req.body.message).trim() : null;
  const info = db
    .prepare(
      `INSERT INTO transfer_requests
         (listing_id, requester_id, message, status, created_at)
       VALUES (?, ?, ?, 'pending', datetime('now'))`,
    )
    .run(listing.id, studentId, message);

  const requester = db.prepare('SELECT full_name, mssv FROM students WHERE id = ?').get(studentId);
  notifyStudent(
    listing.student_id,
    'Có yêu cầu nhận chỗ mới',
    `${requester.full_name} (${requester.mssv}) đã gửi yêu cầu nhận chỗ cho tin "${listing.title}".`,
  );

  res.status(201).json({ request: getRequest(Number(info.lastInsertRowid)) });
});

router.post('/:id/requests/:requestId/approve', authorize('manager', 'admin'), (req, res) => {
  expireListings();
  const listingId = Number(req.params.id);
  const requestId = Number(req.params.requestId);

  const result = transaction(() => {
    const listing = getListingRow(listingId);
    ensureListingOpen(listing);

    const request = getRequestRow(requestId);
    if (Number(request.listing_id) !== listingId) {
      throw notFound('Yêu cầu nhận chỗ không thuộc tin đăng này.');
    }
    if (request.status !== 'pending') {
      throw conflict('Chỉ có thể duyệt yêu cầu đang chờ xử lý.');
    }

    // Kiểm tra lại toàn bộ điều kiện tại thời điểm duyệt.
    assertEligible(listing.student_id, request.requester_id);

    const transferId = insertTransfer({
      fromStudentId: listing.student_id,
      toStudentId: request.requester_id,
      contractId: listing.contract_id,
      reason: request.message || `Nhận chỗ từ tin "${listing.title}".`,
    });
    applyApproval(transferId, {
      reviewNote: req.body?.reviewNote || `Duyệt yêu cầu nhận chỗ cho tin "${listing.title}".`,
      reviewedBy: req.userRow.id,
    });

    db.prepare(
      `UPDATE transfer_requests
       SET status = 'approved', review_note = ?, reviewed_by = ?, transfer_id = ?,
           reviewed_at = datetime('now')
       WHERE id = ?`,
    ).run(
      req.body?.reviewNote ? String(req.body.reviewNote).trim() : null,
      req.userRow.id,
      transferId,
      requestId,
    );

    db.prepare(
      `UPDATE transfer_listings
       SET status = 'closed', closed_at = datetime('now'), updated_at = datetime('now')
       WHERE id = ?`,
    ).run(listingId);

    const others = db
      .prepare(
        `SELECT id, requester_id FROM transfer_requests
         WHERE listing_id = ? AND status = 'pending' AND id <> ?`,
      )
      .all(listingId, requestId);
    for (const other of others) {
      db.prepare(
        `UPDATE transfer_requests
         SET status = 'rejected', review_note = ?, reviewed_by = ?, reviewed_at = datetime('now')
         WHERE id = ?`,
      ).run('Đã có sinh viên khác nhận chỗ.', req.userRow.id, other.id);
      notifyStudent(
        other.requester_id,
        'Yêu cầu nhận chỗ đã bị từ chối',
        `Tin "${listing.title}" đã có sinh viên khác nhận chỗ.`,
        req.userRow.id,
      );
    }

    return { request: getRequest(requestId), transfer: getTransfer(transferId) };
  });

  res.json({
    request: result.request,
    transfer: result.transfer,
    listing: getListing(listingId),
  });
});

router.post('/:id/requests/:requestId/reject', authorize('manager', 'admin'), (req, res) => {
  const listingId = Number(req.params.id);
  const requestId = Number(req.params.requestId);
  const request = getRequestRow(requestId);
  if (Number(request.listing_id) !== listingId) {
    throw notFound('Yêu cầu nhận chỗ không thuộc tin đăng này.');
  }
  if (request.status !== 'pending') {
    throw conflict('Chỉ có thể từ chối yêu cầu đang chờ xử lý.');
  }

  const reviewNote = req.body?.reviewNote ? String(req.body.reviewNote).trim() : null;
  db.prepare(
    `UPDATE transfer_requests
     SET status = 'rejected', review_note = ?, reviewed_by = ?, reviewed_at = datetime('now')
     WHERE id = ?`,
  ).run(reviewNote, req.userRow.id, requestId);

  notifyStudent(
    request.requester_id,
    'Yêu cầu nhận chỗ bị từ chối',
    `Yêu cầu nhận chỗ của bạn đã bị từ chối.${reviewNote ? ` Lý do: ${reviewNote}` : ''}`,
    req.userRow.id,
  );

  res.json({ request: getRequest(requestId) });
});

router.post('/:id/requests/:requestId/cancel', authorize('student'), (req, res) => {
  const listingId = Number(req.params.id);
  const requestId = Number(req.params.requestId);
  const request = getRequestRow(requestId);
  if (Number(request.listing_id) !== listingId) {
    throw notFound('Yêu cầu nhận chỗ không thuộc tin đăng này.');
  }
  if (request.status !== 'pending') {
    throw conflict('Chỉ có thể hủy yêu cầu đang chờ xử lý.');
  }
  if (Number(request.requester_id) !== Number(req.userRow.student_id)) {
    throw forbidden('Bạn chỉ có thể hủy yêu cầu nhận chỗ của mình.');
  }

  db.prepare(
    `UPDATE transfer_requests
     SET status = 'cancelled', reviewed_at = datetime('now')
     WHERE id = ?`,
  ).run(requestId);

  const listing = getListingRow(listingId);
  notifyStudent(
    listing.student_id,
    'Yêu cầu nhận chỗ đã được hủy',
    `Một sinh viên đã hủy yêu cầu nhận chỗ cho tin "${listing.title}".`,
    req.userRow.id,
  );

  res.json({ request: getRequest(requestId) });
});

export default router;
