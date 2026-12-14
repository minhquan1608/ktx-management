import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  api,
  formatDate,
  formatDateOnly,
  formatGender,
  formatListingStatus,
  formatMoney,
  formatTransferStatus,
} from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { useToast } from '../components/Toast.jsx';
import {
  Badge,
  EmptyState,
  ErrorBanner,
  Field,
  LoadingBlock,
  Modal,
  PageHeader,
} from '../components/ui.jsx';

function requestVariant(status) {
  return (
    {
      pending: 'warning',
      approved: 'success',
      rejected: 'danger',
      cancelled: 'neutral',
    }[status] || 'neutral'
  );
}

function listingVariant(status) {
  return (
    {
      open: 'success',
      closed: 'neutral',
      expired: 'warning',
      cancelled: 'neutral',
    }[status] || 'neutral'
  );
}

function defaultExpiry() {
  return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function ListingCard({
  listing,
  isManager,
  onRequest,
  onDetail,
  onCloseListing,
  onCancelRequest,
}) {
  const myRequest = listing.myRequest;
  const canSendRequest =
    !isManager &&
    !listing.isMine &&
    listing.status === 'open' &&
    (!myRequest || ['rejected', 'cancelled'].includes(myRequest.status));

  return (
    <article className="listing-card">
      <div className="listing-card-head">
        <div>
          <div className="listing-room">
            {listing.buildingCode ? `${listing.buildingCode} · ` : ''}
            {listing.roomCode || '—'}
            {listing.bedCode ? ` · ${listing.bedCode}` : ''}
          </div>
          <h3 className="listing-title">{listing.title}</h3>
        </div>
        <Badge variant={listingVariant(listing.status)}>
          {formatListingStatus(listing.status)}
        </Badge>
      </div>

      <div className="listing-meta">
        <span>
          <strong>Người đăng:</strong> {listing.ownerName} ({listing.ownerMssv})
        </span>
        <span>
          <strong>Hết hạn:</strong> {formatDateOnly(listing.expiresAt)}
          {listing.status === 'open' && listing.daysLeft !== null
            ? ` · còn ${Math.max(0, listing.daysLeft)} ngày`
            : ''}
        </span>
        <span>
          <strong>Yêu cầu:</strong> {listing.pendingRequestCount} chờ · {listing.requestCount} tổng
        </span>
      </div>

      {listing.description ? <p className="listing-desc">{listing.description}</p> : null}

      {myRequest ? (
        <div className="listing-my-request">
          <Badge variant={requestVariant(myRequest.status)}>
            Yêu cầu của bạn: {formatTransferStatus(myRequest.status)}
          </Badge>
          {myRequest.reviewNote ? (
            <span className="muted"> · {myRequest.reviewNote}</span>
          ) : null}
        </div>
      ) : null}

      <div className="listing-actions">
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onDetail(listing)}>
          Chi tiết
        </button>
        {listing.isMine && listing.status === 'open' ? (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCloseListing(listing)}
          >
            Đóng tin
          </button>
        ) : null}
        {canSendRequest ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onRequest(listing)}
          >
            Gửi yêu cầu
          </button>
        ) : null}
        {!isManager && myRequest && myRequest.status === 'pending' ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onCancelRequest(listing, myRequest)}
          >
            Hủy yêu cầu
          </button>
        ) : null}
      </div>
    </article>
  );
}

