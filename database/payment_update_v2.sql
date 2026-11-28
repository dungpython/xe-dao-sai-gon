-- =====================================================================
-- XE DẠO SÀI GÒN – Bổ sung ví MoMo, ZaloPay, thẻ tín dụng (DEMO)
-- Chạy SAU payment_update.sql, 1 lần trong Supabase → SQL Editor. Không xoá dữ liệu.
--   payment_method: cash | transfer | momo | zalopay | card
--   Ví / thẻ: khách bấm "Giả lập thanh toán" → RPC simulate_payment đổi sang 'paid'.
--   Chuyển khoản: vẫn do admin xác nhận trong Table Editor.
--   KHÔNG lưu bất kỳ thông tin thẻ nào vào database.
-- =====================================================================

-- 1. Mở rộng danh sách phương thức thanh toán
alter table bookings drop constraint if exists bookings_payment_method_check;
alter table bookings add constraint bookings_payment_method_check
  check (payment_method in ('cash','transfer','momo','zalopay','card'));
alter table bookings add column if not exists paid_at timestamptz;

-- 2. create_booking chấp nhận phương thức mới (giữ nguyên tham số)
create or replace function create_booking(
  p_motorbike_id     bigint,
  p_customer_name    text,
  p_phone            text,
  p_email            text,
  p_pickup_date      date,
  p_return_date      date,
  p_delivery_option  text,
  p_delivery_address text default null,
  p_quantity         int  default 1,
  p_note             text default null,
  p_payment_method   text default 'cash')
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_price int;
  v_days  int;
  v_calc  record;
  v_code  text;
  v_pay   text := coalesce(nullif(trim(p_payment_method), ''), 'cash');
begin
  select price_per_day into v_price from motorbikes where id = p_motorbike_id and available;
  if v_price is null then
    raise exception 'Xe không tồn tại hoặc đang tạm ngưng cho thuê';
  end if;
  if coalesce(length(trim(p_customer_name)), 0) < 2 then
    raise exception 'Vui lòng nhập họ tên (ít nhất 2 ký tự)';
  end if;
  if p_phone is null or p_phone !~ '^0[0-9]{9}$' then
    raise exception 'Số điện thoại phải gồm 10 chữ số và bắt đầu bằng 0';
  end if;
  if p_pickup_date is null or p_return_date is null then
    raise exception 'Vui lòng chọn ngày nhận và ngày trả xe';
  end if;
  if p_pickup_date < v_today then
    raise exception 'Ngày nhận xe không được ở quá khứ';
  end if;
  if p_return_date <= p_pickup_date then
    raise exception 'Ngày trả xe phải sau ngày nhận xe';
  end if;
  v_days := p_return_date - p_pickup_date;
  if v_days > 30 then
    raise exception 'Thời gian thuê tối đa 30 ngày';
  end if;
  if p_quantity is null or p_quantity < 1 or p_quantity > 5 then
    raise exception 'Số lượng xe từ 1 đến 5';
  end if;
  if p_delivery_option not in ('store','center','airport') then
    raise exception 'Hình thức nhận xe không hợp lệ';
  end if;
  if p_delivery_option <> 'store' and coalesce(trim(p_delivery_address), '') = '' then
    raise exception 'Vui lòng nhập địa chỉ giao xe';
  end if;
  if v_pay not in ('cash','transfer','momo','zalopay','card') then
    raise exception 'Phương thức thanh toán không hợp lệ';
  end if;

  select * into v_calc from calc_booking_price(v_price, v_days, p_quantity, p_delivery_option);

  v_code := 'XD' || to_char(now() at time zone 'Asia/Ho_Chi_Minh', 'YYMMDD') || '-'
            || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 4));

  insert into bookings (booking_code, motorbike_id, customer_name, phone, email,
                        pickup_date, return_date, delivery_option, delivery_address,
                        quantity, days, subtotal, discount, delivery_fee, total, note,
                        payment_method, payment_status)
  values (v_code, p_motorbike_id, trim(p_customer_name), p_phone, nullif(trim(p_email), ''),
          p_pickup_date, p_return_date, p_delivery_option,
          case when p_delivery_option = 'store' then null else trim(p_delivery_address) end,
          p_quantity, v_days, v_calc.subtotal, v_calc.discount, v_calc.delivery_fee, v_calc.total,
          nullif(trim(p_note), ''), v_pay, 'unpaid');

  return json_build_object('booking_code', v_code, 'days', v_days,
                           'subtotal', v_calc.subtotal, 'discount', v_calc.discount,
                           'delivery_fee', v_calc.delivery_fee, 'total', v_calc.total,
                           'payment_method', v_pay, 'payment_status', 'unpaid');
end;
$$;

-- 3. RPC giả lập thanh toán thành công (chỉ cho momo / zalopay / card)
create or replace function simulate_payment(p_booking_code text, p_phone text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_b bookings%rowtype;
begin
  select * into v_b from bookings
   where booking_code = upper(trim(p_booking_code)) and phone = p_phone;
  if not found then
    raise exception 'Không tìm thấy đơn thuê (kiểm tra lại mã đơn và số điện thoại)';
  end if;
  if v_b.payment_method not in ('momo','zalopay','card') then
    raise exception 'Phương thức này không hỗ trợ thanh toán mô phỏng';
  end if;
  if v_b.payment_status = 'paid' then
    raise exception 'Đơn này đã được thanh toán';
  end if;
  update bookings set payment_status = 'paid', paid_at = now(), updated_at = now() where id = v_b.id;
  return json_build_object('booking_code', v_b.booking_code, 'payment_method', v_b.payment_method,
                           'payment_status', 'paid', 'total', v_b.total);
end;
$$;

grant execute on function create_booking(bigint, text, text, text, date, date, text, text, int, text, text) to anon, authenticated;
grant execute on function simulate_payment(text, text) to anon, authenticated;

notify pgrst, 'reload schema';
