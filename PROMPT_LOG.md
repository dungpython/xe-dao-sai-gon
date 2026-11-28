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

**Kết quả:** Tạo được logo biểu tượng xe tay ga + đường chân trời Sài Gòn, màu cam – xanh cổ vịt, lưu thành `logo.png`. Ở M0, Claude Code cắt bớt viền trắng và thu về 256px thành `images/logo.png` (≈ 90KB); logo này dùng thống nhất cho header, footer và favicon.

## Prompt 4 – Setup Supabase (thủ công, theo hướng dẫn của Claude)
**Thao tác:**
1. Hỏi Claude "cụ thể bước 3 làm sao" → Claude hướng dẫn từng bước: đăng nhập supabase.com bằng GitHub → New project `xe-dao-sai-gon`, region Singapore → SQL Editor → dán `database/supabase_schema.sql` → Run (xác nhận cảnh báo "destructive operation").
2. Test thử RPC `create_booking` trong SQL Editor, sau đó xoá đơn test bằng `truncate table bookings restart identity;`.
3. Lấy Project URL + Publishable key (Project Settings → API Keys). Claude giải thích web tĩnh **không cần mật khẩu database**, không dùng secret key.

**Kết quả:** Table Editor có bảng `motorbikes` 12 xe và bảng `bookings` (0 dòng); RLS bật cho cả 2 bảng.

---

## Các prompt Claude Code (chạy trong thư mục dự án)

> Công cụ: **Claude Code** (ứng dụng desktop), làm việc trực tiếp trong thư mục dự án.
> Sau mỗi module, tôi dùng prompt *"Commit the working tree changes with a sensible message."* để lưu mốc – mã commit ghi ở cuối từng mục.
> Mọi module đều được Claude Code tự mở trình duyệt kiểm tra ở 375 / 768 / 1280px và xem Console trước khi báo xong.

### Prompt 5 – M0: Khung project
> Hãy đọc CLAUDE.md, PRD.md, DESIGN.md, DATA.md. Xây dựng module M0: tạo cấu trúc thư mục, css/style.css với đầy đủ CSS variables và component dùng chung theo DESIGN.md, js/config.js (để trống URL/KEY cho tôi điền), js/utils.js, js/layout.js (topbar, header sticky, menu mobile, footer có Google Maps, nút Zalo/Gọi nổi), và 5 trang HTML khung liên kết đầy đủ với nhau. Logo ở logo.png. Tạo images/xe/placeholder.svg. Chưa làm nội dung chi tiết của từng trang. Xong thì cho tôi các bước test.

_(Lần đầu bị gián đoạn, tôi gửi lại prompt kèm "Try again".)_

**Kết quả:**
- Tạo: `css/style.css` (CSS variables + nút, chip, card, form, toast, modal, skeleton, bảng, accordion, tab, topbar, header, footer, nút nổi), `js/config.js`, `js/utils.js` (formatVND, formatDate, calcPrice, toast, modal, confirmDialog, storage, query params, loading nút), `js/layout.js`, 5 trang HTML khung, `js/home.js | bikes.js | bike-detail.js | bookings.js | about.js` (rỗng), `images/xe/placeholder.svg`.
- Logo gốc `logo.png` nhiều viền trắng → cắt gọn, thu về 256px thành `images/logo.png` (≈ 90KB).
- Lỗi gặp khi test & cách sửa:
  - Nút "Đặt xe ngay" của menu mobile hiện cả trên desktop → do `.btn` khai báo sau ghi đè `display:none` → tăng độ ưu tiên selector `.nav .nav__cta-mobile`.
  - Vệt bóng mờ ở mép phải màn hình mobile → bóng của menu đang ẩn → chỉ đổ bóng khi menu mở.
  - Lớp phủ tối đè lên cả menu mobile → header sticky tạo stacking context riêng → đưa lớp phủ vào trong header.
  - Ẩn nút Zalo/Gọi nổi khi menu/modal đang mở.

### Prompt 6 – Hỏi cách điền cấu hình Supabase
> Project URL `https://sltxcgmlagkpbzavmrvq.supabase.co`, Publishable key `sb_publishable_…` – chỉ tôi cách điền.

**Kết quả:** Claude Code hướng dẫn mở `js/config.js`, dán URL và key vào giữa hai dấu nháy của `SUPABASE_URL`, `SUPABASE_KEY`; nhắc chỉ dùng key `sb_publishable_…` (được phép công khai), tuyệt đối không dùng `sb_secret_…` / `service_role`. Tôi tự điền.

### Prompt 7 – Tạo api.js + hàm test
> Tôi đã điền vào js/config.js bạn hãy tạo js/api.js theo DATA.md mục 5. Viết 1 hàm test nhỏ in ra Console số lượng xe đọc được.

**Kết quả:**
- Tạo `js/api.js`: `getBikes`, `getFeaturedBikes`, `getBikeBySlug`, `getRelatedBikes` và 4 hàm RPC `createBooking`, `getMyBookings`, `updateBookingDates`, `cancelBooking`; mọi hàm trả `{ data, error }`, lỗi mạng/sai key đổi thành câu tiếng Việt. Hàm `testApi()` (hoặc mở trang kèm `?test=1`).
- Gắn CDN Supabase + `api.js` vào 4 trang cần dữ liệu.
- Kết quả test: **"✓ Đọc được 12 xe."**; đọc thẳng bảng `bookings` bị từ chối ("permission denied") → RLS hoạt động đúng.
- Lưu ý: thư viện CDN chiếm tên toàn cục `supabase` nên client đặt tên `db`.

