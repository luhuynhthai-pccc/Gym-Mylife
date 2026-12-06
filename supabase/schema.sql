-- =====================================================================
-- Sổ dinh dưỡng Gym — cơ sở dữ liệu trên Supabase
-- Chạy toàn bộ file này MỘT LẦN: Supabase → SQL Editor → New query → Run
-- Chạy lại nhiều lần cũng không sao (không xóa dữ liệu đã có).
-- =====================================================================

-- Mỗi người (mỗi tài khoản Google) có một bộ tài liệu riêng:
--   profile          hồ sơ + mục tiêu calo/macro
--   foods            thư viện thực phẩm, công thức, yêu thích
--   weights          lịch sử cân nặng
--   d-YYYY-MM-DD     nhật ký một ngày (món ăn, nước, bước chân, tập luyện)
create table if not exists public.nutri_docs (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key        text not null check (key ~ '^[a-z0-9-]{1,40}$'),
  body       jsonb not null check (pg_column_size(body) < 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.nutri_docs enable row level security;

-- Ai đăng nhập cũng dùng được ngay, nhưng CHỈ đọc/ghi được dữ liệu của chính mình
drop policy if exists "chi du lieu cua minh" on public.nutri_docs;
create policy "chi du lieu cua minh" on public.nutri_docs
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.nutri_docs to authenticated;

-- Ghi chú: các bảng của app cũ (profiles, docs, ai_usage, bucket photos) vẫn còn
-- trong project nhưng app mới không dùng tới. Muốn dọn thì xem cuối README.

-- =====================================================================
-- Ảnh món ăn (chạy thêm đoạn này; chạy lại cả file cũng không sao)
-- Kho "food-photos": ai cũng xem được ảnh nếu có đúng đường dẫn (tên file ngẫu nhiên),
-- nhưng mỗi người chỉ tải lên / xóa được ảnh trong thư mục mang id của chính mình.
-- =====================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('food-photos', 'food-photos', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

drop policy if exists "xem anh mon cua minh" on storage.objects;
create policy "xem anh mon cua minh" on storage.objects
  for select to authenticated
  using (bucket_id = 'food-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "tai anh mon cua minh" on storage.objects;
create policy "tai anh mon cua minh" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'food-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "xoa anh mon cua minh" on storage.objects;
create policy "xoa anh mon cua minh" on storage.objects
  for delete to authenticated
  using (bucket_id = 'food-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
