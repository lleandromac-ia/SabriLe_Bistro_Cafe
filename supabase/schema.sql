-- SabriLe Bistro Café — schema completo (rode no SQL Editor do Supabase)
-- Projeto: restaurante

-- Extensões
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10, 2) not null check (price > 0),
  category text not null check (category in ('prato', 'bebida')),
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null unique,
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

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers (id),
  customer_name text not null,
  customer_phone text not null,
  customer_email text not null,
  cep text not null,
  house_number text not null,
  street text,
  neighborhood text,
  city text,
  state text,
  complement text,
  subtotal numeric(10, 2),
  total numeric(10, 2) not null check (total >= 0),
  cashback_earned numeric(10, 2) not null default 0,
  cashback_available_at timestamptz,
  cashback_applied numeric(10, 2) not null default 0,
  notes text,
  status text not null default 'aguardando_pagamento'
    check (status in ('aguardando_pagamento', 'novo', 'em_preparo', 'saiu_para_entrega', 'entregue', 'cancelado')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'canceled', 'refunded')),
  payment_checkout_url text,
  payment_invoice_slug text,
  payment_transaction_nsu text,
  payment_capture_method text,
  payment_receipt_url text,
  created_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  menu_item_id uuid not null references public.menu_items (id),
  item_name text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0),
  subtotal numeric(10, 2) not null
);

-- Atualiza updated_at em menu_items
create or replace function public.set_menu_items_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger menu_items_updated_at
  before update on public.menu_items
  for each row
  execute function public.set_menu_items_updated_at();

create or replace function public.set_customers_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger customers_updated_at
  before update on public.customers
  for each row
  execute function public.set_customers_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table public.menu_items enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Cardápio: visitantes leem apenas itens ativos
create policy "menu_items_select_active_anon"
  on public.menu_items
  for select
  to anon
  using (active = true);

-- Admins autenticados: CRUD completo no cardápio (inclui inativos)
create policy "menu_items_all_authenticated"
  on public.menu_items
  for all
  to authenticated
  using (true)
  with check (true);

-- Cliente: visitante pode cadastrar/atualizar no checkout, admin lê tudo
create policy "customers_insert_public"
  on public.customers
  for insert
  to anon, authenticated
  with check (true);

create policy "customers_update_public"
  on public.customers
  for update
  to anon, authenticated
  using (true)
  with check (true);

create policy "customers_all_authenticated"
  on public.customers
  for all
  to authenticated
  using (true)
  with check (true);

-- Pedidos: visitante pode criar, mas não ler
create policy "orders_insert_public"
  on public.orders
  for insert
  to anon, authenticated
  with check (true);

create policy "orders_select_authenticated"
  on public.orders
  for select
  to authenticated
  using (true);

create policy "orders_update_authenticated"
  on public.orders
  for update
  to authenticated
  using (true)
  with check (true);

-- Itens do pedido: visitante pode inserir junto com o pedido
create policy "order_items_insert_public"
  on public.order_items
  for insert
  to anon, authenticated
  with check (true);

create policy "order_items_select_authenticated"
  on public.order_items
  for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Privilégios (obrigatório: sem GRANT, RLS sozinho retorna 42501)
-- ---------------------------------------------------------------------------

grant usage on schema public to anon, authenticated, service_role;

grant select on public.menu_items to anon;
grant insert, update on public.customers to anon;
grant insert on public.orders to anon;
grant insert on public.order_items to anon;

grant select, insert, update, delete on public.menu_items to authenticated, service_role;
grant select, insert, update, delete on public.customers to authenticated, service_role;
grant select, insert, update, delete on public.orders to authenticated, service_role;
grant select, insert, update, delete on public.order_items to authenticated, service_role;

alter table public.orders replica identity full;
alter table public.order_items replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.orders;
exception
  when duplicate_object then null;
end;
$$;

do $$
begin
  alter publication supabase_realtime add table public.order_items;
exception
  when duplicate_object then null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Seed (cardápio de exemplo)
-- ---------------------------------------------------------------------------

insert into public.menu_items (name, description, price, category, image_url, active) values
  ('Risoto de cogumelos', 'Arborio cremoso com mix de cogumelos frescos e parmesão.', 48.90, 'prato', null, true),
  ('Filé ao molho madeira', 'Filé mignon grelhado, batatas rústicas e legumes da estação.', 62.00, 'prato', null, true),
  ('Salada Caesar', 'Alface crocante, croutons, parmesão e molho caesar da casa.', 32.50, 'prato', null, true),
  ('Brownie com sorvete', 'Brownie de chocolate belga com bola de sorvete de creme.', 24.90, 'prato', null, true),
  ('Espresso duplo', 'Grãos selecionados, extração curta e intensa.', 8.50, 'bebida', null, true),
  ('Cappuccino', 'Espresso, leite vaporizado e espuma cremosa.', 12.00, 'bebida', null, true),
  ('Suco natural de laranja', '500 ml, sem açúcar.', 14.00, 'bebida', null, true),
  ('Água mineral', '500 ml, com ou sem gás.', 6.00, 'bebida', null, true);