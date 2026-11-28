/* =========================================================
   Xe Dạo Sài Gòn – home.js (Trang chủ – index.html)
   1. Hero: link Zalo/Gọi/Chỉ đường từ config + form tìm xe → xe.html?category=&pickup=&return=
   2. Thống kê: cập nhật giá thấp nhất & số dòng xe từ DB
   3. Xe nổi bật + tab lọc loại (dùng renderBikeCard của M1)
   4. Bảng giá + phí giao xe
   6. Video YouTube (ID trong config.js)
   7. Đánh giá khách hàng (dữ liệu tĩnh)
   9. FAQ accordion (mở 1 câu thì câu khác đóng)
   ========================================================= */

(function () {
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const $ = (id) => document.getElementById(id);

  const state = {
    bikes: [],
    loaded: false,
    tab: ''        // '' = Tất cả
  };

  /* ---------- Dữ liệu tĩnh: đánh giá khách hàng (F14) ---------- */
  const REVIEWS = [
    {
      name: 'Minh Anh',
      from: 'Hà Nội, Việt Nam',
      text: 'Đặt xe tối hôm trước, sáng hôm sau đã có người giao Vision tận khách sạn. Xe mới, sạch, mũ thơm tho. Sẽ quay lại!'
    },
    {
      name: 'Daniel Carter',
      from: 'Sydney, Úc',
      text: 'Thủ tục rất nhanh, chỉ cần hộ chiếu. Tụi mình được tư vấn cung đường dạo quanh Quận 1 và Thủ Thiêm cực chất.'
    },
    {
      name: 'Yuki Tanaka',
      from: 'Osaka, Nhật Bản',
      text: 'Mình chưa có bằng lái nên thuê xe điện Evo200. Xe êm, sạc một lần đi cả ngày. Nhân viên nhắn Zalo hỗ trợ rất nhiệt tình.'
    }
  ];

  /* =========================================================
     1. HERO
     ========================================================= */
  function initContactLinks() {
    const phone = C.PHONE || '0202123456';
    const zalo = $('hero-zalo');
    const call = $('hero-call');
    const map = $('hero-map');
    if (zalo) zalo.href = `https://zalo.me/${C.ZALO || phone}`;
    if (call) call.href = `tel:${phone}`;
    if (map && C.MAP_LINK_URL) map.href = C.MAP_LINK_URL;
  }

  const form = $('search-form');
  const inPickup = $('s-pickup');
  const inReturn = $('s-return');
  const inCategory = $('s-category');

  function setFieldError(input, message) {
    const group = input.closest('.form-group');
    const err = $(`${input.id}-error`);
    group.classList.toggle('has-error', !!message);
    if (err) err.textContent = message || '';
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (err) input.setAttribute('aria-describedby', err.id);
  }

  /** Trả về true nếu hợp lệ. Ngày có thể để trống cả 2 (chỉ lọc theo loại xe). */
  function validateSearch() {
    const p = inPickup.value;
    const r = inReturn.value;
    const today = todayISO();
    let ok = true;

    let pErr = '';
    if (!p && r) pErr = 'Vui lòng chọn ngày nhận xe';
    else if (p && !isISODate(p)) pErr = 'Ngày nhận xe không hợp lệ';
    else if (p && p < today) pErr = 'Ngày nhận xe không được ở quá khứ';
    setFieldError(inPickup, pErr);
    if (pErr) ok = false;

    let rErr = '';
    if (p && !r) rErr = 'Vui lòng chọn ngày trả xe';
    else if (r && !isISODate(r)) rErr = 'Ngày trả xe không hợp lệ';
    else if (p && r && !pErr) {
      const d = diffDays(p, r);
      if (d < 1) rErr = 'Ngày trả xe phải sau ngày nhận xe';
      else if (d > 30) rErr = 'Thời gian thuê tối đa 30 ngày';
    }
    setFieldError(inReturn, rErr);
    if (rErr) ok = false;

    return ok;
  }

  let closeLastToast = null;

  function initSearchForm() {
    if (!form) return;

    // Loại xe
    inCategory.insertAdjacentHTML('beforeend',
      Object.entries(CATEGORY_LABELS)
        .map(([v, label]) => `<option value="${v}">${escapeHTML(label)}</option>`).join(''));

    // Mặc định: nhận ngày mai, trả ngày kia (thuê 1 ngày)
    const today = todayISO();
    inPickup.min = today;
    inPickup.value = addDays(today, 1);
    inReturn.min = addDays(inPickup.value, 1);
    inReturn.value = addDays(inPickup.value, 1);

    inPickup.addEventListener('change', () => {
      if (isISODate(inPickup.value)) {
        inReturn.min = addDays(inPickup.value, 1);
        // Ngày trả cũ không còn hợp lệ → tự dời thành ngày nhận + 1
        if (!inReturn.value || inReturn.value <= inPickup.value) inReturn.value = addDays(inPickup.value, 1);
      }
      validateSearch();
    });
    inReturn.addEventListener('change', validateSearch);
    // Bấm "Quay lại" từ xe.html (trình duyệt khôi phục trang từ cache) → trả nút về bình thường
    window.addEventListener('pageshow', () => setButtonLoading(form.querySelector('[type="submit"]'), false));
    inPickup.addEventListener('blur', validateSearch);
    inReturn.addEventListener('blur', validateSearch);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateSearch()) {
        if (closeLastToast) closeLastToast();   // không chồng nhiều toast giống nhau
        closeLastToast = toast('Bạn kiểm tra lại ngày thuê giúp tụi mình nhé.', 'error');
        const firstErr = form.querySelector('.has-error .form-control');
        if (firstErr) firstErr.focus();
        return;
      }
      // Phản hồi ngay khi chuyển trang (mạng chậm vẫn thấy nút đang xử lý)
      setButtonLoading(form.querySelector('[type="submit"]'), true, 'Đang tìm xe…');
      window.location.href = buildUrl('./xe.html', {
        category: inCategory.value,
        pickup: inPickup.value,
        return: inReturn.value
      });
    });
  }

  /* =========================================================
     3. XE NỔI BẬT + TAB
     ========================================================= */
  const tabsEl = $('featured-tabs');
  const gridEl = $('featured-grid');
  const moreEl = $('featured-more');

  function renderTabs() {
    const tabs = [['', 'Tất cả'], ...Object.entries(CATEGORY_LABELS)];
    tabsEl.innerHTML = tabs.map(([value, label]) => {
      const active = state.tab === value;
      return `<button type="button" class="tab${active ? ' is-active' : ''}" role="tab"
                aria-selected="${active}" data-category="${value}">${escapeHTML(label)}</button>`;
    }).join('');
  }

  function renderFeatured() {
    gridEl.setAttribute('aria-busy', 'false');
    moreEl.href = buildUrl('./xe.html', { category: state.tab });

    const list = state.bikes.filter((b) => b.featured && (!state.tab || b.category === state.tab));

    if (!list.length) {
      const label = CATEGORY_LABELS[state.tab] || '';
      gridEl.innerHTML = `
        <div class="state">
          <div class="state__icon" aria-hidden="true">🛵</div>
          <p class="state__title">Chưa có xe nổi bật${label ? ' loại ' + escapeHTML(label.toLowerCase()) : ''}</p>
          <a class="btn btn--primary" href="${buildUrl('./xe.html', { category: state.tab })}">Xem tất cả xe${label ? ' ' + escapeHTML(label.toLowerCase()) : ''}</a>
        </div>`;
      return;
    }
    gridEl.innerHTML = list.map((b) => renderBikeCard(b)).join('');
  }

  function initTabs() {
    renderTabs();
    tabsEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.tab');
      if (!btn || btn.dataset.category === state.tab) return;
      state.tab = btn.dataset.category;
      renderTabs();
      if (state.loaded) renderFeatured();
    });
  }

  /* =========================================================
     2 + 4. THỐNG KÊ & BẢNG GIÁ
     ========================================================= */
  function renderStats() {
    if (!state.bikes.length) return;
    const min = Math.min(...state.bikes.map((b) => b.price_per_day));
    $('stat-min-price').textContent = `Từ ${formatVND(min)}`;
    $('stat-bike-count').textContent = `${state.bikes.length}+ dòng xe`;
  }

  function renderPricing() {
    const body = $('pricing-body');
    if (!state.bikes.length) {
      body.innerHTML = '<tr><td colspan="4" class="text-center text-muted">Chưa có xe nào đang cho thuê.</td></tr>';
      return;
    }
    const rows = [...state.bikes].sort((a, b) => a.price_per_day - b.price_per_day || a.name.localeCompare(b.name, 'vi'));
    body.innerHTML = rows.map((b) => `
      <tr>
        <td><a href="${buildUrl('./xe-chi-tiet.html', { slug: b.slug })}">${escapeHTML(b.name)}</a></td>
        <td>${escapeHTML(CATEGORY_LABELS[b.category] || b.category || '')}</td>
        <td><span class="price">${formatVND(b.price_per_day)}</span></td>
        <td>${escapeHTML(b.suitable_for || '')}</td>
      </tr>`).join('');
  }

  function renderDeliveryFees() {
    const el = $('delivery-list');
    if (!el) return;
    const short = { store: 'Nhận tại tiệm', center: 'Giao nội thành (≤ 5km)', airport: 'Giao sân bay Tân Sơn Nhất' };
    el.innerHTML = Object.entries(DELIVERY_OPTIONS).map(([key, opt]) => `
      <li><span>${escapeHTML(short[key] || opt.label)}</span><strong>${opt.fee ? formatVND(opt.fee) : 'Miễn phí'}</strong></li>`).join('');
  }

  /* =========================================================
     TẢI DỮ LIỆU (1 lần, dùng cho cả Xe nổi bật, Bảng giá, Thống kê)
     ========================================================= */
  let loading = false;
  async function loadBikes() {
    if (loading) return;
    loading = true;
    gridEl.setAttribute('aria-busy', 'true');
    gridEl.innerHTML = renderSkeletonCards(4);

    const { data, error } = await getBikes();
    loading = false;

    if (error) {
      state.loaded = false;
      gridEl.setAttribute('aria-busy', 'false');
      gridEl.innerHTML = `
        <div class="state" role="alert">
          <div class="state__icon" aria-hidden="true">⚠️</div>
          <p class="state__title">Không tải được dữ liệu, vui lòng thử lại</p>
          <p class="text-small">${escapeHTML(error.message)}</p>
          <button type="button" class="btn btn--primary" data-action="retry">Thử lại</button>
        </div>`;
      $('pricing-body').innerHTML = '<tr><td colspan="4" class="text-center text-muted">Không tải được bảng giá.</td></tr>';
      toast(error.message, 'error');
      return;
    }

    state.bikes = Array.isArray(data) ? data : [];
    state.loaded = true;
    renderFeatured();
    renderPricing();
    renderStats();
  }

  /* =========================================================
     6. VIDEO YOUTUBE
     ========================================================= */
  function renderVideo() {
    const frame = $('video-frame');
    if (!frame) return;
    const id = String(C.YOUTUBE_VIDEO_ID || '').trim();

    if (!/^[\w-]{11}$/.test(id)) {
      frame.innerHTML = `
        <div class="state">
          <div class="state__icon" aria-hidden="true">🎬</div>
          <p class="state__title">Video đang được cập nhật</p>
        </div>`;
      return;
    }
    frame.innerHTML = `
      <iframe src="https://www.youtube.com/embed/${id}?rel=0"
        title="Video giới thiệu Sài Gòn trên hai bánh"
        loading="lazy"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        referrerpolicy="strict-origin-when-cross-origin"
        allowfullscreen></iframe>`;
  }

  /* =========================================================
     7. ĐÁNH GIÁ
     ========================================================= */
  function renderReviews() {
    const el = $('review-grid');
    if (!el) return;
    el.innerHTML = REVIEWS.map((r) => `
      <article class="card review-card">
        <div class="review-card__head">
          <span class="avatar" aria-hidden="true">${escapeHTML(r.name.trim().charAt(0).toUpperCase())}</span>
          <div>
            <p class="review-card__name">${escapeHTML(r.name)}</p>
            <p class="review-card__from">${escapeHTML(r.from)}</p>
          </div>
        </div>
        <div class="stars" role="img" aria-label="Đánh giá 5 trên 5 sao">★★★★★</div>
        <p class="review-card__text">“${escapeHTML(r.text)}”</p>
      </article>`).join('');
  }

  /* =========================================================
     9. FAQ ACCORDION
     ========================================================= */
  function initFaq() {
    const list = $('faq-list');
    if (!list) return;

    const setOpen = (item, open) => {
      const btn = item.querySelector('.accordion__btn');
      const panel = item.querySelector('.accordion__panel');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
      panel.style.maxHeight = open ? panel.scrollHeight + 'px' : '0px';
    };

    list.addEventListener('click', (e) => {
      const btn = e.target.closest('.accordion__btn');
      if (!btn) return;
      const item = btn.closest('.accordion__item');
      const willOpen = !item.classList.contains('is-open');
      list.querySelectorAll('.accordion__item.is-open').forEach((it) => setOpen(it, false));
      if (willOpen) setOpen(item, true);
    });

    // Giữ đúng chiều cao câu đang mở khi xoay màn hình / đổi cỡ cửa sổ
    window.addEventListener('resize', debounce(() => {
      const open = list.querySelector('.accordion__item.is-open .accordion__panel');
      if (open) open.style.maxHeight = open.scrollHeight + 'px';
    }, 150));
  }

  /* ---------- Khởi chạy ---------- */
  function init() {
    initContactLinks();
    initSearchForm();
    renderDeliveryFees();
    initTabs();
    renderVideo();
    renderReviews();
    initFaq();

    gridEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-action="retry"]')) loadBikes();
    });
    loadBikes();
  }

  if (gridEl) init();
})();