### Prompt 8 – Commit mốc M0
> commit lại với message 'M0: khung project' để lưu mốc.

**Kết quả:** Thư mục chưa phải repo → `git init` (nhánh `main`); tạo `.gitignore` bỏ qua `.claude/` và file đề thi PDF (repo sẽ public). Commit `4aaf68c M0: khung project`.

### Prompt 9 – M1: Danh sách xe
> Dựa trên các file .md, hãy xây dựng module M1 – trang Danh sách xe (xe.html + js/bikes.js). Đây là module thứ 2. Chỉ tập trung module này. Giao diện đúng DESIGN.md mục 5.5 và 6.3: sidebar lọc loại/hãng/không cần bằng, tìm theo tên, sắp xếp giá, đọc tham số URL category/pickup/return, skeleton khi tải, trạng thái trống và lỗi. Nếu dùng lại component từ M0, hãy liệt kê thành 1 bảng. Trả về code đầy đủ, có test case và đảm bảo không lỗi.

**Kết quả:**
- Sửa `xe.html`, viết `js/bikes.js`; thêm vào `utils.js`: `renderBikeCard` (thẻ xe dùng chung cho M2, M3), `renderSkeletonCards`, `normalizeText` (tìm không dấu), `isISODate`; thêm CSS sidebar, công tắc, ngăn kéo lọc mobile.
- Bộ lọc ghi lên URL (`category, q, brand, nolicense, sort, pickup, return`) → F5 / chia sẻ link vẫn giữ bộ lọc.
- 14 test case đạt (lọc, tìm "xe dien" không dấu, sắp xếp giá, trống, lỗi + Thử lại, tham số URL sai bị bỏ qua, ngăn kéo mobile…).
- Lỗi / tồn tại: Console báo 404 vì chưa có 12 ảnh xe (web vẫn hiện ảnh dự phòng); giá trên thẻ mobile bị xuống dòng → giảm cỡ chữ giá ở mobile.
- Commit `9acb82e M1: danh sách xe & bộ lọc`.

### Prompt 10 – Sửa lỗi không hiện ảnh xe
> **Problem:** Trang xe.html không hiện hình xe
> **Expect:** 12 thẻ xe hiện ảnh từ images/xe/<slug>.png
> **Step by step:** 1. Mở xe.html bằng Live Server 2. Thẻ xe hiện nhưng không có ảnh 3. Console báo: (dán lỗi)
> Hãy kiểm tra tên file trong images/xe/, cột image trong Supabase và code hiển thị ảnh, tìm chỗ không khớp và sửa.

**Kết quả:**
- Nguyên nhân gốc: file tôi chép vào là **`.png`** nhưng cột `image` trên Supabase lưu **`.jpg`** (đúng DATA.md); code không sai. Ngoài ra 7/12 ảnh nặng 1,8–4,7MB, vượt mức ≤ 200KB.
- Cách sửa: chuyển 12 ảnh thành `.jpg` vuông 800×800 nền trắng (42–59KB/ảnh, tổng ≈ 13MB → 610KB), không phải sửa DB hay code. Ảnh PNG gốc chuyển vào `_anh-goc/` (thêm vào `.gitignore`).
- Kiểm tra lại: 12/12 ảnh hiện, hết lỗi 404.
- Commit `deded42 Thêm 12 ảnh xe .jpg 800x800, khớp cột image trên Supabase`.

### Prompt 11 – M2: Trang chủ (kèm điền YouTube ID)
> Điền YOUTUBE_VIDEO_ID = "LjDjXXM62Xg" vào js/config.js. Sau đó xây dựng module M2 – Trang chủ (index.html + js/home.js) theo DESIGN.md mục 6.1, đủ 10 section theo đúng thứ tự. Dùng lại BikeCard của M1. Form tìm xe chuyển sang xe.html kèm tham số. Video YouTube lấy ID từ config.js. Chỉ làm module này, liệt kê component dùng lại, kèm test case.

**Kết quả:**
- Sửa `js/config.js`, `index.html` (10 section: hero + form tìm xe, thống kê, xe nổi bật + tab, bảng giá + phí giao/ưu đãi, vì sao chọn, video, đánh giá, thủ tục 3 bước, FAQ, CTA), viết `js/home.js`, thêm CSS trang chủ.
- Chỉ gọi `getBikes()` 1 lần, dùng chung cho Xe nổi bật, Bảng giá và ô thống kê.
- 15 test case đạt (tab lọc, bảng giá, form ngày quá khứ / ngày trả trước ngày nhận / > 30 ngày, chuyển sang `xe.html?category=&pickup=&return=`, FAQ mở 1 câu, video, mobile).
- Lỗi khi test & cách sửa: ô "Loại xe" bị chật → form thành lưới 2×2; tiêu đề bị header che khi nhảy tới `#bang-gia` → thêm `scroll-margin-top`; toast lỗi bị chồng nhiều cái → toast cũ tự đóng; ảnh hero mobile quá to → thu nhỏ; bỏ màu viền tự chế `#FBD5BB`.
- Commit `693a43e M2: trang chủ`.

