/* =========================================================
   Xe Dạo Sài Gòn – utils.js
   Hàm tiện ích dùng chung: tiền, ngày, tính giá, toast, modal,
   localStorage, tham số URL, loading nút, escape HTML.
   ========================================================= */

/* ---------- Hằng số nghiệp vụ ---------- */
const CATEGORY_LABELS = {
  'xe-so': 'Xe số',
  'xe-ga': 'Xe tay ga',
  'xe-con': 'Xe côn tay',
  'xe-dien': 'Xe điện',
  'cao-cap': 'Cao cấp'
};

const DELIVERY_OPTIONS = {
  store: { label: 'Nhận tại tiệm', fee: 0 },
  center: { label: 'Giao nội thành (bán kính 5km)', fee: 30000 },
  airport: { label: 'Giao sân bay Tân Sơn Nhất', fee: 100000 }
};

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận'
};

/* Phương thức thanh toán (MÔ PHỎNG – không kết nối cổng thanh toán thật).
   kind: cash = trả khi nhận xe · bank = chuyển khoản, admin xác nhận · wallet / card = bấm "Giả lập thanh toán" */
const PAYMENT_METHODS = {
  cash: { label: 'Tiền mặt khi nhận xe', short: 'Tiền mặt', hint: 'Trả khi nhận xe', icon: '💵', kind: 'cash' },
  transfer: { label: 'Chuyển khoản ngân hàng (QR)', short: 'Chuyển khoản', hint: 'Quét mã VietQR', icon: '🏦', kind: 'bank' },
  momo: { label: 'Ví MoMo (demo)', short: 'Ví MoMo', hint: 'Mô phỏng', icon: '📱', kind: 'wallet' },
  zalopay: { label: 'ZaloPay (demo)', short: 'ZaloPay', hint: 'Mô phỏng', icon: '📱', kind: 'wallet' },
  card: { label: 'Thẻ tín dụng/ghi nợ (demo)', short: 'Thẻ', hint: 'Thẻ thử nghiệm', icon: '💳', kind: 'card' }
};

/** Phương thức hợp lệ (dữ liệu lạ → coi như tiền mặt) */
function paymentMethodOf(value) {
  return PAYMENT_METHODS[value] ? value : 'cash';
}

const PAYMENT_STATUS_LABELS = {
  unpaid: 'Chưa thanh toán',
  paid: 'Đã thanh toán'
};

const STORAGE_KEY_BOOKINGS = 'xds_my_bookings';
const PLACEHOLDER_IMG = './images/xe/placeholder.svg';

/* ---------- Tiền ---------- */
const _vnd = new Intl.NumberFormat('vi-VN');

/** 150000 -> "150.000đ" */
function formatVND(amount) {
  const n = Number(amount) || 0;
  return _vnd.format(Math.round(n)) + 'đ';
}

/* ---------- Ngày ---------- */
function _pad(n) { return String(n).padStart(2, '0'); }

/** Date -> "yyyy-mm-dd" theo giờ địa phương (KHÔNG dùng toISOString) */
function toISODate(date) {
  const d = date instanceof Date ? date : new Date(date);
  return `${d.getFullYear()}-${_pad(d.getMonth() + 1)}-${_pad(d.getDate())}`;
}

/** "yyyy-mm-dd" -> Date lúc 00:00 giờ địa phương */
function parseISODate(str) {
  if (!str || typeof str !== 'string') return null;
  const m = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return isNaN(d) ? null : d;
}

