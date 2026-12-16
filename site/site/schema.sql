create table if not exists employees(
  id serial primary key, name text not null, number text not null,
  status text not null default 'ok', active boolean not null default true,
  token text not null default gen_random_uuid()::text);
create table if not exists settings(key text primary key, value text not null);
create table if not exists reasons(id serial primary key, label text not null);
create table if not exists calls(
  id serial primary key, call_sid text unique, from_number text, reason text,
  employee_id int references employees(id) on delete set null,
  state text not null default 'waiting', created_at timestamptz not null default now());
insert into settings values('greeting','Bienvenue.') on conflict do nothing;
insert into reasons(label) select * from (values('Commande'),('Livraison'),('Autre')) v(label)
  where not exists (select 1 from reasons);
