# Sổ dinh dưỡng Gym

Web app ghi chép dinh dưỡng cho người tập gym: calo, đạm, đường bột, chất béo theo từng bữa, nước uống, bước chân, buổi tập và cân nặng. Mỗi người **đăng nhập bằng tài khoản Google (Gmail)** và có hồ sơ, mục tiêu, dữ liệu riêng.

- Link app: https://luhuynhthai-pccc.github.io/Gym-Mylife/
- Giao diện chạy trên **GitHub Pages**. Đăng nhập và dữ liệu nằm trên **Supabase** (gói miễn phí).
- Có chế độ **Dùng thử trên máy này**: không cần đăng nhập, dữ liệu chỉ lưu trong trình duyệt. Dùng để xem thử hoặc sửa giao diện.

## Cấu trúc code

```
Gym-Mylife/
├─ index.html          khung trang: màn hình đăng nhập, thanh điều hướng
├─ styles.css          toàn bộ màu sắc, bố cục (biến màu ở đầu file)
├─ app.js              toàn bộ logic, chia 10 mục có đánh số
├─ config.js           địa chỉ + khóa công khai của Supabase
└─ supabase/schema.sql bảng dữ liệu + quy tắc bảo mật (chạy 1 lần)
```

Các chỗ hay sửa trong `app.js`:

| Muốn sửa | Tìm trong app.js |
|---|---|
| Danh sách thực phẩm có sẵn cho người mới | `const STARTER` |
| Cách tính calo/macro theo mục tiêu | `function calc` |
| Tên và số bữa ăn | `const MEALS` |
| Các mức vận động | `const ACTS` |
| Nội dung trang chủ | `function homeView` |

Màu (tông mệnh Thổ: nâu đất, vàng đất, cam đất) nằm trong `:root` ở đầu `styles.css`.

Sau khi sửa file và commit lên nhánh `main`, GitHub Pages tự cập nhật sau khoảng 1 phút. Nếu điện thoại vẫn hiện bản cũ, tăng số `?v=` ở cuối dòng `styles.css` / `app.js` trong `index.html`.

## Dữ liệu được lưu thế nào

Bảng `nutri_docs` trên Supabase, mỗi người một bộ tài liệu:

| key | Nội dung |
|---|---|
| `profile` | giới tính, tuổi, chiều cao, mức vận động, mục tiêu, macro tự đặt |
| `foods` | thư viện thực phẩm, công thức, danh sách yêu thích và gần đây |
| `weights` | lịch sử cân nặng |
| `d-2026-12-06` | nhật ký một ngày: món đã ăn, nước, bước chân, buổi tập |

Quy tắc bảo mật (Row Level Security) nằm trong cơ sở dữ liệu: mỗi tài khoản chỉ đọc/ghi được dữ liệu của chính mình. Có sửa code giao diện cũng không vượt qua được.

---

## Cài đặt (làm 1 lần, khoảng 20 phút)

Project Supabase cũ (`ndcknbdsutfndkrailzf`) vẫn được dùng lại, `config.js` đã có sẵn địa chỉ và khóa.

### Bước 1. Tạo bảng dữ liệu

Supabase → **SQL Editor** → **New query** → dán toàn bộ file `supabase/schema.sql` → **Run**. Thấy "Success" là xong.

### Bước 2. Tạo "OAuth client" trên Google

1. Vào https://console.cloud.google.com → tạo project mới, ví dụ `so-dinh-duong`.
2. **APIs & Services → OAuth consent screen** (hoặc **Google Auth Platform → Branding**):
   - User type: **External**
   - App name: `Sổ dinh dưỡng`, điền email hỗ trợ và email liên hệ → lưu.
3. **Audience**: bấm **Publish app** để mọi tài khoản Gmail đăng nhập được. App chỉ xin tên, email và ảnh đại diện nên Google không yêu cầu xét duyệt.
   (Nếu để chế độ **Testing**, chỉ những Gmail anh thêm vào mục *Test users* mới đăng nhập được, tối đa 100 người.)
4. **Credentials** (hoặc **Clients**) → **Create credentials → OAuth client ID**:
   - Application type: **Web application**
   - **Authorized JavaScript origins**: `https://luhuynhthai-pccc.github.io`
   - **Authorized redirect URIs**: `https://ndcknbdsutfndkrailzf.supabase.co/auth/v1/callback`
   - Create → copy **Client ID** và **Client secret**.

### Bước 3. Bật đăng nhập Google trên Supabase

1. Supabase → **Authentication → Sign In / Providers → Google** → bật **Enable**.
2. Dán **Client ID** và **Client secret** ở bước 2 → **Save**.
3. **Authentication → URL Configuration**:
   - **Site URL**: `https://luhuynhthai-pccc.github.io/Gym-Mylife/`
   - **Redirect URLs**: thêm `https://luhuynhthai-pccc.github.io/Gym-Mylife/`

### Bước 4. Kiểm tra GitHub Pages

Repo → **Settings → Pages** → Source: **Deploy from a branch**, Branch: `main`, thư mục `/ (root)`. Mở link app, bấm **Đăng nhập bằng Google**.

Lần đầu đăng nhập, app hỏi tuổi, chiều cao, cân nặng, mức vận động và mục tiêu để tính calo/macro.

---

## Cách app tính mục tiêu

- Chuyển hóa cơ bản (BMR) theo công thức Mifflin-St Jeor, nhân hệ số vận động ra TDEE.
- Calo theo mục tiêu: giảm mỡ −20%, giảm mỡ giữ cơ −10%, giữ cân 0%, tăng cơ +10%.
- Đạm theo cân nặng: 2,2 / 2,0 / 1,6 / 1,8 g mỗi kg. Chất béo 25% calo, còn lại là đường bột.
- Người dùng có thể bật **Tự đặt mục tiêu** để nhập tay calo và macro.
- Calo tập luyện được cộng vào số calo còn lại trong ngày.

Số liệu thực phẩm có sẵn chỉ để tham khảo, tính trên 100 g hoặc 100 ml. Người dùng sửa được theo nhãn sản phẩm của mình.

## Việc để sau

- Bổ sung thư viện thực phẩm Việt Nam
- Chụp ảnh nhận diện món, ghi bằng giọng nói, quét mã vạch
- Thực đơn mẫu theo mức calo

## Dọn dẹp app cũ (không bắt buộc)

App cũ "Sổ tập & ăn" đã được thay. Các bảng cũ (`profiles`, `docs`, `ai_usage`), bucket ảnh `photos` và hàm `ai-analyze` vẫn còn trong Supabase nhưng app mới không dùng. Muốn xóa hẳn thì vào Supabase xóa tay (Table Editor, Storage, Edge Functions). Dữ liệu cũ sẽ mất, nên chỉ xóa khi chắc chắn không cần.

## Kho nguyên liệu có sẵn

File `ingredients.js` chứa ~140 nguyên liệu phổ biến (thịt cá, sữa, tinh bột, rau củ, trái cây, dầu mỡ, gia vị, đồ uống, bổ sung), mỗi dòng ghi nguồn (USDA, bảng thành phần thực phẩm VN, ước tính). Số liệu chỉ để tham khảo. Bấm "Sửa thành bản của tôi" để chỉnh theo nhãn sản phẩm thực tế. Muốn thêm nguyên liệu mới cho tất cả mọi người, thêm một dòng vào `CAT_RAW`.
