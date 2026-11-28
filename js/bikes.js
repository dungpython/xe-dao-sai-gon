/* =========================================================
   Xe Dạo Sài Gòn – bikes.js (Trang Danh sách xe – xe.html)
   - Tải xe từ Supabase (getBikes trong api.js), chỉ tải 1 lần rồi lọc tại trình duyệt
   - Lọc: tên, loại xe, hãng, chỉ xe không cần bằng · Sắp xếp: nổi bật / giá
   - Đọc & ghi tham số URL: category, q, brand, nolicense, sort, pickup, return
   - Trạng thái: skeleton khi tải, trống, lỗi kết nối (có nút Thử lại)
   ========================================================= */

(function () {
  const SORTS = ['featured', 'price-asc', 'price-desc'];

  const state = {
    bikes: [],          // dữ liệu gốc từ DB (đã theo thứ tự nổi bật)
    loaded: false,
    q: '',
    category: '',       // '' = tất cả
    brands: new Set(),
    noLicense: false,
    sort: 'featured',
    pickup: '',         // 'yyyy-mm-dd' hợp lệ hoặc ''
    ret: ''
  };

  const $ = (id) => document.getElementById(id);
  const els = {
    grid: $('bike-grid'),
    count: $('result-count'),
    search: $('f-search'),
    category: $('f-category'),
    brand: $('f-brand'),
    noLicense: $('f-nolicense'),
    sort: $('f-sort'),
    reset: $('f-reset'),
    panel: $('filter-panel'),
    overlay: $('filter-overlay'),
    open: $('filter-open'),
    close: $('filter-close'),
    apply: $('f-apply'),
    applyCount: $('apply-count'),
    badge: $('filter-badge'),
    notice: $('date-notice')
  };

  /* ---------- 1. Đọc tham số URL ---------- */
  function readParams() {
    const p = new URLSearchParams(window.location.search);

    const cat = p.get('category') || '';
    state.category = CATEGORY_LABELS[cat] ? cat : '';

    state.q = (p.get('q') || '').trim().slice(0, 50);

    state.brands = new Set(
      (p.get('brand') || '').split(',').map((s) => s.trim()).filter(Boolean)
    );

    state.noLicense = p.get('nolicense') === '1';

    const sort = p.get('sort') || 'featured';
    state.sort = SORTS.includes(sort) ? sort : 'featured';

    readDates(p.get('pickup'), p.get('return'));
  }

  /** Ngày nhận ≥ hôm nay; ngày trả > ngày nhận, tối đa 30 ngày. Sai thì bỏ qua + báo nhẹ. */
  function readDates(pickup, ret) {
    state.pickup = '';
    state.ret = '';
    if (!pickup && !ret) return;

    const okPickup = isISODate(pickup) && pickup >= todayISO();
    if (!okPickup) {
      toast('Ngày nhận xe không hợp lệ, bạn chọn lại ở bước đặt xe nhé.', 'info');
      return;
    }
    state.pickup = pickup;

    if (ret) {
      const d = isISODate(ret) ? diffDays(pickup, ret) : 0;
      if (d >= 1 && d <= 30) state.ret = ret;
      else toast('Ngày trả xe phải sau ngày nhận và thuê tối đa 30 ngày.', 'info');
    }
  }

  /* ---------- 2. Ghi trạng thái lên URL (để chia sẻ / F5 vẫn giữ bộ lọc) ---------- */
  function syncUrl() {
    const url = buildUrl('xe.html', {
      category: state.category,
      q: state.q,
      brand: [...state.brands].join(','),
      nolicense: state.noLicense ? '1' : '',
      sort: state.sort === 'featured' ? '' : state.sort,
      pickup: state.pickup,
      return: state.ret
    });
    try { history.replaceState(null, '', url); } catch (e) { /* bỏ qua */ }
  }

  /* ---------- 3. Lọc + sắp xếp (hàm thuần, không đụng DOM) ---------- */
  function filterBikes(list, f) {
    const q = normalizeText(f.q);
    const result = list.filter((b) => {
      if (f.category && b.category !== f.category) return false;
      if (f.brands.size && !f.brands.has(b.brand)) return false;
      if (f.noLicense && b.license_required !== false) return false;
      if (q) {
        const hay = normalizeText(`${b.name} ${b.brand} ${CATEGORY_LABELS[b.category] || ''}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (f.sort === 'price-asc') result.sort((a, b) => a.price_per_day - b.price_per_day);
    else if (f.sort === 'price-desc') result.sort((a, b) => b.price_per_day - a.price_per_day);
    // 'featured': giữ thứ tự từ DB (nổi bật trước, rồi giá tăng dần)
    return result;
  }

  function activeFilterCount() {
    return (state.q ? 1 : 0) + (state.category ? 1 : 0) + state.brands.size + (state.noLicense ? 1 : 0);
  }

  /* ---------- 4. Render bộ lọc ---------- */
  function renderCategoryOptions() {
    const options = [['', 'Tất cả'], ...Object.entries(CATEGORY_LABELS)];
    els.category.innerHTML = options.map(([value, label]) => `
      <label class="check">
        <input type="radio" name="category" value="${value}" ${state.category === value ? 'checked' : ''}>
        <span>${escapeHTML(label)}</span>
      </label>`).join('');
  }

  function renderBrandOptions() {
    const brands = [...new Set(state.bikes.map((b) => b.brand).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'));
    // Bỏ hãng trong URL không tồn tại trong dữ liệu
    state.brands = new Set([...state.brands].filter((b) => brands.includes(b)));

    if (!brands.length) {
      els.brand.innerHTML = '<span class="filter-loading">Chưa có dữ liệu hãng xe</span>';
      return;
    }
    els.brand.innerHTML = brands.map((brand) => {
      const n = state.bikes.filter((b) => b.brand === brand).length;
      return `
        <label class="check">
          <input type="checkbox" name="brand" value="${escapeHTML(brand)}" ${state.brands.has(brand) ? 'checked' : ''}>
          <span>${escapeHTML(brand)} <span class="text-muted">(${n})</span></span>
        </label>`;
    }).join('');
  }

  /** Đồng bộ các ô nhập với state (sau khi đọc URL hoặc Xoá bộ lọc) */
  function syncControls() {
    els.search.value = state.q;
    els.noLicense.checked = state.noLicense;
    els.sort.value = state.sort;
    els.category.querySelectorAll('input[name="category"]').forEach((r) => { r.checked = r.value === state.category; });
    els.brand.querySelectorAll('input[name="brand"]').forEach((c) => { c.checked = state.brands.has(c.value); });
  }

  function renderDateNotice() {
    if (!state.pickup) { els.notice.hidden = true; return; }
    const text = state.ret
      ? `Ngày thuê bạn chọn: <strong>${formatDate(state.pickup)} → ${formatDate(state.ret)}</strong> (${diffDays(state.pickup, state.ret)} ngày)`
      : `Ngày nhận xe bạn chọn: <strong>${formatDate(state.pickup)}</strong>`;
    els.notice.innerHTML = `<span>📅 ${text}. Tụi mình sẽ điền sẵn ngày khi bạn đặt xe.</span>
      <button type="button" class="notice__clear" id="date-clear">Bỏ chọn ngày</button>`;
    els.notice.hidden = false;
  }

  /* ---------- 5. Render kết quả ---------- */
  function renderLoading() {
    els.grid.setAttribute('aria-busy', 'true');
    els.grid.innerHTML = renderSkeletonCards(6);
    els.count.textContent = 'Đang tải danh sách xe…';
    els.applyCount.textContent = '…';
  }

  function renderError(message) {
    els.grid.setAttribute('aria-busy', 'false');
    els.count.textContent = 'Không tải được dữ liệu';
    els.applyCount.textContent = '0';
    els.grid.innerHTML = `
      <div class="state" role="alert">
        <div class="state__icon" aria-hidden="true">⚠️</div>
        <p class="state__title">Không tải được dữ liệu, vui lòng thử lại</p>
        <p class="text-small">${escapeHTML(message || '')}</p>
        <button type="button" class="btn btn--primary" data-action="retry">Thử lại</button>
      </div>`;
  }

  function renderResults() {
    const list = filterBikes(state.bikes, state);
    const n = list.length;

    els.grid.setAttribute('aria-busy', 'false');
    els.count.innerHTML = `Tìm thấy <strong>${n}</strong> xe`;
    els.applyCount.textContent = n;

    const active = activeFilterCount();
    els.badge.textContent = active;
    els.badge.hidden = active === 0;

    if (!n) {
      els.grid.innerHTML = `
        <div class="state">
          <div class="state__icon" aria-hidden="true">🛵</div>
          <p class="state__title">Không tìm thấy xe phù hợp</p>
          <p>Bạn thử bỏ bớt điều kiện lọc hoặc tìm bằng tên khác nhé.</p>
          <button type="button" class="btn btn--primary" data-action="reset">Xoá bộ lọc</button>
        </div>`;
      return;
    }

    const opts = { pickup: state.pickup, return: state.ret };
    els.grid.innerHTML = list.map((b) => renderBikeCard(b, opts)).join('');
  }

  /** Gọi sau mỗi thay đổi bộ lọc */
  function update() {
    syncUrl();
    if (state.loaded) renderResults();
  }

  /* ---------- 6. Tải dữ liệu ---------- */
  let loading = false;
  async function load() {
    if (loading) return;
    loading = true;
    renderLoading();

    const { data, error } = await getBikes();
    loading = false;

    if (error) {
      state.loaded = false;
      renderError(error.message);
      toast(error.message, 'error');
      return;
    }

    state.bikes = Array.isArray(data) ? data : [];
    state.loaded = true;
    renderBrandOptions();
    syncControls();
    syncUrl();
    renderResults();
  }

  function resetFilters() {
    state.q = '';
    state.category = '';
    state.brands.clear();
    state.noLicense = false;
    state.sort = 'featured';
    syncControls();
    update();
  }

  /* ---------- 7. Ngăn kéo bộ lọc (mobile/tablet) ---------- */
  function openPanel() {
    els.panel.classList.add('is-open');
    els.overlay.classList.add('is-open');
    els.open.setAttribute('aria-expanded', 'true');
    document.body.classList.add('no-scroll');
    els.close.focus();
  }

  function closePanel() {
    if (!els.panel.classList.contains('is-open')) return;
    els.panel.classList.remove('is-open');
    els.overlay.classList.remove('is-open');
    els.open.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('no-scroll');
    els.open.focus();
  }

  /* ---------- 8. Gắn sự kiện ---------- */
  function bindEvents() {
    els.search.addEventListener('input', debounce(() => {
      state.q = els.search.value.trim().slice(0, 50);
      update();
    }, 250));

    els.category.addEventListener('change', (e) => {
      if (e.target.name !== 'category') return;
      state.category = e.target.value;
      update();
    });

    els.brand.addEventListener('change', (e) => {
      if (e.target.name !== 'brand') return;
      if (e.target.checked) state.brands.add(e.target.value);
      else state.brands.delete(e.target.value);
      update();
    });

    els.noLicense.addEventListener('change', () => {
      state.noLicense = els.noLicense.checked;
      update();
    });

    els.sort.addEventListener('change', () => {
      state.sort = SORTS.includes(els.sort.value) ? els.sort.value : 'featured';
      update();
    });

    els.reset.addEventListener('click', resetFilters);

    // Nút trong trạng thái trống / lỗi
    els.grid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'reset') resetFilters();
      if (btn.dataset.action === 'retry') load();
    });

    // Bỏ chọn ngày
    els.notice.addEventListener('click', (e) => {
      if (!e.target.closest('#date-clear')) return;
      state.pickup = '';
      state.ret = '';
      renderDateNotice();
      update();
    });

    // Ngăn kéo
    els.open.addEventListener('click', openPanel);
    els.close.addEventListener('click', closePanel);
    els.overlay.addEventListener('click', closePanel);
    els.apply.addEventListener('click', closePanel);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });
    window.addEventListener('resize', debounce(() => { if (window.innerWidth >= 1024) closePanel(); }, 150));
  }

  /* ---------- Khởi chạy ---------- */
  function init() {
    if (!els.grid) return;
    readParams();
    renderCategoryOptions();
    syncControls();
    renderDateNotice();
    bindEvents();
    load();
  }

  init();
})();
