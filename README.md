# Sổ tập & ăn

Web app theo dõi **tập luyện, dinh dưỡng, nghỉ ngơi và chi phí**, có đăng ký tài khoản, **quản trị viên duyệt** rồi mới dùng được, và AI phân tích theo ngày/tuần/tháng.

- Giao diện: một file `index.html`, chạy trên **GitHub Pages** (miễn phí).
- Đăng nhập, dữ liệu, ảnh: **Supabase** (gói miễn phí đủ cho nhóm nhỏ).
- AI (tùy chọn): **Claude API** qua một hàm máy chủ trên Supabase; khóa API không bao giờ lộ ra trình duyệt.

```
Gym-Mylife/
├─ index.html                        giao diện app
├─ config.js                         điền địa chỉ + khóa công khai Supabase
├─ README.md                         file này
└─ supabase/
   ├─ schema.sql                     bảng dữ liệu + quy tắc bảo mật (chạy 1 lần)
   └─ functions/ai-analyze/index.ts  hàm gọi AI (tùy chọn)
```

## Cách hoạt động của tài khoản

1. Người dùng bấm **Đăng ký**, nhập họ tên, email, **tự đặt mật khẩu** và lời nhắn.
2. Tài khoản ở trạng thái **Chờ duyệt**: đăng nhập vào chỉ thấy màn hình chờ, không đọc/ghi được dữ liệu.
3. Quản trị viên vào **Hồ sơ → Duyệt**: bấm **Duyệt** / **Từ chối** / **Khóa** / **Bật AI**.
4. Sau khi được duyệt, người dùng đăng nhập bằng email + mật khẩu của họ. Mỗi người chỉ thấy dữ liệu của chính mình. Quản trị viên cũng **không** xem được nhật ký của người khác trong app.

Các quy tắc này nằm trong cơ sở dữ liệu (Row Level Security), nên kể cả ai sửa mã giao diện cũng không vượt qua được.

---

## Phần A. Tạo Supabase (khoảng 10 phút)

1. Vào https://supabase.com → **Start your project** → đăng nhập (dùng luôn tài khoản GitHub được).
2. **New project**: đặt tên `so-tap-an`, đặt mật khẩu database (lưu lại), **Region: Southeast Asia (Singapore)** → Create. Chờ 1–2 phút.
3. Menu trái **SQL Editor** → **New query** → mở file `supabase/schema.sql`, copy **toàn bộ** dán vào → **Run**. Thấy "Success" là xong.
4. **Authentication → Sign In / Providers → Email**: để bật.
   - **Confirm email**: nên bật để người đăng ký phải bấm link trong email (chặn email giả). Email mặc định của Supabase chỉ gửi được ít thư mỗi giờ; đủ cho nhóm nhỏ. Muốn gửi nhiều hơn thì cấu hình SMTP riêng (Authentication → Emails → SMTP).
   - Nếu không cần, có thể tắt; đã có bước duyệt tay nên vẫn an toàn.
5. **Authentication → URL Configuration** (làm sau khi có link GitHub Pages ở Phần B):
   - **Site URL**: `https://luhuynhthai-pccc.github.io/Gym-Mylife/`
   - **Redirect URLs**: thêm đúng link trên (dùng cho xác nhận email và quên mật khẩu).
6. **Project Settings → API Keys** (hoặc nút **Connect** ở đầu trang): copy
   - **Project URL** (dạng `https://xxxx.supabase.co`)
   - **anon public key** (hoặc **Publishable key**)

   rồi dán vào `config.js`:
   ```js
   window.APP_CONFIG = {
     SUPABASE_URL: "https://xxxx.supabase.co",
     SUPABASE_ANON_KEY: "eyJ... hoặc sb_publishable_..."
   };
   ```
   Hai giá trị này được phép công khai. **Không** dán `service_role key` hay khóa Claude vào đây.

## Phần B. Đưa lên GitHub Pages (khoảng 5 phút)

1. Repo: https://github.com/luhuynhthai-pccc/Gym-Mylife (Public; dữ liệu người dùng nằm ở Supabase, không nằm trong repo). Sửa `config.js` trực tiếp trên GitHub: mở file → biểu tượng bút chì → dán giá trị → **Commit changes**.
2. **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, thư mục `/ (root)` → Save.
3. Sau 1–2 phút có link `https://luhuynhthai-pccc.github.io/Gym-Mylife/`. Quay lại Phần A bước 5 để điền link này.

