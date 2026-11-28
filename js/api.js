/* =========================================================
   Xe Dạo Sài Gòn – api.js
   NƠI DUY NHẤT gọi Supabase. Các trang khác chỉ gọi hàm trong file này.
   Mọi hàm là async và luôn trả về { data, error }:
     - thành công: { data: ..., error: null }
     - thất bại:   { data: null, error: { message: 'Thông báo tiếng Việt' } }
   Cần nạp sau: CDN supabase-js@2, config.js.
   ========================================================= */

/* Thư viện CDN chiếm tên toàn cục `supabase`, nên client đặt tên là `db`. */
const db = (() => {
  try {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
      console.error('[api] Chưa nạp được thư viện Supabase (kiểm tra thẻ <script> CDN).');
      return null;
    }
    if (!CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_KEY) {
      console.error('[api] Thiếu SUPABASE_URL hoặc SUPABASE_KEY trong js/config.js.');
      return null;
    }
    return window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
  } catch (e) {
    console.error('[api] Không khởi tạo được Supabase:', e);
    return null;
  }
})();

const BIKE_COLUMNS = 'id, slug, name, brand, category, engine, transmission, seats, price_per_day, old_price, image, description, suitable_for, license_required, featured, available';

/* ---------- Chuẩn hoá lỗi ---------- */
function _toError(err) {
  const raw = (err && (err.message || String(err))) || '';
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(raw)) {
    return { message: 'Không kết nối được máy chủ, bạn kiểm tra mạng rồi thử lại nhé.' };
  }
  if (/invalid api key|jwt|apikey/i.test(raw)) {
    return { message: 'Cấu hình Supabase chưa đúng (URL hoặc key trong js/config.js).' };
  }
  // Lỗi nghiệp vụ từ RPC đã là tiếng Việt → giữ nguyên để hiện lên toast
  return { message: raw || 'Có lỗi xảy ra, vui lòng thử lại.' };
}

/**
 * Bọc mọi lời gọi: kiểm tra client, bắt exception, chuẩn hoá lỗi.
 * fn nhận client và trả về Promise<{ data, error }> của supabase-js.
 */
async function _run(fn) {
  if (!db) return { data: null, error: { message: 'Chưa kết nối được cơ sở dữ liệu. Kiểm tra cấu hình Supabase.' } };
  try {
    const { data, error } = await fn(db);
    if (error) {
      console.error('[api]', error);
      return { data: null, error: _toError(error) };
    }
    return { data, error: null };
  } catch (e) {
    console.error('[api]', e);
    return { data: null, error: _toError(e) };
  }
}

/* =========================================================
   XE (bảng motorbikes – đọc công khai)
   ========================================================= */

/** Tất cả xe đang cho thuê, xe nổi bật lên trước rồi đến giá tăng dần. */
async function getBikes() {
  return _run((c) => c.from('motorbikes')
    .select(BIKE_COLUMNS)
    .eq('available', true)
    .order('featured', { ascending: false })
    .order('price_per_day', { ascending: true }));
}

/** Xe nổi bật cho trang chủ. */
async function getFeaturedBikes() {
  return _run((c) => c.from('motorbikes')
    .select(BIKE_COLUMNS)
    .eq('available', true)
    .eq('featured', true)
    .order('price_per_day', { ascending: true }));
}

/** 1 xe theo slug. data = object hoặc null nếu không có. */
async function getBikeBySlug(slug) {
  if (!slug) return { data: null, error: null };
  return _run((c) => c.from('motorbikes')
    .select(BIKE_COLUMNS)
    .eq('slug', slug)
    .eq('available', true)
    .maybeSingle());
}

/** Xe cùng loại (trừ xe đang xem), tối đa `limit` xe. */
async function getRelatedBikes(category, excludeSlug, limit = 4) {
  return _run((c) => {
    let q = c.from('motorbikes')
      .select(BIKE_COLUMNS)
      .eq('available', true)
      .eq('category', category);
    if (excludeSlug) q = q.neq('slug', excludeSlug);
    return q.order('featured', { ascending: false }).limit(limit);
  });
}

