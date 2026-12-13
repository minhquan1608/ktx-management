import { db } from './db.js';

/**
 * Tạo thông báo trong hệ thống.
 * - audience: all / student / manager
 * - studentId: nếu có, chỉ sinh viên đó nhìn thấy (thông báo cá nhân).
 */
export function createNotification({
  title,
  content,
  audience = 'all',
  studentId = null,
  isPinned = 0,
  createdBy = null,
}) {
  const info = db
    .prepare(
      `INSERT INTO notifications
         (title, content, audience, student_id, is_pinned, created_by, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    )
    .run(title, content, audience, studentId, isPinned ? 1 : 0, createdBy);
  return Number(info.lastInsertRowid);
}

export function notifyStudent(studentId, title, content, createdBy = null) {
  return createNotification({
    title,
    content,
    audience: 'student',
    studentId,
    createdBy,
  });
}

export function notifyManagers(title, content, createdBy = null) {
  return createNotification({
    title,
    content,
    audience: 'manager',
    createdBy,
  });
}