Mỗi lần sửa file trên GitHub, trang tự cập nhật sau khoảng 1 phút.

## Phần C. Tạo tài khoản quản trị (chỉ làm 1 lần)

1. Mở link app → **Đăng ký** bằng email của bạn (nếu bật Confirm email thì bấm link trong hộp thư).
2. Supabase → **SQL Editor** → chạy (thay email):
   ```sql
   update public.profiles
     set is_admin = true, status = 'approved', ai_enabled = true, approved_at = now()
     where email = 'email-cua-ban@gmail.com';
   ```
3. Đăng nhập lại → vào **Hồ sơ**, sẽ thấy thêm tab **Duyệt**.

## Phần D. Bật AI phân tích (tùy chọn, có phí theo lượt dùng)

1. https://console.anthropic.com → tạo tài khoản → nạp credit → **API Keys → Create Key**, copy khóa.
2. Supabase → **Edge Functions** → **Deploy a new function → Via Editor** → đặt tên đúng `ai-analyze` → xóa mã mẫu, dán toàn bộ `supabase/functions/ai-analyze/index.ts` → **Deploy**.
3. **Edge Functions → Secrets** → thêm:
   | Tên | Giá trị | Bắt buộc |
   |---|---|---|
   | `ANTHROPIC_API_KEY` | khóa vừa tạo | Có |
   | `AI_DAILY_LIMIT` | số lần phân tích / người / ngày, mặc định `10` | Không |
   | `AI_MODEL` | mặc định `claude-sonnet-5-5` | Không |
   | `ALLOWED_ORIGIN` | `https://luhuynhthai-pccc.github.io` (chỉ cho app của bạn gọi) | Nên có |
4. Trong app, tab **Duyệt** → **Bật AI** cho từng người. Chi phí AI tính vào tài khoản Anthropic của bạn, nên chỉ bật cho người bạn muốn chi trả. Giới hạn lượt/ngày giúp không bị dùng quá tay.

Dùng Supabase CLI thì thay bước 2 bằng: `supabase functions deploy ai-analyze`.

## Phần E. Chuyển dữ liệu từ bản cũ (bản chạy trong Claude)

1. Bản cũ: **Hồ sơ → Dữ liệu → Sao lưu toàn bộ (JSON)**.
2. Bản mới: đăng nhập → **Hồ sơ → Dữ liệu → Khôi phục từ bản sao lưu** → chọn file.

Nhật ký ăn, tập, cân, giấc ngủ, thư viện món và bài tập, lịch sử AI được chuyển đầy đủ. **Ảnh tiến độ không chuyển được** (ảnh cũ nằm trong Claude), bạn tải lại ảnh ở bản mới.

## Vận hành hằng ngày

- **Duyệt người mới**: Hồ sơ → Duyệt.
- **Người dùng quên mật khẩu**: họ tự bấm "Quên mật khẩu" ở màn hình đăng nhập, nhận email đặt lại.
- **Xóa hẳn một tài khoản**: Supabase → Authentication → Users → xóa; toàn bộ dữ liệu và hồ sơ của người đó tự xóa theo. (Ảnh trong Storage → bucket `photos` → thư mục theo id người dùng, xóa tay nếu cần.)
- **Sao lưu**: mỗi người tự xuất JSON/CSV trong app. Quản trị viên có thể sao lưu cả cơ sở dữ liệu trong Supabase.
- **Gói miễn phí Supabase** có thể tạm dừng project nếu lâu không có ai dùng; khi đó vào dashboard bấm **Restore** là chạy lại, dữ liệu vẫn còn.

## Bảo mật đã có sẵn

- Mỗi bảng đều bật Row Level Security: người dùng chỉ đọc/ghi dữ liệu của mình, và chỉ khi đã được duyệt.
- Người dùng không tự duyệt hoặc tự cấp quyền quản trị cho mình được (chỉ quản trị viên sửa được bảng hồ sơ).
- Ảnh nằm trong bucket riêng tư, mỗi người một thư mục; app hiển thị bằng link ký tạm thời 1 giờ.
- Khóa Claude chỉ nằm trong Secrets của Supabase; hàm AI kiểm tra tài khoản đã duyệt, được bật AI và còn lượt trong ngày trước khi gọi.
