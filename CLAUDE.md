# CLAUDE.md – Hướng dẫn cho Claude Code

Dự án: **Xe Dạo Sài Gòn** – website cho thuê xe máy du lịch tại TP.HCM (đồ án cuối khoá Vibe Coding).
Claude Code tự đọc file này mỗi phiên. Luôn đọc thêm `PRD.md`, `DESIGN.md`, `DATA.md` trước khi viết code.

## Quy tắc bắt buộc

1. Chỉ **HTML5 + CSS3 + JavaScript thuần (ES6)**. Không React/Vue/Tailwind/Bootstrap, không npm, không build tool, không backend.
2. Supabase JS v2 qua CDN: `<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>`.
3. Cấu hình duy nhất ở `js/config.js`: `SUPABASE_URL`, `SUPABASE_KEY` (publishable/anon), `YOUTUBE_VIDEO_ID`, thông tin liên hệ. **Không bao giờ** dùng secret/service_role key.
4. Đọc xe: `supabase.from('motorbikes')`. Đơn thuê: **chỉ** gọi 4 RPC `create_booking`, `get_my_bookings`, `update_booking_dates`, `cancel_booking` (bảng `bookings` bị RLS chặn). Không sửa `database/supabase_schema.sql` nếu chưa được yêu cầu.
5. Mọi truy cập Supabase gom vào `js/api.js` (hàm async trả `{ data, error }`); trang khác không gọi `supabase` trực tiếp.
6. **Đường dẫn tương đối** (`./css/style.css`, `xe-chi-tiet.html?slug=...`) để chạy trên GitHub Pages dạng `/<repo>/`.
7. Header, footer, nút liên hệ nổi render bằng `js/layout.js` cho cả 5 trang; tự đánh dấu menu trang hiện tại.
8. Logo duy nhất `images/logo.png` dùng cho header, footer, favicon.
9. Nội dung tiếng Việt có dấu, xưng "tụi mình". Tiền định dạng `150.000đ` (`Intl.NumberFormat('vi-VN')`). Ngày hiển thị `dd/mm/yyyy`, gửi lên DB `yyyy-mm-dd` theo giờ địa phương (không dùng `toISOString()` cho ngày).
10. Màu/font/khoảng cách lấy từ CSS variables trong `DESIGN.md` – không tự chế màu mới.
11. Mọi nút gửi dữ liệu có trạng thái loading + chống bấm 2 lần; mọi lỗi hiện bằng toast tiếng Việt (dùng `error.message` từ RPC).
12. **Mỗi lần chỉ làm 1 module** theo thứ tự PRD mục 11. Không viết lại module đã xong trừ khi được yêu cầu.
13. Kết thúc mỗi module: liệt kê file đã tạo/sửa, các bước test thủ công, rồi cập nhật mục **Tiến độ** bên dưới.
14. Khi sửa lỗi: tìm nguyên nhân gốc, sửa đúng chỗ, giải thích ngắn gọn bằng tiếng Việt.

## Cấu trúc thư mục

```
/
├── index.html            Trang chủ
├── about.html            Về chúng tôi
├── xe.html               Danh sách xe
├── xe-chi-tiet.html      Chi tiết xe + đặt xe
├── don-thue.html         Tra cứu / đổi ngày / huỷ đơn
├── css/style.css
├── js/
│   ├── config.js         cấu hình
│   ├── api.js            gọi Supabase
│   ├── utils.js          formatVND, formatDate, calcPrice, toast, modal, storage, query params
│   ├── layout.js         header, footer, nút nổi, menu mobile
│   ├── home.js | bikes.js | bike-detail.js | bookings.js | about.js
├── images/logo.png
├── images/xe/<slug>.jpg + placeholder.svg
├── database/supabase_schema.sql
├── PRD.md  DESIGN.md  DATA.md  README.md  CLAUDE.md  PROMPT_LOG.md
└── BaiLam_<HoTen>.pdf    báo cáo
```

## Chạy & kiểm tra

- Local: VS Code Live Server, hoặc `python -m http.server 5500` rồi mở `http://localhost:5500`.
- Luôn mở F12 → Console: không được có lỗi đỏ.
- Test 3 kích thước: 375px, 768px, 1280px.

## Tiến độ

