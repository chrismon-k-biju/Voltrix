export const TIME_SLOTS = [
  '06:00 - 07:00',
  '07:00 - 08:00',
  '08:00 - 09:00',
  '09:00 - 10:00',
  '16:00 - 17:00',
  '17:00 - 18:00',
  '18:00 - 19:00',
  '19:00 - 20:00',
  '20:00 - 21:00',
  '21:00 - 22:00'
];

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseMinutes(hhmm = '00:00') {
  const [h, m] = String(hhmm).trim().split(':').map(Number);
  return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
}

function formatMinutes(totalMins) {
  const h = Math.floor(totalMins / 60) % 24;
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function generateTimeSlots(turf) {
  const duration = Number(turf?.slotDuration) || 60;
  const openStr = turf?.operatingHours?.open || '06:00';
  const closeStr = turf?.operatingHours?.close || '22:00';

  if (!turf?.operatingHours?.open && duration === 60) {
    return TIME_SLOTS;
  }

  const start = parseMinutes(openStr);
  const end = parseMinutes(closeStr);
  if (end <= start || duration < 30) return TIME_SLOTS;

  const slots = [];
  for (let cur = start; cur + duration <= end; cur += duration) {
    slots.push(`${formatMinutes(cur)} - ${formatMinutes(cur + duration)}`);
  }
  return slots.length > 0 ? slots : TIME_SLOTS;
}

export function isPeakSlot(turf, dateStr, slot) {
  const rule = turf?.peakPricingRule;
  if (!rule?.rate || !slot) return false;

  if (Array.isArray(rule.days) && rule.days.length > 0 && dateStr) {
    const parsedDate = new Date(`${dateStr}T00:00:00`);
    if (!Number.isNaN(parsedDate.getTime())) {
      const dayName = DAY_NAMES[parsedDate.getDay()];
      if (!rule.days.includes(dayName)) return false;
    }
  }

  const slotStart = slot.split('-')[0]?.trim();
  const slotMins = parseMinutes(slotStart);
  const startMins = rule.startTime ? parseMinutes(rule.startTime) : 18 * 60;
  const endMins = rule.endTime ? parseMinutes(rule.endTime) : 22 * 60;

  return slotMins >= startMins && slotMins < endMins;
}

export function getFloodlightFee(turf, slot) {
  const charge = Number(turf?.floodlightCharge) || 0;
  if (!charge || !slot) return 0;
  const slotStart = slot.split('-')[0]?.trim();
  const slotMins = parseMinutes(slotStart);
  return slotMins >= 18 * 60 ? charge : 0;
}

export function getSlotBreakdown(turf, dateStr, slot) {
  const peak = isPeakSlot(turf, dateStr, slot);
  const base = peak && turf?.peakPricingRule?.rate
    ? Number(turf.peakPricingRule.rate)
    : Number(turf?.standardRate || turf?.basePrice || 1000);
  const floodlight = getFloodlightFee(turf, slot);
  return { base, isPeak: peak, floodlight, total: base + floodlight };
}

export function getSlotPrice(turf, dateStr, slot) {
  return getSlotBreakdown(turf, dateStr, slot).total;
}

export function formatPeakLabel(turf) {
  const rule = turf?.peakPricingRule;
  if (!rule?.rate) return '';
  const days = Array.isArray(rule.days) && rule.days.length > 0 ? rule.days.join('/') : 'Daily';
  const range = rule.startTime && rule.endTime ? `${rule.startTime}–${rule.endTime}` : '18:00+';
  return `Peak (${days} ${range}): ₹${rule.rate}/hr`;
}

export function isSlotBlocked(turf, dateStr, slot) {
  if (!turf || !dateStr) return false;
  if ((turf.blockedDates || []).includes(dateStr)) return true;
  const dayBlocked = turf.blockedSlots?.[dateStr] || [];
  return dayBlocked.some((entry) => (typeof entry === 'string' ? entry === slot : entry.slot === slot));
}

export function getSlotBlockReason(turf, dateStr, slot) {
  if ((turf?.blockedDates || []).includes(dateStr)) return 'Closed for Maintenance';
  const dayBlocked = turf?.blockedSlots?.[dateStr] || [];
  const found = dayBlocked.find((entry) => (typeof entry === 'string' ? entry === slot : entry.slot === slot));
  if (!found) return '';
  return typeof found === 'string' ? 'Blocked by Owner' : found.reason || 'Blocked by Owner';
}

export function generateQrSvgDataUrl(codeText) {
  // Deterministic visual QR-style matrix SVG for check-in passes (zero external deps)
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < codeText.length; i++) {
    hash ^= codeText.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const rects = [];
  const isFinder = (r, c) =>
    (r < 7 && c < 7) || (r < 7 && c >= size - 7) || (r >= size - 7 && c < 7);

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let dark = false;
      if (isFinder(r, c)) {
        const lr = r < 7 ? r : r - (size - 7);
        const lc = c < 7 ? c : c - (size - 7);
        dark =
          lr === 0 || lr === 6 || lc === 0 || lc === 6 ||
          (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4);
      } else {
        const bit = Math.imul(hash ^ (r * 31 + c * 17), 2654435761) >>> 0;
        dark = (bit & 1) === 1;
      }
      if (dark) {
        rects.push(`<rect x="${c + 2}" y="${r + 2}" width="1" height="1" fill="#0b3929"/>`);
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size + 4} ${size + 4}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/>${rects.join('')}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function downloadBookingReceipt(booking) {
  const lines = [
    '========================================',
    '        VOLTRIX BOOKING RECEIPT         ',
    '========================================',
    `Booking ID    : ${booking._id}`,
    `Check-in Code : ${booking.qrCode || booking._id}`,
    `Venue         : ${booking.turfName}`,
    booking.pitchName ? `Pitch         : ${booking.pitchName}` : null,
    `Player        : ${booking.customerName} (${booking.customerPhone})`,
    `Date          : ${booking.date}`,
    `Time Slot(s)  : ${Array.isArray(booking.slots) && booking.slots.length ? booking.slots.join(', ') : booking.time}`,
    `Total Amount  : INR ${booking.price}`,
    `Payment Type  : ${booking.paymentType || 'Full'}`,
    booking.paymentMethod ? `Payment Method: ${String(booking.paymentMethod).toUpperCase()}${booking.paymentReference ? ` (${booking.paymentReference})` : ''}` : null,
    `Amount Paid   : INR ${booking.amountPaid ?? booking.price}`,
    booking.balanceDue > 0 ? `Balance Venue : INR ${booking.balanceDue}` : null,
    `Payment Status: ${booking.paymentStatus}`,
    `Booking Status: ${booking.bookingStatus}`,
    booking.offerCode ? `Promo Applied : ${booking.offerCode}` : null,
    '========================================',
    'Show this receipt or QR Pass at the venue.'
  ].filter(Boolean);

  const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `voltrix-receipt-${booking._id}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadCsv(filename, headers, rows) {
  const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
  const csv = [headers.map(escape).join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
