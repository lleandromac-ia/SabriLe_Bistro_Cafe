-- Substitui o cardápio antigo pelos itens abaixo (com fotos).
-- Rode no SQL Editor do projeto "restaurante".
--
-- Atenção: order_items referencia menu_items. Para apagar o cardápio,
-- os itens de pedidos antigos também são removidos (os pedidos em si
-- permanecem, mas sem linhas de item).

begin;

delete from public.order_items;
delete from public.menu_items;

insert into public.menu_items (name, description, price, category, image_url, active) values
  -- Bebidas: cafés
  ('Espresso', 'Dose curta e encorpada do nosso blend da casa.', 7.50, 'bebida',
    'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80', true),
  ('Cappuccino', 'Espresso, leite vaporizado e espuma cremosa com canela.', 13.90, 'bebida',
    'https://images.unsplash.com/photo-1572442388796-11668a67e53d?w=800&q=80', true),
  ('Latte', 'Espresso suave com bastante leite vaporizado e latte art.', 12.90, 'bebida',
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80', true),
  ('Mocha', 'Espresso, chocolate meio amargo e leite vaporizado.', 15.90, 'bebida',
    'https://images.unsplash.com/photo-1541167760496-1628856ab772?w=800&q=80', true),
  ('Matcha Latte', 'Chá verde matcha cerimonial com leite vaporizado.', 16.90, 'bebida',
    'https://images.unsplash.com/photo-1576092768241-dec231879fc3?w=800&q=80', true),

  -- Bebidas geladas
  ('Iced Latte', 'Espresso duplo, leite gelado e gelo.', 14.90, 'bebida',
    'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80', true),
  ('Cold Brew', 'Café extraído a frio por 18 horas, leve e adocicado.', 13.50, 'bebida',
    'https://images.unsplash.com/photo-1517487881594-2787fef5ebf7?w=800&q=80', true),
  ('Suco de Laranja', 'Laranjas espremidas na hora, 400 ml.', 11.00, 'bebida',
    'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=800&q=80', true),

  -- Pratos: padaria
  ('Croissant de Manteiga', 'Folhado, crocante e amanteigado.', 10.90, 'prato',
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=800&q=80', true),
  ('Cookies da Casa (3 un.)', 'Gotas de chocolate belga e flor de sal.', 14.00, 'prato',
    'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=800&q=80', true),

  -- Pratos: brunch
  ('Panquecas Americanas', 'Três panquecas fofas com frutas vermelhas e maple.', 29.90, 'prato',
    'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=800&q=80', true),
  ('Rabanada Brioche', 'Brioche caramelizado, creme de baunilha e frutas.', 27.90, 'prato',
    'https://images.unsplash.com/photo-1484723091739-30a097e8f929?w=800&q=80', true),
  ('Toast de Abacate', 'Pão de fermentação natural, abacate, ovo pochê e gergelim.', 32.90, 'prato',
    'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=800&q=80', true),
  ('Iogurte com Granola', 'Iogurte natural, granola artesanal, mel e frutas.', 19.90, 'prato',
    'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=800&q=80', true),

  -- Pratos do bistrô
  ('Sanduíche do Bistrô', 'Pão de fermentação natural, rosbife, queijo e rúcula.', 36.90, 'prato',
    'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80', true),
  ('Salada Mediterrânea', 'Folhas, grão-de-bico, tomate confit, feta e azeitonas.', 34.90, 'prato',
    'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=80', true),
  ('Spaghetti ao Pomodoro', 'Massa fresca, molho de tomate italiano e manjericão.', 42.90, 'prato',
    'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?w=800&q=80', true),
  ('Prato do Chef', 'Proteína do dia com legumes assados e purê rústico.', 54.90, 'prato',
    'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=800&q=80', true),

  -- Sobremesas
  ('Bolo de Chocolate', 'Fatia generosa com ganache de chocolate 70%.', 18.90, 'prato',
    'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=800&q=80', true),
  ('Torta de Frutas Vermelhas', 'Massa amanteigada, creme e frutas frescas.', 19.90, 'prato',
    'https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800&q=80', true);

commit;