/** Đúng định dạng "yyyy-mm-dd" và là ngày có thật (loại "2026-02-31") */
function isISODate(str) {
  if (typeof str !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const d = parseISODate(str);
  return !!d && toISODate(d) === str;
}

/** "yyyy-mm-dd" | Date -> "dd/mm/yyyy" */
function formatDate(value) {
  const d = value instanceof Date ? value : parseISODate(value);
  if (!d) return '';
  return `${_pad(d.getDate())}/${_pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

/** Hôm nay dạng "yyyy-mm-dd" */
function todayISO() { return toISODate(new Date()); }

/** Cộng n ngày vào "yyyy-mm-dd" */
function addDays(isoStr, n) {
  const d = parseISODate(isoStr) || new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

/** Số ngày giữa 2 ngày "yyyy-mm-dd" (return - pickup) */
function diffDays(pickupISO, returnISO) {
  const a = parseISODate(pickupISO);
  const b = parseISODate(returnISO);
  if (!a || !b) return 0;
  return Math.round((b - a) / 86400000);
}

/* ---------- Tính giá (chỉ xem trước – phải khớp DB) ---------- */
function calcPrice(pricePerDay, days, qty, delivery) {
  const subtotal = pricePerDay * days * qty;
  const rate = qty >= 3 ? 0.15 : days >= 7 ? 0.10 : 0;
  const discount = Math.round(subtotal * rate);
  const deliveryFee = DELIVERY_OPTIONS[delivery] ? DELIVERY_OPTIONS[delivery].fee : 0;
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee, rate };
}

/* ---------- Kiểm tra dữ liệu ---------- */
function isValidPhone(phone) { return /^0\d{9}$/.test(String(phone || '').trim()); }
function isValidName(name) { return String(name || '').trim().length >= 2; }
function isValidEmail(email) {
  const v = String(email || '').trim();
  return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

/** Hiện / xoá lỗi dưới 1 ô nhập. Ô lỗi cần phần tử `<span class="form-error" id="<id ô>-error">`. */
function setFieldError(input, message) {
  if (!input) return;
  const group = input.closest('.form-group');
  const err = document.getElementById(`${input.id}-error`);
  if (group) group.classList.toggle('has-error', !!message);
  if (err) {
    err.textContent = message || '';
    input.setAttribute('aria-describedby', err.id);
  }
  input.setAttribute('aria-invalid', message ? 'true' : 'false');
}

/** "0901234567" -> "0901***567" (che bớt SĐT khi hiển thị) */
function maskPhone(phone) {
  const p = String(phone || '');
  return p.length >= 7 ? `${p.slice(0, 4)}***${p.slice(-3)}` : p;
}

/* ---------- Escape HTML (chống chèn mã khi render chuỗi) ---------- */
function escapeHTML(str) {
  return String(str ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

/* ---------- Tham số URL ---------- */
function getQueryParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function getQueryParams() {
  return Object.fromEntries(new URLSearchParams(window.location.search));
}

/** Tạo link tương đối có tham số, bỏ giá trị rỗng: buildUrl('xe.html', {category:'xe-ga'}) */
function buildUrl(path, params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, v);
  });
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}

/* ---------- localStorage (luôn bọc try/catch) ---------- */
const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (e) { return false; }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch (e) { /* bỏ qua */ }
  }
};

/* Đơn đã đặt trên máy này (localStorage `xds_my_bookings`): [{ code, phone }]
   Lưu ý: KHÔNG đặt tên getMyBookings – tên đó là hàm gọi RPC trong api.js. */
function getSavedBookings() {
  const list = storage.get(STORAGE_KEY_BOOKINGS, []);
  return Array.isArray(list) ? list.filter((b) => b && b.code && b.phone) : [];
}

function saveBooking(code, phone) {
  const c = String(code).toUpperCase();
  const list = getSavedBookings().filter((b) => b.code.toUpperCase() !== c);
  list.unshift({ code: c, phone: String(phone) });
  storage.set(STORAGE_KEY_BOOKINGS, list);
}

function removeSavedBooking(code) {
  const c = String(code).toUpperCase();
  storage.set(STORAGE_KEY_BOOKINGS, getSavedBookings().filter((b) => b.code.toUpperCase() !== c));
}

/* ---------- Toast ---------- */
function _toastContainer() {
  let el = document.getElementById('toast-container');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast-container';
    el.className = 'toast-container';
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  return el;
}

/**
 * Hiện thông báo. type: 'success' | 'error' | 'info'
 * toast('Đặt xe thành công!', 'success')
 */
function toast(message, type = 'info', duration = 3500) {
  const icons = { success: '✓', error: '!', info: 'i' };
  const el = document.createElement('div');
  el.className = `toast toast--${type}`;
  el.setAttribute('role', type === 'error' ? 'alert' : 'status');
  el.innerHTML = `
    <span class="toast__icon" aria-hidden="true">${icons[type] || icons.info}</span>
    <span class="toast__msg">${escapeHTML(message)}</span>
    <button type="button" class="toast__close" aria-label="Đóng thông báo">×</button>`;

  let timer;
  const close = () => {
    clearTimeout(timer);
    el.classList.add('is-hiding');
    setTimeout(() => el.remove(), 250);
  };
  el.querySelector('.toast__close').addEventListener('click', close);
  _toastContainer().appendChild(el);
  timer = setTimeout(close, duration);
  return close;
}

/* ---------- Modal ---------- */
let _activeModal = null;
let _lastFocus = null;

/**
 * Mở modal. content là chuỗi HTML (đã escape dữ liệu người dùng).
 * Trả về phần tử .modal để gắn sự kiện cho nút bên trong.
 * Đóng bằng nút ×, phím Esc, bấm ra ngoài, hoặc gọi closeModal().
 */
function openModal({ title = '', content = '', onClose = null } = {}) {
  closeModal(true);
  _lastFocus = document.activeElement;

  const modal = document.createElement('div');
  modal.className = 'modal';
  modal.innerHTML = `
    <div class="modal__box" role="dialog" aria-modal="true" ${title ? 'aria-labelledby="modal-title"' : ''}>
      <button type="button" class="modal__close" aria-label="Đóng">×</button>
      ${title ? `<h2 class="modal__title" id="modal-title">${escapeHTML(title)}</h2>` : ''}
      <div class="modal__body">${content}</div>
    </div>`;
  modal._onClose = onClose;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('.modal__close') || e.target.closest('[data-modal-close]')) {
      closeModal();
    }
  });

  document.body.appendChild(modal);
  document.body.classList.add('no-scroll');
  _activeModal = modal;
  requestAnimationFrame(() => {
    modal.classList.add('is-open');
    // Đợi trình duyệt áp dụng visibility: visible rồi mới focus (phần tử đang hidden thì focus() bị bỏ qua)
    setTimeout(() => {
      if (_activeModal !== modal) return;
      const focusable = modal.querySelector('input, select, textarea, button:not(.modal__close), a[href]') || modal.querySelector('.modal__close');
      if (focusable) focusable.focus();
    }, 30);
  });
  return modal;
}

function closeModal(immediate = false) {
  const modal = _activeModal;
  if (!modal) return;
  _activeModal = null;
  document.body.classList.remove('no-scroll');
  if (typeof modal._onClose === 'function') modal._onClose();
  if (immediate) { modal.remove(); return; }
  modal.classList.remove('is-open');
  setTimeout(() => modal.remove(), 250);
  if (_lastFocus && typeof _lastFocus.focus === 'function') _lastFocus.focus();
}

/** Hộp xác nhận dạng Promise: const ok = await confirmDialog({...}) */
function confirmDialog({ title = 'Xác nhận', message = '', okText = 'Đồng ý', cancelText = 'Huỷ', danger = false } = {}) {
  return new Promise((resolve) => {
    let resolved = false;
    const done = (v) => { if (!resolved) { resolved = true; resolve(v); } };
    const modal = openModal({
      title,
      content: `
        <p>${escapeHTML(message)}</p>
        <div class="modal__actions">
          <button type="button" class="btn btn--ghost" data-action="cancel">${escapeHTML(cancelText)}</button>
          <button type="button" class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-action="ok">${escapeHTML(okText)}</button>
        </div>`,
      onClose: () => done(false)
    });
    modal.querySelector('[data-action="ok"]').addEventListener('click', () => { done(true); closeModal(); });
    modal.querySelector('[data-action="cancel"]').addEventListener('click', () => closeModal());
  });
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && _activeModal) closeModal();
});

/* ---------- Loading cho nút (chống bấm 2 lần) ---------- */
function setButtonLoading(btn, loading, loadingText = 'Đang xử lý…') {
  if (!btn) return;
  if (loading) {
    if (btn.classList.contains('is-loading')) return;
    btn.dataset.originalText = btn.innerHTML;
    btn.innerHTML = escapeHTML(loadingText);
    btn.classList.add('is-loading');
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
  } else {
    if (btn.dataset.originalText !== undefined) btn.innerHTML = btn.dataset.originalText;
    btn.classList.remove('is-loading');
    btn.disabled = false;
    btn.removeAttribute('aria-busy');
  }
}

/**
 * Chạy hàm async với nút loading, tự chặn bấm lần 2.
 * await withLoading(btn, async () => { ... })
 */
async function withLoading(btn, fn, loadingText) {
  if (btn && btn.classList.contains('is-loading')) return undefined;
  setButtonLoading(btn, true, loadingText);
  try { return await fn(); }
  finally { setButtonLoading(btn, false); }
}

/* ---------- Ảnh dự phòng ---------- */
/** Dùng trong HTML: <img src="..." onerror="imgFallback(this)"> */
function imgFallback(img) {
  if (!img || img.dataset.fallback) return;
  img.dataset.fallback = '1';
  img.src = PLACEHOLDER_IMG;
}

/** Chuẩn hoá đường dẫn ảnh từ DB thành đường dẫn tương đối */
function resolveImage(path) {
  if (!path) return PLACEHOLDER_IMG;
  if (/^(https?:)?\/\//.test(path) || path.startsWith('./') || path.startsWith('data:')) return path;
  return './' + path.replace(/^\/+/, '');
}

/* ---------- Thẻ xe dùng chung (Danh sách xe, Trang chủ, Xe cùng loại) ---------- */

/** Bỏ dấu tiếng Việt + chữ thường, để tìm kiếm "vision" khớp "Vision", "xe dien" khớp "Xe điện" */
function normalizeText(str) {
  return String(str ?? '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase().trim();
}

/** "110cc · Số tự động · 2 chỗ" */
function bikeSpecs(bike) {
  return [bike.engine, bike.transmission, bike.seats ? `${bike.seats} chỗ` : '']
    .filter(Boolean).join(' · ');
}

/** % giảm giá khi có old_price lớn hơn giá hiện tại, ngược lại 0 */
function discountPercent(bike) {
  const oldP = Number(bike.old_price);
  const p = Number(bike.price_per_day);
  if (!oldP || !p || oldP <= p) return 0;
  return Math.round(((oldP - p) / oldP) * 100);
}

/**
 * HTML 1 thẻ xe theo DESIGN.md 5.5.
 * opts.pickup / opts.return: ngày 'yyyy-mm-dd' truyền sang trang chi tiết (nếu có).
 */
function renderBikeCard(bike, opts = {}) {
  const href = buildUrl('./xe-chi-tiet.html', { slug: bike.slug, pickup: opts.pickup, return: opts.return });
  const name = escapeHTML(bike.name);
  const pct = discountPercent(bike);
  const catLabel = CATEGORY_LABELS[bike.category] || bike.category || '';

  return `
    <article class="bike-card">
      <a class="bike-card__media" href="${href}" tabindex="-1" aria-hidden="true">
        <img src="${escapeHTML(resolveImage(bike.image))}" alt="Xe ${name} cho thuê tại Sài Gòn"
             width="800" height="800" loading="lazy" onerror="imgFallback(this)">
        ${catLabel ? `<span class="chip bike-card__cat">${escapeHTML(catLabel)}</span>` : ''}
        ${pct ? `<span class="chip chip--accent bike-card__sale">-${pct}%</span>` : ''}
      </a>
      <div class="bike-card__body">
        ${bike.license_required === false ? '<span class="chip chip--success bike-card__nolicense">Không cần bằng</span>' : ''}
        <h3 class="bike-card__title"><a href="${href}">${name}</a></h3>
        <p class="bike-card__specs">${escapeHTML(bikeSpecs(bike))}</p>
        <p class="bike-card__price">
          <span class="price">${formatVND(bike.price_per_day)}<small>/ngày</small></span>
          ${pct ? `<span class="price-old">${formatVND(bike.old_price)}</span>` : ''}
        </p>
        <div class="bike-card__actions">
          <a class="btn btn--outline" href="${href}" aria-label="Xem chi tiết ${name}">Chi tiết</a>
          <a class="btn btn--primary" href="${href}#dat-xe" aria-label="Đặt xe ${name}">Đặt xe</a>
        </div>
      </div>
    </article>`;
}

/** n thẻ khung xương khi đang tải */
function renderSkeletonCards(n = 6) {
  const one = `
    <div class="skeleton-card" aria-hidden="true">
      <div class="skeleton skeleton--img"></div>
      <div class="skeleton skeleton--line"></div>
      <div class="skeleton skeleton--line"></div>
      <div class="skeleton skeleton--line short"></div>
    </div>`;
  return one.repeat(n);
}

/* ---------- Thanh toán MÔ PHỎNG bằng VietQR (không có tiền thật) ---------- */
const _BANK_NAMES = { MB: 'MB Bank (Ngân hàng Quân đội)' };

function _bankConfig() {
  const C = (typeof CONFIG !== 'undefined' && CONFIG) || {};
  return {
    id: C.BANK_ID || 'MB',
    account: C.BANK_ACCOUNT || '0000000000',
    name: C.BANK_ACCOUNT_NAME || 'XE DAO SAI GON DEMO'
  };
}

/** Link ảnh VietQR: số tiền + nội dung chuyển khoản (= mã đơn) điền sẵn */
function buildVietQRUrl(amount, bookingCode) {
  const b = _bankConfig();
  const e = encodeURIComponent;
  return `https://img.vietqr.io/image/${e(b.id)}-${e(b.account)}-compact2.png` +
    `?amount=${e(Math.round(Number(amount) || 0))}&addInfo=${e(bookingCode || '')}&accountName=${e(b.name)}`;
}

/** Ảnh QR lỗi → bỏ khối ảnh, chỉ còn thông tin chữ */
function qrFallback(img) {
  const wrap = img && img.closest('.pay-box__qr');
  if (wrap) wrap.remove();
}

/**
 * HTML khối chuyển khoản: QR + ngân hàng, số tài khoản, số tiền, nội dung (mã đơn) + nút sao chép.
 * Gắn sự kiện sao chép bằng bindCopyButtons(phần tử cha).
 */
function paymentInfoHTML({ code, total }) {
  const b = _bankConfig();
  const amount = Math.round(Number(total) || 0);
  const copyBtn = (value, label) =>
    `<button type="button" class="pay-box__copy" data-copy="${escapeHTML(value)}" aria-label="Sao chép ${escapeHTML(label)}">Sao chép</button>`;

  return `
    <div class="pay-box">
      <div class="pay-box__qr">
        <img src="${escapeHTML(buildVietQRUrl(amount, code))}" alt="Mã QR chuyển khoản ${formatVND(amount)} cho đơn ${escapeHTML(code)}"
             width="240" height="288" onerror="qrFallback(this)">
        <span class="pay-box__qr-hint">Mở app ngân hàng → Quét mã QR</span>
      </div>
      <dl class="pay-box__info">
        <div><dt>Ngân hàng</dt><dd>${escapeHTML(_BANK_NAMES[b.id] || b.id)}</dd></div>
        <div><dt>Số tài khoản</dt><dd><strong>${escapeHTML(b.account)}</strong>${copyBtn(b.account, 'số tài khoản')}</dd></div>
        <div><dt>Chủ tài khoản</dt><dd>${escapeHTML(b.name)}</dd></div>
        <div><dt>Số tiền</dt><dd><strong class="pay-box__amount">${formatVND(amount)}</strong>${copyBtn(String(amount), 'số tiền')}</dd></div>
        <div><dt>Nội dung CK</dt><dd><strong>${escapeHTML(code)}</strong>${copyBtn(code, 'nội dung chuyển khoản')}</dd></div>
      </dl>
      <p class="pay-box__note" role="note">⚠️ Tài khoản demo phục vụ đồ án – vui lòng không chuyển tiền thật. Tụi mình sẽ xác nhận thanh toán trong ít phút.</p>
    </div>`;
}

/** Mọi nút [data-copy] bên trong root → sao chép giá trị + toast */
function bindCopyButtons(root) {
  if (!root) return;
  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy]');
    if (btn) copyText(btn.dataset.copy);
  });
}

