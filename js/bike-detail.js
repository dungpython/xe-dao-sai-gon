/* =========================================================
   Xe Dạo Sài Gòn – bike-detail.js (Chi tiết xe + Đặt xe – xe-chi-tiet.html)
   - Đọc ?slug= → getBikeBySlug; không có → trạng thái "Không tìm thấy xe"
   - Form #dat-xe: validate từng ô (blur + khi gửi), lỗi hiện ngay dưới ô
   - Ô tính tiền xem trước bằng calcPrice (PRD mục 4) – DB tính lại khi lưu
   - Gửi bằng RPC create_booking (createBooking trong api.js)
   - Thành công: modal mã đơn + lưu localStorage xds_my_bookings
   - Xe cùng loại (tối đa 4) dùng renderBikeCard
   ========================================================= */

(function () {
  const $ = (id) => document.getElementById(id);

  const els = {
    crumb: $('crumb-name'),
    state: $('detail-state'),
    layout: $('detail-layout'),
    media: $('detail-media'),
    info: $('detail-info'),
    form: $('dat-xe'),
    fieldset: $('bk-fieldset'),
    unit: $('bk-unit'),
    pickup: $('bk-pickup'),
    ret: $('bk-return'),
    qty: $('bk-qty'),
    delivery: $('bk-delivery'),
    addressGroup: $('bk-address-group'),
    address: $('bk-address'),
    name: $('bk-name'),
    phone: $('bk-phone'),
    email: $('bk-email'),
    note: $('bk-note'),
    payment: $('bk-payment'),
    payNote: $('bk-pay-note'),
    priceBox: $('price-box'),
    submit: $('bk-submit'),
    relatedSection: $('related-section'),
    relatedGrid: $('related-grid'),
    bar: $('mobile-book-bar'),
    barTotal: $('mbar-total')
  };

  const state = {
    slug: (getQueryParam('slug') || '').trim(),
    bike: null,
    touched: new Set()   // ô đã rời (blur) hoặc đã bấm gửi → mới hiện lỗi
  };

  /* =========================================================
     1. TIỆN ÍCH FORM
     ========================================================= */
  const normalizePhone = (v) => String(v || '').replace(/[\s.\-()]/g, '');
  const getDelivery = () => {
    const checked = els.delivery.querySelector('input[name="delivery"]:checked');
    return checked ? checked.value : 'store';
  };
  const getQty = () => Number(els.qty.value);
  const getPayment = () => {
    const checked = els.payment.querySelector('input[name="payment"]:checked');
    return paymentMethodOf(checked && checked.value);
  };

  function setFieldError(input, message) {
    const group = input.closest('.form-group');
    const err = $(`${input.id}-error`);
    if (group) group.classList.toggle('has-error', !!message);
    if (err) {
      err.textContent = message || '';
      input.setAttribute('aria-describedby', err.id);
    }
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  /* Mỗi hàm trả về '' nếu hợp lệ, hoặc câu lỗi tiếng Việt (khớp thông báo của DB) */
  const validators = {
    'bk-pickup': () => {
      const v = els.pickup.value;
      if (!v) return 'Vui lòng chọn ngày nhận xe';
      if (!isISODate(v)) return 'Ngày nhận xe không hợp lệ';
      if (v < todayISO()) return 'Ngày nhận xe không được ở quá khứ';
      return '';
    },
    'bk-return': () => {
      const p = els.pickup.value;
      const r = els.ret.value;
      if (!r) return 'Vui lòng chọn ngày trả xe';
      if (!isISODate(r)) return 'Ngày trả xe không hợp lệ';
      if (isISODate(p)) {
        const d = diffDays(p, r);
        if (d < 1) return 'Ngày trả xe phải sau ngày nhận xe';
        if (d > 30) return 'Thời gian thuê tối đa 30 ngày';
      }
      return '';
    },
    'bk-qty': () => {
      const n = getQty();
      return Number.isInteger(n) && n >= 1 && n <= 5 ? '' : 'Số lượng xe từ 1 đến 5';
    },
    'bk-address': () => {
      if (getDelivery() === 'store') return '';
      const v = els.address.value.trim();
      if (!v) return 'Vui lòng nhập địa chỉ giao xe';
      if (v.length < 5) return 'Địa chỉ quá ngắn, bạn ghi rõ số nhà, tên đường giúp tụi mình nhé';
      return '';
    },
    'bk-name': () => (isValidName(els.name.value) ? '' : 'Vui lòng nhập họ tên (ít nhất 2 ký tự)'),
    'bk-phone': () => {
      const v = normalizePhone(els.phone.value);
      if (!v) return 'Vui lòng nhập số điện thoại';
      return isValidPhone(v) ? '' : 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0';
    },
    'bk-email': () => (isValidEmail(els.email.value) ? '' : 'Email không hợp lệ (VD: ban@email.com)')
  };

  function validateField(id) {
    const input = $(id);
    const fn = validators[id];
    if (!input || !fn) return true;
    const msg = fn();
    setFieldError(input, state.touched.has(id) ? msg : '');
    return !msg;
  }

  function validateAll() {
    Object.keys(validators).forEach((id) => state.touched.add(id));
    let firstInvalid = null;
    Object.keys(validators).forEach((id) => {
      if (!validateField(id) && !firstInvalid) firstInvalid = $(id);
    });
    return firstInvalid;
  }

  /* =========================================================
     2. TÍNH TIỀN XEM TRƯỚC
     ========================================================= */
  function getPreview() {
    if (!state.bike) return null;
    const p = els.pickup.value;
    const r = els.ret.value;
    const qty = getQty();
    if (validators['bk-pickup']() || validators['bk-return']() || validators['bk-qty']()) return null;
    const days = diffDays(p, r);
    return { days, qty, ...calcPrice(state.bike.price_per_day, days, qty, getDelivery()) };
  }

  function renderPrice() {
    const pv = getPreview();
    if (!pv) {
      els.priceBox.innerHTML = '<p class="price-box__empty">Chọn ngày nhận, ngày trả và số xe hợp lệ để xem giá.</p>';
      els.barTotal.textContent = '—';
      return;
    }

    let discountLabel = 'Ưu đãi';
    if (pv.rate === 0.15) discountLabel = 'Ưu đãi thuê từ 3 xe (−15%)';
    else if (pv.rate === 0.10) discountLabel = 'Ưu đãi thuê từ 7 ngày (−10%)';

    const hint = pv.rate
      ? ''
      : `<p class="price-box__hint">💡 Thuê từ 7 ngày giảm 10%, từ 3 xe giảm 15%.</p>`;

    els.priceBox.innerHTML = `
      <div class="price-box__row">
        <span>${formatVND(state.bike.price_per_day)} × ${pv.days} ngày × ${pv.qty} xe</span>
        <span>${formatVND(pv.subtotal)}</span>
      </div>
      <div class="price-box__row${pv.discount ? ' price-box__row--discount' : ''}">
        <span>${discountLabel}</span>
        <span>${pv.discount ? '−' + formatVND(pv.discount) : '0đ'}</span>
      </div>
      <div class="price-box__row">
        <span>Phí giao xe</span>
        <span>${pv.deliveryFee ? formatVND(pv.deliveryFee) : 'Miễn phí'}</span>
      </div>
      <div class="price-box__row price-box__row--total">
        <span>Tổng cộng</span>
        <strong id="price-total">${formatVND(pv.total)}</strong>
      </div>
      ${hint}`;
    els.barTotal.textContent = formatVND(pv.total);
  }

  /* =========================================================
     3. RENDER THÔNG TIN XE
     ========================================================= */
  function renderBike(bike) {
    const name = escapeHTML(bike.name);
    const pct = discountPercent(bike);
    const catLabel = CATEGORY_LABELS[bike.category] || bike.category || '';

    document.title = `${bike.name} – Thuê xe | Xe Dạo Sài Gòn`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute('content', `Thuê ${bike.name} tại Sài Gòn giá ${formatVND(bike.price_per_day)}/ngày. ${bike.description || ''}`.trim());
    els.crumb.textContent = bike.name;

    els.media.innerHTML = `
      <img src="${escapeHTML(resolveImage(bike.image))}" alt="Xe ${name} cho thuê tại Sài Gòn"
           width="800" height="800" onerror="imgFallback(this)">`;

    els.info.setAttribute('aria-busy', 'false');
    els.info.innerHTML = `
      <div class="detail-chips">
        ${catLabel ? `<span class="chip">${escapeHTML(catLabel)}</span>` : ''}
        ${bike.license_required === false ? '<span class="chip chip--success">Không cần bằng</span>' : ''}
        ${pct ? `<span class="chip chip--accent">Giảm ${pct}%</span>` : ''}
      </div>
      <h1 class="detail-title">${name}</h1>
      <p class="detail-price">
        <span class="price">${formatVND(bike.price_per_day)}</span><small>/ngày</small>
        ${pct ? `<span class="price-old">${formatVND(bike.old_price)}</span>` : ''}
      </p>

      <table class="spec-table">
        <tbody>
          <tr><th scope="row">Hãng</th><td>${escapeHTML(bike.brand || '—')}</td></tr>
          <tr><th scope="row">Dung tích</th><td>${escapeHTML(bike.engine || '—')}</td></tr>
          <tr><th scope="row">Hộp số</th><td>${escapeHTML(bike.transmission || '—')}</td></tr>
          <tr><th scope="row">Số chỗ</th><td>${bike.seats ? escapeHTML(bike.seats) + ' chỗ' : '—'}</td></tr>
          <tr><th scope="row">Bằng lái</th><td>${bike.license_required === false ? 'Không cần bằng lái' : 'Cần bằng lái A1'}</td></tr>
        </tbody>
      </table>

      ${bike.description ? `<p class="detail-desc">${escapeHTML(bike.description)}</p>` : ''}
      ${bike.suitable_for ? `<p class="detail-suitable"><strong>Phù hợp với:</strong> ${escapeHTML(bike.suitable_for)}</p>` : ''}

      <div class="detail-included">
        <h3>Đã bao gồm</h3>
        <ul class="check-list">
          <li>2 mũ bảo hiểm</li>
          <li>Áo mưa</li>
          <li>Khoá chống trộm</li>
        </ul>
      </div>
      <a class="btn btn--primary detail-book-link" href="#dat-xe">Đặt xe ngay</a>`;

    els.unit.textContent = formatVND(bike.price_per_day);
  }

  function showState(html) {
    els.layout.hidden = true;
    els.state.hidden = false;
    els.state.innerHTML = html;
    els.bar.hidden = true;
    document.body.classList.remove('has-sticky-cta');
  }

  function renderNotFound() {
    document.title = 'Không tìm thấy xe – Xe Dạo Sài Gòn';
    els.crumb.textContent = 'Không tìm thấy xe';
    showState(`
      <div class="state">
        <div class="state__icon" aria-hidden="true">🔍</div>
        <p class="state__title">Không tìm thấy xe</p>
        <p>Xe bạn tìm không tồn tại hoặc đang tạm ngưng cho thuê.</p>
        <a class="btn btn--primary" href="./xe.html">Về danh sách xe</a>
      </div>`);
  }

  function renderError(message) {
    showState(`
      <div class="state" role="alert">
        <div class="state__icon" aria-hidden="true">⚠️</div>
        <p class="state__title">Không tải được dữ liệu, vui lòng thử lại</p>
        <p class="text-small">${escapeHTML(message || '')}</p>
        <button type="button" class="btn btn--primary" data-action="retry">Thử lại</button>
      </div>`);
  }

  /* =========================================================
     4. XE CÙNG LOẠI
     ========================================================= */
  async function loadRelated(bike) {
    const { data, error } = await getRelatedBikes(bike.category, bike.slug, 4);
    if (error || !data || !data.length) { els.relatedSection.hidden = true; return; }
    const opts = { pickup: els.pickup.value, return: els.ret.value };
    els.relatedGrid.innerHTML = data.map((b) => renderBikeCard(b, opts)).join('');
    els.relatedSection.hidden = false;
  }

  /* =========================================================
     5. FORM: KHỞI TẠO & SỰ KIỆN
     ========================================================= */
  function renderDeliveryOptions() {
    els.delivery.innerHTML = Object.entries(DELIVERY_OPTIONS).map(([value, opt], i) => `
      <label class="delivery-option">
        <input type="radio" name="delivery" value="${value}" ${i === 0 ? 'checked' : ''}>
        <span class="delivery-option__label">${escapeHTML(opt.label)}</span>
        <span class="delivery-option__fee">${opt.fee ? '+' + formatVND(opt.fee) : 'Miễn phí'}</span>
      </label>`).join('');
  }

  function renderPaymentOptions() {
    els.payment.innerHTML = Object.entries(PAYMENT_METHODS).map(([value, opt], i) => `
      <label class="delivery-option">
        <input type="radio" name="payment" value="${value}" ${i === 0 ? 'checked' : ''}>
        <span class="delivery-option__icon" aria-hidden="true">${opt.icon}</span>
        <span class="delivery-option__label">${escapeHTML(opt.label)}</span>
        <span class="delivery-option__hint">${escapeHTML(opt.hint)}</span>
      </label>`).join('');
  }

  /** Dòng ghi chú dưới nút đặt xe đổi theo phương thức thanh toán */
  function updatePayNote() {
    const kind = PAYMENT_METHODS[getPayment()].kind;
    const tail = ' Số tiền trên là tạm tính, hệ thống sẽ xác nhận lại khi lưu đơn.';
    const notes = {
      cash: 'Chưa cần thanh toán – bạn trả tiền mặt khi nhận xe.',
      bank: 'Đặt xong, bấm "Thanh toán ngay" để xem mã QR chuyển khoản (tài khoản demo – không chuyển tiền thật).',
      wallet: 'Đặt xong, bấm "Thanh toán ngay" để thanh toán mô phỏng qua ví – không trừ tiền thật.',
      card: 'Đặt xong, bấm "Thanh toán ngay" để thanh toán mô phỏng bằng thẻ thử nghiệm – không nhập thẻ thật.'
    };
    els.payNote.textContent = notes[kind] + tail;
  }

  /** Ngày từ URL (nếu hợp lệ), ngược lại: nhận ngày mai, trả ngày kia */
  function prefillDates() {
    const today = todayISO();
    const qp = getQueryParam('pickup');
    const qr = getQueryParam('return');
    const okP = isISODate(qp) && qp >= today;
    const okR = okP && isISODate(qr) && diffDays(qp, qr) >= 1 && diffDays(qp, qr) <= 30;

    els.pickup.min = today;
    els.pickup.value = okP ? qp : addDays(today, 1);
    els.ret.min = addDays(els.pickup.value, 1);
    els.ret.max = addDays(els.pickup.value, 30);
    els.ret.value = okR ? qr : addDays(els.pickup.value, 1);
  }

  function setQty(n) {
    const v = Math.min(5, Math.max(1, Math.round(Number(n) || 1)));
    els.qty.value = v;
    els.form.querySelector('[data-step="-1"]').disabled = v <= 1;
    els.form.querySelector('[data-step="1"]').disabled = v >= 5;
  }

  function toggleAddress() {
    const needAddress = getDelivery() !== 'store';
    els.addressGroup.hidden = !needAddress;
    if (!needAddress) {
      state.touched.delete('bk-address');
      setFieldError(els.address, '');
    }
  }

  function resetCustomerFields() {
    ['bk-name', 'bk-phone', 'bk-email', 'bk-address'].forEach((id) => {
      $(id).value = '';
      state.touched.delete(id);
      setFieldError($(id), '');
    });
    els.note.value = '';
  }

  function bindForm() {
    // Validate khi rời ô; sửa lại thì kiểm tra ngay để xoá lỗi
    Object.keys(validators).forEach((id) => {
      const input = $(id);
      input.addEventListener('blur', () => { state.touched.add(id); validateField(id); });
      input.addEventListener('input', () => { if (state.touched.has(id)) validateField(id); });
    });

    els.pickup.addEventListener('change', () => {
      if (isISODate(els.pickup.value)) {
        els.ret.min = addDays(els.pickup.value, 1);
        els.ret.max = addDays(els.pickup.value, 30);
        // Ngày trả cũ không còn hợp lệ → tự dời thành ngày nhận + 1
        if (!isISODate(els.ret.value) || els.ret.value <= els.pickup.value) {
          els.ret.value = addDays(els.pickup.value, 1);
        }
      }
      state.touched.add('bk-pickup');
      validateField('bk-pickup');
      validateField('bk-return');
      renderPrice();
    });
    els.ret.addEventListener('change', () => {
      state.touched.add('bk-return');
      validateField('bk-return');
      renderPrice();
    });
    els.ret.addEventListener('input', renderPrice);
    els.pickup.addEventListener('input', renderPrice);

    // Số xe
    els.form.querySelectorAll('.stepper__btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        setQty(getQty() + Number(btn.dataset.step));
        validateField('bk-qty');
        renderPrice();
      });
    });
    els.qty.addEventListener('input', renderPrice);
    els.qty.addEventListener('change', () => { setQty(els.qty.value); validateField('bk-qty'); renderPrice(); });

    // Hình thức nhận xe
    els.delivery.addEventListener('change', () => {
      toggleAddress();
      renderPrice();
      if (getDelivery() !== 'store') els.address.focus();
    });

    // Phương thức thanh toán
    els.payment.addEventListener('change', updatePayNote);

    els.form.addEventListener('submit', onSubmit);
  }

  /* =========================================================
     6. GỬI ĐƠN (INSERT qua RPC create_booking)
     ========================================================= */
  async function onSubmit(e) {
    e.preventDefault();
    if (!state.bike || els.submit.classList.contains('is-loading')) return;

    const firstInvalid = validateAll();
    if (firstInvalid) {
      toast('Bạn kiểm tra lại các ô được đánh dấu đỏ giúp tụi mình nhé.', 'error');
      firstInvalid.focus();
      return;
    }

    const delivery = getDelivery();
    const booking = {
      motorbikeId: state.bike.id,
      name: els.name.value.trim(),
      phone: normalizePhone(els.phone.value),
      email: els.email.value.trim(),
      pickupDate: els.pickup.value,
      returnDate: els.ret.value,
      deliveryOption: delivery,
      deliveryAddress: delivery === 'store' ? '' : els.address.value.trim(),
      quantity: getQty(),
      note: els.note.value.trim(),
      paymentMethod: getPayment()
    };

    try {
      await withLoading(els.submit, async () => {
        const { data, error } = await createBooking(booking);
        if (error) {
          toast(error.message, 'error');
          return;
        }
        if (!data || !data.booking_code) {
          toast('Không nhận được mã đơn, bạn vui lòng thử lại hoặc gọi hotline nhé.', 'error');
          return;
        }
        saveBooking(data.booking_code, booking.phone);
        showSuccess(data, booking);
        resetCustomerFields();
      });
    } catch (err) {
      // Lỗi bất ngờ trong trình duyệt: không để khách bấm mà không thấy phản hồi
      console.error('[bike-detail]', err);
      toast('Có lỗi xảy ra khi hiển thị kết quả. Bạn vào trang Đơn thuê để kiểm tra hoặc gọi hotline nhé.', 'error');
    }
  }

  function showSuccess(data, booking) {
    const code = String(data.booking_code);
    const days = data.days ?? diffDays(booking.pickupDate, booking.returnDate);
    const method = paymentMethodOf(data.payment_method || booking.paymentMethod);
    const needPay = PAYMENT_METHODS[method].kind !== 'cash';
    const modal = openModal({
      content: `
        <div class="success">
          <div class="success__icon" aria-hidden="true">✓</div>
          <h2 class="success__title">Đặt xe thành công!</h2>
          <p class="text-muted">Mã đơn của bạn</p>
          <div class="success__code">
            <strong id="success-code">${escapeHTML(code)}</strong>
            <button type="button" class="btn btn--outline btn--sm" data-copy="${escapeHTML(code)}">Sao chép</button>
          </div>
          <dl class="success__summary">
            <div><dt>Xe</dt><dd>${escapeHTML(state.bike.name)} × ${booking.quantity}</dd></div>
            <div><dt>Thời gian</dt><dd>${formatDate(booking.pickupDate)} → ${formatDate(booking.returnDate)} (${days} ngày)</dd></div>
            <div><dt>Nhận xe</dt><dd>${escapeHTML(DELIVERY_OPTIONS[booking.deliveryOption].label)}</dd></div>
            <div><dt>Thanh toán</dt><dd>${escapeHTML(PAYMENT_METHODS[method].label)}</dd></div>
            ${data.discount ? `<div><dt>Ưu đãi</dt><dd>−${formatVND(data.discount)}</dd></div>` : ''}
            <div class="success__total"><dt>Tổng tiền</dt><dd>${formatVND(data.total)}</dd></div>
          </dl>
          ${needPay ? `
            <div class="success__pay">
              <p>Đơn đang <strong>Chưa thanh toán</strong>. Bấm nút bên dưới để thanh toán (mô phỏng, không trừ tiền thật).</p>
              <button type="button" class="btn btn--primary btn--block" data-pay-now>${PAYMENT_METHODS[method].icon} Thanh toán ngay</button>
            </div>` : ''}
          <p class="text-small text-muted">${needPay
            ? 'Mã đơn đã được lưu trên thiết bị này – bạn có thể thanh toán sau, tra cứu, đổi ngày hoặc huỷ ở trang Đơn thuê.'
            : 'Tụi mình sẽ gọi xác nhận trong ít phút. Mã đơn đã được lưu trên thiết bị này – bạn có thể tra cứu, đổi ngày hoặc huỷ ở trang Đơn thuê.'}</p>
          <div class="modal__actions">
            <a class="btn btn--ghost" href="./xe.html">Thuê thêm xe</a>
            <a class="btn ${needPay ? 'btn--outline' : 'btn--primary'}" href="./don-thue.html">Xem đơn của tôi</a>
          </div>
        </div>`
    });
    bindCopyButtons(modal);   // nút sao chép mã đơn

    // "Thanh toán ngay" → mở modal thanh toán tương ứng (chuyển khoản / ví / thẻ)
    const payNow = modal.querySelector('[data-pay-now]');
    if (payNow) {
      payNow.addEventListener('click', () => openPaymentModal({
        code, total: data.total, method, phone: booking.phone
      }));
    }
  }

  /* =========================================================
     7. THANH ĐẶT XE DÍNH ĐÁY (mobile/tablet)
     ========================================================= */
  function initMobileBar() {
    els.bar.hidden = false;
    document.body.classList.add('has-sticky-cta');
    if (!('IntersectionObserver' in window)) return;
    // Ẩn thanh khi form đang hiện trên màn hình để không che nút "Xác nhận đặt xe"
    // và ẩn nút Zalo/Gọi nổi (CSS chỉ áp dụng < 1024px) – DESIGN 5.4
    const io = new IntersectionObserver((entries) => {
      const inView = entries[0].isIntersecting;
      els.bar.classList.toggle('is-hidden', inView);
      document.body.classList.toggle('booking-in-view', inView);
    }, { threshold: 0.05 });
    io.observe(els.form);
  }

  /* =========================================================
     8. TẢI DỮ LIỆU
     ========================================================= */
  let loading = false;
  async function load() {
    if (loading) return;
    if (!state.slug) { renderNotFound(); return; }
    loading = true;

    const { data, error } = await getBikeBySlug(state.slug);
    loading = false;

    if (error) {
      renderError(error.message);
      toast(error.message, 'error');
      return;
    }
    if (!data) { renderNotFound(); return; }

    state.bike = data;
    els.state.hidden = true;
    els.layout.hidden = false;
    renderBike(data);
    els.fieldset.disabled = false;
    renderPrice();
    initMobileBar();
    loadRelated(data);

    // Đến từ nút "Đặt xe" (…#dat-xe) → cuộn tới form sau khi nội dung đã có
    if (window.location.hash === '#dat-xe') {
      requestAnimationFrame(() => els.form.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  }

  function init() {
    if (!els.form) return;
    renderDeliveryOptions();
    renderPaymentOptions();
    updatePayNote();
    prefillDates();
    setQty(1);
    toggleAddress();
    bindForm();
    renderPrice();

    els.state.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="retry"]')) {
        els.state.hidden = true;
        els.layout.hidden = false;
        load();
      }
    });
    load();
  }

  init();
})();
