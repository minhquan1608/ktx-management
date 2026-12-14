export function userDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    phone: row.phone,
    studentId: row.student_id,
    isActive: Boolean(row.is_active),
    mustChangePassword: Boolean(row.must_change_password),
    createdAt: row.created_at,
  };
}

export function buildingDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    address: row.address,
    gender: row.gender,
    floors: row.floors,
    description: row.description,
    createdAt: row.created_at,
    roomsCount: row.rooms_count ?? undefined,
  };
}

export function roomDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    buildingId: row.building_id,
    buildingCode: row.building_code,
    buildingName: row.building_name,
    code: row.code,
    name: row.name,
    floor: row.floor,
    capacity: row.capacity,
    roomType: row.room_type,
    pricePerMonth: row.price_per_month,
    status: row.status,
    description: row.description,
    createdAt: row.created_at,
    bedCount: row.bed_count ?? 0,
    occupiedBeds: row.occupied_beds ?? 0,
    availableBeds: row.available_beds ?? 0,
  };
}

export function bedDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    roomId: row.room_id,
    roomCode: row.room_code,
    buildingName: row.building_name,
    code: row.code,
    status: row.status,
    createdAt: row.created_at,
  };
}

export function studentDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    mssv: row.mssv,
    fullName: row.full_name,
    gender: row.gender,
    dateOfBirth: row.date_of_birth,
    className: row.class_name,
    faculty: row.faculty,
    phone: row.phone,
    email: row.email,
    address: row.address,
    status: row.status,
    bedId: row.bed_id,
    bedCode: row.bed_code ?? null,
    roomId: row.room_id ?? null,
    roomCode: row.room_code ?? null,
    buildingCode: row.building_code ?? null,
    buildingName: row.building_name ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function applicationDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    studentId: row.student_id,
    mssv: row.mssv,
    studentName: row.student_name,
    className: row.class_name,
    preferredRoomId: row.preferred_room_id,
    preferredRoomCode: row.preferred_room_code ?? null,
    preferredBuildingName: row.preferred_building_name ?? null,
    status: row.status,
    note: row.note,
    reviewNote: row.review_note,
    assignedBedId: row.assigned_bed_id,
    assignedBedCode: row.assigned_bed_code ?? null,
    assignedRoomCode: row.assigned_room_code ?? null,
    assignedBuildingName: row.assigned_building_name ?? null,
    reviewedBy: row.reviewed_by,
    reviewerName: row.reviewer_name ?? null,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  };
}