const PAYMENT_DEMO_NOTE = 'Đây là thanh toán mô phỏng phục vụ đồ án, không trừ tiền thật.';

/* Thẻ thử nghiệm cố định – CHỈ để hiển thị (readonly), không có ô cho khách nhập, không gửi / lưu đi đâu */
const DEMO_CARD = { number: '4111 1111 1111 1111', expiry: '12/30', cvv: '123', name: 'XE DAO SAI GON DEMO' };

/**
 * Mã QR demo tạo tại trình duyệt bằng thư viện qrcode-generator (CDN).
 * Chỉ chứa chuỗi thông tin đơn – không phải mã thanh toán thật. Thư viện lỗi → trả ''.
 */
function demoQrSVG(text) {
  if (typeof qrcode !== 'function') return '';
  try {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true, alt: 'Mã QR demo' });
  } catch (e) {
    return '';
  }
}

function _payIntro(code, total) {
  return `<p class="pay-modal__intro">Đơn <strong>${escapeHTML(code)}</strong> · Số tiền <strong class="pay-box__amount">${formatVND(total)}</strong></p>`;
}

function _walletContent(method, code, total) {
  const m = PAYMENT_METHODS[method];
  const svg = demoQrSVG(`XEDAOSAIGON-DEMO|${method}|${code}|${Math.round(Number(total) || 0)}`);
  return `
    <div class="pay-box pay-box--demo">
      <div class="pay-demo__qr">
        ${svg || '<p class="pay-demo__noqr">Không tạo được mã QR demo – bạn vẫn có thể bấm nút giả lập bên dưới.</p>'}
        <span class="pay-box__qr-hint">Mã QR demo chỉ chứa thông tin đơn, không quét để trả tiền thật được</span>
      </div>
      <dl class="pay-box__info">
        <div><dt>Ví</dt><dd>${m.icon} ${escapeHTML(m.short)} <span class="chip">Mô phỏng</span></dd></div>
        <div><dt>Mã đơn</dt><dd><strong>${escapeHTML(code)}</strong></dd></div>
        <div><dt>Số tiền</dt><dd><strong class="pay-box__amount">${formatVND(total)}</strong></dd></div>
      </dl>
    </div>`;
}

