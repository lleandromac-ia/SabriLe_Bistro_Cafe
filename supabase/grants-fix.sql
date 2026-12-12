-- Rode no SQL Editor se o cardápio retornar "permission denied for table menu_items"
-- (projeto já criado antes dos GRANTs no schema.sql)

grant usage on schema public to anon, authenticated;

grant select on public.menu_items to anon;
grant insert on public.orders to anon;
grant insert on public.order_items to anon;

grant select, insert, update, delete on public.menu_items to authenticated;
grant select, insert, update on public.orders to authenticated;
grant select, insert on public.order_items to authenticated;