function daysLeft(endDate) {
  if (!endDate) return null;
  const end = new Date(`${String(endDate).slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(end)) return null;
  return Math.ceil((end - Date.now()) / (24 * 60 * 60 * 1000));
}

export function contractDTO(row) {
  if (!row) return null;
  const remaining = daysLeft(row.end_date);
  return {
    id: row.id,
    contractCode: row.contract_code ?? null,
    studentId: row.student_id,
    mssv: row.mssv,
    studentName: row.student_name,
    className: row.class_name ?? null,
    roomId: row.room_id,
    roomCode: row.room_code ?? null,
    bedId: row.bed_id,
    bedCode: row.bed_code ?? null,
    buildingId: row.building_id ?? null,
    buildingCode: row.building_code ?? null,
    buildingName: row.building_name ?? null,
    startDate: row.start_date,
    endDate: row.end_date,
    deposit: row.deposit ?? 0,
    note: row.note,
    status: row.status,
    terminatedAt: row.terminated_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? null,
    daysLeft: remaining,
    isExpiringSoon:
      row.status === 'active' && remaining !== null && remaining >= 0 && remaining <= 30,
    unpaidCount: row.unpaid_count ?? 0,
    unpaidTotal: row.unpaid_total ?? 0,
    invoiceCount: row.invoice_count ?? 0,
  };
}

export function contractEventDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    contractId: row.contract_id,
    type: row.type,
    oldRoomId: row.old_room_id,
    oldRoomCode: row.old_room_code ?? null,
    oldBedId: row.old_bed_id,
    oldBedCode: row.old_bed_code ?? null,
    newRoomId: row.new_room_id,
    newRoomCode: row.new_room_code ?? null,
    newBedId: row.new_bed_id,
    newBedCode: row.new_bed_code ?? null,
    note: row.note,
    createdBy: row.created_by,
    creatorName: row.creator_name ?? null,
    createdAt: row.created_at,
  };
}

export function invoiceDTO(row) {
  if (!row) return null;
  const electricityUsage = Math.max(
    0,
    Number(row.electricity_end || 0) - Number(row.electricity_start || 0),
  );
  const waterUsage = Math.max(0, Number(row.water_end || 0) - Number(row.water_start || 0));
  return {
    id: row.id,
    contractId: row.contract_id,
    contractCode: row.contract_code ?? null,
    studentId: row.student_id ?? null,
    mssv: row.mssv ?? null,
    studentName: row.student_name ?? null,
    roomCode: row.room_code ?? null,
    buildingName: row.building_name ?? null,
    period: row.period,
    roomFee: row.room_fee,
    electricityFee: row.electricity_fee,
    waterFee: row.water_fee,
    total: row.total,
    electricityStart: row.electricity_start ?? 0,
    electricityEnd: row.electricity_end ?? 0,
    waterStart: row.water_start ?? 0,
    waterEnd: row.water_end ?? 0,
    electricityPrice: row.electricity_price ?? 0,
    waterPrice: row.water_price ?? 0,
    electricityUsage,
    waterUsage,
    note: row.note,
    status: row.status,
    paidAt: row.paid_at ?? null,
    createdAt: row.created_at,
  };
}

export function notificationDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    audience: row.audience ?? 'all',
    studentId: row.student_id ?? null,
    studentName: row.student_name ?? null,
    isPinned: Boolean(row.is_pinned),
    createdBy: row.created_by,
    authorName: row.author_name ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? null,
  };
}

export function maintenanceDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    studentId: row.student_id,
    mssv: row.mssv ?? null,
    studentName: row.student_name ?? null,
    roomId: row.room_id,
    roomCode: row.room_code ?? null,
    buildingName: row.building_name ?? null,
    title: row.title,
    description: row.description,
    status: row.status,
    responseNote: row.response_note ?? null,
    handledBy: row.handled_by ?? null,
    handlerName: row.handler_name ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? null,
  };
}

export function transferDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    fromStudentId: row.from_student_id,
    fromMssv: row.from_mssv ?? null,
    fromName: row.from_name ?? null,
    toStudentId: row.to_student_id,
    toMssv: row.to_mssv ?? null,
    toName: row.to_name ?? null,
    contractId: row.contract_id,
    contractCode: row.contract_code ?? null,
    roomId: row.room_id ?? null,
    roomCode: row.room_code ?? null,
    bedId: row.bed_id ?? null,
    bedCode: row.bed_code ?? null,
    buildingName: row.building_name ?? null,
    status: row.status,
    reason: row.reason,
    reviewNote: row.review_note ?? null,
    transferFee: row.transfer_fee ?? 0,
    reviewedBy: row.reviewed_by ?? null,
    reviewerName: row.reviewer_name ?? null,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at ?? null,
  };
}

export function transferListingDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    studentId: row.student_id,
    ownerMssv: row.owner_mssv ?? null,
    ownerName: row.owner_name ?? null,
    ownerGender: row.owner_gender ?? null,
    ownerClassName: row.owner_class_name ?? null,
    contractId: row.contract_id,
    contractCode: row.contract_code ?? null,
    roomId: row.room_id ?? null,
    roomCode: row.room_code ?? null,
    bedId: row.bed_id ?? null,
    bedCode: row.bed_code ?? null,
    buildingId: row.building_id ?? null,
    buildingCode: row.building_code ?? null,
    buildingName: row.building_name ?? null,
    buildingGender: row.building_gender ?? null,
    title: row.title,
    description: row.description,
    status: row.status,
    expiresAt: row.expires_at,
    closedAt: row.closed_at ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at ?? null,
    requestCount: row.request_count ?? 0,
    pendingRequestCount: row.pending_request_count ?? 0,
    daysLeft: daysLeft(row.expires_at),
    isExpired: row.status === 'open' && daysLeft(row.expires_at) < 0,
  };
}

export function transferRequestDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    listingId: row.listing_id,
    listingTitle: row.listing_title ?? null,
    listingStatus: row.listing_status ?? null,
    listingExpiresAt: row.listing_expires_at ?? null,
    ownerStudentId: row.owner_student_id ?? null,
    ownerMssv: row.owner_mssv ?? null,
    ownerName: row.owner_name ?? null,
    roomId: row.room_id ?? null,
    roomCode: row.room_code ?? null,
    bedId: row.bed_id ?? null,
    bedCode: row.bed_code ?? null,
    buildingCode: row.building_code ?? null,
    buildingName: row.building_name ?? null,
    requesterId: row.requester_id,
    requesterMssv: row.requester_mssv ?? null,
    requesterName: row.requester_name ?? null,
    requesterGender: row.requester_gender ?? null,
    requesterClassName: row.requester_class_name ?? null,
    message: row.message,
    status: row.status,
    reviewNote: row.review_note ?? null,
    reviewedBy: row.reviewed_by ?? null,
    reviewerName: row.reviewer_name ?? null,
    transferId: row.transfer_id ?? null,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at ?? null,
  };
}