export default function Transfers() {
  const { user, student } = useAuth();
  const isManager = user.role !== 'student';
  const toast = useToast();

  const [tab, setTab] = useState('market');

  // --- Sprint 3: tin đăng nhượng chỗ công khai ---
  const [listings, setListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState('');
  const [buildings, setBuildings] = useState([]);
  const [marketFilters, setMarketFilters] = useState({
    q: '',
    buildingId: '',
    status: '',
    mine: false,
  });

  const [createListingOpen, setCreateListingOpen] = useState(false);
  const [listingForm, setListingForm] = useState({
    title: '',
    description: '',
    expiresAt: defaultExpiry(),
  });

  const [requestTarget, setRequestTarget] = useState(null);
  const [requestMessage, setRequestMessage] = useState('');

  const [detailTarget, setDetailTarget] = useState(null);
  const [detailRequests, setDetailRequests] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);

  const [approveRequestTarget, setApproveRequestTarget] = useState(null);
  const [rejectRequestTarget, setRejectRequestTarget] = useState(null);

  // --- Yêu cầu nhận chỗ (tin đăng) ---
  const [listingRequests, setListingRequests] = useState([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState('');
  const [requestStatusFilter, setRequestStatusFilter] = useState('pending');

  // --- Yêu cầu nhượng chỗ trực tiếp (Sprint 2) ---
  const [transfers, setTransfers] = useState([]);
  const [transfersLoading, setTransfersLoading] = useState(true);
  const [transfersError, setTransfersError] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [createForm, setCreateForm] = useState({ toStudentId: '', reason: '' });
  const [approveTarget, setApproveTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const [reviewNote, setReviewNote] = useState('');
  const [saving, setSaving] = useState(false);

  const loadListings = useCallback(async () => {
    setListingsError('');
    setListingsLoading(true);
    try {
      const params = new URLSearchParams();
      if (marketFilters.q.trim()) params.set('q', marketFilters.q.trim());
      if (marketFilters.buildingId) params.set('buildingId', marketFilters.buildingId);
      if (isManager && marketFilters.status) params.set('status', marketFilters.status);
      if (!isManager && marketFilters.mine) params.set('mine', 'true');
      const query = params.toString();
      const result = await api(`/listings${query ? `?${query}` : ''}`);
      setListings(result.listings);
    } catch (err) {
      setListingsError(err.message);
    } finally {
      setListingsLoading(false);
    }
  }, [isManager, marketFilters]);

  const loadListingRequests = useCallback(async () => {
    setRequestsError('');
    setRequestsLoading(true);
    try {
      const params = new URLSearchParams();
      if (isManager && requestStatusFilter) params.set('status', requestStatusFilter);
      const query = params.toString();
      const result = await api(`/listings/requests${query ? `?${query}` : ''}`);
      setListingRequests(result.requests);
    } catch (err) {
      setRequestsError(err.message);
    } finally {
      setRequestsLoading(false);
    }
  }, [isManager, requestStatusFilter]);

  const loadTransfers = useCallback(async () => {
    setTransfersError('');
    setTransfersLoading(true);
    try {
      const params = new URLSearchParams();
      if (isManager && statusFilter) params.set('status', statusFilter);
      const query = params.toString();
      const result = await api(`/transfers${query ? `?${query}` : ''}`);
      setTransfers(result.transfers);
    } catch (err) {
      setTransfersError(err.message);
    } finally {
      setTransfersLoading(false);
    }
  }, [isManager, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(loadListings, 250);
    return () => window.clearTimeout(timer);
  }, [loadListings]);

  useEffect(() => {
    const timer = window.setTimeout(loadListingRequests, 250);
    return () => window.clearTimeout(timer);
  }, [loadListingRequests]);

  useEffect(() => {
    const timer = window.setTimeout(loadTransfers, 250);
    return () => window.clearTimeout(timer);
  }, [loadTransfers]);

  useEffect(() => {
    api('/buildings')
      .then((result) => setBuildings(result.buildings))
      .catch(() => setBuildings([]));
  }, []);

  const openListingsCount = useMemo(
    () => listings.filter((item) => item.status === 'open').length,
    [listings],
  );
  const pendingRequestCount = useMemo(
    () => listingRequests.filter((item) => item.status === 'pending').length,
    [listingRequests],
  );
  const hasOpenListing = listings.some((item) => item.isMine && item.status === 'open');
  const hasPendingDirect = transfers.some(
    (item) => item.status === 'pending' && item.fromStudentId === student?.id,
  );
  const canCreateListing =
    !isManager && Boolean(student?.roomCode) && !hasOpenListing && !hasPendingDirect;
  const createListingHint = hasOpenListing
    ? 'Bạn đang có một tin nhượng chỗ mở.'
    : hasPendingDirect
      ? 'Bạn đang có yêu cầu nhượng chỗ trực tiếp chờ xử lý.'
      : 'Bạn cần có giường và hợp đồng hiệu lực để đăng tin.';

  // --- Tin đăng ---
  const openCreateListing = () => {
    setListingForm({ title: '', description: '', expiresAt: defaultExpiry() });
    setCreateListingOpen(true);
  };

  const submitCreateListing = async () => {
    if (!listingForm.expiresAt) {
      toast('Vui lòng chọn thời hạn cho tin đăng.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api('/listings', {
        method: 'POST',
        body: {
          title: listingForm.title.trim(),
          description: listingForm.description.trim(),
          expiresAt: listingForm.expiresAt,
        },
      });
      toast('Đã đăng tin nhượng chỗ. Sinh viên khác có thể gửi yêu cầu.');
      setCreateListingOpen(false);
      await Promise.all([loadListings(), loadListingRequests()]);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const openRequest = (listing) => {
    setRequestTarget(listing);
    setRequestMessage('');
  };

  const submitRequest = async () => {
    if (!requestTarget) return;
    setSaving(true);
    try {
      await api(`/listings/${requestTarget.id}/requests`, {
        method: 'POST',
        body: { message: requestMessage.trim() },
      });
      toast('Đã gửi yêu cầu nhận chỗ. Vui lòng chờ quản lý duyệt.');
      setRequestTarget(null);
      setRequestMessage('');
      await Promise.all([loadListings(), loadListingRequests()]);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const cancelListingRequest = async (listing, request) => {
    if (!window.confirm('Hủy yêu cầu nhận chỗ này?')) return;
    try {
      await api(`/listings/${listing.id}/requests/${request.id}/cancel`, { method: 'POST' });
      toast('Đã hủy yêu cầu nhận chỗ.');
      await Promise.all([loadListings(), loadListingRequests()]);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const closeListing = async (listing) => {
    if (!window.confirm('Đóng tin nhượng chỗ này? Các yêu cầu đang chờ sẽ bị từ chối.')) return;
    try {
      await api(`/listings/${listing.id}/close`, { method: 'POST' });
      toast('Đã đóng tin nhượng chỗ.');
      setDetailTarget(null);
      await Promise.all([loadListings(), loadListingRequests()]);
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const openDetail = async (listing) => {
    setDetailTarget(listing);
    setDetailLoading(true);
    setDetailRequests([]);
    try {
      const result = await api(`/listings/${listing.id}`);
      setDetailTarget(result.listing);
      setDetailRequests(result.requests);
    } catch (err) {
      toast(err.message, 'error');
      setDetailTarget(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const refreshDetail = async (listingId) => {
    try {
      const result = await api(`/listings/${listingId}`);
      setDetailTarget(result.listing);
      setDetailRequests(result.requests);
    } catch {
      setDetailTarget(null);
    }
  };

  const submitApproveRequest = async () => {
    if (!approveRequestTarget) return;
    const { listing, request } = approveRequestTarget;
    setSaving(true);
    try {
      await api(`/listings/${listing.id}/requests/${request.id}/approve`, {
        method: 'POST',
        body: { reviewNote: reviewNote.trim() },
      });
      toast('Đã duyệt yêu cầu, cập nhật giường và hợp đồng.');
      setApproveRequestTarget(null);
      setReviewNote('');
      await Promise.all([loadListings(), loadListingRequests(), loadTransfers()]);
      if (detailTarget && detailTarget.id === listing.id) await refreshDetail(listing.id);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const submitRejectRequest = async () => {
    if (!rejectRequestTarget) return;
    const { listing, request } = rejectRequestTarget;
    setSaving(true);
    try {
      await api(`/listings/${listing.id}/requests/${request.id}/reject`, {
        method: 'POST',
        body: { reviewNote: reviewNote.trim() },
      });
      toast('Đã từ chối yêu cầu nhận chỗ.');
      setRejectRequestTarget(null);
      setReviewNote('');
      await Promise.all([loadListings(), loadListingRequests()]);
      if (detailTarget && detailTarget.id === listing.id) await refreshDetail(listing.id);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // --- Yêu cầu nhượng chỗ trực tiếp (Sprint 2) ---
  const openCreate = async () => {
    setCreateOpen(true);
    setCreateForm({ toStudentId: '', reason: '' });
    try {
      const result = await api('/students?resident=false&status=active');
      setCandidates(result.students.filter((item) => item.id !== student?.id));
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const submitCreate = async () => {
    if (!createForm.toStudentId) {
      toast('Vui lòng chọn sinh viên nhận chỗ.', 'error');
      return;
    }
    setSaving(true);
    try {
      await api('/transfers', {
        method: 'POST',
        body: {
          toStudentId: Number(createForm.toStudentId),
          reason: createForm.reason.trim(),
        },
      });
      toast('Đã gửi yêu cầu nhượng chỗ. Vui lòng chờ quản lý duyệt.');
      setCreateOpen(false);
      await loadTransfers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const cancelTransfer = async (transfer) => {
    if (!window.confirm('Hủy yêu cầu nhượng chỗ này?')) return;
    try {
      await api(`/transfers/${transfer.id}/cancel`, { method: 'POST' });
      toast('Đã hủy yêu cầu nhượng chỗ.');
      await loadTransfers();
    } catch (err) {
      toast(err.message, 'error');
    }
  };

  const submitApprove = async () => {
    setSaving(true);
    try {
      await api(`/transfers/${approveTarget.id}/approve`, {
        method: 'POST',
        body: { reviewNote: reviewNote.trim() },
      });
      toast('Đã duyệt nhượng chỗ và cập nhật hợp đồng, giường.');
      setApproveTarget(null);
      setReviewNote('');
      await loadTransfers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const submitReject = async () => {
    setSaving(true);
    try {
      await api(`/transfers/${rejectTarget.id}/reject`, {
        method: 'POST',
        body: { reviewNote: reviewNote.trim() },
      });
      toast('Đã từ chối yêu cầu nhượng chỗ.');
      setRejectTarget(null);
      setReviewNote('');
      await loadTransfers();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const canCreateDirect = !isManager && Boolean(student?.roomCode);

  return (
    <div>
      <PageHeader
        title={isManager ? 'Quản lý nhượng chỗ' : 'Nhượng chỗ nội trú'}
        subtitle={
          isManager
            ? 'Duyệt tin đăng công khai, yêu cầu nhận chỗ và yêu cầu nhượng chỗ trực tiếp.'
            : 'Đăng tin nhượng chỗ, tìm chỗ phù hợp và gửi yêu cầu nhận chỗ.'
        }
        actions={
          tab === 'market' && !isManager ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={openCreateListing}
              disabled={!canCreateListing}
              title={canCreateListing ? undefined : createListingHint}
            >
              Đăng tin nhượng chỗ
            </button>
          ) : null
        }
      />

      <div className="tabs">
        <button
          type="button"
          className={`tab ${tab === 'market' ? 'active' : ''}`}
          onClick={() => setTab('market')}
        >
          Tin nhượng chỗ
          {listingsLoading ? null : <span className="tab-count">{openListingsCount}</span>}
        </button>
        <button
          type="button"
          className={`tab ${tab === 'requests' ? 'active' : ''}`}
          onClick={() => setTab('requests')}
        >
          Yêu cầu nhận chỗ
          {requestsLoading ? null : <span className="tab-count">{pendingRequestCount}</span>}
        </button>
        <button
          type="button"
          className={`tab ${tab === 'direct' ? 'active' : ''}`}
          onClick={() => setTab('direct')}
        >
          Yêu cầu trực tiếp
        </button>
      </div>

      {tab === 'market' ? (
        <>
          <ErrorBanner message={listingsError} onRetry={loadListings} />

          {!isManager && !student?.roomCode ? (
            <div className="alert alert-warning">
              Bạn cần có chỗ ở hiện tại (hợp đồng hiệu lực) để có thể đăng tin nhượng chỗ.
            </div>
          ) : null}
          {!isManager && hasOpenListing ? (
            <div className="alert alert-info">
              Bạn đang có một tin nhượng chỗ mở. Hãy đóng tin cũ trước khi đăng tin mới.
            </div>
          ) : null}

          <div className="alert alert-info">
            <span>
              <strong>Quy tắc nhượng chỗ:</strong> người nhận phải là sinh viên đang hoạt động, chưa
              có chỗ ở và cùng giới tính với tòa nhà; người nhượng không còn nợ hóa đơn. Tin đăng có
              thời hạn và cần được quản lý KTX duyệt.
            </span>
          </div>

          <div className="filters">
            <Field label="Tìm kiếm">
              <input
                className="input"
                value={marketFilters.q}
                onChange={(event) =>
                  setMarketFilters((current) => ({ ...current, q: event.target.value }))
                }
                placeholder="Tên tin, phòng, người đăng..."
              />
            </Field>
            <Field label="Tòa nhà">
              <select
                className="select"
                value={marketFilters.buildingId}
                onChange={(event) =>
                  setMarketFilters((current) => ({ ...current, buildingId: event.target.value }))
                }
              >
                <option value="">Tất cả</option>
                {buildings.map((building) => (
                  <option key={building.id} value={building.id}>
                    {building.code} · {building.name}
                  </option>
                ))}
              </select>
            </Field>
            {isManager ? (
              <Field label="Trạng thái">
                <select
                  className="select"
                  value={marketFilters.status}
                  onChange={(event) =>
                    setMarketFilters((current) => ({ ...current, status: event.target.value }))
                  }
                >
                  <option value="">Tất cả</option>
                  <option value="open">Đang mở</option>
                  <option value="closed">Đã đóng</option>
                  <option value="expired">Hết hạn</option>
                </select>
              </Field>
            ) : (
              <label className="checkbox-field">
                <input
                  type="checkbox"
                  checked={marketFilters.mine}
                  onChange={(event) =>
                    setMarketFilters((current) => ({ ...current, mine: event.target.checked }))
                  }
                />
                <span>Chỉ tin của tôi</span>
              </label>
            )}
          </div>

          {listingsLoading ? (
            <LoadingBlock />
          ) : listings.length === 0 ? (
            <EmptyState
              icon="swap"
              title="Chưa có tin nhượng chỗ"
              description="Tin đăng của sinh viên sẽ xuất hiện tại đây."
            />
          ) : (
            <div className="listing-grid">
              {listings.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  isManager={isManager}
                  onRequest={openRequest}
                  onDetail={openDetail}
                  onCloseListing={closeListing}
                  onCancelRequest={cancelListingRequest}
                />
              ))}
            </div>
          )}
        </>
      ) : null}

      {tab === 'requests' ? (
        <>
          <ErrorBanner message={requestsError} onRetry={loadListingRequests} />

          {isManager ? (
            <div className="filters">
              <Field label="Trạng thái">
                <select
                  className="select"
                  value={requestStatusFilter}
                  onChange={(event) => setRequestStatusFilter(event.target.value)}
                >
                  <option value="">Tất cả</option>
                  <option value="pending">Chờ duyệt</option>
                  <option value="approved">Đã duyệt</option>
                  <option value="rejected">Từ chối</option>
                  <option value="cancelled">Đã hủy</option>
                </select>
              </Field>
            </div>
          ) : null}

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">
                {isManager ? 'Yêu cầu nhận chỗ từ tin đăng' : 'Yêu cầu nhận chỗ đã gửi'}
              </h3>
              {requestsLoading ? null : (
                <span className="pill">{listingRequests.length} yêu cầu</span>
              )}
            </div>
            <div className="card-body flush">
              {requestsLoading ? (
                <LoadingBlock />
              ) : listingRequests.length === 0 ? (
                <EmptyState
                  icon="inbox"
                  title="Chưa có yêu cầu nhận chỗ"
                  description="Yêu cầu gửi tới tin nhượng chỗ sẽ xuất hiện tại đây."
                />
              ) : (
                <div className="table-wrap tight">
                  <table>
                    <thead>
                      <tr>
                        <th>Tin đăng</th>
                        <th>Người nhận</th>
                        <th>Lời nhắn</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {listingRequests.map((request) => (
                        <tr key={request.id}>
                          <td>
                            <div className="cell-strong">{request.listingTitle}</div>
                            <div className="cell-sub">
                              {request.buildingCode ? `${request.buildingCode} · ` : ''}
                              {request.roomCode || '—'}
                              {request.bedCode ? ` · ${request.bedCode}` : ''}
                            </div>
                          </td>
                          <td>
                            <div className="cell-strong">{request.requesterName}</div>
                            <div className="cell-sub">
                              {request.requesterMssv}
                              {request.requesterClassName ? ` · ${request.requesterClassName}` : ''}
                            </div>
                          </td>
                          <td className="muted">{request.message || '—'}</td>
                          <td>
                            <Badge variant={requestVariant(request.status)}>
                              {formatTransferStatus(request.status)}
                            </Badge>
                            {request.reviewNote ? (
                              <div className="cell-sub">{request.reviewNote}</div>
                            ) : null}
                            <div className="cell-sub">{formatDate(request.createdAt)}</div>
                          </td>
                          <td>
                            {isManager && request.status === 'pending' ? (
                              <div className="action-group stacked">
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => {
                                    setApproveRequestTarget({
                                      listing: { id: request.listingId, title: request.listingTitle },
                                      request,
                                    });
                                    setReviewNote('');
                                  }}
                                >
                                  Duyệt
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => {
                                    setRejectRequestTarget({
                                      listing: { id: request.listingId, title: request.listingTitle },
                                      request,
                                    });
                                    setReviewNote('');
                                  }}
                                >
                                  Từ chối
                                </button>
                              </div>
                            ) : !isManager && request.status === 'pending' ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() =>
                                  cancelListingRequest(
                                    { id: request.listingId },
                                    request,
                                  )
                                }
                              >
                                Hủy
                              </button>
                            ) : (
                              <span className="muted">Đã xử lý</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      {tab === 'direct' ? (
        <>
          <ErrorBanner message={transfersError} onRetry={loadTransfers} />

          {!isManager && !student?.roomCode ? (
            <div className="alert alert-warning">
              Bạn cần có chỗ ở hiện tại (hợp đồng hiệu lực) để có thể nhượng chỗ trực tiếp.
            </div>
          ) : null}

          <div className="alert alert-info">
            <span>
              <strong>Luồng trực tiếp:</strong> người nhượng chọn đích danh sinh viên chưa có chỗ.
              Quản lý KTX kiểm tra điều kiện và duyệt trong một giao dịch.
            </span>
          </div>

          <div className="flex-between mb">
            <div className="filters" style={{ marginBottom: 0 }}>
              {isManager ? (
                <Field label="Trạng thái">
                  <select
                    className="select"
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                  >
                    <option value="">Tất cả</option>
                    <option value="pending">Chờ duyệt</option>
                    <option value="approved">Đã duyệt</option>
                    <option value="rejected">Từ chối</option>
                    <option value="cancelled">Đã hủy</option>
                  </select>
                </Field>
              ) : null}
            </div>
            {!isManager ? (
              <button
                type="button"
                className="btn btn-primary"
                onClick={openCreate}
                disabled={!canCreateDirect}
              >
                Tạo yêu cầu trực tiếp
              </button>
            ) : null}
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Danh sách yêu cầu trực tiếp</h3>
              {transfersLoading ? null : (
                <span className="pill">{transfers.length} yêu cầu</span>
              )}
            </div>
            <div className="card-body flush">
              {transfersLoading ? (
                <LoadingBlock />
              ) : transfers.length === 0 ? (
                <EmptyState
                  icon="swap"
                  title="Chưa có yêu cầu nhượng chỗ"
                  description="Yêu cầu của sinh viên sẽ xuất hiện tại đây."
                />
              ) : (
                <div className="table-wrap tight">
                  <table>
                    <thead>
                      <tr>
                        <th>Người nhượng</th>
                        <th>Người nhận</th>
                        <th>Phòng / giường</th>
                        <th>Lý do</th>
                        <th>Phí</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transfers.map((transfer) => (
                        <tr key={transfer.id}>
                          <td>
                            <div className="cell-strong">{transfer.fromName}</div>
                            <div className="cell-sub">{transfer.fromMssv}</div>
                          </td>
                          <td>
                            <div className="cell-strong">{transfer.toName}</div>
                            <div className="cell-sub">{transfer.toMssv}</div>
                          </td>
                          <td>
                            {transfer.roomCode ? (
                              <>
                                <div className="cell-strong">
                                  {transfer.roomCode} · {transfer.bedCode}
                                </div>
                                <div className="cell-sub">{transfer.buildingName}</div>
                              </>
                            ) : (
                              <span className="muted">—</span>
                            )}
                          </td>
                          <td className="muted">{transfer.reason || '—'}</td>
                          <td>{formatMoney(transfer.transferFee)}</td>
                          <td>
                            <Badge variant={requestVariant(transfer.status)}>
                              {formatTransferStatus(transfer.status)}
                            </Badge>
                            {transfer.reviewNote ? (
                              <div className="cell-sub">{transfer.reviewNote}</div>
                            ) : null}
                            <div className="cell-sub">{formatDate(transfer.createdAt)}</div>
                          </td>
                          <td>
                            {isManager && transfer.status === 'pending' ? (
                              <div className="action-group">
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => {
                                    setApproveTarget(transfer);
                                    setReviewNote('');
                                  }}
                                >
                                  Duyệt
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => {
                                    setRejectTarget(transfer);
                                    setReviewNote('');
                                  }}
                                >
                                  Từ chối
                                </button>
                              </div>
                            ) : !isManager &&
                              transfer.status === 'pending' &&
                              transfer.fromStudentId === student?.id ? (
                              <button
                                type="button"
                                className="btn btn-danger btn-sm"
                                onClick={() => cancelTransfer(transfer)}
                              >
                                Hủy
                              </button>
                            ) : (
                              <span className="muted">Đã xử lý</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      ) : null}

      {/* --- Modal đăng tin --- */}
      <Modal
        open={createListingOpen}
        title="Đăng tin nhượng chỗ"
        onClose={() => setCreateListingOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setCreateListingOpen(false)}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={submitCreateListing}
              disabled={saving}
            >
              {saving ? 'Đang đăng...' : 'Đăng tin'}
            </button>
          </>
        }
      >
        <div className="alert alert-info">
          Bạn đang nhượng chỗ tại phòng <strong>{student?.roomCode}</strong>
          {student?.bedCode ? ` · giường ${student.bedCode}` : ''}. Tin sẽ hiển thị công khai cho
          sinh viên chưa có chỗ.
        </div>
        <Field label="Tiêu đề tin" hint="Để trống để dùng tiêu đề mặc định theo phòng/giường.">
          <input
            className="input"
            value={listingForm.title}
            onChange={(event) =>
              setListingForm((current) => ({ ...current, title: event.target.value }))
            }
            placeholder="VD: Nhượng chỗ A101 · giường G1"
          />
        </Field>
        <div className="mt">
          <Field label="Mô tả">
            <textarea
              className="textarea"
              value={listingForm.description}
              onChange={(event) =>
                setListingForm((current) => ({ ...current, description: event.target.value }))
              }
              placeholder="Thông tin thêm về phòng, thời gian dọn vào, ưu tiên người nhận..."
            />
          </Field>
        </div>
        <div className="mt">
          <Field label="Hết hạn" required hint="Tối đa 90 ngày kể từ hôm nay.">
            <input
              type="date"
              className="input"
              value={listingForm.expiresAt}
              onChange={(event) =>
                setListingForm((current) => ({ ...current, expiresAt: event.target.value }))
              }
            />
          </Field>
        </div>
      </Modal>

      {/* --- Modal gửi yêu cầu nhận chỗ --- */}
      <Modal
        open={Boolean(requestTarget)}
        title={requestTarget ? `Gửi yêu cầu: ${requestTarget.title}` : 'Gửi yêu cầu'}
        onClose={() => setRequestTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRequestTarget(null)}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={submitRequest}
              disabled={saving}
            >
              {saving ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
          </>
        }
      >
        {requestTarget ? (
          <>
            <div className="detail-list">
              <div className="detail-row">
                <span>Phòng / giường</span>
                <span>
                  {requestTarget.buildingCode ? `${requestTarget.buildingCode} · ` : ''}
                  {requestTarget.roomCode} · {requestTarget.bedCode}
                </span>
              </div>
              <div className="detail-row">
                <span>Người đăng</span>
                <span>
                  {requestTarget.ownerName} ({requestTarget.ownerMssv})
                </span>
              </div>
              <div className="detail-row">
                <span>Hết hạn</span>
                <span>{formatDateOnly(requestTarget.expiresAt)}</span>
              </div>
            </div>
            <div className="mt">
              <Field label="Lời nhắn gửi người đăng">
                <textarea
                  className="textarea"
                  value={requestMessage}
                  onChange={(event) => setRequestMessage(event.target.value)}
                  placeholder="Giới thiệu ngắn về bạn và nguyện vọng nhận chỗ."
                />
              </Field>
            </div>
          </>
        ) : null}
      </Modal>

      {/* --- Modal chi tiết tin + yêu cầu --- */}
      <Modal
        open={Boolean(detailTarget)}
        title={detailTarget ? detailTarget.title : 'Chi tiết tin nhượng chỗ'}
        onClose={() => setDetailTarget(null)}
        width="900px"
      >
        {detailLoading ? (
          <LoadingBlock />
        ) : detailTarget ? (
          <>
            <div className="detail-list">
              <div className="detail-row">
                <span>Trạng thái</span>
                <span>
                  <Badge variant={listingVariant(detailTarget.status)}>
                    {formatListingStatus(detailTarget.status)}
                  </Badge>
                </span>
              </div>
              <div className="detail-row">
                <span>Người đăng</span>
                <span>
                  {detailTarget.ownerName} ({detailTarget.ownerMssv})
                  {detailTarget.ownerClassName ? ` · ${detailTarget.ownerClassName}` : ''}
                </span>
              </div>
              <div className="detail-row">
                <span>Phòng / giường</span>
                <span>
                  {detailTarget.buildingCode ? `${detailTarget.buildingCode} · ` : ''}
                  {detailTarget.roomCode} · {detailTarget.bedCode}
                </span>
              </div>
              <div className="detail-row">
                <span>Tòa nhà</span>
                <span>
                  {detailTarget.buildingName} · {formatGender(detailTarget.buildingGender)}
                </span>
              </div>
              <div className="detail-row">
                <span>Hết hạn</span>
                <span>{formatDateOnly(detailTarget.expiresAt)}</span>
              </div>
              {detailTarget.description ? (
                <div className="detail-row">
                  <span>Mô tả</span>
                  <span>{detailTarget.description}</span>
                </div>
              ) : null}
            </div>

            {detailTarget.isMine && detailTarget.status === 'open' ? (
              <div className="mt">
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => closeListing(detailTarget)}
                >
                  Đóng tin
                </button>
              </div>
            ) : null}

            <div className="section-title mt">Yêu cầu nhận chỗ ({detailRequests.length})</div>
            {detailRequests.length === 0 ? (
              <p className="muted">Chưa có yêu cầu nào.</p>
            ) : (
              <div className="table-wrap tight">
                <table>
                  <thead>
                    <tr>
                      <th>Người nhận</th>
                      <th>Lời nhắn</th>
                      <th>Trạng thái</th>
                      {isManager ? <th>Thao tác</th> : null}
                    </tr>
                  </thead>
                  <tbody>
                    {detailRequests.map((request) => (
                      <tr key={request.id}>
                        <td>
                          <div className="cell-strong">{request.requesterName}</div>
                          <div className="cell-sub">
                            {request.requesterMssv}
                            {request.requesterClassName
                              ? ` · ${request.requesterClassName}`
                              : ''}
                          </div>
                        </td>
                        <td className="muted">{request.message || '—'}</td>
                        <td>
                          <Badge variant={requestVariant(request.status)}>
                            {formatTransferStatus(request.status)}
                          </Badge>
                          {request.reviewNote ? (
                            <div className="cell-sub">{request.reviewNote}</div>
                          ) : null}
                        </td>
                        {isManager ? (
                          <td>
                            {request.status === 'pending' ? (
                              <div className="action-group">
                                <button
                                  type="button"
                                  className="btn btn-success btn-sm"
                                  onClick={() => {
                                    setApproveRequestTarget({
                                      listing: detailTarget,
                                      request,
                                    });
                                    setReviewNote('');
                                  }}
                                >
                                  Duyệt
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() => {
                                    setRejectRequestTarget({
                                      listing: detailTarget,
                                      request,
                                    });
                                    setReviewNote('');
                                  }}
                                >
                                  Từ chối
                                </button>
                              </div>
                            ) : (
                              <span className="muted">Đã xử lý</span>
                            )}
                          </td>
                        ) : null}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        ) : null}
      </Modal>

      {/* --- Modal duyệt yêu cầu nhận chỗ --- */}
      <Modal
        open={Boolean(approveRequestTarget)}
        title={
          approveRequestTarget
            ? `Duyệt yêu cầu: ${approveRequestTarget.request.requesterName}`
            : 'Duyệt yêu cầu'
        }
        onClose={() => setApproveRequestTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setApproveRequestTarget(null)}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={submitApproveRequest}
              disabled={saving}
            >
              {saving ? 'Đang xử lý...' : 'Duyệt và chuyển chỗ'}
            </button>
          </>
        }
      >
        {approveRequestTarget ? (
          <>
            <div className="detail-list">
              <div className="detail-row">
                <span>Tin đăng</span>
                <span>{approveRequestTarget.listing.title}</span>
              </div>
              <div className="detail-row">
                <span>Người nhận</span>
                <span>
                  {approveRequestTarget.request.requesterName} (
                  {approveRequestTarget.request.requesterMssv})
                </span>
              </div>
              <div className="detail-row">
                <span>Lời nhắn</span>
                <span>{approveRequestTarget.request.message || '—'}</span>
              </div>
            </div>
            <div className="alert alert-warning mt">
              Khi duyệt, hợp đồng của người đăng sẽ kết thúc, hợp đồng mới được tạo cho người nhận
              trên cùng giường, tin đăng bị đóng và các yêu cầu còn lại bị từ chối.
            </div>
            <Field label="Ghi chú duyệt">
              <textarea
                className="textarea"
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="VD: Đã kiểm tra công nợ và điều kiện."
              />
            </Field>
          </>
        ) : null}
      </Modal>

      {/* --- Modal từ chối yêu cầu nhận chỗ --- */}
      <Modal
        open={Boolean(rejectRequestTarget)}
        title={
          rejectRequestTarget
            ? `Từ chối yêu cầu: ${rejectRequestTarget.request.requesterName}`
            : 'Từ chối yêu cầu'
        }
        onClose={() => setRejectRequestTarget(null)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setRejectRequestTarget(null)}
            >
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={submitRejectRequest}
              disabled={saving}
            >
              {saving ? 'Đang xử lý...' : 'Xác nhận từ chối'}
            </button>
          </>
        }
      >
        <Field label="Lý do từ chối">
          <textarea
            className="textarea"
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
            placeholder="VD: Người nhận chưa đủ điều kiện."
          />
        </Field>
      </Modal>

      {/* --- Modal tạo yêu cầu trực tiếp (Sprint 2) --- */}
      <Modal
        open={createOpen}
        title="Tạo yêu cầu nhượng chỗ trực tiếp"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>
              Hủy
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={submitCreate}
              disabled={saving || !createForm.toStudentId}
            >
              {saving ? 'Đang gửi...' : 'Gửi yêu cầu'}
            </button>
          </>
        }
      >
        <div className="alert alert-info">
          Bạn đang nhượng chỗ tại phòng <strong>{student?.roomCode}</strong>
          {student?.bedCode ? ` · giường ${student.bedCode}` : ''}. Chỉ sinh viên chưa có chỗ ở mới
          có thể nhận.
        </div>
        <Field label="Sinh viên nhận chỗ" required>
          <select
            className="select"
            value={createForm.toStudentId}
            onChange={(event) =>
              setCreateForm((current) => ({ ...current, toStudentId: event.target.value }))
            }
          >
            <option value="">Chọn sinh viên chưa có chỗ</option>
            {candidates.map((candidate) => (
              <option key={candidate.id} value={candidate.id}>
                {candidate.mssv} · {candidate.fullName} · {candidate.className || '—'}
              </option>
            ))}
          </select>
        </Field>
        <div className="mt">
          <Field label="Lý do nhượng chỗ">
            <textarea
              className="textarea"
              value={createForm.reason}
              onChange={(event) =>
                setCreateForm((current) => ({ ...current, reason: event.target.value }))
              }
              placeholder="VD: Chuyển sang ở cùng bạn cùng lớp."
            />
          </Field>
        </div>
      </Modal>

      {/* --- Modal duyệt yêu cầu trực tiếp (Sprint 2) --- */}
      <Modal
        open={Boolean(approveTarget)}
        title={
          approveTarget
            ? `Duyệt nhượng chỗ: ${approveTarget.fromName} → ${approveTarget.toName}`
            : 'Duyệt'
        }
        onClose={() => setApproveTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setApproveTarget(null)}>
              Hủy
            </button>
            <button type="button" className="btn btn-success" onClick={submitApprove} disabled={saving}>
              {saving ? 'Đang xử lý...' : 'Duyệt nhượng chỗ'}
            </button>
          </>
        }
      >
        {approveTarget ? (
          <>
            <div className="detail-list">
              <div className="detail-row">
                <span>Người nhượng</span>
                <span>
                  {approveTarget.fromName} ({approveTarget.fromMssv})
                </span>
              </div>
              <div className="detail-row">
                <span>Người nhận</span>
                <span>
                  {approveTarget.toName} ({approveTarget.toMssv})
                </span>
              </div>
              <div className="detail-row">
                <span>Phòng / giường</span>
                <span>
                  {approveTarget.roomCode} · {approveTarget.bedCode}
                </span>
              </div>
              <div className="detail-row">
                <span>Lý do</span>
                <span>{approveTarget.reason || '—'}</span>
              </div>
            </div>
            <div className="alert alert-warning mt">
              Khi duyệt, hợp đồng của người nhượng sẽ kết thúc và hợp đồng mới được tạo cho người nhận
              trên cùng giường.
            </div>
            <Field label="Ghi chú duyệt">
              <textarea
                className="textarea"
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="VD: Đã kiểm tra công nợ và điều kiện."
              />
            </Field>
          </>
        ) : null}
      </Modal>

      {/* --- Modal từ chối yêu cầu trực tiếp (Sprint 2) --- */}
      <Modal
        open={Boolean(rejectTarget)}
        title={
          rejectTarget
            ? `Từ chối nhượng chỗ: ${rejectTarget.fromName} → ${rejectTarget.toName}`
            : 'Từ chối'
        }
        onClose={() => setRejectTarget(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>
              Hủy
            </button>
            <button type="button" className="btn btn-danger" onClick={submitReject} disabled={saving}>
              {saving ? 'Đang xử lý...' : 'Xác nhận từ chối'}
            </button>
          </>
        }
      >
        <Field label="Lý do từ chối">
          <textarea
            className="textarea"
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
            placeholder="VD: Người nhận chưa đủ điều kiện."
          />
        </Field>
      </Modal>
    </div>
  );
}
