# DESIGN – Xe Dạo Sài Gòn

> Mô tả **giao diện trông như thế nào**: màu, chữ, bố cục từng trang, component, trạng thái tương tác, responsive.
> Bố cục lấy cảm hứng từ trang dịch vụ thuê xe của hoianit.com (landing page bán hàng nhiều CTA). Màu sắc, logo, nội dung là của riêng Xe Dạo Sài Gòn.

## 1. Định hướng thị giác

- Tinh thần: **trẻ trung – năng động – nắng Sài Gòn**, thân thiện như người bạn địa phương.
- Giọng văn: xưng **"tụi mình"**, gọi khách là **"bạn"**; câu ngắn, nhiều lời mời hành động.
- Nền sáng, nhiều khoảng trắng, nút chính màu cam nổi bật.

## 2. Màu sắc (CSS variables trong `:root`)

| Biến | Mã màu | Dùng cho |
|---|---|---|
| `--primary` | `#F26B1D` | Nút chính, giá tiền, link hover, điểm nhấn |
| `--primary-dark` | `#C9530F` | Hover nút chính |
| `--secondary` | `#0F4C5C` | Header topbar, footer, tiêu đề lớn |
| `--accent` | `#FFC93C` | Nhãn giảm giá, ngôi sao đánh giá, badge "Nổi bật" |
| `--success` | `#2E9E5B` | Toast thành công, nhãn "Không cần bằng" |
| `--danger` | `#D64545` | Lỗi form, nút huỷ đơn |
| `--zalo` | `#0068FF` | Nút Chat Zalo |
| `--bg` | `#FFFFFF` | Nền chính |
| `--bg-soft` | `#FFF6EE` | Nền section xen kẽ |
| `--text` | `#1F2933` | Chữ chính |
| `--text-muted` | `#6B7280` | Chữ phụ, thông số |
| `--border` | `#E5E7EB` | Viền card, input |

Logo phải tương phản tốt trên nền trắng (header) và nền `--secondary` (footer). Nếu logo khó nhìn trên nền tối, đặt logo trong khung tròn trắng ở footer.

## 3. Chữ (Typography)

- Font: **Be Vietnam Pro** (Google Fonts, weight 400/500/600/700/800) – hiển thị tiếng Việt đẹp.
- H1 hero: 44px/800 (mobile 30px) · H2 section: 32px/700 (mobile 24px) · H3 card: 18px/600
- Body: 16px/400, line-height 1.6 · Chữ phụ: 14px
- Giá tiền: 20px/700 màu `--primary`; giá gốc 14px gạch ngang màu `--text-muted`.

## 4. Lưới, khoảng cách, bo góc

- Container tối đa 1200px, padding ngang 20px.
- Khoảng cách section: 80px (mobile 56px). Bội số 8px cho margin/padding.
- Bo góc: card 16px, nút 999px (dạng viên thuốc), input 10px.
- Đổ bóng card: `0 4px 20px rgba(15,76,92,.08)`; hover: nâng lên 4px, bóng đậm hơn.
- Breakpoints: mobile < 768px · tablet 768–1023px · desktop ≥ 1024px.

## 5. Component dùng chung

### 5.1 Topbar (desktop)
Nền `--secondary`, chữ trắng 14px: `🕗 7:00 – 21:00 mỗi ngày` · `✉ hello@xedaosaigon.vn` · bên phải `📞 0202 123 456`. Ẩn trên mobile.

### 5.2 Header (sticky)
Nền trắng, bóng nhẹ khi cuộn. Trái: logo (cao 48px) + chữ "Xe Dạo Sài Gòn". Giữa: menu `Trang chủ · Thuê xe · Về chúng tôi · Đơn thuê`. Phải: nút cam **"Đặt xe ngay"** → `xe.html`.
Trang hiện tại: chữ màu `--primary` + gạch chân. Mobile: nút hamburger mở menu trượt từ phải, có lớp phủ tối; bấm link hoặc lớp phủ thì đóng.

