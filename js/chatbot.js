/* =========================================================
   Xe Dạo Sài Gòn – chatbot.js
   "Trợ lý cơ bản": trả lời theo TỪ KHOÁ tiếng Việt (có dấu / không dấu).
   KHÔNG dùng AI, KHÔNG cần API key.
   - Nút chat nằm trong cụm nút nổi (phía trên Zalo / Gọi) do layout.js tạo
   - Dữ liệu xe + giá lấy thật từ getBikes() (api.js) – tải 1 lần khi cần
   - Liên hệ lấy từ config.js · Lịch sử chat giữ trong phiên (sessionStorage)
   Cần nạp sau: config.js, utils.js, api.js, layout.js
   ========================================================= */

(function () {
  const C = window.CONFIG || (typeof CONFIG !== 'undefined' ? CONFIG : {});
  const STORE_KEY = 'xds_chat_v1';
  const MAX_MSGS = 60;
  const TYPING_MS = 650;

  const QUICK = ['Bảng giá', 'Không có bằng lái', 'Giao xe sân bay', 'Cách đặt xe', 'Thanh toán', 'Đổi ngày / huỷ đơn'];

  /* =========================================================
     1. LƯU LỊCH SỬ TRONG PHIÊN
     ========================================================= */
  const session = {
    load() {
      try {
        const v = JSON.parse(sessionStorage.getItem(STORE_KEY) || '[]');
        return Array.isArray(v) ? v : [];
      } catch (e) { return []; }
    },
    save(list) {
      try { sessionStorage.setItem(STORE_KEY, JSON.stringify(list.slice(-MAX_MSGS))); } catch (e) { /* bỏ qua */ }
    }
  };
  let history = session.load();   // [{ from: 'bot' | 'user', text?, html? }]

  /* =========================================================
     2. DỮ LIỆU XE (lấy thật từ Supabase, cache 1 lần)
     ========================================================= */
  let bikesPromise = null;
  function loadBikes() {
    if (!bikesPromise) {
      bikesPromise = (typeof getBikes === 'function' ? getBikes() : Promise.resolve({ data: null, error: true }))
        .then(({ data, error }) => (error || !Array.isArray(data) ? null : data))
        .catch(() => null);
      // Lỗi thì lần hỏi sau thử tải lại
      bikesPromise.then((list) => { if (!list) bikesPromise = null; });
    }
    return bikesPromise;
  }

  /* =========================================================
     3. TIỆN ÍCH TẠO CÂU TRẢ LỜI (HTML do tụi mình tạo, dữ liệu luôn escape)
     ========================================================= */
  const phone = C.PHONE || '0202123456';
  const phoneText = C.PHONE_DISPLAY || phone;
  const zaloUrl = `https://zalo.me/${C.ZALO || phone}`;
  const hotlineHTML = `<a href="tel:${escapeHTML(phone)}">${escapeHTML(phoneText)}</a>`;
  const zaloHTML = `<a href="${escapeHTML(zaloUrl)}" target="_blank" rel="noopener">Zalo</a>`;
  const link = (href, text) => `<a href="${escapeHTML(href)}">${escapeHTML(text)}</a>`;
  const bikeUrl = (b) => buildUrl('./xe-chi-tiet.html', { slug: b.slug });

  function bikeListHTML(list, { showCat = false, max = 12 } = {}) {
    const items = list.slice(0, max).map((b) => `
      <li>${link(bikeUrl(b), b.name)}${showCat ? ` <span class="chatbot__muted">(${escapeHTML(CATEGORY_LABELS[b.category] || '')})</span>` : ''}
        – <strong>${formatVND(b.price_per_day)}</strong>/ngày</li>`).join('');
    return `<ul class="chatbot__bikes">${items}</ul>`;
  }

  const byPrice = (a, b) => a.price_per_day - b.price_per_day;
  const NO_DATA = `Hiện tụi mình chưa tải được danh sách xe 😥. Bạn xem trực tiếp ở trang ${link('./xe.html', 'Thuê xe')} hoặc gọi hotline ${hotlineHTML} nhé.`;

  /* =========================================================
     4. NHẬN DIỆN Ý ĐỊNH THEO TỪ KHOÁ
     Từ khoá viết KHÔNG DẤU; câu hỏi được bỏ dấu bằng normalizeText (utils.js).
     Điểm = tổng số từ của các cụm khớp → cụm dài, cụ thể thắng cụm ngắn.
     ========================================================= */
  const INTENTS = [
    { id: 'nolicense', kw: ['khong co bang', 'chua co bang', 'khong bang', 'khong can bang', 'ko co bang', 'k co bang', 'chua thi bang', 'xe dien', 'dien', 'khong bang lai'] },
    { id: 'touring', kw: ['phuot', 'di xa', 'di tinh', 'duong dai', 'tour', 'vung tau', 'da lat', 'phan thiet', 'can gio', 'mui ne', 'di choi xa'] },
    { id: 'premium', kw: ['cao cap', 'sang', 'sang chanh', 'xin', 'dep nhat', 'xin nhat'] },
    { id: 'cheapest', kw: ['re nhat', 'gia re', 're', 'tiet kiem', 'it tien', 'binh dan', 'sinh vien', 're nhat la'] },
    { id: 'price', kw: ['bang gia', 'gia', 'bao nhieu', 'bao nhieu tien', 'chi phi', 'gia thue', 'muc gia', 'price', 'tien thue'] },
    { id: 'license', kw: ['bang lai', 'giay to', 'cccd', 'can cuoc', 'ho chieu', 'passport', 'thu tuc', 'can mang gi', 'can gi', 'giay phep lai xe'] },
    { id: 'deposit', kw: ['coc', 'dat coc', 'tien coc', 'the chan', 'cam co'] },
    { id: 'delivery', kw: ['giao xe', 'giao tan noi', 'giao', 'ship', 'san bay', 'tan son nhat', 'phi giao', 'khach san', 'nhan xe o dau', 'dua xe'] },
    { id: 'discount', kw: ['uu dai', 'giam gia', 'khuyen mai', 'giam', 'sale', 'thue lau', 'thue nhieu', 'discount'] },
    // "đổi ngày / huỷ" đứng TRƯỚC "đặt xe": câu như "đổi ngày thuê thế nào" hoà điểm thì ưu tiên đổi/huỷ
    { id: 'manage', kw: ['doi ngay', 'doi ngay thue', 'huy', 'huy don', 'doi lich', 'tra cuu', 'ma don', 'don thue', 'sua don', 'doi ngay huy don'] },
    { id: 'book', kw: ['dat xe', 'cach dat', 'dat nhu the nao', 'dat the nao', 'thue the nao', 'thue xe', 'booking', 'dat online', 'dat', 'muon thue'] },
    { id: 'payment', kw: ['thanh toan', 'chuyen khoan', 'momo', 'zalopay', 'the tin dung', 'the ghi no', 'visa', 'qr', 'tra tien', 'tien mat', 'quet ma'] },
    { id: 'hours', kw: ['gio mo cua', 'may gio', 'mo cua', 'dong cua', 'gio lam viec', 'gio', 'mo den', 'lam viec'] },
    { id: 'address', kw: ['dia chi', 'o dau', 'cua hang', 'tiem', 'ban do', 'chi duong', 'duong nao', 'van phong'] },
    { id: 'contact', kw: ['hotline', 'so dien thoai', 'sdt', 'goi', 'lien he', 'zalo', 'email', 'nhan tin', 'tu van vien'] },
    { id: 'greet', kw: ['xin chao', 'chao', 'hello', 'hi', 'alo', 'hey', 'chao shop', 'chao ban'] },
    { id: 'thanks', kw: ['cam on', 'thanks', 'thank', 'tks', 'ok cam on'] }
  ];

  /* Loại xe: câu có "xe ga", "con tay"… mà hỏi giá → liệt kê đúng loại đó */
  const CATEGORY_KW = {
    'xe-ga': ['xe ga', 'tay ga', 'scooter'],
    'xe-so': ['xe so', 'so san'],
    'xe-con': ['con tay', 'xe con', 'tay con'],
    'xe-dien': ['xe dien'],
    'cao-cap': ['cao cap']
  };

  /** Bỏ dấu + chỉ giữ chữ, số, khoảng trắng */
  function clean(text) {
    return ' ' + normalizeText(text).replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  }
  const hasPhrase = (msg, kw) => msg.includes(` ${kw} `);

  function detectCategory(msg) {
    for (const [cat, kws] of Object.entries(CATEGORY_KW)) {
      if (kws.some((k) => hasPhrase(msg, k))) return cat;
    }
    return '';
  }

  function detectIntent(msg) {
    let best = { id: '', score: 0 };
    INTENTS.forEach((intent) => {
      const score = intent.kw.reduce((s, k) => (hasPhrase(msg, k) ? s + k.split(' ').length : s), 0);
      if (score > best.score) best = { id: intent.id, score };   // hoà điểm → giữ ý định đứng trước
    });
    return best.id;
  }

  /** Tên xe trong câu hỏi (VD "vision", "air blade", "sh mode") → xe đó. Ưu tiên tên dài nhất. */
  function detectBike(msg, bikes) {
    let found = null;
    let len = 0;
    bikes.forEach((b) => {
      const full = clean(b.name).trim();
      const model = full.split(' ').slice(1).join(' ');            // bỏ tên hãng
      [full, model].forEach((alias) => {
        if (alias.length >= 3 && hasPhrase(msg, alias) && alias.length > len) { found = b; len = alias.length; }
      });
    });
    return found;
  }

  /* =========================================================
     5. CÂU TRẢ LỜI CHO TỪNG Ý ĐỊNH
     ========================================================= */
  const fees = DELIVERY_OPTIONS;
  const STATIC = {
    greet: () => `Chào bạn 👋 Tụi mình có thể giúp gì? Bạn hỏi về <strong>giá xe</strong>, <strong>giấy tờ</strong>, <strong>giao xe</strong> hay <strong>cách đặt xe</strong> nhé.`,
    thanks: () => `Không có chi nè 😊 Chúc bạn có chuyến dạo Sài Gòn thật vui! Cần gì cứ hỏi tụi mình hoặc gọi ${hotlineHTML}.`,
    license: () => `<strong>Giấy tờ khi nhận xe:</strong>
      <ul><li>Khách Việt Nam: CCCD (bản gốc).</li><li>Khách nước ngoài: hộ chiếu còn hạn.</li>
      <li>Xe trên 50cc cần <strong>bằng lái A1</strong>. Chưa có bằng? Chọn xe điện không cần bằng – hỏi "không có bằng lái" để xem xe phù hợp.</li></ul>
      Chi tiết: ${link('./about.html#chinh-sach', 'Thủ tục & chính sách')}.`,
    deposit: () => `<strong>Tiền cọc:</strong>
      <ul><li>Để lại CCCD/hộ chiếu → <strong>không cần cọc tiền</strong>.</li>
      <li>Không muốn để giấy tờ → cọc 2.000.000đ – 5.000.000đ tuỳ dòng xe.</li>
      <li>Trả xe nguyên trạng là hoàn cọc ngay.</li></ul>`,
    delivery: () => `<strong>Giao xe tận nơi</strong> (tính 1 lần mỗi đơn):
      <ul><li>Nhận tại tiệm: <strong>${fees.store.fee ? formatVND(fees.store.fee) : 'miễn phí'}</strong></li>
      <li>Giao nội thành (bán kính 5km): <strong>${formatVND(fees.center.fee)}</strong></li>
      <li>Giao sân bay Tân Sơn Nhất: <strong>${formatVND(fees.airport.fee)}</strong></li></ul>
      Bạn chọn hình thức nhận xe ngay trong form đặt xe và nhập địa chỉ giao nhé.`,
    discount: () => `<strong>Ưu đãi</strong> (áp 1 ưu đãi lớn nhất mỗi đơn):
      <ul><li>Thuê từ <strong>7 ngày</strong>: giảm <strong>10%</strong>.</li><li>Thuê từ <strong>3 xe</strong>: giảm <strong>15%</strong>.</li></ul>
      Form đặt xe tự tính giảm giá cho bạn luôn.`,
    book: () => `<strong>Đặt xe chỉ 1 phút:</strong>
      <ol><li>Vào ${link('./xe.html', 'Thuê xe')} → chọn xe → bấm "Đặt xe".</li>
      <li>Chọn ngày nhận / trả, số xe, hình thức nhận xe, phương thức thanh toán.</li>
      <li>Điền họ tên + số điện thoại → "Xác nhận đặt xe" → nhận <strong>mã đơn</strong>.</li></ol>
      Giữ mã đơn để tra cứu, đổi ngày hoặc huỷ sau này nhé.`,
    manage: () => `<strong>Đổi ngày / huỷ đơn:</strong> vào ${link('./don-thue.html', 'Đơn thuê')} → nhập số điện thoại + mã đơn → bấm "Đổi ngày" hoặc "Huỷ đơn".
      <ul><li>Chỉ đổi / huỷ được khi <strong>chưa qua ngày nhận xe</strong> và đơn <strong>chưa thanh toán</strong>.</li>
      <li>Đơn đã thanh toán: gọi ${hotlineHTML} để được hỗ trợ.</li></ul>`,
    payment: () => `<strong>Phương thức thanh toán</strong> (thanh toán online là <em>mô phỏng</em> phục vụ đồ án, không trừ tiền thật):
      <ul>${Object.values(PAYMENT_METHODS).map((m) => `<li>${m.icon} ${escapeHTML(m.label)}</li>`).join('')}</ul>
      Chọn khi đặt xe; thanh toán sau ở trang ${link('./don-thue.html', 'Đơn thuê')} cũng được.`,
    hours: () => `Tụi mình mở cửa <strong>${escapeHTML(C.OPEN_HOURS || '7:00 – 21:00 mỗi ngày')}</strong>. Hỗ trợ khẩn (xe hỏng giữa đường) 24/7 qua ${hotlineHTML}.`,
    address: () => `Tiệm ở <strong>${escapeHTML(C.ADDRESS || '')}</strong>.
      ${C.MAP_LINK_URL ? `<a href="${escapeHTML(C.MAP_LINK_URL)}" target="_blank" rel="noopener">Mở Google Maps chỉ đường</a>.` : ''}
      Không tiện ghé thì tụi mình giao xe tận nơi nhé!`,
    contact: () => `Liên hệ tụi mình:
      <ul><li>📞 Hotline: ${hotlineHTML}</li><li>💬 ${zaloHTML}: ${escapeHTML(phoneText)}</li>
      ${C.EMAIL ? `<li>✉️ <a href="mailto:${escapeHTML(C.EMAIL)}">${escapeHTML(C.EMAIL)}</a></li>` : ''}</ul>`,
    fallback: () => `Xin lỗi, tụi mình chưa hiểu câu hỏi này 😅. Bạn thử hỏi kiểu: "bảng giá", "không có bằng lái", "giao xe sân bay", "cách đặt xe"… hoặc gọi hotline ${hotlineHTML} / nhắn ${zaloHTML} để được tư vấn trực tiếp nhé.`
  };

  async function dataReply(intent, msg, category) {
    const bikes = await loadBikes();
    if (!bikes) return NO_DATA;

    if (intent === 'bike') {
      const b = detectBike(msg, bikes);
      const lic = b.license_required === false ? 'không cần bằng lái' : 'cần bằng A1';
      return `<strong>${escapeHTML(b.name)}</strong> (${escapeHTML(CATEGORY_LABELS[b.category] || '')}, ${escapeHTML(b.engine || '')}, ${lic})
        – giá <strong>${formatVND(b.price_per_day)}</strong>/ngày.
        ${b.suitable_for ? `Phù hợp: ${escapeHTML(b.suitable_for)}.` : ''}
        <br>👉 ${link(bikeUrl(b), 'Xem chi tiết & đặt xe')}`;
    }
    if (intent === 'category') {
      const list = bikes.filter((b) => b.category === category).sort(byPrice);
      if (!list.length) return NO_DATA;
      return `Giá thuê <strong>${escapeHTML((CATEGORY_LABELS[category] || '').toLowerCase())}</strong>:${bikeListHTML(list)}
        Xem thêm: ${link(buildUrl('./xe.html', { category }), 'tất cả ' + (CATEGORY_LABELS[category] || '').toLowerCase())}.`;
    }
    if (intent === 'price') {
      const list = [...bikes].sort(byPrice);
      return `<strong>Bảng giá thuê</strong> (theo ngày, đã gồm 2 mũ bảo hiểm + áo mưa):${bikeListHTML(list, { showCat: true })}
        Thuê từ 7 ngày giảm 10%, từ 3 xe giảm 15%. Xem đầy đủ ở ${link('./xe.html', 'Thuê xe')}.`;
    }
    if (intent === 'cheapest') {
      const list = [...bikes].sort(byPrice).slice(0, 3);
      return `Mấy xe <strong>tiết kiệm nhất</strong> nè:${bikeListHTML(list, { showCat: true })}`;
    }
    if (intent === 'nolicense') {
      const list = bikes.filter((b) => b.license_required === false || b.category === 'xe-dien').sort(byPrice);
      if (!list.length) return `Hiện tụi mình chưa có xe không cần bằng lái. Bạn gọi ${hotlineHTML} để được tư vấn nhé.`;
      return `Chưa có bằng lái thì chọn <strong>xe điện không cần bằng</strong> nha:${bikeListHTML(list)}
        Xe trên 50cc đều cần bằng A1 theo luật Việt Nam.`;
    }
    if (intent === 'touring') {
      const tourKw = ['phuot', 'di xa', 'tour', 'duong dai', 'di tinh', 'vung tau', 'da lat', 'phan thiet', 'can gio'];
      const list = bikes.filter((b) => b.category === 'xe-con' || tourKw.some((k) => clean(`${b.suitable_for} ${b.description}`).includes(` ${k} `))).sort(byPrice);
      if (!list.length) return NO_DATA;
      return `Đi phượt / đường dài thì tụi mình gợi ý mấy xe khoẻ, chạy đầm này:${bikeListHTML(list, { showCat: true, max: 6 })}`;
    }
    if (intent === 'premium') {
      const list = bikes.filter((b) => b.category === 'cao-cap').sort(byPrice);
      if (!list.length) return NO_DATA;
      return `Xe <strong>cao cấp</strong> để chụp ảnh, đi sự kiện hay đi tour:${bikeListHTML(list)}`;
    }
    return STATIC.fallback();
  }

  const DATA_INTENTS = ['price', 'cheapest', 'nolicense', 'touring', 'premium'];

  /** Câu hỏi → HTML trả lời */
  async function answer(text) {
    const msg = clean(text);
    if (!msg.trim()) return STATIC.fallback();

    const intent = detectIntent(msg);
    const category = detectCategory(msg);

    // Hỏi đúng 1 mẫu xe ("giá vision", "air blade bao nhiêu") – chỉ khi không hỏi chủ đề khác cụ thể hơn
    if (!intent || ['price', 'cheapest', 'book', 'greet'].includes(intent)) {
      const bikes = await loadBikes();
      if (bikes && detectBike(msg, bikes)) return dataReply('bike', msg);
    }
    // "giá xe ga", "xe số bao nhiêu" → bảng giá đúng loại
    if (category && category !== 'xe-dien' && (!intent || ['price', 'cheapest', 'book'].includes(intent))) {
      return dataReply('category', msg, category);
    }
    if (category === 'xe-dien' && !['payment', 'delivery'].includes(intent)) return dataReply('nolicense', msg);
    if (DATA_INTENTS.includes(intent)) return dataReply(intent, msg);
    if (STATIC[intent]) return STATIC[intent]();
    return STATIC.fallback();
  }

  /* =========================================================
     6. GIAO DIỆN
     ========================================================= */
  const ICON_CHAT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2zm3 6a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm5 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>';
  const GREETING = `Chào bạn 👋 Mình là <strong>trợ lý tự động</strong> của Xe Dạo Sài Gòn. Bạn có thể hỏi về giá xe, giấy tờ, giao xe, cách đặt xe, thanh toán…
    <br><span class="chatbot__muted">Trợ lý trả lời theo từ khoá. Cần tư vấn chi tiết, gọi ${hotlineHTML} nhé.</span>`;

  let els = {};
  let busy = false;

  function render() {
    const wrap = document.createElement('div');
    wrap.innerHTML = `
      <section class="chatbot" id="chatbot" role="dialog" aria-modal="false" aria-labelledby="chatbot-title" hidden>
        <header class="chatbot__head">
          <img src="./images/logo.png" alt="" width="36" height="36">
          <div class="chatbot__title">
            <strong id="chatbot-title">Trợ lý Xe Dạo Sài Gòn</strong>
            <span>Trả lời tự động · tư vấn cơ bản</span>
          </div>
          <button type="button" class="chatbot__close" aria-label="Đóng khung chat">×</button>
        </header>
        <div class="chatbot__log" id="chatbot-log" aria-live="polite"></div>
        <div class="chatbot__quick" aria-label="Câu hỏi gợi ý">
          ${QUICK.map((q) => `<button type="button" class="chatbot__chip" data-q="${escapeHTML(q)}">${escapeHTML(q)}</button>`).join('')}
        </div>
        <form class="chatbot__form" autocomplete="off">
          <label class="sr-only" for="chatbot-input">Nhập câu hỏi</label>
          <input id="chatbot-input" class="chatbot__input" type="text" maxlength="200" placeholder="Nhập câu hỏi… (VD: giá xe ga)">
          <button type="submit" class="chatbot__send" aria-label="Gửi câu hỏi">
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 20.5 22 12 3 3.5 3 10l13 2-13 2z"/></svg>
          </button>
        </form>
      </section>`;
    document.body.appendChild(wrap.firstElementChild);

    // Nút mở chat: đặt TRÊN CÙNG cụm nút nổi (Zalo / Gọi) của layout.js để không chồng nhau
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'float-btn float-btn--chat';
    btn.setAttribute('aria-label', 'Mở trợ lý tư vấn');
    btn.setAttribute('aria-controls', 'chatbot');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = `${ICON_CHAT}<span class="float-btn__tip">Trợ lý tư vấn</span>`;
    const stack = document.querySelector('.float-contact');
    if (stack) stack.prepend(btn);
    else { btn.classList.add('float-btn--solo'); document.body.appendChild(btn); }

    els = {
      panel: document.getElementById('chatbot'),
      log: document.getElementById('chatbot-log'),
      form: document.querySelector('.chatbot__form'),
      input: document.getElementById('chatbot-input'),
      send: document.querySelector('.chatbot__send'),
      close: document.querySelector('.chatbot__close'),
      toggle: btn
    };
  }

  function bubble(msg) {
    const div = document.createElement('div');
    div.className = `chatbot__msg chatbot__msg--${msg.from}`;
    // Tin của khách luôn là chữ thường (escape); tin của bot là HTML do chatbot.js tạo
    div.innerHTML = msg.from === 'user' ? escapeHTML(msg.text) : msg.html;
    els.log.appendChild(div);
    els.log.scrollTop = els.log.scrollHeight;
  }

  function push(msg) {
    history.push(msg);
    session.save(history);
    bubble(msg);
  }

  function showTyping() {
    const t = document.createElement('div');
    t.className = 'chatbot__msg chatbot__msg--bot chatbot__typing';
    t.innerHTML = '<span class="sr-only">Đang trả lời…</span><i></i><i></i><i></i>';
    els.log.appendChild(t);
    els.log.scrollTop = els.log.scrollHeight;
    return t;
  }

  async function ask(text) {
    const q = String(text || '').trim().slice(0, 200);
    if (!q || busy) return;
    busy = true;
    els.send.disabled = true;
    push({ from: 'user', text: q });
    els.input.value = '';

    const typing = showTyping();
    const started = Date.now();
    let html;
    try { html = await answer(q); } catch (e) { html = STATIC.fallback(); }
    const wait = Math.max(0, TYPING_MS - (Date.now() - started));
    await new Promise((r) => setTimeout(r, wait));

    typing.remove();
    push({ from: 'bot', html });
    busy = false;
    els.send.disabled = false;
    els.input.focus();
  }

  function open() {
    els.panel.hidden = false;
    document.body.classList.add('chat-open');
    els.toggle.setAttribute('aria-expanded', 'true');
    if (!els.log.children.length) {
      if (!history.length) push({ from: 'bot', html: GREETING });
      else history.forEach(bubble);
    }
    els.log.scrollTop = els.log.scrollHeight;
    loadBikes();                       // tải trước để trả lời nhanh
    setTimeout(() => els.input.focus(), 50);
  }

  function close() {
    els.panel.hidden = true;
    document.body.classList.remove('chat-open');
    els.toggle.setAttribute('aria-expanded', 'false');
    els.toggle.focus();
  }

  function bind() {
    els.toggle.addEventListener('click', () => (els.panel.hidden ? open() : close()));
    els.close.addEventListener('click', close);
    els.form.addEventListener('submit', (e) => { e.preventDefault(); ask(els.input.value); });
    els.panel.querySelector('.chatbot__quick').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-q]');
      if (chip) ask(chip.dataset.q);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.panel.hidden && !document.querySelector('.modal.is-open')) close();
    });
  }

  function init() {
    render();
    bind();
  }

  // Cho phép kiểm thử nhanh trong Console: chatbotAnswer('gia xe ga')
  window.chatbotAnswer = answer;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
