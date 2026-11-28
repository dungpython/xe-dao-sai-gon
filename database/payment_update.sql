-- =====================================================================
-- XE DẠO SÀI GÒN – Bổ sung THANH TOÁN MÔ PHỎNG
-- Chạy 1 lần trong Supabase → SQL Editor. Không xoá dữ liệu đang có.
--   payment_method : 'cash' (tiền mặt khi nhận xe) | 'transfer' (chuyển khoản QR)
--   payment_status : 'unpaid' (chưa thanh toán)    | 'paid' (đã thanh toán – admin đổi trong Table Editor)
-- =====================================================================

-- 1. Thêm 2 cột vào bảng bookings
alter table bookings add column if not exists payment_method text not null default 'cash';
alter table bookings add column if not exists payment_status text not null default 'unpaid';
alter table bookings drop constraint if exists bookings_payment_method_check;
alter table bookings add constraint bookings_payment_method_check check (payment_method in ('cash','transfer'));
alter table bookings drop constraint if exists bookings_payment_status_check;
alter table bookings add constraint bookings_payment_status_check check (payment_status in ('unpaid','paid'));

-- 2. create_booking: thêm tham số p_payment_method (xoá bản cũ để không bị trùng hàm)
drop function if exists create_booking(bigint, text, text, text, date, date, text, text, int, text);
drop function if exists create_booking(bigint, text, text, text, date, date, text, text, int, text, text);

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
  if v_pay not in ('cash','transfer') then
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

-- 3. get_my_bookings: trả thêm payment_method, payment_status
create or replace function get_my_bookings(p_phone text, p_booking_code text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_result json;
begin
  select coalesce(json_agg(row_to_json(t) order by t.created_at desc), '[]'::json)
    into v_result
  from (
    select b.booking_code, b.customer_name, b.phone, b.email,
           b.pickup_date, b.return_date, b.days, b.quantity,
           b.delivery_option, b.delivery_address,
           b.subtotal, b.discount, b.delivery_fee, b.total,
           b.note, b.status, b.payment_method, b.payment_status,
           b.created_at, b.updated_at,
           m.id as motorbike_id, m.name as motorbike_name, m.image as motorbike_image,
           m.price_per_day
    from bookings b
    join motorbikes m on m.id = b.motorbike_id
    where b.phone = p_phone and b.booking_code = upper(trim(p_booking_code))
  ) t;
  return v_result;
end;
$$;

-- 4. Đơn ĐÃ THANH TOÁN thì không đổi ngày / huỷ trên web (phải gọi hotline để hoàn tiền)
create or replace function update_booking_dates(
  p_booking_code text, p_phone text, p_pickup_date date, p_return_date date)
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_b     bookings%rowtype;
  v_price int;
  v_days  int;
  v_calc  record;
begin
  select * into v_b from bookings
   where booking_code = upper(trim(p_booking_code)) and phone = p_phone;
  if not found then
    raise exception 'Không tìm thấy đơn thuê (kiểm tra lại mã đơn và số điện thoại)';
  end if;
  if v_b.payment_status = 'paid' then
    raise exception 'Đơn đã thanh toán, vui lòng gọi hotline để đổi ngày';
  end if;
  if v_b.pickup_date < v_today then
    raise exception 'Đơn đã qua ngày nhận xe, vui lòng gọi hotline để được hỗ trợ';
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

  select price_per_day into v_price from motorbikes where id = v_b.motorbike_id;
  select * into v_calc from calc_booking_price(v_price, v_days, v_b.quantity, v_b.delivery_option);

  update bookings
     set pickup_date = p_pickup_date, return_date = p_return_date, days = v_days,
         subtotal = v_calc.subtotal, discount = v_calc.discount,
         delivery_fee = v_calc.delivery_fee, total = v_calc.total,
         updated_at = now()
   where id = v_b.id;

  return json_build_object('booking_code', v_b.booking_code, 'days', v_days,
                           'subtotal', v_calc.subtotal, 'discount', v_calc.discount,
                           'delivery_fee', v_calc.delivery_fee, 'total', v_calc.total);
end;
$$;

create or replace function cancel_booking(p_booking_code text, p_phone text)
returns json
language plpgsql security definer set search_path = public as $$
declare
  v_today date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
  v_b     bookings%rowtype;
begin
  select * into v_b from bookings
   where booking_code = upper(trim(p_booking_code)) and phone = p_phone;
  if not found then
    raise exception 'Không tìm thấy đơn thuê (kiểm tra lại mã đơn và số điện thoại)';
  end if;
  if v_b.payment_status = 'paid' then
    raise exception 'Đơn đã thanh toán, vui lòng gọi hotline để huỷ và hoàn tiền';
  end if;
  if v_b.pickup_date < v_today then
    raise exception 'Đơn đã qua ngày nhận xe, không thể huỷ trên web';
  end if;
  delete from bookings where id = v_b.id;
  return json_build_object('booking_code', v_b.booking_code, 'deleted', true);
end;
$$;

grant execute on function create_booking(bigint, text, text, text, date, date, text, text, int, text, text) to anon, authenticated;
grant execute on function get_my_bookings(text, text) to anon, authenticated;
grant execute on function update_booking_dates(text, text, date, date) to anon, authenticated;
grant execute on function cancel_booking(text, text) to anon, authenticated;

-- Báo cho API Supabase nạp lại danh sách hàm mới ngay
notify pgrst, 'reload schema';

-- Kiểm tra:
-- select column_name from information_schema.columns where table_name = 'bookings' and column_name like 'payment%';