### 5.3 Footer
Nền `--secondary`, chữ trắng 85%. 4 cột (mobile xếp dọc):
1. Logo + 1 câu giới thiệu + icon mạng xã hội.
2. Liên kết: các trang chính.
3. Liên hệ: địa chỉ **68 Phan Huy Ích, Phường Tân Sơn, TP.HCM**, hotline, Zalo, email, giờ mở cửa.
4. Bản đồ Google Maps nhỏ (iframe cao 180px, bo góc).
Dòng cuối: `© 2026 Xe Dạo Sài Gòn – Đồ án học tập.` + dòng nhỏ: `Địa chỉ, số điện thoại và email là thông tin demo phục vụ đồ án học tập.`

### 5.4 Nút liên hệ nổi
Góc phải dưới, xếp dọc từ trên xuống: tròn 52px (mobile 48px) **Trợ lý** (nền `--secondary`, icon bong bóng chat – mở chatbot 5.12) · **Zalo** (xanh `--zalo`) · **Gọi** (cam, có hiệu ứng nhấp nháy vòng). Có tooltip khi hover. Trên mobile không che nút "Xác nhận đặt xe" (cả cụm đẩy lên trên thanh tổng tiền, ẩn khi form đặt xe đang hiện).

### 5.5 Thẻ xe (BikeCard)
- Ảnh vuông 1:1, `object-fit: cover`, bo góc trên.
- Góc trái trên: nhãn loại xe (chip trắng). Góc phải trên: nhãn giảm giá `-10%` (nền `--accent`) nếu có `old_price`.
- Nhãn xanh "Không cần bằng" nếu `license_required = false`.
- Tên xe (H3) · dòng thông số `110cc · Số tự động · 2 chỗ` · giá `150.000đ/ngày` (+ giá gốc gạch ngang).
- 2 nút: viền "Chi tiết" và đặc cam "Đặt xe" → cùng đến `xe-chi-tiet.html?slug=...` (nút "Đặt xe" cuộn đến form `#dat-xe`).
- Lưới: 4 cột desktop, 3 tablet, 2 mobile (≥ 360px), 1 cột < 360px.

### 5.6 Nút
- Chính: nền `--primary`, chữ trắng, padding 12×24; hover `--primary-dark`; focus có viền ngoài 3px.
- Phụ: viền `--primary`, chữ `--primary`; hover nền `--bg-soft`.
- Nguy hiểm: nền `--danger`.
- **Loading**: chữ đổi thành "Đang xử lý…" + vòng xoay, nút bị vô hiệu hoá.
- **Disabled**: mờ 50%, con trỏ `not-allowed`.

### 5.7 Form
- Label phía trên input, dấu `*` đỏ cho trường bắt buộc. Input cao 48px.
- **Lỗi**: viền `--danger` + dòng chữ đỏ 13px ngay dưới input; kiểm tra khi rời ô (blur) và khi bấm gửi.
- Ô ngày dùng `<input type="date">`, `min` = hôm nay.

### 5.8 Toast
Góc phải trên (mobile: trên cùng giữa), tự ẩn sau 3,5 giây, có nút ×. Màu: thành công `--success`, lỗi `--danger`, thông tin `--secondary`.

### 5.9 Modal
Lớp phủ đen 50%, hộp trắng bo 16px, tối đa 480px. Đóng bằng nút ×, phím Esc, bấm ra ngoài. Dùng cho: đặt xe thành công, đổi ngày, xác nhận huỷ, thanh toán (5.11).

### 5.10 Trạng thái
- **Đang tải**: khung xương (skeleton) xám nhấp nháy thay cho thẻ xe.
- **Trống**: icon + "Không tìm thấy xe phù hợp" + nút "Xoá bộ lọc".
- **Lỗi kết nối**: "Không tải được dữ liệu, vui lòng thử lại" + nút "Thử lại".

