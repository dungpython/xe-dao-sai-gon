# DATA – Xe Dạo Sài Gòn

> Mô tả **dữ liệu**: bảng Supabase, quy tắc bảo mật, các hàm RPC mà web gọi, dữ liệu mẫu.
> Script tạo bảng + dữ liệu mẫu: `database/supabase_schema.sql` (đã chạy thử trên PostgreSQL 16).

## 1. Sơ đồ

```
motorbikes (1) ──< (n) bookings
```

## 2. Bảng `motorbikes` – danh sách xe

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | bigint PK | tự tăng |
| slug | text unique | dùng trên URL: `xe-chi-tiet.html?slug=honda-vision` |
| name | text | `Honda Vision` |
| brand | text | Honda / Yamaha / VinFast |
| category | text | `xe-so` · `xe-ga` · `xe-con` · `xe-dien` · `cao-cap` |
| engine | text | `110cc`, `Điện 1.500W` |
| transmission | text | `Số sàn` · `Số tự động` · `Côn tay` |
| seats | int | mặc định 2 |
| price_per_day | int | VNĐ, > 0 |
| old_price | int null | giá gốc trước giảm (để hiện nhãn %) |
| image | text | `images/xe/honda-vision.jpg` |
| description | text | mô tả ngắn |
| suitable_for | text | `Dạo phố, cặp đôi` |
| license_required | boolean | `false` = không cần bằng lái |
| featured | boolean | hiện ở trang chủ |
| available | boolean | `false` = ẩn khỏi web, không đặt được |
| created_at | timestamptz | |

Nhãn hiển thị của `category`:

| Giá trị | Nhãn |
|---|---|
| xe-so | Xe số |
| xe-ga | Xe tay ga |
| xe-con | Xe côn tay |
| xe-dien | Xe điện |
| cao-cap | Cao cấp |

## 3. Bảng `bookings` – đơn thuê

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | bigint PK | |
| booking_code | text unique | `XD261128-A1B2` |
| motorbike_id | bigint FK | → motorbikes.id |
| customer_name | text | |
| phone | text | regex `^0[0-9]{9}$` |
| email | text null | |
| pickup_date / return_date | date | return > pickup |
| delivery_option | text | `store` · `center` · `airport` |
| delivery_address | text null | bắt buộc nếu không phải `store` |
| quantity | int | 1–5 |
| days | int | 1–30 |
| subtotal, discount, delivery_fee, total | int | VNĐ, do DB tính |
| note | text null | |
| status | text | `pending` (Chờ xác nhận) · `confirmed` (Đã xác nhận – admin đổi trong Table Editor) |
| payment_method | text | `cash` (Tiền mặt khi nhận xe – mặc định) · `transfer` (Chuyển khoản QR) · `momo` (Ví MoMo – demo) · `zalopay` (ZaloPay – demo) · `card` (Thẻ – demo) |
| payment_status | text | `unpaid` (Chưa thanh toán – mặc định) · `paid` (Đã thanh toán: chuyển khoản do admin đổi trong Table Editor; ví / thẻ do RPC `simulate_payment`) |
| paid_at | timestamptz null | Thời điểm `simulate_payment` ghi nhận thanh toán |
| created_at, updated_at | timestamptz | |

> Các cột thanh toán được thêm bằng `database/payment_update.sql` rồi `database/payment_update_v2.sql` (chạy theo thứ tự, sau `supabase_schema.sql`, không xoá dữ liệu cũ). Thanh toán là **mô phỏng**: VietQR trỏ tới tài khoản demo trong `js/config.js` (`BANK_ID`, `BANK_ACCOUNT`, `BANK_ACCOUNT_NAME`); ví / thẻ chỉ giả lập. **Không lưu bất kỳ thông tin thẻ nào** vào database.

## 4. Bảo mật (RLS)

- `motorbikes`: bật RLS, policy **cho phép mọi người SELECT**. Thêm/sửa/xoá xe → admin dùng **Supabase Table Editor**.
- `bookings`: bật RLS, **không có policy** → web không thể đọc/ghi trực tiếp (tránh lộ SĐT khách). Mọi thao tác đi qua các hàm RPC `security definer` (4 hàm đơn thuê + `simulate_payment`), yêu cầu đúng **mã đơn + SĐT**.

