-- Run in a fresh Supabase project. Replace the placeholder after your first Google login.
create or replace function public.blog_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$
  select coalesce(auth.uid()::text = 'YOUR_GOOGLE_USER_UUID'
    and auth.jwt()->'app_metadata'->>'provider' = 'google', false)
$$;

create table public.blog_posts (
  id uuid not null,
  draft boolean not null,
  title text not null,
  subtitle text not null default '',
  body text not null,
  tags text[] not null default '{}',
  cover text not null default '',
  pinned boolean not null default false,
  published_at timestamptz,
  primary key (id, draft),
  check (draft or (published_at is not null and trim(title) <> ''))
);
alter table public.blog_posts enable row level security;
revoke all on public.blog_posts from public, anon, authenticated;
grant select on public.blog_posts to anon, authenticated;
grant insert, update, delete on public.blog_posts to authenticated;
create policy readers on public.blog_posts for select using (not draft);
create policy author on public.blog_posts for all to authenticated
  using (public.blog_admin()) with check (public.blog_admin());

-- A published revision and removal of its draft commit together.
create function public.clear_blog_draft() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.blog_posts where id = new.id and draft;
  return new;
end $$;
create trigger blog_published after insert or update on public.blog_posts
  for each row when (not new.draft) execute function public.clear_blog_draft();

insert into storage.buckets (id, name, public) values ('blog', 'blog', false);
create policy blog_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'blog' and public.blog_admin());
create policy blog_read on storage.objects for select using (
  bucket_id = 'blog' and (public.blog_admin() or exists (
    select 1 from public.blog_posts p where not p.draft
    and (p.cover = 'media/' || storage.objects.name
      or strpos(p.body, 'media/' || storage.objects.name) > 0)
  ))
);
