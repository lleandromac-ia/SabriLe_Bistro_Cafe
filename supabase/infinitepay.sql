-- Infinite Pay: pagamento online nos pedidos.
-- Rode no SQL Editor depois do schema.sql.

alter table public.orders
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'canceled', 'refunded'));

alter table public.orders
  add column if not exists payment_checkout_url text;

alter table public.orders
  add column if not exists payment_invoice_slug text;

alter table public.orders
  add column if not exists payment_transaction_nsu text;

alter table public.orders
  add column if not exists payment_capture_method text;

alter table public.orders
  add column if not exists payment_receipt_url text;

-- Libera o status de cozinha "aguardando_pagamento"
do $$
declare
  cname text;
begin
  select con.conname into cname
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  join pg_namespace nsp on nsp.oid = rel.relnamespace
  where nsp.nspname = 'public'
    and rel.relname = 'orders'
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%status%'
    and pg_get_constraintdef(con.oid) not ilike '%payment_status%'
  limit 1;
  if cname is not null then
    execute format('alter table public.orders drop constraint %I', cname);
  end if;
end
$$;

alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders
  add constraint orders_status_check
  check (status in (
    'aguardando_pagamento',
    'novo',
    'em_preparo',
    'saiu_para_entrega',
    'entregue',
    'cancelado'
  ));
