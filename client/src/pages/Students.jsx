import { useCallback, useEffect, useState } from 'react';
import { api, downloadApiFile, formatGender, getToken } from '../api.js';
import { useToast } from '../components/Toast.jsx';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  Modal,
  PageHeader,
  ProgressBar,
} from '../components/ui.jsx';

const EXCEL_MIME =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_IMPORT_BYTES = 5 * 1024 * 1024;

function downloadBase64File(base64, filename) {
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  const blob = new Blob([bytes], { type: EXCEL_MIME });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

const EMPTY_FORM = {
  mssv: '',
  fullName: '',
  gender: 'male',
  dateOfBirth: '',
  className: '',
  faculty: '',
  phone: '',
  email: '',
  address: '',
  status: 'active',
};

export default function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ q: '', className: '', status: '', resident: '' });

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [importOpen, setImportOpen] = useState(false);
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importProgress, setImportProgress] = useState(0);
  const [importError, setImportError] = useState('');
  const [importResult, setImportResult] = useState(null);
  const toast = useToast();

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.q.trim()) params.set('q', filters.q.trim());
      if (filters.className.trim()) params.set('className', filters.className.trim());
      if (filters.status) params.set('status', filters.status);
      if (filters.resident) params.set('resident', filters.resident);
      const query = params.toString();
      const result = await api(`/students${query ? `?${query}` : ''}`);
      setStudents(result.students);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const timer = window.setTimeout(load, 250);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (!importing) return undefined;
    setImportProgress(8);
    const timer = window.setInterval(() => {
      setImportProgress((current) => (current >= 90 ? current : Math.min(90, current + 4)));
    }, 350);
    return () => window.clearInterval(timer);
  }, [importing]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (student) => {
    setEditing(student);
    setForm({
      mssv: student.mssv,
      fullName: student.fullName,
      gender: student.gender || 'male',
      dateOfBirth: student.dateOfBirth || '',
      className: student.className || '',
      faculty: student.faculty || '',
      phone: student.phone || '',
      email: student.email || '',
      address: student.address || '',
      status: student.status,
    });
    setModalOpen(true);
  };

  const handleChange = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      mssv: form.mssv.trim(),
      fullName: form.fullName.trim(),
      gender: form.gender || null,
      dateOfBirth: form.dateOfBirth || null,
      className: form.className.trim(),
      faculty: form.faculty.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      status: form.status,
    };
    try {
      if (editing) {
        await api(`/students/${editing.id}`, { method: 'PUT', body: payload });
        toast('Đã cập nhật hồ sơ sinh viên.');
      } else {
        await api('/students', { method: 'POST', body: payload });
        toast('Đã thêm hồ sơ sinh viên.');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (student) => {
    if (!window.confirm(`Xóa hồ sơ sinh viên ${student.mssv} - ${student.fullName}?`)) return;
    try {
      await api(`/students/${student.id}`, { method: 'DELETE' });
      toast('Đã xóa hồ sơ sinh viên.');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await downloadApiFile('/students/import/template', 'mau_nhap_sinh_vien.xlsx');
      toast('Đã tải file mẫu nhập sinh viên.');
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openImport = () => {
    setImportFile(null);
    setImportError('');
    setImportResult(null);
    setImportProgress(0);
    setImportOpen(true);
  };

  const closeImport = () => {
    if (importing) return;
    setImportOpen(false);
    setImportFile(null);
    setImportError('');
    setImportResult(null);
    setImportProgress(0);
  };

  const handleImportSubmit = async (event) => {
    event.preventDefault();
    if (!importFile) {
      setImportError('Vui lòng chọn file Excel .xlsx cần nhập.');
      return;
    }
    if (!/\.xlsx$/i.test(importFile.name)) {
      setImportError('Chỉ chấp nhận file Excel định dạng .xlsx.');
      return;
    }
    if (importFile.size > MAX_IMPORT_BYTES) {
      setImportError('File vượt quá dung lượng cho phép (5 MB).');
      return;
    }

    setImportError('');
    setImportResult(null);
    setImporting(true);
    try {
      const token = getToken();
      const res = await fetch('/api/students/import', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': EXCEL_MIME,
          'X-File-Name': encodeURIComponent(importFile.name),
        },
        body: importFile,
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok) {
        throw new Error(data.error || `Nhập file thất bại (${res.status}).`);
      }

      setImportResult(data);
      setImportProgress(100);
      downloadBase64File(data.resultFile, data.resultFilename);

      const { summary } = data;
      toast(
        `Đã xử lý ${summary.total} dòng: ${summary.success} thành công, ${summary.skipped} bỏ qua, ${summary.error} lỗi.`,
      );
      toast(
        'File này chứa mật khẩu, hãy gửi cho sinh viên rồi xóa khỏi máy. Hệ thống sẽ không lưu lại mật khẩu gốc.',
        'warning',
      );
      await load();
    } catch (err) {
      setImportError(err.message);
      setImportProgress(0);
    } finally {
      setImporting(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Quản lý hồ sơ sinh viên"
        subtitle="Thêm, sửa và tra cứu sinh viên theo MSSV, họ tên hoặc lớp."
        actions={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleDownloadTemplate}
            >
              Tải file mẫu
            </button>
            <button type="button" className="btn btn-secondary" onClick={openImport}>
              Nhập từ Excel
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              + Thêm sinh viên
            </button>
          </>
        }
      />

      <ErrorBanner message={error} onRetry={load} />

      <div className="filters">
        <Field label="Tìm kiếm">
          <input
            className="input"
            value={filters.q}
            onChange={(event) => setFilters((current) => ({ ...current, q: event.target.value }))}
            placeholder="MSSV, họ tên, lớp..."
          />
        </Field>
        <Field label="Lớp">
          <input
            className="input"
            value={filters.className}
            onChange={(event) =>
              setFilters((current) => ({ ...current, className: event.target.value }))
            }
            placeholder="VD: CNTT01"
          />
        </Field>
        <Field label="Trạng thái">
          <select
            className="select"
            value={filters.status}
            onChange={(event) =>
              setFilters((current) => ({ ...current, status: event.target.value }))
            }
          >
            <option value="">Tất cả</option>
            <option value="active">Đang hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
          </select>
        </Field>
        <Field label="Nội trú">
          <select
            className="select"
            value={filters.resident}
            onChange={(event) =>
              setFilters((current) => ({ ...current, resident: event.target.value }))
            }
          >
            <option value="">Tất cả</option>
            <option value="true">Đang nội trú</option>
            <option value="false">Chưa nội trú</option>
          </select>
        </Field>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Danh sách sinh viên</h3>
          <span className="pill">{students.length} hồ sơ</span>
        </div>
        <div className="card-body flush">
          {loading ? (
            <LoadingBlock />
          ) : students.length === 0 ? (
            <EmptyState
              icon="graduation"
              title="Không tìm thấy sinh viên"
              description="Thử đổi từ khóa hoặc thêm hồ sơ mới."
            />
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>MSSV</th>
                    <th>Họ tên</th>
                    <th>Lớp</th>
                    <th>Khoa</th>
                    <th>Liên hệ</th>
                    <th>Phòng / giường</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id}>
                      <td className="cell-strong mono">{student.mssv}</td>
                      <td>
                        <div className="cell-strong">{student.fullName}</div>
                        <div className="cell-sub">{formatGender(student.gender)}</div>
                      </td>
                      <td>{student.className || '—'}</td>
                      <td className="muted">{student.faculty || '—'}</td>
                      <td>
                        <div>{student.phone || '—'}</div>
                        <div className="cell-sub">{student.email || ''}</div>
                      </td>
                      <td>
                        {student.roomCode ? (
                          <>
                            <div className="cell-strong">{student.roomCode}</div>
                            <div className="cell-sub">
                              {student.buildingName} · giường {student.bedCode}
                            </div>
                          </>
                        ) : (
                          <span className="muted">Chưa xếp chỗ</span>
                        )}
                      </td>
                      <td>
                        <Badge variant={student.status === 'active' ? 'success' : 'neutral'}>
                          {student.status === 'active' ? 'Hoạt động' : 'Ngừng'}
                        </Badge>
                      </td>
                      <td>
                        <div className="action-group">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openEdit(student)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(student)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        title={editing ? `Sửa hồ sơ ${editing.mssv}` : 'Thêm hồ sơ sinh viên'}
        onClose={() => setModalOpen(false)}
        width="720px"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Hủy
            </button>
            <button
              type="submit"
              form="student-form"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu'}
            </button>
          </>
        }
      >
        <form id="student-form" className="form-grid" onSubmit={handleSubmit}>
          <Field label="MSSV" required>
            <input
              className="input"
              value={form.mssv}
              onChange={handleChange('mssv')}
              placeholder="VD: SV007"
              required
            />
          </Field>
          <Field label="Họ tên" required>
            <input
              className="input"
              value={form.fullName}
              onChange={handleChange('fullName')}
              placeholder="VD: Nguyễn Văn A"
              required
            />
          </Field>
          <Field label="Giới tính">
            <select className="select" value={form.gender} onChange={handleChange('gender')}>
              <option value="male">Nam</option>
              <option value="female">Nữ</option>
              <option value="other">Khác</option>
            </select>
          </Field>
          <Field label="Ngày sinh">
            <input
              className="input"
              type="date"
              value={form.dateOfBirth}
              onChange={handleChange('dateOfBirth')}
            />
          </Field>
          <Field label="Lớp">
            <input
              className="input"
              value={form.className}
              onChange={handleChange('className')}
              placeholder="VD: CNTT01"
            />
          </Field>
          <Field label="Khoa">
            <input
              className="input"
              value={form.faculty}
              onChange={handleChange('faculty')}
              placeholder="VD: Khoa Công nghệ Thông tin"
            />
          </Field>
          <Field label="Số điện thoại">
            <input
              className="input"
              value={form.phone}
              onChange={handleChange('phone')}
              placeholder="VD: 0912345678"
            />
          </Field>
          <Field label="Email">
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={handleChange('email')}
              placeholder="VD: a@example.com"
            />
          </Field>
          <div className="span-2">
            <Field label="Địa chỉ">
              <input
                className="input"
                value={form.address}
                onChange={handleChange('address')}
                placeholder="Quê quán / địa chỉ liên hệ"
              />
            </Field>
          </div>
          <Field label="Trạng thái">
            <select className="select" value={form.status} onChange={handleChange('status')}>
              <option value="active">Đang hoạt động</option>
              <option value="inactive">Ngừng hoạt động</option>
            </select>
          </Field>
        </form>
      </Modal>

      <Modal
        open={importOpen}
        title="Nhập sinh viên từ Excel"
        onClose={closeImport}
        width="820px"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeImport}
              disabled={importing}
            >
              Đóng
            </button>
            <button
              type="submit"
              form="import-form"
              className="btn btn-primary"
              disabled={importing || !importFile}
            >
              {importing ? 'Đang nhập...' : 'Nhập từ Excel'}
            </button>
          </>
        }
      >
        <form id="import-form" onSubmit={handleImportSubmit}>
          <p className="import-note">
            Dùng sheet đầu tiên với các cột theo thứ tự: <code>số thứ tự</code>,{' '}
            <code>mssv</code>, <code>họ và tên</code>, <code>giới tính</code>,{' '}
            <code>ngày sinh</code>, <code>lớp</code>, <code>khoa</code>, <code>sđt</code>,{' '}
            <code>email</code>, <code>địa chỉ</code>. Cột bắt buộc: mssv và họ và tên.
            Giới tính nhận Nam/Nữ; ngày sinh nhận dd/mm/yyyy hoặc yyyy-mm-dd. Tối đa
            1000 dòng, dung lượng 5 MB.
          </p>

          <Field
            label="File Excel (.xlsx)"
            required
            hint="Chỉ nhận file .xlsx, không nhận .xls, .xlsm, công thức hoặc macro."
          >
            <div className="import-file">
              <input
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                onChange={(event) => {
                  setImportFile(event.target.files?.[0] || null);
                  setImportError('');
                  setImportResult(null);
                  setImportProgress(0);
                }}
                disabled={importing}
              />
            </div>
          </Field>

          {importFile ? (
            <p className="import-note">
              Đã chọn: <strong>{importFile.name}</strong> ·{' '}
              {Math.max(1, Math.ceil(importFile.size / 1024))} KB
            </p>
          ) : null}

          <ErrorBanner message={importError} />

          {importing ? (
            <div className="import-progress">
              <ProgressBar value={importProgress} />
              <span>Đang xử lý file... {importProgress}%</span>
            </div>
          ) : null}

          {importResult ? (
            <>
              <div className="import-summary">
                <div className="import-summary-item">
                  <strong>{importResult.summary.total}</strong>
                  <span>Tổng dòng</span>
                </div>
                <div className="import-summary-item tone-success">
                  <strong>{importResult.summary.success}</strong>
                  <span>Thành công</span>
                </div>
                <div className="import-summary-item tone-warning">
                  <strong>{importResult.summary.skipped}</strong>
                  <span>Bỏ qua</span>
                </div>
                <div className="import-summary-item tone-danger">
                  <strong>{importResult.summary.error}</strong>
                  <span>Lỗi</span>
                </div>
              </div>

              <p className="import-note">
                Thời gian xử lý: {(importResult.summary.durationMs / 1000).toFixed(1)} giây.
                File kết quả đã được tải tự động.
              </p>

              <div className="alert alert-warning">
                <span className="alert-text">
                  File này chứa mật khẩu, hãy gửi cho sinh viên rồi xóa khỏi máy. Hệ
                  thống sẽ không lưu lại mật khẩu gốc.
                </span>
              </div>

              {importResult.errors?.length ? (
                <div className="table-wrap import-errors">
                  <table>
                    <thead>
                      <tr>
                        <th>Dòng</th>
                        <th>MSSV</th>
                        <th>Lý do</th>
                      </tr>
                    </thead>
                    <tbody>
                      {importResult.errors.map((item, index) => (
                        <tr key={`${item.rowNumber}-${index}`}>
                          <td className="mono">{item.rowNumber}</td>
                          <td className="mono">{item.mssv || '—'}</td>
                          <td>{item.reason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </>
          ) : null}
        </form>
      </Modal>
    </div>
  );
}
