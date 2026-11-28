# PRD – Xe Dạo Sài Gòn

> Product Requirements Document: mô tả website **làm gì, cho ai, có những chức năng nào**.
> Giao diện chi tiết xem `DESIGN.md`, dữ liệu xem `DATA.md`.

## 1. Tổng quan (Overview)

| Mục | Nội dung |
|---|---|
| Tên ứng dụng | **Xe Dạo Sài Gòn** – website cho thuê xe máy du lịch tại TP.HCM |
| Thương hiệu | Hư cấu (đồ án học tập). Logo riêng: `images/logo.png` |
| Vấn đề | Khách du lịch đến TP.HCM muốn tự do khám phá thành phố bằng xe máy nhưng không biết thuê ở đâu uy tín, giá bao nhiêu, thủ tục ra sao, có giao xe tận nơi không. |
| Giải pháp | Website giới thiệu dịch vụ, cho xem danh sách xe kèm giá rõ ràng, đặt xe online trong 1 phút, tự tra cứu – đổi ngày – huỷ đơn bằng mã đơn + số điện thoại. |
| Đối tượng | Khách du lịch trong nước và nước ngoài (18–45 tuổi), người công tác ngắn ngày tại TP.HCM, dùng điện thoại là chính. |
| Phong cách tham khảo | Trang dịch vụ thuê xe của hoianit.com (bố cục landing page bán hàng: thống kê nhanh, tab lọc loại xe, bảng giá, chính sách, FAQ, nút liên hệ nổi). Nội dung và hình ảnh là của Xe Dạo Sài Gòn, không sao chép. |

## 2. Mục tiêu (Goals)

1. Khách tìm được xe phù hợp trong ≤ 3 lần bấm từ trang chủ.
2. Khách đặt xe thành công và nhận **mã đơn** trong ≤ 1 phút.
3. Khách tự **đổi ngày** hoặc **huỷ đơn** mà không cần gọi điện.
4. Đạt đủ 7 tiêu chí chấm điểm của đề cuối khoá (xem mục 9).

## 3. User Stories

- Là **khách du lịch**, tôi muốn xem bảng giá các loại xe để chọn xe hợp túi tiền.
- Là **khách du lịch**, tôi muốn lọc xe theo loại (xe số, tay ga, côn tay, điện, cao cấp) để nhanh chóng tìm xe mình biết chạy.
- Là **khách chưa có bằng lái**, tôi muốn biết xe nào không cần bằng để thuê đúng luật.
- Là **khách vừa xuống sân bay**, tôi muốn được giao xe tận nơi để không phải tự đi tìm tiệm.
- Là **khách đã đặt xe**, tôi muốn đổi ngày thuê khi lịch trình thay đổi.
- Là **khách đã đặt xe**, tôi muốn huỷ đơn khi không đi nữa.
- Là **chủ tiệm (admin)**, tôi muốn xem/sửa danh sách xe và đơn thuê trong Supabase Table Editor.

## 4. Danh sách chức năng (Functional Requirements)

| # | Chức năng | Trang | Thao tác DB | Ưu tiên |
|---|---|---|---|---|
| F1 | Header/footer/menu dùng chung, liên kết đủ 5 trang, nút liên hệ nổi (Zalo, Gọi) | Tất cả | – | Must |
| F2 | Form tìm xe nhanh ở hero (ngày nhận, ngày trả, loại xe) → chuyển sang Danh sách xe kèm tham số | Trang chủ | – | Must |
| F3 | Xe nổi bật (featured) + tab lọc theo loại | Trang chủ | SELECT | Must |
| F4 | Bảng giá so sánh: Xe – Loại – Giá/ngày – Phù hợp với | Trang chủ | SELECT | Must |
| F5 | Danh sách xe: lọc loại, hãng, "không cần bằng lái"; sắp xếp giá tăng/giảm; tìm theo tên | Danh sách xe | SELECT | Must |
| F6 | Chi tiết xe: ảnh, thông số, giá, mô tả, chính sách; xe gợi ý cùng loại | Chi tiết xe | SELECT | Must |
| F7 | **Đặt xe**: form + tính tiền tạm thời theo thời gian thực → tạo đơn, hiện mã đơn | Chi tiết xe | **INSERT** (RPC `create_booking`) | Must |
| F8 | **Tra cứu đơn**: nhập SĐT + mã đơn; tự hiện các đơn đã đặt trên máy này (localStorage) | Đơn thuê | SELECT (RPC `get_my_bookings`) | Must |
| F9 | **Đổi ngày thuê** → tính lại tiền | Đơn thuê | **UPDATE** (RPC `update_booking_dates`) | Must |
| F10 | **Huỷ đơn** (có hộp xác nhận) | Đơn thuê | **DELETE** (RPC `cancel_booking`) | Must |
| F11 | Nhúng **Google Maps** địa chỉ tiệm | Về chúng tôi + footer | – | Must |
| F12 | Nhúng **video YouTube** giới thiệu Sài Gòn | Trang chủ | – | Must |
| F13 | FAQ dạng accordion, thủ tục & chính sách | Trang chủ / Về chúng tôi | – | Should |
| F14 | Đánh giá khách hàng (dữ liệu tĩnh trong JS) | Trang chủ | – | Should |
| F15 | Trang Admin tự làm | – | – | Won't (dùng Supabase Table Editor) |
| F16 | **Thanh toán mô phỏng** – 5 phương thức khi đặt xe: Tiền mặt khi nhận xe (mặc định) · Chuyển khoản ngân hàng (mã VietQR, admin xác nhận) · Ví MoMo (demo) · ZaloPay (demo) · Thẻ tín dụng/ghi nợ (demo, thẻ thử nghiệm điền sẵn). Ví / thẻ có nút "Giả lập thanh toán thành công". Trang Đơn thuê hiện trạng thái thanh toán và nút "Thanh toán" | Chi tiết xe + Đơn thuê | INSERT (`p_payment_method`), SELECT, **UPDATE** (RPC `simulate_payment`) | Should |
| F17 | **Chatbot "Trợ lý cơ bản"** – nút chat nổi trên cả 5 trang; trả lời theo **từ khoá tiếng Việt** (có dấu / không dấu), **không dùng AI, không cần API key**: bảng giá, xe rẻ nhất, xe điện / không cần bằng, xe phượt, xe cao cấp, giấy tờ, tiền cọc, giao xe & phí, ưu đãi, cách đặt xe, đổi ngày / huỷ, thanh toán, giờ mở cửa, địa chỉ, hotline. Giá xe lấy thật từ DB, gợi ý xe kèm link chi tiết; 6 nút gợi ý nhanh; câu lạ → trả lời lịch sự + gợi ý hotline / Zalo; lịch sử giữ trong phiên | Tất cả | SELECT (`getBikes`) | Should |