/* =========================================================
   ĐƠN THUÊ (bảng bookings bị RLS chặn → CHỈ qua 4 RPC)
   ========================================================= */

/**
 * INSERT – tạo đơn.
 * booking = { motorbikeId, name, phone, email, pickupDate, returnDate,
 *             deliveryOption, deliveryAddress, quantity, note, paymentMethod }
 * Ngày dạng 'yyyy-mm-dd' (dùng toISODate trong utils.js).
 * paymentMethod: 'cash' (mặc định) | 'transfer' | 'momo' | 'zalopay' | 'card'
 * data = { booking_code, days, subtotal, discount, delivery_fee, total, payment_method, payment_status }
 */
async function createBooking(booking) {
  const b = booking || {};
  const isStore = (b.deliveryOption || 'store') === 'store';
  return _run((c) => c.rpc('create_booking', {
    p_motorbike_id: Number(b.motorbikeId),
    p_customer_name: String(b.name || '').trim(),
    p_phone: String(b.phone || '').trim(),
    p_email: String(b.email || '').trim() || null,
    p_pickup_date: b.pickupDate,
    p_return_date: b.returnDate,
    p_delivery_option: b.deliveryOption || 'store',
    p_delivery_address: isStore ? null : (String(b.deliveryAddress || '').trim() || null),
    p_quantity: Number(b.quantity) || 1,
    p_note: String(b.note || '').trim() || null,
    p_payment_method: ['transfer', 'momo', 'zalopay', 'card'].includes(b.paymentMethod) ? b.paymentMethod : 'cash'
  }));
}

/**
 * THANH TOÁN MÔ PHỎNG – đổi đơn momo / zalopay / card sang 'paid' (không có tiền thật).
 * data = { booking_code, payment_method, payment_status: 'paid', total }
 */
async function simulatePayment(bookingCode, phone) {
  return _run((c) => c.rpc('simulate_payment', {
    p_booking_code: String(bookingCode || '').trim().toUpperCase(),
    p_phone: String(phone || '').trim()
  }));
}

/** SELECT – tra cứu đơn theo SĐT + mã đơn. data = [] hoặc [đơn]. */
async function getMyBookings(phone, bookingCode) {
  const res = await _run((c) => c.rpc('get_my_bookings', {
    p_phone: String(phone || '').trim(),
    p_booking_code: String(bookingCode || '').trim().toUpperCase()
  }));
  if (!res.error && !Array.isArray(res.data)) res.data = [];
  return res;
}

/** UPDATE – đổi ngày thuê. data = { booking_code, days, subtotal, discount, delivery_fee, total } */
async function updateBookingDates(bookingCode, phone, pickupDate, returnDate) {
  return _run((c) => c.rpc('update_booking_dates', {
    p_booking_code: String(bookingCode || '').trim().toUpperCase(),
    p_phone: String(phone || '').trim(),
    p_pickup_date: pickupDate,
    p_return_date: returnDate
  }));
}

/** DELETE – huỷ đơn. data = { booking_code, deleted: true } */
async function cancelBooking(bookingCode, phone) {
  return _run((c) => c.rpc('cancel_booking', {
    p_booking_code: String(bookingCode || '').trim().toUpperCase(),
    p_phone: String(phone || '').trim()
  }));
}

/* =========================================================
   TEST – gõ testApi() trong Console, hoặc mở trang kèm ?test=1
   ========================================================= */
async function testApi() {
  console.log('[testApi] Đang đọc bảng motorbikes…');
  const { data, error } = await getBikes();
  if (error) {
    console.error('[testApi] ✗ Lỗi:', error.message);
    return;
  }
  console.log(`[testApi] ✓ Đọc được ${data.length} xe.`);
  console.table(data.map((b) => ({
    slug: b.slug,
    ten: b.name,
    loai: b.category,
    gia: formatVND(b.price_per_day),
    noi_bat: b.featured
  })));
  return data.length;
}

if (new URLSearchParams(window.location.search).get('test') === '1') testApi();
