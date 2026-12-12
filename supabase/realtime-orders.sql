-- Habilita Realtime nos pedidos (rode no SQL Editor).
-- Sem isso o painel ainda atualiza por polling a cada 4s.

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