### Quy tắc nghiệp vụ (logic)

- **Số ngày thuê** = ngày trả − ngày nhận (tối thiểu 1, tối đa 30).
- Ngày nhận ≥ hôm nay (giờ Việt Nam); ngày trả > ngày nhận.
- **Tiền thuê** = giá/ngày × số ngày × số xe (1–5 xe).
- **Ưu đãi** (chỉ áp 1 cái, ưu tiên cái lớn hơn): thuê ≥ 3 xe giảm 15%; nếu không thì thuê ≥ 7 ngày giảm 10%.
- **Phí giao xe** (1 lần/đơn): Nhận tại tiệm 0đ · Giao nội thành bán kính 5km 30.000đ · Giao sân bay Tân Sơn Nhất 100.000đ. Nếu chọn giao xe thì bắt buộc nhập địa chỉ.
- **Tổng tiền** = tiền thuê − ưu đãi + phí giao xe. Hiển thị dạng `150.000đ`.
- Số điện thoại: 10 chữ số, bắt đầu bằng 0. Họ tên ≥ 2 ký tự. Email không bắt buộc.
- Chỉ được đổi ngày/huỷ khi **chưa qua ngày nhận xe** và **chưa thanh toán** (đơn đã thanh toán phải gọi hotline để đổi / huỷ và hoàn tiền).
- **Thanh toán** (mô phỏng, không trừ tiền thật): đơn mới luôn "Chưa thanh toán".
  - Tiền mặt: trả khi nhận xe, không có nút thanh toán.
  - Chuyển khoản: mã VietQR tới **tài khoản demo**, nội dung chuyển khoản = mã đơn; admin đổi sang "Đã thanh toán" trong Supabase Table Editor.
  - Ví MoMo / ZaloPay / Thẻ: modal mô phỏng → nút "Giả lập thanh toán thành công" gọi RPC `simulate_payment` → "Đã thanh toán". Thẻ là **thẻ thử nghiệm điền sẵn, khoá** – không có ô cho khách nhập, không gửi / lưu thông tin thẻ. Không dùng logo, màu hay bố cục giống ví thật.
- Mã đơn dạng `XD261128-A1B2`, do database sinh ra.
- Giá được **database tính lại** khi lưu; số tiền ở trình duyệt chỉ để xem trước.

## 5. Non-Goals (ngoài phạm vi phiên bản này)

- Thanh toán mô phỏng, không kết nối cổng thật (VietQR trỏ tới tài khoản demo; ví MoMo / ZaloPay / thẻ chỉ là giả lập, không gọi API của ví hay ngân hàng).
- Không đăng ký/đăng nhập tài khoản khách hàng.
- Không kiểm tra xe còn trống theo ngày (tồn kho theo lịch).
- Không đa ngôn ngữ (chỉ tiếng Việt).
- Không gửi email/SMS xác nhận.
- Không làm trang admin riêng; không ứng dụng mobile.

## 6. Luồng sử dụng (User Flows)

