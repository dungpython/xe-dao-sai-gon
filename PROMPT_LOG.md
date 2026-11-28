# PROMPT LOG – Xe Dạo Sài Gòn

> Nhật ký các prompt theo **đúng thứ tự** đã dùng và kết quả của từng prompt.
> Sau mỗi prompt: dán thêm phần "Kết quả" (file nào được tạo, chạy được chưa, lỗi gì) + chụp màn hình nếu cần.
> File này là nguồn để viết mục "Thứ tự các prompt" trong báo cáo.

---

## Prompt 1 – Phân tích đề & lập kế hoạch (Claude, claude.ai Project)
**Công cụ:** Claude (Project "project thi")
**Prompt:**
> Với lý thuyết trong thư mục lý thuyết, bài mẫu trong thư mục (landing page KFC + travel + doan), đề thi là file PDF, tôi muốn làm 1 trang web cho thuê xe máy du lịch ở TP.HCM theo phong cách của trang hoianit. Hãy đọc toàn bộ rồi hướng dẫn tôi cần làm gì theo từng bước.

**Kết quả:** Claude tóm tắt tiêu chí chấm điểm, đề xuất kiến trúc HTML/CSS/JS + Supabase + GitHub Pages, lộ trình 9 bước.

## Prompt 2 – Tạo bộ file .md (Claude)
**Prompt:**
> https://hoianit.com/thue-xe-may-tai-hoi-an-giao-xe-tan-noi/ – tên thương hiệu là: Xe Dạo Sài Gòn – công cụ là Claude Code

**Kết quả:** Claude phân tích bố cục trang hoianit, tạo `PRD.md`, `DESIGN.md`, `DATA.md`, `CLAUDE.md`, `README.md`, `PROMPT_LOG.md`, `database/supabase_schema.sql` (đã chạy thử: tạo đơn, tra cứu, đổi ngày, huỷ đơn, RLS chặn truy cập trực tiếp).

## Prompt 3 – Tạo logo (Gemini / ChatGPT tạo ảnh)
**Prompt:**
> Tạo logo cho thương hiệu cho thuê xe máy du lịch tên "Xe Dạo Sài Gòn". Màu chủ đạo cam #F26B1D và xanh cổ vịt #0F4C5C. Biểu tượng: xe tay ga cách điệu kết hợp đường nét gợi Sài Gòn (ví dụ Bitexco hoặc hàng cây). Phong cách phẳng (flat), đơn giản, dễ đọc ở kích thước 48px, nền trong suốt, có chữ "Xe Dạo Sài Gòn". Dùng cho website.

**Kết quả:** _(dán ảnh logo đã chọn, lưu thành images/logo.png; ghi lại nếu phải tạo nhiều lần)_

## Prompt 4 – Setup Supabase (thủ công)
**Thao tác:** Tạo project Supabase → SQL Editor → dán `database/supabase_schema.sql` → Run.
**Kết quả:** _(chụp màn hình Table Editor có 12 xe)_

---

## Các prompt Claude Code (chạy trong thư mục dự án)

### Prompt 5 – M0: Khung project
> Hãy đọc CLAUDE.md, PRD.md, DESIGN.md, DATA.md. Xây dựng module M0: tạo cấu trúc thư mục, `css/style.css` với đầy đủ CSS variables và component dùng chung theo DESIGN.md, `js/config.js` (để trống URL/KEY cho tôi điền), `js/utils.js`, `js/layout.js` (topbar, header sticky, menu mobile, footer có Google Maps, nút Zalo/Gọi nổi), và 5 trang HTML khung liên kết đầy đủ với nhau. Logo ở images/logo.png. Tạo `images/xe/placeholder.svg`. Chưa làm nội dung chi tiết của từng trang. Xong thì cho tôi các bước test.

**Kết quả:** _…_

### Prompt 6 – Điền cấu hình Supabase
> Project URL của tôi: `https://xxxx.supabase.co`, publishable key: `sb_publishable_xxx`. Hãy điền vào js/config.js và tạo js/api.js theo DATA.md mục 5. Viết 1 hàm test nhỏ in ra Console số lượng xe đọc được.

