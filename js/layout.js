/* =========================================================
   Xe Dạo Sài Gòn – layout.js
   Render dùng chung cho cả 5 trang: topbar, header sticky,
   menu mobile, footer (có Google Maps), nút Zalo/Gọi nổi.
   Cần nạp sau config.js và utils.js.
   ========================================================= */

(function () {
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const LOGO = './images/logo.png';
  const BRAND = C.BRAND_NAME || 'Xe Dạo Sài Gòn';
  const PHONE = C.PHONE || '0202123456';
  const PHONE_DISPLAY = C.PHONE_DISPLAY || PHONE;
  const ZALO_URL = `https://zalo.me/${C.ZALO || PHONE}`;
  const TEL_URL = `tel:${PHONE}`;

  /* Menu chính. match = các file được coi là thuộc mục này */
  const NAV_ITEMS = [
    { href: './index.html', label: 'Trang chủ', match: ['', 'index.html'] },
    { href: './xe.html', label: 'Thuê xe', match: ['xe.html', 'xe-chi-tiet.html'] },
    { href: './about.html', label: 'Về chúng tôi', match: ['about.html'] },
    { href: './don-thue.html', label: 'Đơn thuê', match: ['don-thue.html'] }
  ];

  /* Tên file trang hiện tại (chạy được cả ở /<repo>/ trên GitHub Pages) */
  const currentPage = (() => {
    const last = window.location.pathname.split('/').pop() || '';
    return decodeURIComponent(last).toLowerCase();
  })();

  const isActive = (item) => item.match.includes(currentPage);

  const ICON_PHONE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>';

  /* ---------- Topbar ---------- */
  function renderTopbar() {
    return `
      <div class="topbar">
        <div class="container topbar__inner">
          <div class="topbar__group">
            <span>🕗 ${escapeHTML(C.OPEN_HOURS || '7:00 – 21:00 mỗi ngày')}</span>
            <a href="mailto:${escapeHTML(C.EMAIL || '')}">✉ ${escapeHTML(C.EMAIL || '')}</a>
          </div>
          <a href="${TEL_URL}">📞 ${escapeHTML(PHONE_DISPLAY)}</a>
        </div>
      </div>`;
  }

  /* ---------- Header ---------- */
  function renderHeader() {
    const links = NAV_ITEMS.map((item) => {
      const active = isActive(item);
      return `<li><a class="nav__link${active ? ' is-active' : ''}" href="${item.href}"${active ? ' aria-current="page"' : ''}>${item.label}</a></li>`;
    }).join('');

    return `
      <header class="site-header" id="site-header">
        <div class="container header__inner">
          <a class="brand" href="./index.html" aria-label="${escapeHTML(BRAND)} – về trang chủ">
            <img src="${LOGO}" alt="Logo ${escapeHTML(BRAND)}" width="48" height="48">
            <span class="brand__name">${escapeHTML(BRAND)}</span>
          </a>

          <nav class="nav" id="main-nav" aria-label="Menu chính">
            <button type="button" class="nav-close" aria-label="Đóng menu">×</button>
            <ul class="nav__list">${links}</ul>
            <a class="btn btn--primary btn--block nav__cta-mobile" href="./xe.html">Đặt xe ngay</a>
          </nav>

          <div class="header__actions">
            <a class="btn btn--primary" href="./xe.html">Đặt xe ngay</a>
            <button type="button" class="menu-toggle" aria-label="Mở menu" aria-controls="main-nav" aria-expanded="false">
              <span></span>
            </button>
          </div>
        </div>
        <div class="nav-overlay" id="nav-overlay" aria-hidden="true"></div>
      </header>`;
  }

  /* ---------- Footer ---------- */
  function renderFooter() {
    const year = new Date().getFullYear();
    const links = NAV_ITEMS.map((i) => `<li><a href="${i.href}">${i.label}</a></li>`).join('');

    return `
      <footer class="site-footer">
        <div class="container footer__grid">
          <div>
            <a class="footer__brand" href="./index.html">
              <img src="${LOGO}" alt="Logo ${escapeHTML(BRAND)}" width="56" height="56" loading="lazy">
              <span>${escapeHTML(BRAND)}</span>
            </a>
            <p>Tụi mình cho thuê xe máy đời mới, giao xe tận nơi để bạn tự do khám phá Sài Gòn theo cách của riêng bạn.</p>
            <div class="footer__social">
              <a href="${C.FACEBOOK_URL || '#'}" target="_blank" rel="noopener" aria-label="Facebook">f</a>
              <a href="${C.INSTAGRAM_URL || '#'}" target="_blank" rel="noopener" aria-label="Instagram">ig</a>
              <a href="${C.TIKTOK_URL || '#'}" target="_blank" rel="noopener" aria-label="TikTok">tt</a>
              <a href="${ZALO_URL}" target="_blank" rel="noopener" aria-label="Zalo">Zalo</a>
            </div>
          </div>

          <div>
            <h3 class="footer__title">Liên kết</h3>
            <ul class="footer__links">${links}</ul>
          </div>

          <div>
            <h3 class="footer__title">Liên hệ</h3>
            <ul class="footer__contact">
              <li>📍 <a href="${C.MAP_LINK_URL || '#'}" target="_blank" rel="noopener">${escapeHTML(C.ADDRESS || '')}</a></li>
              <li>📞 Hotline: <a href="${TEL_URL}">${escapeHTML(PHONE_DISPLAY)}</a></li>
              <li>💬 Zalo: <a href="${ZALO_URL}" target="_blank" rel="noopener">${escapeHTML(PHONE_DISPLAY)}</a></li>
              <li>✉ <a href="mailto:${escapeHTML(C.EMAIL || '')}">${escapeHTML(C.EMAIL || '')}</a></li>
              <li>🕗 ${escapeHTML(C.OPEN_HOURS || '')}</li>
            </ul>
          </div>

          <div class="footer__map">
            <h3 class="footer__title">Bản đồ</h3>
            <iframe src="${C.MAP_EMBED_URL || ''}" title="Bản đồ tiệm ${escapeHTML(BRAND)}"
              loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>
          </div>
        </div>

        <div class="container footer__bottom">
          <p>© ${year} ${escapeHTML(BRAND)} – Đồ án học tập.</p>
          <p class="footer__note">Địa chỉ, số điện thoại và email là thông tin demo phục vụ đồ án học tập.</p>
        </div>
      </footer>`;
  }

  /* ---------- Nút liên hệ nổi ---------- */
  function renderFloatContact() {
    return `
      <div class="float-contact">
        <a class="float-btn float-btn--zalo" href="${ZALO_URL}" target="_blank" rel="noopener" aria-label="Chat Zalo với tụi mình">
          Zalo<span class="float-btn__tip">Chat Zalo</span>
        </a>
        <a class="float-btn float-btn--call" href="${TEL_URL}" aria-label="Gọi ${escapeHTML(PHONE_DISPLAY)}">
          ${ICON_PHONE}<span class="float-btn__tip">Gọi ${escapeHTML(PHONE_DISPLAY)}</span>
        </a>
      </div>`;
  }

  /* ---------- Menu mobile ---------- */
  function initMobileMenu() {
    const nav = document.getElementById('main-nav');
    const overlay = document.getElementById('nav-overlay');
    const toggle = document.querySelector('.menu-toggle');
    const closeBtn = nav && nav.querySelector('.nav-close');
    if (!nav || !overlay || !toggle) return;

    const open = () => {
      nav.classList.add('is-open');
      overlay.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
      if (closeBtn) closeBtn.focus();
    };
    const close = () => {
      if (!nav.classList.contains('is-open')) return;
      nav.classList.remove('is-open');
      overlay.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    };

    toggle.addEventListener('click', open);
    overlay.addEventListener('click', close);
    if (closeBtn) closeBtn.addEventListener('click', close);
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', close));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 1024) close(); });
  }

  /* ---------- Bóng header khi cuộn ---------- */
  function initStickyShadow() {
    const header = document.getElementById('site-header');
    if (!header) return;
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Gắn vào trang ---------- */
  function mount() {
    const headerSlot = document.getElementById('layout-header');
    const footerSlot = document.getElementById('layout-footer');
    const headerHTML = renderTopbar() + renderHeader();

    if (headerSlot) headerSlot.outerHTML = headerHTML;
    else document.body.insertAdjacentHTML('afterbegin', headerHTML);

    if (footerSlot) footerSlot.outerHTML = renderFooter();
    else document.body.insertAdjacentHTML('beforeend', renderFooter());

    document.body.insertAdjacentHTML('beforeend', renderFloatContact());

    initMobileMenu();
    initStickyShadow();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
