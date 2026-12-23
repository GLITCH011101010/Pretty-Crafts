create table if not exists kv (key text primary key, value jsonb not null, version bigint not null default 1);
alter table kv enable row level security;
insert into storage.buckets (id,name,public) values ('public-media','public-media',true),('private','private',false) on conflict (id) do nothing;