### 5.12 Chatbot "Trợ lý Xe Dạo Sài Gòn"
- **Khung chat**: desktop 360×520px ở góc phải dưới (đè lên chỗ cụm nút nổi – cụm nút tạm ẩn khi khung mở); mobile gần toàn màn hình (cách mép 8px), khoá cuộn trang phía sau. Thẻ trắng bo 16px, bóng đậm.
- **Đầu khung**: nền `--secondary`, chữ trắng: logo tròn + "Trợ lý Xe Dạo Sài Gòn" + dòng phụ "Trả lời tự động · tư vấn cơ bản" + nút × (cũng đóng bằng phím Esc).
- **Vùng tin nhắn**: nền `--bg-soft`. Tin của bot: bong bóng trắng viền `--border`, bên trái; tin của khách: bong bóng `--primary` chữ trắng, bên phải. Link trong tin màu `--primary`, gạch chân. Danh sách xe: mỗi dòng "Tên xe (link) – **giá**/ngày", ngăn bằng gạch đứt.
- **Đang trả lời…**: bong bóng bot có 3 chấm nhấp nháy (~0,6 giây), nút gửi bị khoá.
- **Gợi ý nhanh**: hàng chip viên thuốc viền cam, cuộn ngang: Bảng giá · Không có bằng lái · Giao xe sân bay · Cách đặt xe · Thanh toán · Đổi ngày / huỷ đơn.
- **Ô nhập**: viên thuốc cao 44px + nút gửi tròn cam 44px. Mobile cỡ chữ 16px (tránh iOS tự phóng to).
- Lời chào mặc định ghi rõ là trợ lý tự động, trả lời theo từ khoá, kèm hotline.

### 5.11 Modal thanh toán (MÔ PHỎNG)
Nguyên tắc chung: **không dùng logo, màu nhận diện hay bố cục giống trang MoMo / ZaloPay / ngân hàng thật** – chỉ ghi tên ví + icon chung (🏦 📱 💳) và màu của DESIGN.
- Đầu mọi modal: hộp nền `--bg-soft` viền đứt `--primary`: "🧪 Đây là thanh toán mô phỏng phục vụ đồ án, không trừ tiền thật." Sau đó dòng "Đơn XD… · Số tiền …" (số tiền màu `--primary`).
- **Chuyển khoản** (tiêu đề "Thanh toán chuyển khoản"): thẻ trắng viền `--border`, bo 16px. Ảnh **mã VietQR** rộng 220px (mobile 200px) + "Mở app ngân hàng → Quét mã QR" (ảnh lỗi → bỏ khối ảnh, chỉ giữ chữ). Danh sách 2 cột ngăn gạch đứt: Ngân hàng · Số tài khoản · Chủ tài khoản · Số tiền · Nội dung CK (= mã đơn); 3 dòng có nút viên thuốc viền cam "Sao chép". Hộp vàng nhạt "⚠️ Tài khoản demo… vui lòng không chuyển tiền thật…". Dòng phụ "Trạng thái thanh toán do tụi mình xác nhận…". Nút "Đã hiểu".
- **Ví MoMo / ZaloPay** (tiêu đề "Thanh toán qua [tên ví] – MÔ PHỎNG"): mã **QR demo** SVG 200px nền trắng viền `--border` (thư viện lỗi → dòng chữ thay thế) + "Mã QR demo chỉ chứa thông tin đơn…"; danh sách Ví (📱 tên ví + chip "Mô phỏng") · Mã đơn · Số tiền. Nút phụ "Để sau" + nút chính "Giả lập thanh toán thành công" (loading khi gửi).
- **Thẻ** (tiêu đề "Thanh toán bằng thẻ – MÔ PHỎNG"): khung thẻ nền gradient `--secondary`, chữ trắng, chip "Mô phỏng"; 4 ô **readonly** điền sẵn (Số thẻ 4111 1111 1111 1111 · Hết hạn 12/30 · CVV 123 · Tên XE DAO SAI GON DEMO), con trỏ `not-allowed`. Hộp vàng nhạt "🔒 Thẻ thử nghiệm – không nhập thẻ thật…". Nút như ví. **Không có ô cho khách tự nhập thẻ.**

## 6. Bố cục từng trang