**Luồng chính – Đặt xe**
1. Trang chủ → nhập ngày nhận/ngày trả, chọn loại xe → bấm "Tìm xe".
2. Danh sách xe (đã lọc sẵn) → bấm "Đặt xe" trên 1 thẻ xe.
3. Chi tiết xe → form đã điền sẵn ngày → nhập họ tên, SĐT, hình thức nhận xe, số xe → thấy tổng tiền cập nhật ngay.
4. Bấm "Xác nhận đặt xe" → nút hiện loading → modal thành công hiện **mã đơn** + nút "Xem đơn của tôi". Mã đơn + SĐT được lưu vào localStorage.

**Luồng phụ – Đổi ngày / Huỷ**
1. Menu "Đơn thuê" → các đơn đã đặt trên máy tự hiện (hoặc nhập SĐT + mã đơn → "Tra cứu").
2. Bấm "Đổi ngày" → chọn ngày mới → thấy tiền mới → "Lưu" → toast thành công, thẻ đơn cập nhật.
3. Bấm "Huỷ đơn" → hộp xác nhận → "Đồng ý huỷ" → toast thành công, thẻ đơn biến mất.

## 7. Giao diện dự kiến (Design Considerations)

5 trang, dùng chung header/footer (chi tiết trong `DESIGN.md`):

| Trang | File | Vai trò |
|---|---|---|
| Trang chủ | `index.html` | Landing page bán hàng |
| Về chúng tôi | `about.html` | Câu chuyện, cam kết, thủ tục, Google Maps |
| Danh sách xe | `xe.html` | Lọc/sắp xếp/tìm kiếm |
| Chi tiết xe | `xe-chi-tiet.html?slug=honda-vision` | Thông tin xe + form đặt xe |
| Đơn thuê | `don-thue.html` | Tra cứu, đổi ngày, huỷ |

## 8. Ràng buộc kỹ thuật (Technical Considerations)

- HTML5, CSS3, JavaScript thuần. Không framework, không build tool, không backend.
- Database **Supabase** (PostgreSQL), gọi bằng `@supabase/supabase-js@2` qua CDN.
- Bảng `motorbikes` đọc công khai; bảng `bookings` bị RLS chặn, chỉ thao tác qua 4 hàm RPC (xem `DATA.md`).
- Chỉ dùng **publishable/anon key** trong `js/config.js`. Tuyệt đối không dùng secret/service_role key.
- Đường dẫn tương đối để chạy trên GitHub Pages (`https://<user>.github.io/<repo>/`).
- Chạy local bằng Live Server.
- Ảnh xe ≤ 200KB, tỉ lệ vuông (800×800), đặt trong `images/xe/`.

## 9. Tiêu chí thành công (Success Metrics) – khớp đề thi

| Tiêu chí đề | Cách kiểm tra |
|---|---|
| ≥ 3 trang: Home, About, Detail | Mở được 5 trang, menu liên kết đủ |
| Có database | Danh sách xe tải từ Supabase |
| ≥ 2 chức năng sửa DB | Đặt xe (INSERT), đổi ngày (UPDATE), huỷ (DELETE) chạy được trên link deploy |
| Nhúng Map/YouTube | Map ở About + footer, video ở trang chủ hiển thị |
| File .md | PRD, DESIGN, DATA, README, CLAUDE, PROMPT_LOG trong repo |
| GitHub public | Mở link repo khi chưa đăng nhập vẫn xem được |
| Deploy | Link GitHub Pages hoạt động, F12 Console không lỗi |
| Logo | Cùng 1 logo ở header, footer, favicon |
| UX | Responsive 375px / 768px / 1280px; có loading, toast, trạng thái trống |

## 10. Câu hỏi còn mở (Open Questions)

- Ảnh xe: tự chụp/tải ảnh xe phổ thông hay dùng ảnh minh hoạ? (mặc định: ảnh minh hoạ, đặt đúng tên file trong `DATA.md`)
- ID video YouTube giới thiệu Sài Gòn sẽ dùng video nào?

## 11. Kế hoạch phát hành (thứ tự module)

| Module | Nội dung | Phụ thuộc |
|---|---|---|
| M0 | Khung project, `css/style.css`, `js/layout.js` (header/footer/nút nổi), `js/utils.js`, 5 trang rỗng liên kết nhau | – |
| M1 | Kết nối Supabase (`js/config.js`, `js/api.js`), Danh sách xe + bộ lọc | M0 |
| M2 | Trang chủ đầy đủ các section | M1 |
| M3 | Chi tiết xe + form đặt xe (INSERT) | M1 |
| M4 | Đơn thuê: tra cứu, đổi ngày (UPDATE), huỷ (DELETE) | M3 |
| M5 | Về chúng tôi + Google Maps; video YouTube | M0 |
| M6 | Kiểm thử UX, responsive, SEO cơ bản, sửa lỗi | Tất cả |
| M7 | Push GitHub, bật GitHub Pages, test trên link thật | M6 |
