-- creator-admin 初始 schema
-- 單一管理者內部工具，RLS 先關閉

-- 創作者主表
create table creators (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  platform text,
  followers integer,
  tags text[] default '{}',
  social_links text[] default '{}',
  stage text default '名單開發',
  deal_price numeric,
  deal_product text,
  deal_content text,
  next_action text,
  status_changed_at date default current_date,
  ad_license_status text default '不可授權',
  ad_license_duration text,
  ad_license_note text,
  asset_license_status text default '不可授權',
  asset_license_duration text,
  asset_license_note text,
  short_link text,
  short_link_clicks integer,
  created_at timestamptz default now()
);

-- 創作者溝通紀錄
create table creator_notes (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references creators(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

-- 創作者的素材項目
create table creator_assets (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references creators(id) on delete cascade,
  link text,
  asset_name text,
  short_link text,
  ad_code text,
  utm text,
  asset_type text default '貼文',
  status text default '待投放',
  planned_platform text,
  start_date date,
  end_date date,
  is_permanent boolean default false,
  review_note text,
  created_at timestamptz default now()
);

-- 素材的洞察報告
create table asset_insights (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid references creator_assets(id) on delete cascade,
  report_date date,
  likes integer,
  shares integer,
  comments integer,
  saves integer,
  views integer,
  reach integer,
  image_url text,
  created_at timestamptz default now()
);

-- 品牌自有內容（社群貼文＋廣告文案）
create table brand_content (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  type text default '社群貼文',
  brand text,
  content text,
  asset_link text,
  platform text,
  scheduled_date date,
  status text default '草稿',
  reach integer,
  engagement integer,
  conversions integer,
  created_at timestamptz default now()
);

-- 異業合作對象
create table biz_partners (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  collab_type text,
  contact_name text,
  contact_title text,
  contact text,
  links text[] default '{}',
  stage text default '名單開發',
  budget_value numeric,
  deal_content text,
  next_action text,
  status_changed_at date default current_date,
  created_at timestamptz default now()
);

create table biz_partner_notes (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid references biz_partners(id) on delete cascade,
  text text not null,
  created_at timestamptz default now()
);

-- 合作SOP項目
create table sop_items (
  id uuid primary key default gen_random_uuid(),
  title text,
  stages text[] default '{}',
  content text,
  template text,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- 單一管理者內部工具：RLS 先不啟用