- [x] M0 Khung project + layout dùng chung (28/11/2026 – layout render vào `#layout-header` / `#layout-footer`; trang chi tiết thêm class `has-sticky-cta` vào body để nút nổi không che nút đặt xe trên mobile)
- [x] M1 Kết nối Supabase + Danh sách xe & bộ lọc (28/11/2026 – thẻ xe dùng chung `renderBikeCard()` trong utils.js; client Supabase tên `db` vì CDN chiếm tên `supabase`; còn thiếu 12 ảnh `images/xe/<slug>.jpg` → Console báo 404 tới khi bổ sung)
- [x] M2 Trang chủ (28/11/2026 – 10 section theo DESIGN 6.1; 1 lần `getBikes()` dùng chung cho Xe nổi bật, Bảng giá, Thống kê; video lấy `CONFIG.YOUTUBE_VIDEO_ID`; đánh giá là dữ liệu tĩnh trong home.js; FAQ để HTML tĩnh cho SEO)
- [x] M3 Chi tiết xe + Đặt xe (INSERT) (28/11/2026 – hàm localStorage đổi tên thành `getSavedBookings` / `saveBooking` / `removeSavedBooking` vì `getMyBookings` là RPC trong api.js; CSS có `[hidden]{display:none!important}`; mobile có thanh tổng tiền dính đáy, ẩn nút nổi khi form hiện)
- [x] M4 Đơn thuê: tra cứu, đổi ngày (UPDATE), huỷ (DELETE) (28/11/2026 – khoá đổi/huỷ khi `pickup_date < hôm nay` đúng như DB; tra cứu thành công thì lưu vào máy; đơn không còn trong DB tự bị bỏ khỏi localStorage; thêm `setFieldError`, `maskPhone` vào utils.js; sửa `openModal` focus sau khi modal hiện)
- [x] M5 Về chúng tôi + Google Maps + YouTube (28/11/2026 – about.html không cần Supabase nên không nạp CDN/api.js; about.js chỉ đồng bộ liên hệ & src bản đồ từ config.js, HTML có sẵn giá trị DESIGN mục 8; YouTube đã nhúng ở Trang chủ từ M2)
- [x] M6 Kiểm thử UX & sửa lỗi (28/11/2026 – rà 9 mục: link, responsive 360/375/768/1280, loading/toast, trống & lỗi, title/meta/favicon, Console, chạy dưới thư mục con `/xe-dao-sai-gon/`, ảnh < 200KB, không secret; sửa: nút "Tìm xe" có loading, 7 màu tự chế → `color-mix()` từ biến DESIGN, bỏ `logo.png` gốc 816KB khỏi repo (chuyển vào `_anh-goc/`))
- [x] M7 GitHub + GitHub Pages (28/11/2026 – repo public https://github.com/dungpython/xe-dao-sai-gon, site https://dungpython.github.io/xe-dao-sai-gon/ (Pages: nhánh `main`, thư mục root); đã test trên link thật: 5 trang × 3 cỡ, 19 link, Console sạch, đặt xe (INSERT) → đổi ngày (UPDATE) → huỷ (DELETE) chạy được)
- [x] Bổ sung: Thanh toán mô phỏng (28/11/2026 – cần chạy `database/payment_update.sql` rồi `payment_update_v2.sql`; `payment_method` cash|transfer|momo|zalopay|card, `payment_status` unpaid|paid, `paid_at`; RPC thứ 5 `simulate_payment` (qua `simulatePayment` trong api.js) cho ví/thẻ; hàm dùng chung trong utils.js: `PAYMENT_METHODS`, `openPaymentModal`, `buildVietQRUrl`, `paymentInfoHTML`, `demoQrSVG`; QR demo dùng `qrcode-generator@1.4.4` (cdnjs + SRI); thẻ demo chỉ hiển thị readonly, không có ô nhập thẻ; không dùng logo/màu của ví thật; đơn đã thanh toán khoá đổi/huỷ như DB)
- [x] Bổ sung: Chatbot "Trợ lý cơ bản" (28/11/2026 – `js/chatbot.js` nạp sau layout.js trên cả 5 trang (about.html giờ cũng nạp CDN + api.js); trả lời theo cụm từ khoá không dấu trong mảng `INTENTS` (hoà điểm → ý định đứng trước thắng), nhận tên mẫu xe + loại xe; giá từ `getBikes()`; nút chat chèn đầu `.float-contact`; lịch sử `sessionStorage` key `xds_chat_v1`; thử nhanh trong Console: `chatbotAnswer('gia xe ga')`)
