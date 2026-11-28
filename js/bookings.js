/* =========================================================
   Xe Dạo Sài Gòn – bookings.js (Trang Đơn thuê – don-thue.html)
   - Tự tải các đơn đã đặt trên máy (localStorage xds_my_bookings) qua RPC get_my_bookings
   - Tra cứu bằng SĐT + mã đơn (SELECT – get_my_bookings)
   - Đổi ngày thuê, xem trước tiền mới bằng calcPrice (UPDATE – update_booking_dates)
   - Huỷ đơn có hộp xác nhận (DELETE – cancel_booking)
   - Đơn đã qua ngày nhận (pickup_date < hôm nay, khớp DB): ẩn nút, hiện hotline
   ========================================================= */

(function () {
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const $ = (id) => document.getElementById(id);

  const els = {
    form: $('lookup-form'),
    phone: $('lk-phone'),
    code: $('lk-code'),
    submit: $('lk-submit'),
    list: $('booking-list'),
    count: $('my-count')
  };

  /** Danh sách đơn đang hiển thị (dữ liệu từ get_my_bookings) */
  let orders = [];

  const CODE_RE = /^XD\d{6}-[A-Z0-9]{4}$/;
  const normalizePhone = (v) => String(v || '').replace(/[\s.\-()]/g, '');
  const normalizeCode = (v) => String(v || '').trim().toUpperCase();
  const findOrder = (code) => orders.find((o) => o.booking_code === code);
  const isLocked = (o) => String(o.pickup_date) < todayISO();   // DB: pickup_date < hôm nay → khoá
  const isPaid = (o) => o.payment_status === 'paid';             // DB: đã thanh toán → không đổi/huỷ trên web
  const payMethod = (o) => paymentMethodOf(o.payment_method);
  const needsPayment = (o) => PAYMENT_METHODS[payMethod(o)].kind !== 'cash' && !isPaid(o);   // mọi phương thức trừ tiền mặt

  /* =========================================================
     1. RENDER
     ========================================================= */
  function orderCardHTML(o) {
    const code = escapeHTML(o.booking_code);
    const statusChip = o.status === 'confirmed'
      ? '<span class="chip chip--confirmed">Đã xác nhận</span>'
      : '<span class="chip chip--pending">Chờ xác nhận</span>';
    const delivery = DELIVERY_OPTIONS[o.delivery_option];
    const deliveryText = (delivery ? delivery.label : o.delivery_option) +
      (o.delivery_address ? ` – ${o.delivery_address}` : '');
    const tel = C.PHONE || '0202123456';
    const hotline = `<a href="tel:${escapeHTML(tel)}">${escapeHTML(C.PHONE_DISPLAY || tel)}</a>`;
    const paid = isPaid(o);
    const payChip = paid
      ? '<span class="chip chip--confirmed">Đã thanh toán</span>'
      : '<span class="chip chip--pending">Chưa thanh toán</span>';
    const payBtn = needsPayment(o)
      ? `<button type="button" class="btn btn--primary btn--sm" data-action="pay" data-code="${code}">💳 Thanh toán</button>`
      : '';

    let actions;
    if (paid) {
      actions = `<p class="order-card__locked order-card__locked--paid">Đơn đã thanh toán – gọi hotline ${hotline} để thay đổi.</p>`;
    } else if (isLocked(o)) {
      actions = `${payBtn}<p class="order-card__locked">Đơn đã qua ngày nhận xe. Liên hệ hotline ${hotline} để thay đổi.</p>`;
    } else {
      actions = `${payBtn}
         <button type="button" class="btn btn--outline btn--sm" data-action="reschedule" data-code="${code}">📅 Đổi ngày</button>
         <button type="button" class="btn btn--danger btn--sm" data-action="cancel" data-code="${code}">Huỷ đơn</button>`;
    }

    return `
      <article class="order-card" data-code="${code}">
        <div class="order-card__media">
          <img src="${escapeHTML(resolveImage(o.motorbike_image))}" alt="Xe ${escapeHTML(o.motorbike_name)}"
               width="240" height="240" loading="lazy" onerror="imgFallback(this)">
        </div>
        <div class="order-card__body">
          <div class="order-card__head">
            <h3 class="order-card__name">${escapeHTML(o.motorbike_name)}</h3>
            <div class="order-card__chips">${statusChip}${payChip}</div>
          </div>
          <p class="order-card__code">Mã đơn: <strong>${code}</strong></p>
          <dl class="order-card__details">
            <div class="order-card__time"><dt>Thời gian</dt><dd>${formatDate(o.pickup_date)} → ${formatDate(o.return_date)} (${escapeHTML(o.days)} ngày)</dd></div>
            <div><dt>Số xe</dt><dd>${escapeHTML(o.quantity)} xe</dd></div>
            <div><dt>Nhận xe</dt><dd>${escapeHTML(deliveryText)}</dd></div>
            <div><dt>Thanh toán</dt><dd>${escapeHTML(PAYMENT_METHODS[payMethod(o)].label)}</dd></div>
            <div><dt>Người đặt</dt><dd>${escapeHTML(o.customer_name)} · ${escapeHTML(maskPhone(o.phone))}</dd></div>
            <div class="order-card__total"><dt>Tổng tiền</dt><dd>${formatVND(o.total)}</dd></div>
            ${o.discount ? `<div><dt>Đã giảm</dt><dd>${formatVND(o.discount)}</dd></div>` : ''}
          </dl>
          <div class="order-card__actions">${actions}</div>
        </div>
      </article>`;
  }

  function renderList() {
    els.list.setAttribute('aria-busy', 'false');
    els.count.textContent = orders.length ? `${orders.length} đơn` : '';

    if (!orders.length) {
      els.list.innerHTML = `
        <div class="card state">
          <div class="state__icon" aria-hidden="true">🧾</div>
          <p class="state__title">Bạn chưa có đơn thuê nào</p>
          <p>Đã đặt trên máy khác? Tra cứu bằng số điện thoại và mã đơn ở ô phía trên nhé.</p>
          <a class="btn btn--primary" href="./xe.html">Thuê xe ngay</a>
        </div>`;
      return;
    }
    els.list.innerHTML = orders.map(orderCardHTML).join('');
  }

  function renderSkeleton(n) {
    els.list.setAttribute('aria-busy', 'true');
    els.list.innerHTML = Array.from({ length: n }, () => `
      <div class="order-skeleton" aria-hidden="true">
        <div class="skeleton skeleton--img"></div>
        <div>
          <div class="skeleton skeleton--line" style="width:50%"></div>
          <div class="skeleton skeleton--line" style="width:35%"></div>
          <div class="skeleton skeleton--line"></div>
          <div class="skeleton skeleton--line" style="width:70%"></div>
        </div>
      </div>`).join('');
  }

  function renderError(message) {
    els.list.setAttribute('aria-busy', 'false');
    els.list.innerHTML = `
      <div class="card state" role="alert">
        <div class="state__icon" aria-hidden="true">⚠️</div>
        <p class="state__title">Không tải được dữ liệu, vui lòng thử lại</p>
        <p class="text-small">${escapeHTML(message || '')}</p>
        <button type="button" class="btn btn--primary" data-action="retry">Thử lại</button>
      </div>`;
  }

  function highlight(code) {
    const card = els.list.querySelector(`.order-card[data-code="${CSS.escape(code)}"]`);
    if (!card) return;
    card.classList.add('is-highlight');
    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => card.classList.remove('is-highlight'), 2500);
  }

  /* =========================================================
     2. TẢI ĐƠN ĐÃ LƯU TRÊN MÁY
     ========================================================= */
  let loading = false;
  async function loadSaved() {
    if (loading) return;
    const saved = getSavedBookings();
    if (!saved.length) { orders = []; renderList(); return; }

    loading = true;
    renderSkeleton(Math.min(saved.length, 3));
    const results = await Promise.all(saved.map((s) => getMyBookings(s.phone, s.code)));
    loading = false;

    const failed = results.filter((r) => r.error);
    if (failed.length === results.length) {
      renderError(failed[0].error.message);
      toast(failed[0].error.message, 'error');
      return;
    }

    orders = [];
    results.forEach((r, i) => {
      if (r.error) return;                       // lỗi tạm thời: giữ trong máy, lần sau tải lại
      if (r.data.length) orders.push(r.data[0]);
      else removeSavedBooking(saved[i].code);    // đơn không còn (đã huỷ / admin xoá) → bỏ khỏi máy
    });
    renderList();
    if (failed.length) toast('Một số đơn chưa tải được, bạn tải lại trang sau nhé.', 'info');
  }

  /* =========================================================
     3. TRA CỨU (SELECT)
     ========================================================= */
  const lookupValidators = {
    'lk-phone': () => {
      const v = normalizePhone(els.phone.value);
      if (!v) return 'Vui lòng nhập số điện thoại';
      return isValidPhone(v) ? '' : 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0';
    },
    'lk-code': () => {
      const v = normalizeCode(els.code.value);
      if (!v) return 'Vui lòng nhập mã đơn';
      return CODE_RE.test(v) ? '' : 'Mã đơn có dạng XD261128-A1B2';
    }
  };
  const touched = new Set();

  function validateLookupField(id) {
    const msg = lookupValidators[id]();
    setFieldError($(id), touched.has(id) ? msg : '');
    return !msg;
  }

  let closeLookupToast = null;

  async function onLookup(e) {
    e.preventDefault();
    if (els.submit.classList.contains('is-loading')) return;

    Object.keys(lookupValidators).forEach((id) => touched.add(id));
    const okPhone = validateLookupField('lk-phone');
    const okCode = validateLookupField('lk-code');
    if (!okPhone || !okCode) {
      if (closeLookupToast) closeLookupToast();   // không chồng nhiều toast giống nhau
      closeLookupToast = toast('Bạn kiểm tra lại số điện thoại và mã đơn giúp tụi mình nhé.', 'error');
      (okPhone ? els.code : els.phone).focus();
      return;
    }

    const phone = normalizePhone(els.phone.value);
    const code = normalizeCode(els.code.value);

    await withLoading(els.submit, async () => {
      const { data, error } = await getMyBookings(phone, code);
      if (error) { toast(error.message, 'error'); return; }
      if (!data.length) {
        setFieldError(els.code, 'Không tìm thấy đơn với số điện thoại và mã đơn này');
        toast('Không tìm thấy đơn thuê, bạn kiểm tra lại mã đơn và số điện thoại nhé.', 'error');
        return;
      }
      const order = data[0];
      saveBooking(order.booking_code, phone);
      orders = [order, ...orders.filter((o) => o.booking_code !== order.booking_code)];
      renderList();
      highlight(order.booking_code);
      toast(`Đã tìm thấy đơn ${order.booking_code}.`, 'success');
      els.code.value = '';
      touched.delete('lk-code');
    }, 'Đang tìm…');
  }

  /* =========================================================
     4. ĐỔI NGÀY (UPDATE)
     ========================================================= */
  function openReschedule(code) {
    const o = findOrder(code);
    if (!o) return;
    if (isPaid(o)) { toast('Đơn đã thanh toán, vui lòng gọi hotline để đổi ngày.', 'error'); return; }
    if (isLocked(o)) { toast('Đơn đã qua ngày nhận xe, vui lòng gọi hotline để được hỗ trợ.', 'error'); return; }

    const today = todayISO();
    const modal = openModal({
      title: 'Đổi ngày thuê',
      content: `
        <form class="reschedule" id="rs-form" novalidate>
          <p class="reschedule__info">Đơn <strong>${escapeHTML(o.booking_code)}</strong> · ${escapeHTML(o.motorbike_name)} × ${escapeHTML(o.quantity)}</p>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="rs-pickup">Ngày nhận mới<span class="req">*</span></label>
              <input type="date" id="rs-pickup" class="form-control" min="${today}" value="${escapeHTML(o.pickup_date)}">
              <span class="form-error" id="rs-pickup-error"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="rs-return">Ngày trả mới<span class="req">*</span></label>
              <input type="date" id="rs-return" class="form-control" value="${escapeHTML(o.return_date)}">
              <span class="form-error" id="rs-return-error"></span>
            </div>
          </div>
          <div class="price-box" id="rs-preview" aria-live="polite"></div>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" data-modal-close>Đóng</button>
            <button type="submit" class="btn btn--primary" id="rs-save">Lưu thay đổi</button>
          </div>
        </form>`
    });

    const inP = modal.querySelector('#rs-pickup');
    const inR = modal.querySelector('#rs-return');
    const preview = modal.querySelector('#rs-preview');
    const save = modal.querySelector('#rs-save');

    const syncReturnLimits = () => {
      if (isISODate(inP.value)) {
        inR.min = addDays(inP.value, 1);
        inR.max = addDays(inP.value, 30);
      }
    };

    const validate = () => {
      const p = inP.value;
      const r = inR.value;
      let pErr = '';
      if (!p) pErr = 'Vui lòng chọn ngày nhận xe';
      else if (!isISODate(p)) pErr = 'Ngày nhận xe không hợp lệ';
      else if (p < todayISO()) pErr = 'Ngày nhận xe không được ở quá khứ';

      let rErr = '';
      if (!r) rErr = 'Vui lòng chọn ngày trả xe';
      else if (!isISODate(r)) rErr = 'Ngày trả xe không hợp lệ';
      else if (!pErr) {
        const d = diffDays(p, r);
        if (d < 1) rErr = 'Ngày trả xe phải sau ngày nhận xe';
        else if (d > 30) rErr = 'Thời gian thuê tối đa 30 ngày';
      }
      setFieldError(inP, pErr);
      setFieldError(inR, rErr);
      return !pErr && !rErr;
    };

    const update = () => {
      const valid = validate();
      const unchanged = inP.value === o.pickup_date && inR.value === o.return_date;
      save.disabled = !valid || unchanged;

      if (!valid) {
        preview.innerHTML = '<p class="price-box__empty">Chọn ngày hợp lệ để xem tiền mới.</p>';
        return;
      }
      const days = diffDays(inP.value, inR.value);
      const pv = calcPrice(o.price_per_day, days, o.quantity, o.delivery_option);
      const diff = pv.total - o.total;
      let discountLabel = 'Ưu đãi';
      if (pv.rate === 0.15) discountLabel = 'Ưu đãi thuê từ 3 xe (−15%)';
      else if (pv.rate === 0.10) discountLabel = 'Ưu đãi thuê từ 7 ngày (−10%)';

      preview.innerHTML = `
        <div class="price-box__row">
          <span>${formatVND(o.price_per_day)} × ${days} ngày × ${o.quantity} xe</span>
          <span>${formatVND(pv.subtotal)}</span>
        </div>
        <div class="price-box__row${pv.discount ? ' price-box__row--discount' : ''}">
          <span>${discountLabel}</span><span>${pv.discount ? '−' + formatVND(pv.discount) : '0đ'}</span>
        </div>
        <div class="price-box__row"><span>Phí giao xe</span><span>${pv.deliveryFee ? formatVND(pv.deliveryFee) : 'Miễn phí'}</span></div>
        <div class="price-box__row price-box__row--total">
          <span>Tổng mới</span>
          <strong id="rs-total">${formatVND(pv.total)}</strong>
        </div>
        <div class="reschedule__compare"><span>Tổng hiện tại</span><span class="reschedule__old">${formatVND(o.total)}</span></div>
        <p class="reschedule__diff" id="rs-diff">${unchanged ? 'Bạn chưa thay đổi ngày.' :
          diff > 0 ? `Tăng thêm ${formatVND(diff)}` : diff < 0 ? `Giảm ${formatVND(-diff)}` : 'Tổng tiền không đổi'}</p>`;
    };

    inP.addEventListener('change', () => {
      syncReturnLimits();
      // Ngày trả cũ không còn hợp lệ → tự dời thành ngày nhận + số ngày cũ (tối đa 30)
      if (isISODate(inP.value) && (!isISODate(inR.value) || inR.value <= inP.value)) {
        inR.value = addDays(inP.value, Math.min(Number(o.days) || 1, 30));
      }
      update();
    });
    inR.addEventListener('change', update);
    inP.addEventListener('input', update);
    inR.addEventListener('input', update);
    syncReturnLimits();
    update();

    modal.querySelector('#rs-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (save.classList.contains('is-loading') || !validate()) return;
      const p = inP.value;
      const r = inR.value;

      await withLoading(save, async () => {
        const { data, error } = await updateBookingDates(o.booking_code, o.phone, p, r);
        if (error) { toast(error.message, 'error'); return; }
        Object.assign(o, {
          pickup_date: p,
          return_date: r,
          days: data.days,
          subtotal: data.subtotal,
          discount: data.discount,
          delivery_fee: data.delivery_fee,
          total: data.total
        });
        closeModal();
        renderList();
        highlight(o.booking_code);
        toast(`Đã đổi ngày đơn ${o.booking_code}. Tổng tiền mới: ${formatVND(data.total)}.`, 'success');
      });
    });
  }

  /* =========================================================
     5. HUỶ ĐƠN (DELETE)
     ========================================================= */
  function openCancel(code) {
    const o = findOrder(code);
    if (!o) return;
    if (isPaid(o)) { toast('Đơn đã thanh toán, vui lòng gọi hotline để huỷ và hoàn tiền.', 'error'); return; }
    if (isLocked(o)) { toast('Đơn đã qua ngày nhận xe, không thể huỷ trên web.', 'error'); return; }

    const modal = openModal({
      title: 'Huỷ đơn thuê',
      content: `
        <p>Bạn chắc chắn muốn huỷ đơn <strong>${escapeHTML(o.booking_code)}</strong>? Thao tác không thể hoàn tác.</p>
        <div class="modal__actions">
          <button type="button" class="btn btn--ghost" data-modal-close>Giữ đơn</button>
          <button type="button" class="btn btn--danger" id="cc-confirm">Đồng ý huỷ</button>
        </div>`
    });

    const confirmBtn = modal.querySelector('#cc-confirm');
    confirmBtn.addEventListener('click', async () => {
      await withLoading(confirmBtn, async () => {
        const { error } = await cancelBooking(o.booking_code, o.phone);
        if (error) { toast(error.message, 'error'); return; }
        closeModal();
        removeSavedBooking(o.booking_code);
        const card = els.list.querySelector(`.order-card[data-code="${CSS.escape(o.booking_code)}"]`);
        const finish = () => {
          orders = orders.filter((x) => x.booking_code !== o.booking_code);
          renderList();
        };
        if (card) { card.classList.add('is-removing'); setTimeout(finish, 300); } else finish();
        toast(`Đã huỷ đơn ${o.booking_code}.`, 'success');
      }, 'Đang huỷ…');
    });
  }

  /* =========================================================
     6. KHỞI CHẠY
     ========================================================= */
  function init() {
    if (!els.list) return;

    Object.keys(lookupValidators).forEach((id) => {
      $(id).addEventListener('blur', () => { touched.add(id); validateLookupField(id); });
      $(id).addEventListener('input', () => { if (touched.has(id)) validateLookupField(id); });
    });
    els.form.addEventListener('submit', onLookup);

    els.list.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, code } = btn.dataset;
      if (action === 'pay') {
        const o = findOrder(code);
        if (!o || !needsPayment(o)) return;
        openPaymentModal({
          code: o.booking_code,
          total: o.total,
          method: payMethod(o),
          phone: o.phone,
          onPaid: () => {            // ví / thẻ giả lập thành công → cập nhật thẻ đơn ngay
            o.payment_status = 'paid';
            renderList();
            highlight(o.booking_code);
          }
        });
      } else if (action === 'reschedule') openReschedule(code);
      else if (action === 'cancel') openCancel(code);
      else if (action === 'retry') loadSaved();
    });

    loadSaved();
  }

  init();
})();
