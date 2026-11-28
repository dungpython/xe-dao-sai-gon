/* =========================================================
   Xe Dạo Sài Gòn – bike-detail.js (Chi tiết xe + Đặt xe)
   Nội dung đầy đủ sẽ được viết ở module M3.
   ========================================================= */

(function () {
  // M0: chỉ hiển thị slug để kiểm tra tham số URL chạy đúng
  const slug = getQueryParam('slug');
  const el = document.getElementById('slug-preview');
  if (el) el.textContent = slug || '(không có)';
})();
