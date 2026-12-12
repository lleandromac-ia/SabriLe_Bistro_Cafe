-- Broadcast público de status (sem dados pessoais).
-- Rode no SQL Editor. Complementa supabase/realtime-orders.sql.
-- Admin escuta "kitchen-orders"; cliente escuta "order:{8 hex do uuid}".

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

create or replace function public.broadcast_order_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  rec public.orders;
  payload jsonb;
  hex text;
begin
  rec := case when tg_op = 'DELETE' then old else new end;
  hex := substr(replace(rec.id::text, '-', ''), 1, 8);
  payload := jsonb_build_object(
    'type', lower(tg_op),
    'id', rec.id,
    'status', rec.status,
    'code', '#' || hex
  );

  begin
    perform realtime.send(
      payload => payload,
      event => 'order',
      topic => 'kitchen-orders',
      private => false
    );
    perform realtime.send(
      payload => payload,
      event => 'order',
      topic => 'order:' || hex,
      private => false
    );
  exception
    when others then
      raise warning 'broadcast_order_event: %', sqlerrm;
  end;

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_broadcast_event on public.orders;
create trigger orders_broadcast_event
  after insert or update of status or delete
  on public.orders
  for each row
  execute function public.broadcast_order_event();
