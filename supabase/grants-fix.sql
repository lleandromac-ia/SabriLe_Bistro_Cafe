-- Rode no SQL Editor se o cardápio ou o checkout retornarem "permission denied".
-- Visitante (anon) NÃO ganha SELECT em pedidos — só INSERT (privacidade).
-- service_role precisa de GRANT explícito: Bypass RLS não substitui privilégio de tabela.

grant usage on schema public to anon, authenticated, service_role;

grant select on public.menu_items to anon;
grant insert on public.orders to anon;
grant insert on public.order_items to anon;

grant select, insert, update, delete on public.menu_items to authenticated, service_role;
grant select, insert, update, delete on public.orders to authenticated, service_role;
grant select, insert, update, delete on public.order_items to authenticated, service_role;

do $$
begin
  execute 'grant insert, update on public.customers to anon';
  execute 'grant select, insert, update, delete on public.customers to authenticated, service_role';
exception
  when undefined_table then null;
end;
$$;
