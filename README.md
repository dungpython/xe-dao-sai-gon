# 🛵 Xe Dạo Sài Gòn

Website cho thuê xe máy du lịch tại TP.HCM – đặt xe online, giao xe tận nơi, tự tra cứu/đổi ngày/huỷ đơn.
Đồ án cuối khoá **Vibe Coding Thực Chiến** (thương hiệu hư cấu, phục vụ học tập).

- 🌐 Website (GitHub Pages): [https://dungpython.github.io/xe-dao-sai-gon/](https://dungpython.github.io/xe-dao-sai-gon/)
- ☁️ Website (Cloudflare Pages): [https://xe-dao-sai-gon.pages.dev/](https://xe-dao-sai-gon.pages.dev/)
- 💻 Source code: [https://github.com/dungpython/xe-dao-sai-gon](https://github.com/dungpython/xe-dao-sai-gon)
- 📄 Báo cáo: [BaiLam_VuTienDung.pdf](./BaiLam_VuTienDung.pdf) (bản Word: [BaiLam_VuTienDung.docx](./BaiLam_VuTienDung.docx))

## Tính năng

| Trang | Chức năng |
|---|---|
| Trang chủ | Hero + form tìm xe nhanh, thống kê, xe nổi bật có tab lọc, bảng giá, phí giao xe & ưu đãi, video YouTube, đánh giá, FAQ |
| Về chúng tôi | Câu chuyện, cam kết, thủ tục & chính sách, Google Maps |
| Danh sách xe | Lọc theo loại/hãng/không cần bằng, tìm theo tên, sắp xếp theo giá |
| Chi tiết xe | Thông số, giá, **đặt xe** với tính tiền tức thì → nhận mã đơn; chọn phương thức thanh toán (mô phỏng) |
| Đơn thuê | **Tra cứu** bằng SĐT + mã đơn, **đổi ngày**, **huỷ đơn**, thanh toán mô phỏng |
| Tất cả trang | 💬 **Chatbot "Trợ lý cơ bản"**: trả lời theo từ khoá tiếng Việt (có dấu / không dấu) về giá xe, giấy tờ, giao xe, ưu đãi, đặt xe, thanh toán, liên hệ… – không dùng AI, không cần API key; giá xe lấy thật từ database |

Thao tác database: **INSERT** (đặt xe) · **UPDATE** (đổi ngày, giả lập thanh toán) · **DELETE** (huỷ đơn) · SELECT (xem xe, tra cứu đơn).

**Thanh toán là mô phỏng** phục vụ đồ án: tiền mặt · chuyển khoản mã VietQR tới tài khoản demo · ví MoMo / ZaloPay / thẻ (demo) – không kết nối cổng thanh toán thật, không trừ tiền thật.

## Kiểm tra nhanh (dành cho giảng viên)

1. **Trang chủ** → chọn ngày, loại xe → **Tìm xe** → bấm **Đặt xe** trên 1 thẻ xe.
2. Điền họ tên, SĐT (10 số, bắt đầu bằng 0), chọn phương thức thanh toán → **Xác nhận đặt xe** → nhận **mã đơn** (INSERT).
3. Chọn **Ví MoMo / ZaloPay / Thẻ (demo)** → **Thanh toán ngay** → **Giả lập thanh toán thành công** → đơn chuyển "Đã thanh toán" (UPDATE).
4. Đặt thêm 1 đơn **tiền mặt** → menu **Đơn thuê** → **Đổi ngày** (UPDATE) → **Huỷ đơn** (DELETE).
5. Bấm nút 💬 góc phải dưới → hỏi "bảng giá", "khong co bang lai", "giao xe san bay".
6. Trang **Về chúng tôi**: Google Maps · Trang chủ: video YouTube.

## Công nghệ

HTML5 · CSS3 · JavaScript thuần · Supabase (PostgreSQL + RLS + RPC) · GitHub Pages · Cloudflare Pages. Code được tạo bằng **Claude Code** theo phương pháp Vibe Coding.

## Cài đặt & chạy

1. **Supabase**: tạo project (region Singapore) → SQL Editor → chạy lần lượt `database/supabase_schema.sql`, `database/payment_update.sql`, `database/payment_update_v2.sql` → kiểm tra Table Editor có 12 xe.
2. Lấy **Project URL** và **Publishable key** (Project Settings → API) → điền vào `js/config.js`.
3. Mở thư mục bằng VS Code → chuột phải `index.html` → **Open with Live Server**.

## Quản trị

Chủ tiệm dùng **Supabase Table Editor**: thêm/sửa/ẩn xe trong bảng `motorbikes`; trong bảng `bookings` xem đơn, đổi `status` thành `confirmed` để xác nhận đơn, và đổi `payment_status` thành `paid` khi đã nhận chuyển khoản.

## Các file .md

| File | Tác dụng |
|---|---|
| `PRD.md` | Yêu cầu sản phẩm: làm gì, cho ai, chức năng, quy tắc tính tiền, tiêu chí thành công, thứ tự module |
| `DESIGN.md` | Thiết kế giao diện: màu, font, component, bố cục từng trang, responsive |
| `DATA.md` | Cấu trúc database, bảo mật RLS, hợp đồng các hàm RPC, dữ liệu mẫu |
| `CLAUDE.md` | Quy tắc & tiến độ để Claude Code làm đúng hướng qua nhiều phiên |
| `PROMPT_LOG.md` | Nhật ký các prompt theo thứ tự và kết quả (dùng cho báo cáo) |
| `README.md` | Giới thiệu, hướng dẫn kiểm tra nhanh, cách cài đặt, chạy và quản trị |

## Ghi chú

Địa chỉ, số điện thoại, email và tài khoản ngân hàng trên website là thông tin demo. Thanh toán chỉ là mô phỏng: không kết nối cổng thanh toán thật, không trừ tiền thật, không lưu thông tin thẻ. Repo chỉ chứa Supabase **publishable key** (được phép công khai), không có mật khẩu database hay secret key.
