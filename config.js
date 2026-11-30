// Điền 2 giá trị lấy ở Supabase → Project Settings → API (hoặc nút "Connect").
// Hai giá trị này được phép công khai: dữ liệu vẫn được bảo vệ bằng quy tắc RLS trong schema.sql.
// TUYỆT ĐỐI không dán "service_role key" hay khóa API Claude vào đây.
window.APP_CONFIG = {
  SUPABASE_URL: "https://YOUR_PROJECT_ID.supabase.co",
  SUPABASE_ANON_KEY: "YOUR_ANON_PUBLIC_KEY"
};