### Prompt 12 – M3: Chi tiết xe & Đặt xe (INSERT)
> Xây dựng module M3 – Chi tiết xe + form đặt xe (xe-chi-tiet.html + js/bike-detail.js) theo DESIGN.md mục 6.4 và quy tắc tính tiền PRD mục 4. Tính tiền xem trước bằng calcPrice, gửi bằng RPC create_booking, thành công hiện modal mã đơn và lưu vào localStorage `xds_my_bookings`. Validate từng ô, hiện lỗi dưới ô. Chỉ làm module này, kèm test case (đặt hợp lệ, SĐT sai, ngày trả trước ngày nhận, chọn giao xe mà bỏ trống địa chỉ, ≥7 ngày, ≥3 xe).

**Kết quả:**
- Viết `xe-chi-tiet.html`, `js/bike-detail.js`; thêm CSS trang chi tiết (form dính khi cuộn trên desktop, thanh tổng tiền dính đáy trên mobile).
- Giá xem trước khớp DB ở cả 3 lần đặt thật: 300.000đ (2 ngày); 1.180.000đ (8 ngày, −10%); 795.000đ (3 xe, −15%).
- Lỗi khi test & cách sửa:
  - **Đặt xe thành công nhưng không hiện modal, không lưu localStorage** → nguyên nhân gốc: trùng tên hàm toàn cục `getMyBookings` (utils.js đọc localStorage, api.js gọi RPC; api.js nạp sau nên ghi đè) → đổi tên nhóm hàm localStorage thành `getSavedBookings` / `saveBooking` / `removeSavedBooking`; thêm `try/catch` để luôn có toast phản hồi. _Hậu quả: 2 đơn test (SĐT 0900000001) đã vào DB nhưng không lấy được mã → phải xoá tay trong Supabase._
  - Ô địa chỉ vẫn hiện khi chọn "Nhận tại tiệm" → `.form-group{display:flex}` ghi đè thuộc tính `hidden` → thêm quy tắc chung `[hidden]{display:none!important}`.
  - Nút Zalo/Gọi nổi che nút "Xác nhận đặt xe" trên mobile → tự ẩn khi form đang hiện.
  - Bỏ `web-share` khỏi iframe YouTube (cảnh báo vàng trong Console).
- 3 đơn test có mã đã huỷ bằng RPC sau khi test.
- Commit `007bb19 M3: chi tiết xe & đặt xe`.

### Prompt 13 – M4: Đơn thuê (UPDATE + DELETE)
> Xây dựng module M4 – Đơn thuê (don-thue.html + js/bookings.js) theo DESIGN.md mục 6.5: tự tải đơn từ localStorage, tra cứu bằng SĐT + mã đơn, đổi ngày (update_booking_dates) có xem trước tiền mới, huỷ đơn (cancel_booking) có hộp xác nhận. Chỉ làm module này, kèm test case.

**Kết quả:**
- Viết `don-thue.html`, `js/bookings.js`; thêm `setFieldError`, `maskPhone` vào `utils.js`; thêm CSS trang đơn thuê.
- Khoá đổi/huỷ khi `pickup_date < hôm nay` (đúng điều kiện trong DB); tra cứu thành công thì lưu vào máy; đơn không còn trong DB tự bị bỏ khỏi localStorage; SĐT hiển thị dạng `0900***002`.
- 14 test case đạt; đổi ngày 2 → 8 ngày: xem trước 1.080.000đ = DB; huỷ đơn: DB trả `[]`.
- Lỗi khi test & cách sửa: modal mở nhưng focus không vào trong (lỗi từ M0) → `focus()` chạy khi modal còn `visibility:hidden` → focus sau khi modal hiện; thẻ đơn trên 375px quá dài / tổng tiền bị ngắt dòng → bố cục mới (ảnh + tên 1 hàng, chi tiết trải ngang).
- Đơn test đã huỷ sạch. Commit `d4c312e M4: đơn thuê – tra cứu, đổi ngày, huỷ`.

### Prompt 14 – M5: Về chúng tôi
> Xây dựng module M5 – about.html (+ js/about.js nếu cần) theo DESIGN.md mục 6.2: banner + breadcrumb, câu chuyện, 4 cam kết, thủ tục & chính sách, khối liên hệ có nút Zalo/Gọi và Google Maps iframe theo DESIGN.md mục 8. Chỉ làm module này, kèm các bước test.

**Kết quả:**
- Viết `about.html`, `js/about.js` (đồng bộ liên hệ & bản đồ từ `config.js`), thêm CSS trang About. Trang không cần Supabase nên không nạp CDN/api.js.
- Bản đồ cao 400px (mobile 300px), kiểm tra 375/768/1280px, Console sạch. YouTube đã nhúng ở Trang chủ từ M2.
- Commit `76524a2 M5: trang Về chúng tôi`.

### Prompt 15 – M6: Rà soát theo checklist (lần 1)
> Hãy rà soát toàn bộ website theo checklist: (1) mọi link giữa 5 trang hoạt động, (2) responsive 375/768/1280px không vỡ layout, (3) mọi nút có phản hồi loading/toast, (4) có trạng thái trống & lỗi, (5) mỗi trang có title, meta description, favicon, (6) Console không lỗi, (7) đường dẫn tương đối chạy được dưới thư mục con của GitHub Pages, (8) ảnh trong images/ đã nén dưới 200KB, (9) không có secret key hay mật khẩu nào trong code. Liệt kê vấn đề tìm thấy theo mức ưu tiên rồi sửa.

