/* =========================================================
   Xe Dạo Sài Gòn – config.js
   Cấu hình DUY NHẤT của website. Điền thông tin Supabase của bạn vào đây.
   ⚠ Chỉ dùng Publishable key / anon key. KHÔNG BAO GIỜ dán secret / service_role key.
   
   ========================================================= */
   

const CONFIG = {
  // Supabase → Project Settings → API
  SUPABASE_URL: 'https://sltxcgmlagkpbzavmrvq.supabase.co',   // ví dụ: 'https://abcdxyz.supabase.co'
  SUPABASE_KEY: 'sb_publishable_-Tc-_mUvL7-y-ZH0ahRLHg_bZgsrA2c',   // Publishable key (sb_publishable_...) hoặc anon key

  // Video YouTube giới thiệu Sài Gòn (phần sau "v=" trong link YouTube)
  YOUTUBE_VIDEO_ID: 'LjDjXXM62Xg',

  // Thông tin liên hệ (dữ liệu demo)
  BRAND_NAME: 'Xe Dạo Sài Gòn',
  PHONE: '0202123456',
  PHONE_DISPLAY: '0202 123 456',
  ZALO: '0202123456',
  EMAIL: 'hello@xedaosaigon.vn',
  ADDRESS: '68 Phan Huy Ích, Phường Tân Sơn, TP.HCM',
  OPEN_HOURS: '7:00 – 21:00 mỗi ngày',
  MAP_EMBED_URL: 'https://www.google.com/maps?q=68+Phan+Huy+%C3%8Dch+T%C3%A2n+S%C6%A1n+TP.HCM&output=embed',
  MAP_LINK_URL: 'https://www.google.com/maps/search/?api=1&query=68+Phan+Huy+%C3%8Dch+T%C3%A2n+S%C6%A1n+TP.HCM',
  FACEBOOK_URL: 'https://www.facebook.com/',
  INSTAGRAM_URL: 'https://www.instagram.com/',
  TIKTOK_URL: 'https://www.tiktok.com/',

  // Thanh toán MÔ PHỎNG bằng mã VietQR (tài khoản demo – không nhận tiền thật)
  BANK_ID: 'MB',
  BANK_ACCOUNT: '0000000000',
  BANK_ACCOUNT_NAME: 'XE DAO SAI GON DEMO'
};