### 6.1 Trang chủ – `index.html`
Thứ tự section (nền xen kẽ trắng / `--bg-soft`):
1. **Hero**: 2 cột. Trái: H1 "Thuê xe máy dạo Sài Gòn – Giao xe tận nơi", đoạn mô tả 2 dòng, 3 nút: "Chat Zalo" · "Gọi ngay" · "Chỉ đường" (mở Google Maps). Dưới là **form tìm xe nhanh** dạng thẻ trắng: Ngày nhận · Ngày trả · Loại xe · nút "Tìm xe" → `xe.html?category=&pickup=&return=`. Phải: ảnh xe/khung cảnh Sài Gòn. Mobile: ảnh lên trên, form full width.
2. **Thống kê nhanh**: 5 thẻ ngang (mobile cuộn ngang): "Từ 120.000đ/ngày" · "12+ dòng xe" · "Giao xe 30 phút" · "Hỗ trợ 24/7" · "Thủ tục 5 phút".
3. **Xe nổi bật**: H2 + **thanh tab lọc** `Tất cả · Xe số · Xe tay ga · Xe côn tay · Xe điện · Cao cấp` (tab đang chọn nền cam) + lưới thẻ xe `featured = true` + nút "Xem tất cả xe".
4. **Bảng giá**: bảng 4 cột `Xe | Loại | Giá/ngày | Phù hợp với`, dòng xen màu; mobile cuộn ngang. Bên dưới 2 thẻ nhỏ: **Phí giao xe** (Tại tiệm 0đ · Nội thành 30.000đ · Sân bay 100.000đ) và **Ưu đãi** (≥ 7 ngày giảm 10% · ≥ 3 xe giảm 15%).
5. **Vì sao chọn tụi mình**: 4 thẻ icon (Xe đời mới bảo dưỡng định kỳ · Tặng 2 mũ bảo hiểm + áo mưa · Giao nhận tận nơi · Cứu hộ 24/7).
6. **Video**: H2 "Sài Gòn trên hai bánh" + iframe YouTube tỉ lệ 16:9, bo góc, `loading="lazy"`.
7. **Đánh giá khách hàng**: 3 thẻ (avatar chữ cái, tên, quốc gia, 5 sao, lời nhận xét).
8. **Thủ tục 3 bước**: Chọn xe online → Nhận xe (CCCD/hộ chiếu hoặc cọc) → Trả xe & thanh toán.
9. **FAQ**: accordion 5 câu (bằng lái, giấy tờ, xăng, hỏng xe, trả trễ). Mở 1 câu thì câu khác đóng.
10. **CTA cuối**: dải nền cam "Sẵn sàng dạo Sài Gòn chưa?" + nút trắng "Chọn xe ngay".

### 6.2 Về chúng tôi – `about.html`
1. Banner nhỏ (tiêu đề + breadcrumb `Trang chủ / Về chúng tôi`).
2. Câu chuyện: 2 cột ảnh + văn bản.
3. Cam kết: 4 thẻ icon.
4. Thủ tục & chính sách: giấy tờ cần có, tiền cọc, quy định trả trễ, giới hạn chở 2 người lớn.
5. **Liên hệ & bản đồ**: trái là thông tin liên hệ + nút Zalo/Gọi; phải là iframe Google Maps cao 400px (mobile 300px).

### 6.3 Danh sách xe – `xe.html`
- Banner nhỏ + breadcrumb.
- Desktop: **sidebar trái 280px** (Tìm theo tên · Loại xe (radio) · Hãng (checkbox) · Chỉ xe không cần bằng (toggle) · nút "Xoá bộ lọc"); bên phải: thanh trên `Tìm thấy N xe` + select sắp xếp (Nổi bật · Giá tăng dần · Giá giảm dần), dưới là lưới thẻ xe 3 cột.
- Mobile: nút "Bộ lọc" mở sidebar dạng ngăn kéo từ dưới lên.
- Đọc tham số URL (`category`, `pickup`, `return`) để chọn sẵn bộ lọc và truyền ngày sang trang chi tiết.

### 6.4 Chi tiết xe – `xe-chi-tiet.html?slug=...`
- Breadcrumb `Trang chủ / Thuê xe / Honda Vision`.
- 2 cột: trái ảnh lớn vuông; phải tên xe, nhãn loại, giá, bảng thông số (Hãng, Dung tích, Hộp số, Số chỗ, Bằng lái), mô tả, "Phù hợp với", danh sách "Đã bao gồm: 2 mũ bảo hiểm, áo mưa, khoá chống trộm".
- **Form đặt xe `#dat-xe`** (thẻ nổi, desktop dính khi cuộn): Ngày nhận* · Ngày trả* · Số xe (1–5)* · Hình thức nhận xe* (radio 3 lựa chọn, kèm phí) · Địa chỉ giao (chỉ hiện khi chọn giao xe)* · Họ tên* · SĐT* · Email · Ghi chú · **Phương thức thanh toán*** (radio cùng kiểu "Hình thức nhận xe", mỗi dòng có icon: 💵 Tiền mặt khi nhận xe – mặc định · 🏦 Chuyển khoản ngân hàng (QR) · 📱 Ví MoMo (demo) · 📱 ZaloPay (demo) · 💳 Thẻ tín dụng/ghi nợ (demo); chữ phụ bên phải ẩn trên mobile).
- **Ô tính tiền** cập nhật ngay: `150.000đ × 3 ngày × 1 xe` · Ưu đãi · Phí giao · **Tổng cộng** (to, màu cam).
- Nút "Xác nhận đặt xe" (loading khi gửi); dòng chú thích dưới nút đổi theo phương thức thanh toán. Thành công → modal: icon ✓, "Đặt xe thành công!", **mã đơn** to + nút copy, tóm tắt (có dòng "Thanh toán"), tổng tiền; tiền mặt → như cũ; phương thức khác → hộp vàng nhạt "Đơn đang Chưa thanh toán…" + nút chính full width "[icon] Thanh toán ngay" mở **modal thanh toán (5.11)** tương ứng; nút "Xem đơn của tôi" → `don-thue.html`.
- Dưới cùng: "Xe cùng loại" (tối đa 4 thẻ).
- Slug không tồn tại → trạng thái trống "Không tìm thấy xe" + nút về Danh sách xe.

