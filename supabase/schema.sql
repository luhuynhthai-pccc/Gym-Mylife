-- =====================================================================
-- Sổ tập & ăn — cấu trúc cơ sở dữ liệu cho Supabase
-- Chạy toàn bộ file này một lần trong Supabase → SQL Editor → New query → Run
-- =====================================================================

-- 1) Hồ sơ tài khoản: trạng thái duyệt, quyền quản trị, quyền dùng AI
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  note        text,
  status      text not null default 'pending' check (status in ('pending','approved','blocked')),
  is_admin    boolean not null default false,
  ai_enabled  boolean not null default false,
  created_at  timestamptz not null default now(),
  approved_at timestamptz
);
alter table public.profiles enable row level security;

-- Hàm kiểm tra quyền (security definer để dùng được trong chính sách RLS)
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = (select auth.uid())), false)
$$;

create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select status = 'approved' from public.profiles where id = (select auth.uid())), false)
$$;

drop policy if exists "doc ho so cua minh hoac quan tri" on public.profiles;
create policy "doc ho so cua minh hoac quan tri" on public.profiles
  for select to authenticated using (id = (select auth.uid()) or public.is_admin());

-- Chỉ quản trị viên được sửa hồ sơ (duyệt, khóa, bật AI). Người dùng không tự duyệt mình được.
drop policy if exists "quan tri sua ho so" on public.profiles;
create policy "quan tri sua ho so" on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Tự tạo hồ sơ "chờ duyệt" khi có người đăng ký
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, note)
  values (
    new.id,
    new.email,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 100),
    left(coalesce(new.raw_user_meta_data->>'note', ''), 300)
  )
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2) Dữ liệu nhật ký: mỗi người một bộ tài liệu (settings, foods, exercises, ai, photos, d-YYYY-MM-DD)
create table if not exists public.docs (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key        text not null check (key ~ '^[a-z0-9-]{1,40}$'),
  body       jsonb not null check (pg_column_size(body) < 400000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.docs enable row level security;

-- Chỉ chủ dữ liệu, và chỉ khi tài khoản đã được duyệt, mới đọc/ghi được
drop policy if exists "du lieu cua minh" on public.docs;
create policy "du lieu cua minh" on public.docs
  for all to authenticated using (user_id = (select auth.uid()) and public.is_approved())
  with check (user_id = (select auth.uid()) and public.is_approved());

-- 3) Đếm lượt dùng AI mỗi ngày (giới hạn chi phí)
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  n       int  not null default 0,
  primary key (user_id, day)
);
alter table public.ai_usage enable row level security;
-- Không có policy: người dùng không đọc/ghi trực tiếp, chỉ qua hàm dưới đây

create or replace function public.ai_use_today() returns int
language plpgsql security definer set search_path = public as $$
declare c int;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  insert into public.ai_usage (user_id, day, n)
  values (auth.uid(), (now() at time zone 'Asia/Ho_Chi_Minh')::date, 1)
  on conflict (user_id, day) do update set n = public.ai_usage.n + 1
  returning n into c;
  return c;
end $$;

revoke all on function public.ai_use_today() from public, anon;
grant execute on function public.ai_use_today() to authenticated;
revoke all on function public.is_admin() from public, anon;
revoke all on function public.is_approved() from public, anon;
revoke all on function public.handle_new_user() from public, anon, authenticated;

-- Quyền truy cập API cho người đã đăng nhập (cần khi project tắt "Grant API access to new tables automatically").
-- Ai được đọc/ghi dòng nào vẫn do các chính sách RLS ở trên quyết định.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_approved() to authenticated;

-- 4) Kho ảnh tiến độ (riêng tư; mỗi người một thư mục theo id tài khoản)
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "xem anh cua minh" on storage.objects;
create policy "xem anh cua minh" on storage.objects
  for select using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_approved());

drop policy if exists "tai anh cua minh" on storage.objects;
create policy "tai anh cua minh" on storage.objects
  for insert with check (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_approved());

drop policy if exists "xoa anh cua minh" on storage.objects;
create policy "xoa anh cua minh" on storage.objects
  for delete using (bucket_id = 'photos' and (storage.foldername(name))[1] = auth.uid()::text and public.is_approved());

-- =====================================================================
-- SAU KHI bạn đã đăng ký tài khoản đầu tiên trên web, chạy lệnh dưới
-- (thay email của bạn) để tự cấp quyền quản trị + duyệt + bật AI:
--
-- update public.profiles
--   set is_admin = true, status = 'approved', ai_enabled = true, approved_at = now()
--   where email = 'email-cua-ban@gmail.com';
-- =====================================================================