function _cardContent() {
  const field = (label, value, cls = '') => `
    <label class="demo-card__field ${cls}">
      <span>${label}</span>
      <input type="text" value="${escapeHTML(value)}" readonly aria-readonly="true" autocomplete="off" tabindex="-1">
    </label>`;
  return `
    <div class="pay-box pay-box--demo">
      <div class="demo-card" aria-label="Thẻ thử nghiệm điền sẵn, không chỉnh sửa được">
        <div class="demo-card__top"><span>💳 Thẻ thử nghiệm</span><span class="chip">Mô phỏng</span></div>
        ${field('Số thẻ', DEMO_CARD.number, 'demo-card__field--wide')}
        <div class="demo-card__row">
          ${field('Hết hạn', DEMO_CARD.expiry)}
          ${field('CVV', DEMO_CARD.cvv)}
        </div>
        ${field('Tên chủ thẻ', DEMO_CARD.name, 'demo-card__field--wide')}
      </div>
      <p class="pay-box__note" role="note">🔒 Thẻ thử nghiệm – không nhập thẻ thật. Thông tin thẻ đã điền sẵn và khoá, không gửi hay lưu đi đâu.</p>
    </div>`;
}

/**
 * Modal thanh toán MÔ PHỎNG cho 1 đơn chưa thanh toán.
 * method: 'transfer' (QR VietQR, admin xác nhận) | 'momo' | 'zalopay' | 'card' (bấm giả lập → RPC simulate_payment)
 * onPaid(data): gọi sau khi giả lập thành công để trang cập nhật trạng thái.
 */