**Kết quả:**
- Claude Code dựng server giả lập GitHub Pages (`/xe-dao-sai-gon/`), tự kiểm tra 5 trang × 4 cỡ màn hình, 19 link, Console, ảnh, secret → không có lỗi chức năng.
- 3 vấn đề mức trung bình đã sửa: nút "Tìm xe" chưa có loading khi chuyển trang; 7 mã màu tự chế (vi phạm quy tắc 10) → đổi sang `color-mix()` từ biến DESIGN; `logo.png` gốc 816KB vẫn bị commit → chuyển vào `_anh-goc/`.
- Mức thấp (để lại): link mạng xã hội là chỗ giữ chỗ; chữ trắng trên nút cam đạt 3,05:1 (màu do DESIGN quy định).
- Sửa: `css/style.css`, `js/home.js`. Commit `2063956 M6: rà soát & sửa lỗi UX`.

### Prompt 16 – Đổi số điện thoại & địa chỉ demo
> Cập nhật thông tin liên hệ demo trên toàn website (topbar, footer, trang Về chúng tôi, config.js, DESIGN.md mục 8):
> 1. Thay số điện thoại 0909 123 456 thành 0202 123 456 (hiển thị "0202 123 456", link tel:0202123456, link Zalo https://zalo.me/0202123456).
> 2. Thay địa chỉ "68 Bùi Viện, Phường Bến Thành, TP.HCM" thành "68 Phan Huy Ích, Phường Tân Sơn, TP.HCM".
> 3. Đổi Google Maps iframe và nút "Chỉ đường" sang địa chỉ mới: https://www.google.com/maps?q=68+Phan+Huy+%C3%8Dch+T%C3%A2n+S%C6%A1n+TP.HCM&output=embed
> 4. Thêm dòng nhỏ ở footer: "Địa chỉ, số điện thoại và email là thông tin demo phục vụ đồ án học tập."
> 5. Tìm toàn bộ project xem còn sót chỗ nào ghi số hoặc địa chỉ cũ không.

**Kết quả:**
- Sửa: `js/config.js`, `about.html`, `index.html` (link dự phòng ở hero), số dự phòng trong `layout.js`, `home.js`, `about.js`, `bookings.js`; `js/layout.js` + `css/style.css` (dòng ghi chú demo ở footer); `DESIGN.md` mục 5.1, 5.3, 8. Viết lại câu giới thiệu vị trí tiệm ở trang About.
- Tìm lại toàn project (kể cả .md, .sql): không còn số / địa chỉ cũ. Bản đồ nhận đúng "68 Phan Huy Ích, Tân Sơn".
- Commit `73e5177 Đổi thông tin liên hệ demo: 0202 123 456, 68 Phan Huy Ích`.

### Prompt 17 – Rà soát theo checklist (lần 2, sau khi đổi liên hệ)
> _(Cùng nội dung checklist 9 mục như Prompt 15.)_

**Kết quả:** Cả 9 mục đạt (15/15 tổ hợp trang × cỡ, 19/19 link, Console sạch, chạy dưới thư mục con). Sửa 1 điểm nhỏ: form Tra cứu đơn khi nhập sai chưa có toast như các form khác → thêm toast (không chồng). Sửa `js/bookings.js`. Commit `ca4ea99 Tra cứu đơn: thêm toast khi nhập sai SĐT/mã đơn`.

### Prompt 18 – M7: Đưa lên GitHub
> Tôi đã tạo repo rỗng public tại https://github.com/dungpython/xe-dao-sai-gon.git. Hãy:
> 1. Kiểm tra lại không có secret key, mật khẩu hay file .env nào sẽ bị đưa lên.
> 2. Tạo .gitignore (bỏ qua .env, .vscode/, .DS_Store, Thumbs.db).
> 3. git init (nếu chưa có), git add ., commit với message "Xe Dạo Sài Gòn – hoàn thiện website".
> 4. git branch -M main, git remote add origin https://github.com/dungpython/xe-dao-sai-gon.git, git push -u origin main.
> 5. Cập nhật README.md: link website https://dungpython.github.io/xe-dao-sai-gon/ và link source https://github.com/dungpython/xe-dao-sai-gon, rồi commit và push lại.
> Nếu lỗi xác thực GitHub, hướng dẫn tôi từng bước.

**Kết quả:**
- Quét file hiện tại **và toàn bộ lịch sử commit**: không có secret / mật khẩu / token / `.env`; chỉ có publishable key (được phép công khai).
- `.gitignore` thêm `.env`, `.env.*` (`.vscode/`, `.DS_Store`, `Thumbs.db` đã có). Repo đã có sẵn nên không cần `git init`. Commit `004ace0 Xe Dạo Sài Gòn – hoàn thiện website`.
- Push nhánh `main` lên GitHub thành công (máy đã lưu đăng nhập nên không lỗi xác thực).
- Sửa `README.md` thêm 2 link → commit `d220ece` và push.
- Kiểm tra: repo xem được khi chưa đăng nhập; link website còn 404 vì chưa bật Pages → Claude Code hướng dẫn: Settings → Pages → Deploy from a branch → `main` / `(root)` → Save.

### Prompt 19 – Kiểm tra link GitHub Pages
> Đã bật, kiểm tra

**Kết quả:**
- https://dungpython.github.io/xe-dao-sai-gon/ hoạt động: 5 trang và mọi tài nguyên trả về 200; dữ liệu tải từ Supabase (12 xe, 7 xe nổi bật, bảng giá, video).
- 5 trang × 3 cỡ màn hình không vỡ bố cục, 19/19 link hoạt động, Console sạch.
- Thử thật trên link deploy: **đặt xe (INSERT)** mã `XD261128-CDCA` 300.000đ → **đổi ngày (UPDATE)** 7 ngày 945.000đ → **huỷ (DELETE)**, DB trả `[]`; đơn test đã xoá.
- Cập nhật Tiến độ M7 trong `CLAUDE.md`. Commit `f1c2642 M7: GitHub + GitHub Pages – hoàn tất` và push.

### Prompt 20 – Deploy lên Cloudflare Pages
**Công cụ:** Claude (claude.ai, Project "project thi") hướng dẫn + thao tác thủ công trên dash.cloudflare.com

**Prompt / thao tác:**
1. Hỏi Claude: "đưa lên cloudflare nữa" → Claude hướng dẫn các bước theo Bài 7 (Setup Cloudflare Pages).
2. Đăng ký tài khoản Cloudflare (gói Free, không cần thẻ tín dụng).
3. Vào Workers & Pages → Create application. Trang "Create an app" mặc định tạo Workers → hỏi Claude "chọn cái nào" (kèm ảnh chụp màn hình) → Claude chỉ bấm "Continue to Pages" (legacy Pages workflow) để deploy web tĩnh đúng như lý thuyết.
4. Chọn Import an existing Git repository → Connect GitHub → Authorize Cloudflare → chọn repo `dungpython/xe-dao-sai-gon` → Begin setup.
5. Cấu hình build:
   - Project name: `xe-dao-sai-gon`
   - Production branch: `main`
   - Framework preset: None
   - Build command: để trống (web HTML/CSS/JS thuần, không cần build)
   - Build output directory: để trống
   - Environment variables: không cần (Supabase publishable key đã nằm trong `js/config.js`)
6. Bấm Save and Deploy, chờ khoảng 1–2 phút.

**Kết quả:**
- Deploy thành công, link website: https://xe-dao-sai-gon.pages.dev/
- Kiểm tra trên link Cloudflare: 5 trang liên kết đúng, 12 xe hiện ảnh, đặt xe / đổi ngày / huỷ đơn ghi đúng vào Supabase, video YouTube và Google Maps hiển thị.
- Tự động hoá: mỗi lần push code lên nhánh `main`, cả Cloudflare Pages và GitHub Pages đều tự build và cập nhật lại.
- Lỗi gặp phải: giao diện Cloudflare mới mặc định tạo Workers (khác slide bài giảng) → xử lý bằng cách chọn "Continue to Pages". Không gặp lỗi build.

### Prompt 21 – Cập nhật nhật ký prompt
> Hãy cập nhật PROMPT_LOG.md: bổ sung đầy đủ các prompt tôi đã dùng từ M0 đến M7 (kể cả các prompt sửa lỗi, đổi ảnh, đổi số điện thoại/địa chỉ, deploy GitHub Pages và Cloudflare) theo đúng thứ tự, mỗi prompt ghi rõ phần "Kết quả": file nào được tạo/sửa, lỗi gặp phải và cách sửa. Giữ nguyên Prompt 1–4 đã có. Sau đó commit và push.

**Kết quả:** Viết lại phần từ Prompt 5 trong file này theo đúng thứ tự thực tế, kèm file tạo/sửa, lỗi và cách sửa, mã commit. Commit và push lên GitHub.

### Prompt 22 – Soạn báo cáo (Claude, claude.ai Project)
> họ tên: Vũ Tiến Dũng – nội dung PROMPT_LOG.md: (dán file) – bạn hãy làm và hướng dẫn đưa lên github

**Kết quả:** Claude bổ sung phần Cloudflare (Prompt 20), kết quả Prompt 3–4 vào PROMPT_LOG.md; soạn báo cáo `BaiLam_VuTienDung.docx` / `.pdf` gồm mô tả dự án, các trang (kèm ảnh chụp giao diện), chức năng, các file .md, thứ tự prompt và kết quả; hướng dẫn đưa báo cáo lên GitHub.

### Prompt 23 – Đưa báo cáo lên GitHub (Claude Code)
> Tôi đã thêm file word báo cáo BaiLam_VuTienDung vào thư mục gốc và cập nhật PROMPT_LOG.md. Hãy thêm vào README.md một dòng "📄 Báo cáo: BaiLam_VuTienDung" (có link đến file), rồi commit với message "Thêm báo cáo đồ án và cập nhật PROMPT_LOG" và push lên GitHub.

**Kết quả:** Trước khi push, quét nội dung file Word và phần sửa của PROMPT_LOG: không có key / token / email. Thêm dòng báo cáo vào `README.md` → commit `15fa7ef` và push; file tải được từ repo.

### Prompt 24 – Thêm link Cloudflare vào README
> thêm luôn cho hoàn chỉnh và push lên github thay đổi luôn nhé

**Kết quả:** Kiểm tra `https://xe-dao-sai-gon.pages.dev/` trả về 200 và đúng website. `README.md` có đủ 4 link (GitHub Pages, Cloudflare Pages, Source code, Báo cáo), mục Công nghệ thêm Cloudflare Pages → commit `3bdd108` và push. Sau đó tôi tự xoá 2 đơn test còn sót (SĐT 0900000001) trong Supabase Table Editor.

### Prompt 25 – Thanh toán mô phỏng (VietQR)
_(Trước đó tôi tự chạy `database/payment_update.sql` trên Supabase: thêm cột `payment_method`, `payment_status`; `create_booking` nhận `p_payment_method`; `get_my_bookings` trả thêm 2 cột; đơn đã thanh toán không đổi ngày / huỷ được.)_
> Hãy làm tính năng THANH TOÁN MÔ PHỎNG (không có tiền thật): 1. config.js thêm BANK_ID 'MB', BANK_ACCOUNT '0000000000', BANK_ACCOUNT_NAME 'XE DAO SAI GON DEMO'. 2. Form đặt xe thêm "Phương thức thanh toán" (Tiền mặt khi nhận xe – mặc định / Chuyển khoản (quét mã QR)); api.js gửi thêm p_payment_method. 3. Modal đặt xe thành công: chuyển khoản thì hiện mã QR từ img.vietqr.io (encodeURIComponent) + ngân hàng, số tài khoản, số tiền, nội dung = mã đơn, nút sao chép; ảnh QR lỗi thì chỉ hiện chữ; ghi rõ "Tài khoản demo phục vụ đồ án – vui lòng không chuyển tiền thật…". 4. Trang Đơn thuê: phương thức + nhãn "Chưa thanh toán" (vàng) / "Đã thanh toán" (xanh); đơn chuyển khoản chưa thanh toán có nút "Thanh toán" mở modal QR; đơn đã thanh toán ẩn Đổi ngày/Huỷ đơn, hiện "Đơn đã thanh toán – gọi hotline để thay đổi". 5. Giao diện theo DESIGN.md; cập nhật PRD.md, DATA.md, DESIGN.md, PROMPT_LOG.md. 6. Test tiền mặt, chuyển khoản, đổi paid trong Supabase, mobile, Console; xong commit và push.

**Kết quả:**
- Kiểm tra DB trước khi code: tạo thử đơn `transfer` qua RPC → trả về `payment_method/payment_status` đúng; phương thức sai bị từ chối ("Phương thức thanh toán không hợp lệ"); huỷ ngay đơn thử.
- Sửa: `js/config.js` (3 biến ngân hàng demo), `js/api.js` (`p_payment_method`), `js/utils.js` (`PAYMENT_METHODS`, `PAYMENT_STATUS_LABELS`, `buildVietQRUrl`, `paymentInfoHTML`, `qrFallback`, `bindCopyButtons`, `openPaymentModal` – dùng chung cho 2 trang), `xe-chi-tiet.html` + `js/bike-detail.js` (radio thanh toán, chú thích dưới nút đổi theo lựa chọn, modal có QR), `js/bookings.js` (nhãn + phương thức, nút "💳 Thanh toán", khoá đơn đã thanh toán), `css/style.css` (mục 24), `PRD.md` (F16, quy tắc, Non-Goal mới), `DATA.md` (2 cột, tham số RPC, lỗi mới, link VietQR), `DESIGN.md` (5.9, 5.11 khối chuyển khoản, 6.4, 6.5).
- Test: đặt tiền mặt → modal không có QR; đặt chuyển khoản → QR VietQR tải được, link đúng `MB-0000000000-compact2.png?amount=450000&addInfo=XD…&accountName=XE%20DAO%20SAI%20GON%20DEMO`; ảnh QR lỗi → còn đủ 5 dòng thông tin + cảnh báo; trang Đơn thuê hiện đúng nhãn và nút; trạng thái "paid" (giả lập dữ liệu trả về) → nhãn xanh, ẩn Đổi ngày/Huỷ, hiện dòng hotline; mobile 375px không tràn; Console sạch.
- Lỗi gặp & cách sửa: nút "Sao chép" báo lỗi khi Clipboard API bị chặn (trang không có focus / trình duyệt cũ / http) → `copyText` thêm cách dự phòng `execCommand('copy')`.
- Để lại 1 đơn chuyển khoản test (`XD261128-D877`, SĐT 0900000005) để tôi tự đổi `payment_status = paid` trong Supabase và kiểm tra.

### Prompt 26 – Thanh toán mô phỏng v2: thêm MoMo, ZaloPay, thẻ (demo)
_(Trước đó tôi chạy thêm `database/payment_update_v2.sql`: `payment_method` có thêm `momo`, `zalopay`, `card`; cột `paid_at`; RPC mới `simulate_payment(p_booking_code, p_phone)` đổi đơn ví / thẻ sang `paid`.)_
> Hãy làm tính năng THANH TOÁN MÔ PHỎNG: 1. Form đặt xe: radio Tiền mặt (mặc định) · Chuyển khoản ngân hàng (QR) · Ví MoMo (demo) · ZaloPay (demo) · Thẻ tín dụng/ghi nợ (demo); api.js gửi p_payment_method, thêm simulatePayment. 2. Chuyển khoản: QR VietQR + thông tin chữ + sao chép, ảnh lỗi chỉ hiện chữ, admin xác nhận. 3. MoMo / ZaloPay: modal "Thanh toán qua [ví] – MÔ PHỎNG", QR demo tạo bằng thư viện QR qua CDN (nội dung "XEDAOSAIGON-DEMO|<ví>|<mã đơn>|<số tiền>"), nút "Giả lập thanh toán thành công" → simulatePayment; KHÔNG dùng logo, màu hay bố cục giống ví thật. 4. Thẻ: thẻ thử nghiệm ĐIỀN SẴN và KHOÁ (4111 1111 1111 1111 · 12/30 · 123 · XE DAO SAI GON DEMO), ghi "Thẻ thử nghiệm – không nhập thẻ thật"; tuyệt đối không có ô nhập thẻ, không gửi / lưu thẻ. 5. Mọi modal ghi "Đây là thanh toán mô phỏng phục vụ đồ án, không trừ tiền thật." 6. Modal đặt xe thành công: tiền mặt như cũ, phương thức khác có nút "Thanh toán ngay". 7. Trang Đơn thuê: nhãn Chưa / Đã thanh toán, nút "Thanh toán" cho đơn chưa trả (trừ tiền mặt), đơn đã trả ẩn Đổi ngày / Huỷ. 8. Cập nhật PRD, DATA, DESIGN, PROMPT_LOG. 9. Test từng phương thức, mobile, Console; commit và push.

**Kết quả:**
- Kiểm tra DB trước: tạo được đơn `momo` / `zalopay` / `card`; `simulate_payment` từ chối đơn tiền mặt ("Phương thức này không hỗ trợ thanh toán mô phỏng") và SĐT sai; các đơn thử đã huỷ.
- Thư viện QR: `qrcode-generator@1.4.4` trên cdnjs, gắn **SRI** (tự tính sha512 khớp mã chính thức), chỉ nạp ở `xe-chi-tiet.html` và `don-thue.html`.
- Sửa: `js/api.js` (5 phương thức, `simulatePayment`), `js/utils.js` (`PAYMENT_METHODS` 5 loại + icon/kind, `paymentMethodOf`, `demoQrSVG`, `DEMO_CARD` chỉ để hiển thị, `openPaymentModal` chung cho chuyển khoản / ví / thẻ, dòng nhắc mô phỏng ở mọi modal), `js/bike-detail.js` (5 radio có icon, chú thích theo loại, modal thành công có nút "Thanh toán ngay" thay cho QR hiện sẵn), `js/bookings.js` (nút Thanh toán cho mọi phương thức trừ tiền mặt, giả lập xong cập nhật thẻ đơn ngay), `css/style.css`, `PRD.md`, `DATA.md` (5.6 `simulate_payment`, 5.8 QR demo, cột `paid_at`), `DESIGN.md` (5.11 modal thanh toán, sắp lại đúng thứ tự mục), `CLAUDE.md`.
- Test (SĐT 0900000006): tiền mặt → không có nút thanh toán; chuyển khoản → VietQR, không có nút giả lập; MoMo, ZaloPay, Thẻ → giả lập → DB `paid`, toast; thanh toán ZaloPay ngay ở trang Đơn thuê → thẻ đơn đổi "Đã thanh toán" và mất nút Đổi ngày / Huỷ; DB chặn huỷ / đổi ngày đơn đã trả; 4 ô thẻ đều `readonly`, không có `name`, không nằm trong form, gõ phím thật không đổi giá trị; mobile 375px không tràn; Console sạch.
- Đơn test còn lại: chuyển khoản `XD261128-19D2` (để tôi tự đổi paid trong Table Editor) và 4 đơn đã thanh toán `XD261128-C0BD`, `-6857`, `-1701`, `-7F94` (không huỷ được trên web → xoá tay trong Supabase).

### Prompt 27 – Chatbot "Trợ lý cơ bản" (theo từ khoá, không AI)
> Hãy thêm CHATBOT tư vấn dạng "Trợ lý cơ bản" (trả lời theo từ khoá, KHÔNG dùng AI, KHÔNG cần API key): 1. js/chatbot.js + CSS, nạp trên cả 5 trang; nút chat tròn nổi phía trên nút Zalo/Gọi (không chồng, không che nút "Xác nhận đặt xe" trên mobile); khung chat desktop 360x520, mobile gần toàn màn hình; tiêu đề "Trợ lý Xe Dạo Sài Gòn", lời chào, ô nhập, nút gửi, hiệu ứng "đang trả lời…", nút đóng; lịch sử trong sessionStorage. 2. Trả lời theo từ khoá tiếng Việt có dấu / không dấu cho các chủ đề: bảng giá, xe rẻ nhất, xe điện / không cần bằng, xe phượt, xe cao cấp, giấy tờ, tiền cọc, giao xe & phí, ưu đãi, cách đặt xe, đổi ngày / huỷ, thanh toán, giờ mở cửa, địa chỉ, hotline; danh sách xe và giá lấy từ getBikes(), gợi ý xe kèm link xe-chi-tiet.html?slug=...; liên hệ từ config.js. 3. 4–6 nút gợi ý nhanh; không hiểu thì trả lời lịch sự + gợi ý hotline/Zalo. 4. Cập nhật PRD, DESIGN, README, PROMPT_LOG. 5. Test ≥10 câu mẫu (có câu không dấu), link xe đúng, câu lạ, mobile 375px, Console; commit và push.

**Kết quả:**
- Tạo `js/chatbot.js`: nhận diện ý định bằng **cụm từ khoá không dấu** (câu hỏi bỏ dấu bằng `normalizeText` có sẵn trong utils.js), chấm điểm theo số từ khớp → cụm dài, cụ thể thắng; nhận ra **tên mẫu xe** ("vision", "air blade" – ưu tiên tên dài nhất nên không nhầm Air Blade với Blade) và **loại xe** ("gia xe ga" → bảng giá xe tay ga). Giá xe lấy từ `getBikes()` (tải 1 lần, lỗi thì báo + link trang Thuê xe); phí giao, ưu đãi, phương thức thanh toán lấy từ hằng số dùng chung; liên hệ từ `config.js`. Nút chat được chèn **vào đầu cụm nút nổi** của layout.js nên tự xếp trên Zalo/Gọi và kế thừa luật ẩn/đẩy lên trên mobile.
- Sửa: `css/style.css` (mục 25), 5 trang HTML nạp `chatbot.js`; `about.html` nạp thêm CDN Supabase + `api.js` để chatbot có giá thật; `PRD.md` (F17), `DESIGN.md` (5.4 cụm nút nổi, 5.12 khung chat), `README.md` (tính năng chatbot + thanh toán mô phỏng, thứ tự chạy 3 file SQL), `CLAUDE.md`.
- Test: 29 câu mẫu (có dấu, không dấu, có dấu câu) – VD "khong co bang lai" → VinFast Evo200 + link; "gia xe ga" → 4 xe tay ga + link; "vision gia bao nhieu" → Honda Vision; "giao xe san bay bao nhieu" → bảng phí giao; "abc xyz con meo" → câu mặc định + hotline/Zalo. Gõ phím thật + Enter, bấm chip gợi ý, hiệu ứng "đang trả lời" + khoá nút gửi, lịch sử còn khi chuyển trang, Esc đóng; mobile 375px: 3 nút nổi không chồng nhau, không đè thanh tổng tiền / nút "Xác nhận đặt xe", khung chat gần toàn màn hình; bấm link xe trong chat sang đúng trang; Console sạch ở cả 5 trang.
- Lỗi khi test & cách sửa: "doi ngay thue the nao" bị hiểu thành "cách đặt xe" (cụm "thue the nao" 3 từ thắng "doi ngay" 2 từ) → thêm cụm "doi ngay thue" và xếp ý định đổi/huỷ lên trước đặt xe (hoà điểm thì ý định đứng trước thắng).

### Prompt 28 – Cập nhật báo cáo và README (Claude)
**Công cụ:** Claude (claude.ai, Project "project thi")
> cập nhật lại file bài làm word và readme.md

**Kết quả:**
- Báo cáo `BaiLam_VuTienDung.docx` (và bản xuất `BaiLam_VuTienDung.pdf`) thêm mục **Thanh toán mô phỏng**, mục **Chatbot**, ảnh chụp giao diện mới, và thứ tự prompt 23–28.
- `README.md` thêm link báo cáo PDF (kèm bản Word), mục **Kiểm tra nhanh** (6 bước cho giảng viên: đặt xe → giả lập thanh toán → đổi ngày → huỷ → chatbot → Maps / YouTube), ghi chú bảo mật (thông tin liên hệ & tài khoản ngân hàng là demo, không lưu thẻ, repo chỉ có publishable key) và cách admin xác nhận `payment_status` trong Table Editor.
- Đưa lên GitHub bằng Claude Code: file PDF tải về có tên `BaiLam_VuTienDung (1).pdf` không khớp link trong README → đổi tên thành `BaiLam_VuTienDung.pdf`; quét README, Word, PDF không có key bí mật; commit "Cập nhật báo cáo (PDF + Word) và README" và push.

---

## Tổng kết

| Hạng mục | Kết quả |
|---|---|
| Website (GitHub Pages) | https://dungpython.github.io/xe-dao-sai-gon/ |
| Website (Cloudflare Pages) | https://xe-dao-sai-gon.pages.dev/ |
| Source code | https://github.com/dungpython/xe-dao-sai-gon |
| Số trang | 5 (Trang chủ, Về chúng tôi, Danh sách xe, Chi tiết xe, Đơn thuê) |
| Thao tác DB | INSERT (đặt xe) · UPDATE (đổi ngày) · DELETE (huỷ đơn) · SELECT (xem xe, tra cứu) – qua 4 RPC + RLS |
| Thanh toán | Mô phỏng, 5 phương thức: tiền mặt · chuyển khoản VietQR tới tài khoản demo (admin xác nhận) · ví MoMo / ZaloPay / thẻ (demo, nút giả lập → RPC `simulate_payment`) |
| Chatbot | "Trợ lý cơ bản" theo từ khoá tiếng Việt (không AI, không API key), giá xe lấy thật từ DB, có trên cả 5 trang |
| Nhúng | Google Maps (About + footer), YouTube (Trang chủ) |
| Lỗi đáng chú ý đã sửa | Ảnh .png ≠ .jpg trong DB; trùng tên hàm `getMyBookings`; `hidden` bị CSS ghi đè; focus modal; màu tự chế |
