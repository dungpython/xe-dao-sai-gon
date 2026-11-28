/* =========================================================
   Xe Dạo Sài Gòn – about.js (Về chúng tôi – about.html)
   Đồng bộ khối Liên hệ & bản đồ với js/config.js (nguồn cấu hình duy nhất).
   HTML đã có sẵn giá trị mặc định (DESIGN.md mục 8) để trang vẫn đúng nếu JS lỗi.
   ========================================================= */

(function () {
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const $ = (id) => document.getElementById(id);

  const setLink = (id, href, text) => {
    const el = $(id);
    if (!el) return;
    if (href) el.href = href;
    if (text) el.textContent = text;
  };

  function initContact() {
    const phone = C.PHONE || '0202123456';
    const phoneText = C.PHONE_DISPLAY || phone;

    setLink('ct-address', C.MAP_LINK_URL, C.ADDRESS);
    setLink('ct-phone', `tel:${phone}`, phoneText);
    if (C.EMAIL) setLink('ct-email', `mailto:${C.EMAIL}`, C.EMAIL);
    if ($('ct-hours') && C.OPEN_HOURS) $('ct-hours').textContent = C.OPEN_HOURS;

    setLink('ct-zalo', `https://zalo.me/${C.ZALO || phone}`);
    setLink('ct-call', `tel:${phone}`);
    setLink('ct-direction', C.MAP_LINK_URL);

    // Chỉ đổi src bản đồ khi config khác mặc định → tránh tải iframe 2 lần
    const map = $('ct-map');
    if (map && C.MAP_EMBED_URL && map.getAttribute('src') !== C.MAP_EMBED_URL) {
      map.src = C.MAP_EMBED_URL;
    }
  }

  initContact();
})();