## 5. Hợp đồng RPC (web gọi bằng `supabase.rpc`)

Tất cả trả về JSON. Lỗi nghiệp vụ trả về `error.message` tiếng Việt → hiển thị thẳng lên toast.

### 5.1 `create_booking` – INSERT
```js
const { data, error } = await supabase.rpc('create_booking', {
  p_motorbike_id: 4,
  p_customer_name: 'Nguyễn Văn A',
  p_phone: '0901234567',
  p_email: 'a@gmail.com',          // hoặc null
  p_pickup_date: '2026-11-30',     // 'YYYY-MM-DD'
  p_return_date: '2026-12-02',
  p_delivery_option: 'center',     // store | center | airport
  p_delivery_address: '12 Lê Lợi', // null nếu store
  p_quantity: 1,
  p_note: null,
  p_payment_method: 'transfer'     // cash (mặc định) | transfer | momo | zalopay | card
});
// data = { booking_code, days, subtotal, discount, delivery_fee, total,
//          payment_method, payment_status }   // payment_status luôn 'unpaid' khi tạo
```
Lỗi có thể gặp: `Xe không tồn tại hoặc đang tạm ngưng cho thuê` · `Vui lòng nhập họ tên (ít nhất 2 ký tự)` · `Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0` · `Ngày nhận xe không được ở quá khứ` · `Ngày trả xe phải sau ngày nhận xe` · `Thời gian thuê tối đa 30 ngày` · `Số lượng xe từ 1 đến 5` · `Vui lòng nhập địa chỉ giao xe` · `Phương thức thanh toán không hợp lệ`.

### 5.2 `get_my_bookings` – SELECT
```js
const { data } = await supabase.rpc('get_my_bookings', {
  p_phone: '0901234567', p_booking_code: 'XD261128-A1B2'
});
// data = [] hoặc [{ booking_code, customer_name, phone, email, pickup_date, return_date,
//   days, quantity, delivery_option, delivery_address, subtotal, discount, delivery_fee,
//   total, note, status, payment_method, payment_status, created_at, updated_at,
//   motorbike_id, motorbike_name, motorbike_image, price_per_day }]
```
Mã đơn không phân biệt hoa/thường. Sai SĐT → mảng rỗng.

### 5.3 `update_booking_dates` – UPDATE
```js
const { data, error } = await supabase.rpc('update_booking_dates', {
  p_booking_code: 'XD261128-A1B2', p_phone: '0901234567',
  p_pickup_date: '2026-12-01', p_return_date: '2026-12-08'
});
// data = { booking_code, days, subtotal, discount, delivery_fee, total }
```
Lỗi thêm: `Không tìm thấy đơn thuê (...)` · `Đơn đã thanh toán, vui lòng gọi hotline để đổi ngày` · `Đơn đã qua ngày nhận xe, vui lòng gọi hotline để được hỗ trợ`.

### 5.4 `cancel_booking` – DELETE
```js
const { data, error } = await supabase.rpc('cancel_booking', {
  p_booking_code: 'XD261128-A1B2', p_phone: '0901234567'
});
// data = { booking_code, deleted: true }
```
Lỗi thêm: `Đơn đã thanh toán, vui lòng gọi hotline để huỷ và hoàn tiền` · `Đơn đã qua ngày nhận xe, không thể huỷ trên web`.

### 5.6 `simulate_payment` – giả lập thanh toán (chỉ momo / zalopay / card)
```js
const { data, error } = await supabase.rpc('simulate_payment', {
  p_booking_code: 'XD261128-A1B2', p_phone: '0901234567'
});
// data = { booking_code, payment_method, payment_status: 'paid', total }
```
Lỗi: `Không tìm thấy đơn thuê (...)` · `Phương thức này không hỗ trợ thanh toán mô phỏng` (cash / transfer) · `Đơn này đã được thanh toán`. Web gọi qua `simulatePayment(code, phone)` trong `js/api.js`.