**Kết quả:** _…_

### Prompt 7 – M1: Danh sách xe
> Dựa trên các file .md, hãy xây dựng module M1 – trang Danh sách xe (xe.html + js/bikes.js). Đây là module thứ 2. Chỉ tập trung module này. Giao diện đúng DESIGN.md mục 5.5 và 6.3: sidebar lọc loại/hãng/không cần bằng, tìm theo tên, sắp xếp giá, đọc tham số URL category/pickup/return, skeleton khi tải, trạng thái trống và lỗi. Nếu dùng lại component từ M0, hãy liệt kê thành 1 bảng. Trả về code đầy đủ, có test case và đảm bảo không lỗi.

**Kết quả:** _…_

### Prompt 8 – M2: Trang chủ
> Xây dựng module M2 – Trang chủ (index.html + js/home.js) theo DESIGN.md mục 6.1, đủ 10 section theo đúng thứ tự. Dùng lại BikeCard của M1. Form tìm xe chuyển sang xe.html kèm tham số. Video YouTube lấy ID từ config.js. Chỉ làm module này, liệt kê component dùng lại, kèm test case.

**Kết quả:** _…_

### Prompt 9 – M3: Chi tiết xe & Đặt xe (INSERT)
> Xây dựng module M3 – Chi tiết xe + form đặt xe (xe-chi-tiet.html + js/bike-detail.js) theo DESIGN.md mục 6.4 và quy tắc tính tiền PRD mục 4. Tính tiền xem trước bằng calcPrice, gửi bằng RPC create_booking, thành công hiện modal mã đơn và lưu vào localStorage `xds_my_bookings`. Validate từng ô, hiện lỗi dưới ô. Chỉ làm module này, kèm test case (đặt hợp lệ, SĐT sai, ngày trả trước ngày nhận, chọn giao xe mà bỏ trống địa chỉ, ≥7 ngày, ≥3 xe).

**Kết quả:** _…_

### Prompt 10 – M4: Đơn thuê (UPDATE + DELETE)
> Xây dựng module M4 – Đơn thuê (don-thue.html + js/bookings.js) theo DESIGN.md mục 6.5: tự tải đơn từ localStorage, tra cứu bằng SĐT + mã đơn, đổi ngày (update_booking_dates) có xem trước tiền mới, huỷ đơn (cancel_booking) có hộp xác nhận. Chỉ làm module này, kèm test case.

**Kết quả:** _…_

### Prompt 11 – M5: Về chúng tôi
> Xây dựng module M5 – about.html theo DESIGN.md mục 6.2, có Google Maps iframe theo DESIGN.md mục 8. Chỉ làm module này.

**Kết quả:** _…_

### Prompt 12 – M6: Kiểm thử UX
> Hãy rà soát toàn bộ website theo checklist: (1) mọi link giữa 5 trang hoạt động, (2) responsive 375/768/1280px không vỡ layout, (3) mọi nút có phản hồi loading/toast, (4) có trạng thái trống & lỗi, (5) mỗi trang có title, meta description, favicon, (6) Console không lỗi, (7) đường dẫn tương đối chạy được dưới thư mục con của GitHub Pages. Liệt kê vấn đề tìm thấy theo mức ưu tiên rồi sửa.

**Kết quả:** _…_

### Prompt sửa lỗi (lặp lại khi cần – mỗi lần 1 lỗi)
> **Problem:** …
> **Expect:** …
> **Step by step:** 1. … 2. … 3. …
> _(kèm ảnh chụp màn hình / nội dung lỗi trong Console)_

**Kết quả:** _…_

### Prompt 13 – M7: GitHub & Deploy
> Tôi đã tạo repo rỗng public tại `https://github.com/<username>/<repo>.git`. Hãy git init, tạo .gitignore, commit "Initial commit – Xe Dạo Sài Gòn", kết nối remote, đổi nhánh thành main và push. Nếu lỗi xác thực, hướng dẫn tôi từng bước.

**Kết quả:** _… (Settings → Pages → Branch main → Save; ghi lại link .github.io)_