function openPaymentModal({ code, total, method, phone, onPaid }) {
  const key = paymentMethodOf(method);
  const m = PAYMENT_METHODS[key];
  if (m.kind === 'cash') return null;

  let title;
  let body;
  if (m.kind === 'bank') {
    title = 'Thanh toán chuyển khoản';
    body = `${paymentInfoHTML({ code, total })}
      <p class="pay-modal__hint">Trạng thái thanh toán do tụi mình xác nhận sau khi kiểm tra tài khoản.</p>`;
  } else if (m.kind === 'wallet') {
    title = `Thanh toán qua ${m.short} – MÔ PHỎNG`;
    body = _walletContent(key, code, total);
  } else {
    title = 'Thanh toán bằng thẻ – MÔ PHỎNG';
    body = _cardContent();
  }

  const canSimulate = m.kind === 'wallet' || m.kind === 'card';
  const modal = openModal({
    title,
    content: `
      <p class="pay-demo-note" role="note">🧪 ${PAYMENT_DEMO_NOTE}</p>
      ${_payIntro(code, total)}
      ${body}
      <div class="modal__actions">
        ${canSimulate
          ? `<button type="button" class="btn btn--ghost" data-modal-close>Để sau</button>
             <button type="button" class="btn btn--primary" data-simulate>Giả lập thanh toán thành công</button>`
          : '<button type="button" class="btn btn--primary" data-modal-close>Đã hiểu</button>'}
      </div>`
  });
  bindCopyButtons(modal);

  const simBtn = modal.querySelector('[data-simulate]');
  if (simBtn) {
    simBtn.addEventListener('click', () => withLoading(simBtn, async () => {
      const { data, error } = await simulatePayment(code, phone);
      if (error) { toast(error.message, 'error'); return; }
      closeModal();
      toast(`Thanh toán mô phỏng thành công – đơn ${code} đã được ghi nhận "Đã thanh toán".`, 'success');
      if (typeof onPaid === 'function') onPaid(data);
    }, 'Đang xử lý…'));
  }
  return modal;
}

/* ---------- Khác ---------- */
function debounce(fn, wait = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}

/** Cách cũ: chọn chữ trong ô ẩn rồi execCommand('copy') – chạy được khi Clipboard API bị chặn */
function _legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:-9999px;opacity:0';
  // Đặt trong modal đang mở (nếu có) để không bị "bẫy focus" của modal chặn
  (document.querySelector('.modal.is-open') || document.body).appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

async function copyText(text) {
  const value = String(text ?? '');
  let ok = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      ok = true;
    }
  } catch (e) { ok = false; }
  if (!ok) ok = _legacyCopy(value);

  if (ok) toast('Đã sao chép: ' + value, 'success');
  else toast('Không sao chép được, bạn vui lòng chép thủ công nhé.', 'error');
  return ok;
}