### 5.7 Mã VietQR (chuyển khoản mô phỏng – ảnh tĩnh, không gọi API)
```
https://img.vietqr.io/image/{BANK_ID}-{BANK_ACCOUNT}-compact2.png?amount={total}&addInfo={booking_code}&accountName={BANK_ACCOUNT_NAME}
```
Mọi giá trị đều `encodeURIComponent`. Tạo bằng `buildVietQRUrl(total, code)` trong `js/utils.js`.

### 5.8 Mã QR demo cho ví (tạo tại trình duyệt)
Thư viện `qrcode-generator@1.4.4` (cdnjs, có SRI) vẽ SVG từ chuỗi `XEDAOSAIGON-DEMO|<ví>|<mã đơn>|<số tiền>` – chỉ chứa thông tin đơn, không phải mã thanh toán thật.

### 5.5 Đọc xe
```js
supabase.from('motorbikes').select('*').eq('available', true).order('featured', { ascending: false });
supabase.from('motorbikes').select('*').eq('slug', slug).maybeSingle();
```

## 6. Tính giá phía trình duyệt (chỉ để xem trước – phải khớp DB)

```js
function calcPrice(pricePerDay, days, qty, delivery) {
  const subtotal = pricePerDay * days * qty;
  const rate = qty >= 3 ? 0.15 : days >= 7 ? 0.10 : 0;
  const discount = Math.round(subtotal * rate);
  const deliveryFee = { store: 0, center: 30000, airport: 100000 }[delivery] ?? 0;
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}
```

Kết quả đã kiểm chứng trên DB:

| Xe | Ngày | Số xe | Nhận xe | Tổng |
|---|---|---|---|---|
| Honda Vision 150.000đ | 2 | 1 | store | 300.000đ |
| Exciter 155 250.000đ | 8 | 1 | airport | 1.900.000đ (giảm 200.000đ, phí 100.000đ) |
| Honda Vision 150.000đ | 2 | 3 | center | 795.000đ (giảm 135.000đ, phí 30.000đ) |

## 7. localStorage

Key `xds_my_bookings` = mảng `[{ code: 'XD261128-A1B2', phone: '0901234567' }]`. Thêm khi đặt thành công, xoá phần tử khi huỷ. Đọc/ghi luôn bọc `try/catch`.

## 8. Dữ liệu mẫu (12 xe) & tên file ảnh

| slug | Tên | Loại | Giá/ngày | Giá gốc | Nổi bật | Cần bằng |
|---|---|---|---|---|---|---|
| honda-wave-alpha | Honda Wave Alpha | xe-so | 120.000 | – | | ✓ |
| yamaha-sirius | Yamaha Sirius | xe-so | 120.000 | 130.000 | ★ | ✓ |
| honda-blade | Honda Blade | xe-so | 130.000 | – | | ✓ |
| honda-vision | Honda Vision | xe-ga | 150.000 | – | ★ | ✓ |
| honda-lead | Honda Lead | xe-ga | 170.000 | – | | ✓ |
| honda-air-blade | Honda Air Blade | xe-ga | 180.000 | 200.000 | ★ | ✓ |
| yamaha-grande | Yamaha Grande Hybrid | xe-ga | 180.000 | – | | ✓ |
| honda-sh-mode | Honda SH Mode | cao-cap | 250.000 | – | ★ | ✓ |
| yamaha-exciter-155 | Yamaha Exciter 155 | xe-con | 250.000 | – | ★ | ✓ |
| honda-winner-x | Honda Winner X | xe-con | 250.000 | 280.000 | | ✓ |
| honda-adv-160 | Honda ADV 160 | cao-cap | 450.000 | – | ★ | ✓ |
| vinfast-evo200 | VinFast Evo200 | xe-dien | 150.000 | 180.000 | ★ | ✗ |

Ảnh: `images/xe/<slug>.jpg` (vuông 800×800, ≤ 200KB). Nếu thiếu ảnh, web hiện ảnh dự phòng `images/xe/placeholder.svg` (dùng `onerror`).
