export const SCHEMA = `
create table if not exists categories (
  id serial primary key, name text not null, slug text not null unique, h1 text not null default '',
  description text not null default '', seo_title text not null default '', seo_description text not null default '',
  icon text not null default 'folder', note text not null default '', sort_order int not null default 0,
  is_active boolean not null default true);
create table if not exists tools (
  id serial primary key, category_id int not null references categories(id), name text not null, slug text not null,
  short_promise text not null default '', component_key text not null default '', icon text not null default 'calculator',
  tag text not null default '', seo_title text not null default '', seo_description text not null default '',
  status text not null default 'draft', visible boolean not null default true, publish_at timestamptz,
  guide_body text not null default '', formula_text text not null default '', related text not null default '',
  index_status text not null default 'unknown', version int not null default 1, sort_order int not null default 0,
  updated_at timestamptz not null default now(), unique (category_id, slug));
create table if not exists faqs (
  id serial primary key, scope text not null, ref_id int not null default 0, question text not null,
  answer text not null, sort_order int not null default 0);
create table if not exists posts (
  id serial primary key, title text not null, slug text not null unique, excerpt text not null default '',
  body text not null default '', category text not null default '', tags text not null default '',
  tool_id int references tools(id) on delete set null, cover_image text not null default '',
  seo_title text not null default '', seo_description text not null default '', author text not null default '',
  source text not null default 'admin', status text not null default 'draft', publish_at timestamptz,
  version int not null default 1, updated_at timestamptz not null default now());
create table if not exists versions (
  id serial primary key, kind text not null, ref_id int not null, version int not null, data text not null,
  created_at timestamptz not null default now());
create table if not exists presets (
  id serial primary key, tool_id int not null references tools(id) on delete cascade, name text not null,
  width int not null, height int not null, max_kb int not null);
create table if not exists ad_slots (
  id serial primary key, code text not null unique, name text not null, size text not null, mobile_size text not null default '',
  page_type text not null, adsense_slot_id text not null default '', is_enabled boolean not null default true);
create table if not exists redirects (
  id serial primary key, from_path text not null unique, to_path text not null, code int not null default 301);
create table if not exists media (
  id serial primary key, name text not null, mime text not null, size int not null, alt_text text not null default '',
  data text not null, created_at timestamptz not null default now());
create table if not exists messages (
  id serial primary key, name text not null, email text not null, body text not null, reply text not null default '',
  status text not null default 'open', created_at timestamptz not null default now());
create table if not exists users (
  id serial primary key, name text not null, email text not null unique, password_hash text not null, role text not null,
  totp_secret text not null default '', totp_enabled boolean not null default false, recovery_codes text not null default '',
  last_login timestamptz, created_at timestamptz not null default now());
create table if not exists sessions (
  token_hash text primary key, user_id int not null references users(id) on delete cascade,
  verified boolean not null default false, expires_at timestamptz not null);
create table if not exists site_settings (key text primary key, value text not null);
create table if not exists page_views (
  day date not null, path text not null, views int not null default 0, primary key (day, path));
create table if not exists audit_log (
  id serial primary key, user_id int references users(id) on delete set null, area text not null, action text not null,
  target text not null default '', badge text not null default '', created_at timestamptz not null default now());
create table if not exists rate_limits (key text primary key, count int not null, reset_at timestamptz not null);
create table if not exists profiles (
  slug text primary key, name text not null, title text not null default '', bio text not null default '',
  theme text not null default 'blue', links text not null default '[]', key_hash text not null,
  views int not null default 0, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists profile_clicks (
  slug text not null references profiles(slug) on delete cascade, link_id text not null, clicks int not null default 0, primary key (slug, link_id));
create table if not exists members (
  id serial primary key, name text not null, email text not null, email_key text not null unique, password_hash text not null,
  verified boolean not null default false, code_hash text not null default '', code_expires timestamptz, code_tries int not null default 0,
  last_login timestamptz, blocked boolean not null default false, created_at timestamptz not null default now());
alter table tools add column if not exists seo_keywords text not null default '';
alter table categories add column if not exists seo_keywords text not null default '';
alter table members add column if not exists last_login timestamptz;
alter table members add column if not exists blocked boolean not null default false;
create table if not exists member_sessions (
  token_hash text primary key, member_id int not null references members(id) on delete cascade, expires_at timestamptz not null);
alter table profiles add column if not exists member_id int references members(id) on delete set null;
alter table profiles add column if not exists qr_mode text not null default 'page';
alter table profiles add column if not exists design text not null default '{}';
alter table profiles add column if not exists layout text not null default '';
create table if not exists profile_stats (
  slug text not null references profiles(slug) on delete cascade, day date not null, kind text not null, count int not null default 0, primary key (slug, day, kind));
-- One-time email codes (password reset, recovery email check). Only a hash of the code is stored.
create table if not exists auth_codes (
  kind text not null, ref text not null, code_hash text not null, extra text not null default '',
  expires_at timestamptz not null, tries int not null default 0, primary key (kind, ref));
-- A personal address for admin password reset codes. Kept in the admin area only.
alter table users add column if not exists recovery_email text not null default '';
-- Ad units: each one has a spot (placement), a format and a device. The admin manages them.
alter table ad_slots add column if not exists placement text not null default '';
alter table ad_slots add column if not exists format text not null default 'display';
alter table ad_slots add column if not exists device text not null default 'all';
alter table ad_slots add column if not exists layout_key text not null default '';
update ad_slots set placement = case code when 'A' then 'tool-top' when 'B' then 'tool-middle' when 'C' then 'tool-bottom' when 'H' then 'hub-top' when 'G' then 'guide-bottom' else '' end where placement = '';
insert into ad_slots (code,name,size,mobile_size,page_type,is_enabled,placement,format) values
  ('HT','Home top banner','728x90','320x50','home',true,'home-top','display'),
  ('HM','Home middle banner','728x90','320x100','home',true,'home-middle','display'),
  ('HB','Home bottom banner','728x90','320x50','home',true,'home-bottom','display'),
  ('HU','Category bottom banner','728x90','320x50','hub',true,'hub-bottom','display'),
  ('GT','Blog top banner','728x90','320x50','guide',true,'guide-top','display'),
  ('GI','Blog in-article ad','336x280','300x250','guide',true,'guide-inline','in-article'),
  ('FT','Footer banner (all pages)','728x90','320x50','all',true,'footer','display'),
  ('GN','Generate button ad','336x280','300x250','generate',true,'generate','display')
  on conflict (code) do nothing;
-- QR history: one row per QR code or poster a signed-in member made. Pictures are never stored,
-- only the details (what the QR opens, size, template, design settings). Members can delete rows.
create table if not exists qr_history (
  id bigserial primary key, member_id int not null references members(id) on delete cascade,
  kind text not null default 'qr', title text not null default '', target text not null default '',
  qr_type text not null default '', template text not null default '', layout text not null default '',
  format text not null default '', design jsonb not null default '{}'::jsonb, created_at timestamptz not null default now());
create index if not exists qr_history_member on qr_history (member_id, created_at desc);
-- Design v2 spots: link pages, account page and tool sidebar. They show once a slot ID is added.
insert into ad_slots (code,name,size,mobile_size,page_type,is_enabled,placement,format,device) values
  ('LP','Link page bottom banner','728x90','320x50','linkpage',true,'linkpage-bottom','display','all'),
  ('AC','Account page banner','728x90','320x100','account',true,'account-bottom','display','all'),
  ('TS','Tool sidebar','300x250','300x250','tool',true,'tool-sidebar','display','desktop')
  on conflict (code) do nothing;
-- Settings the admin manages that hold secrets (email keys, SMTP password). Secrets are encrypted.
create table if not exists app_config (
  key text primary key, value text not null default '', secret boolean not null default false, updated_at timestamptz not null default now());
-- Hosts like Supabase expose the public schema over a web API. Row level security with no
-- policies blocks that route; the app connects as the table owner, so it is not affected.
do $$ declare t record; begin
  for t in select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity loop
    execute format('alter table public.%I enable row level security', t.relname);
  end loop;
end $$;
`;
