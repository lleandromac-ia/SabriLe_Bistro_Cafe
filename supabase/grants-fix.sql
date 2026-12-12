-- Rode no SQL Editor se o cardápio ou o checkout retornarem "permission denied".
-- Visitante (anon) NÃO ganha SELECT em pedidos — só INSERT (privacidade).

grant usage on schema public to anon, authenticated;

grant select on public.menu_items to anon;
grant insert, update on public.customers to anon;
grant insert on public.orders to anon;
grant insert on public.order_items to anon;

grant select, insert, update, delete on public.menu_items to authenticated;
grant select, insert, update, delete on public.customers to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;