### 6.5 Đơn thuê – `don-thue.html`
- Banner nhỏ + breadcrumb.
- Thẻ tra cứu: SĐT* + Mã đơn* + nút "Tra cứu".
- Mục "Đơn đã đặt trên thiết bị này" (từ localStorage) tự tải khi mở trang.
- **Thẻ đơn**: ảnh xe nhỏ, tên xe, mã đơn, ngày nhận → ngày trả (số ngày), số xe, hình thức nhận, **phương thức thanh toán**, tổng tiền, 2 nhãn: trạng thái đơn ("Chờ xác nhận" vàng / "Đã xác nhận" xanh) + trạng thái thanh toán ("Chưa thanh toán" vàng / "Đã thanh toán" xanh). Nút: "💳 Thanh toán" (chính, với mọi đơn **chưa thanh toán trừ tiền mặt** → mở modal 5.11 theo phương thức; ví / thẻ giả lập xong thì thẻ đơn đổi ngay sang "Đã thanh toán") · "Đổi ngày" (phụ) · "Huỷ đơn" (đỏ).
  - Đơn **đã thanh toán**: ẩn Đổi ngày / Huỷ đơn, hiện dòng nền xanh nhạt "Đơn đã thanh toán – gọi hotline để thay đổi".
  - Đơn đã qua ngày nhận: ẩn 2 nút, hiện "Liên hệ hotline để thay đổi".
- Modal đổi ngày: 2 ô ngày + tiền mới xem trước + "Lưu thay đổi".
- Modal huỷ: "Bạn chắc chắn muốn huỷ đơn XD…? Thao tác không thể hoàn tác." + "Giữ đơn" / "Đồng ý huỷ".
- Không có đơn: "Bạn chưa có đơn thuê nào" + nút "Thuê xe ngay".

## 7. Responsive & truy cập

- Kiểm tra ở 375px, 768px, 1280px. Không có thanh cuộn ngang (trừ bảng giá và thẻ thống kê có chủ đích).
- Vùng chạm tối thiểu 44×44px. Ảnh có `alt` tiếng Việt. Màu chữ đạt tương phản ≥ 4.5:1.
- Có `<title>` riêng từng trang, `<meta name="description">`, favicon = logo.
- Ảnh dùng `loading="lazy"` (trừ ảnh hero).

## 8. Nội dung mẫu cố định

- Hotline/Zalo: `0202 123 456` (số demo) – link `tel:0202123456`, Zalo `https://zalo.me/0202123456` · Email: `hello@xedaosaigon.vn` (demo)
- Địa chỉ: `68 Phan Huy Ích, Phường Tân Sơn, TP.HCM` (demo)
- Google Maps iframe: `https://www.google.com/maps?q=68+Phan+Huy+%C3%8Dch+T%C3%A2n+S%C6%A1n+TP.HCM&output=embed`
- Nút "Chỉ đường": `https://www.google.com/maps/search/?api=1&query=68+Phan+Huy+%C3%8Dch+T%C3%A2n+S%C6%A1n+TP.HCM`
- YouTube: `https://www.youtube.com/embed/<VIDEO_ID>` – đặt `VIDEO_ID` trong `js/config.js`.
