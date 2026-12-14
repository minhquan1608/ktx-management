const TOKEN_KEY = 'ktx_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api(path, { method = 'GET', body } = {}) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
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

  if (!res.ok) {
    if (res.status === 401 && !path.startsWith('/auth/login')) {
      setToken(null);
      window.dispatchEvent(new Event('auth:logout'));
    }
    if (res.status === 403 && data.details?.code === 'PASSWORD_CHANGE_REQUIRED') {
      window.dispatchEvent(new Event('auth:password-change-required'));
    }
    const error = new Error(data.error || `Yêu cầu thất bại (${res.status}).`);
    error.status = res.status;
    error.code = data.details?.code;
    error.details = data.details;
    throw error;
  }
  return data;
}

export function formatDate(value) {
  if (!value) return '—';
  const normalized = String(value).includes('T') ? value : `${value.replace(' ', 'T')}Z`;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatMoney(value) {
  if (value === null || value === undefined || value === '') return '—';
  return `${Number(value).toLocaleString('vi-VN')} đ`;
}

export function formatGender(value) {
  return { male: 'Nam', female: 'Nữ', mixed: 'Hỗn hợp', other: 'Khác' }[value] || '—';
}

export function formatRoomStatus(value) {
  return (
    { available: 'Đang hoạt động', maintenance: 'Bảo trì', closed: 'Đóng' }[value] || value
  );
}

export function formatBedStatus(value) {
  return (
    { available: 'Trống', occupied: 'Đang ở', maintenance: 'Bảo trì' }[value] || value
  );
}

export function formatApplicationStatus(value) {
  return (
    {
      pending: 'Chờ duyệt',
      approved: 'Đã duyệt',
      rejected: 'Từ chối',
      cancelled: 'Đã hủy',
    }[value] || value
  );
}

export function formatRole(value) {
  return { student: 'Sinh viên', manager: 'Quản lý KTX', admin: 'Quản trị viên' }[value] || value;
}

export function formatDateOnly(value) {
  if (!value) return '—';
  const date = new Date(`${String(value).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatContractStatus(value) {
  return (
    { active: 'Hiệu lực', expired: 'Hết hạn', terminated: 'Đã kết thúc' }[value] || value
  );
}

export function formatInvoiceStatus(value) {
  return { unpaid: 'Chưa thanh toán', paid: 'Đã thanh toán' }[value] || value;
}

export function formatMaintenanceStatus(value) {
  return (
    { pending: 'Chờ xử lý', in_progress: 'Đang xử lý', done: 'Hoàn thành' }[value] || value
  );
}

export function formatTransferStatus(value) {
  return (
    {
      pending: 'Chờ duyệt',
      approved: 'Đã duyệt',
      rejected: 'Từ chối',
      cancelled: 'Đã hủy',
    }[value] || value
  );
}

export function formatListingStatus(value) {
  return (
    {
      open: 'Đang mở',
      closed: 'Đã đóng',
      expired: 'Hết hạn',
      cancelled: 'Đã hủy',
    }[value] || value
  );
}

export function formatAudience(value) {
  return { all: 'Tất cả', student: 'Sinh viên', manager: 'Quản lý' }[value] || value;
}

export function formatPeriod(value) {
  if (!value) return '—';
  const [year, month] = String(value).split('-');
  if (!year || !month) return String(value);
  return `Tháng ${Number(month)}/${year}`;
}

export function formatContractEvent(value) {
  return (
    {
      created: 'Tạo hợp đồng',
      renewed: 'Gia hạn',
      room_changed: 'Chuyển phòng',
      terminated: 'Trả phòng',
      transferred_out: 'Nhượng chỗ đi',
      transferred_in: 'Nhận nhượng chỗ',
    }[value] || value
  );
}

export async function downloadApiFile(path, filename) {
  const token = getToken();
  const res = await fetch(`/api${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    let message = `Tải tệp thất bại (${res.status}).`;
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch {
      /* ignore */
    }
    throw new Error(message);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
