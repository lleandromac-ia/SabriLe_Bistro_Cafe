-- Clientes + cashback (rode no SQL Editor se o projeto já existe)
-- Taxa inicial: 10% do subtotal, liberado 24h após o pedido (exceto cancelados).

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  cep text not null,
  house_number text not null,
  street text,
  neighborhood text,
  city text,
  state text,
  complement text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
begin
  alter table public.customers add constraint customers_email_key unique (email);
exception
  when duplicate_object then null;
end;
$$;

create or replace function public.set_customers_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists customers_updated_at on public.customers;
create trigger customers_updated_at
  before update on public.customers
  for each row
  execute function public.set_customers_updated_at();

alter table public.orders
  add column if not exists customer_id uuid references public.customers (id),
  add column if not exists subtotal numeric(10, 2),
  add column if not exists cashback_earned numeric(10, 2) not null default 0,
  add column if not exists cashback_available_at timestamptz,
  add column if not exists cashback_applied numeric(10, 2) not null default 0;

create index if not exists orders_customer_id_idx on public.orders (customer_id);

alter table public.customers enable row level security;

drop policy if exists "customers_insert_public" on public.customers;
create policy "customers_insert_public"
  on public.customers
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "customers_update_public" on public.customers;
create policy "customers_update_public"
  on public.customers
  for update
  to anon, authenticated
  using (true)
  with check (true);

drop policy if exists "customers_all_authenticated" on public.customers;
create policy "customers_all_authenticated"
  on public.customers
  for all
  to authenticated
  using (true)
  with check (true);

grant usage on schema public to anon, authenticated;
grant insert, update on public.customers to anon;
grant select, insert, update, delete on public.customers to authenticated;

-- Liga pedidos antigos a um cadastro (e-mail como chave)
insert into public.customers (name, phone, email, cep, house_number)
select distinct on (lower(o.customer_email))
  o.customer_name,
  o.customer_phone,
  lower(o.customer_email),
  o.cep,
  o.house_number
from public.orders o
where o.customer_email is not null
  and not exists (
    select 1 from public.customers c
    where lower(c.email) = lower(o.customer_email)
  )
order by lower(o.customer_email), o.created_at desc;

update public.orders o
set customer_id = c.id
from public.customers c
where o.customer_id is null
  and lower(o.customer_email) = lower(c.email);
