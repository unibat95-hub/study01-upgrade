create table if not exists public.promotion_records (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default '미분류',
  input_data jsonb not null,
  result_text text not null,
  status text not null default '초안' check (status in ('초안', '검토 완료')),
  memo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.promotion_records enable row level security;

-- 실습용 공개 앱 정책입니다. 개인정보나 민감한 내용을 저장하지 마세요.
drop policy if exists "public can read promotion records" on public.promotion_records;
drop policy if exists "public can create promotion records" on public.promotion_records;
drop policy if exists "public can update promotion records" on public.promotion_records;
drop policy if exists "public can delete promotion records" on public.promotion_records;

create policy "public can read promotion records"
on public.promotion_records for select
to anon
using (true);

create policy "public can create promotion records"
on public.promotion_records for insert
to anon
with check (true);

create policy "public can update promotion records"
on public.promotion_records for update
to anon
using (true)
with check (true);

create policy "public can delete promotion records"
on public.promotion_records for delete
to anon
using (true);
