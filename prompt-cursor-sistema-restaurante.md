# Prompt para o Cursor — Sistema de pedidos para restaurante

Cole o texto abaixo no Agent do Cursor, dentro da pasta do projeto.

---

Você é um desenvolvedor full-stack sênior. Crie um sistema de pedidos para um restaurante, completo e funcional, seguindo exatamente as especificações abaixo. Trabalhe de forma autônoma: inspecione o projeto atual, monte um plano curto, implemente etapa por etapa e, ao final, rode o lint e o build, corrigindo todos os erros antes de me entregar.

## Contexto

Minha cliente tem um restaurante e precisa de um sistema de pedidos online, 100% responsivo (mobile-first, funcionando bem em celular, tablet e desktop). O sistema tem duas áreas: a do administrador, que cadastra o cardápio, e a do cliente, que faz o pedido sem precisar de login e senha.

## Stack obrigatória

- **Next.js** na última versão estável, com App Router e TypeScript.
- **Supabase** como banco de dados e autenticação (já tenho acesso liberado a um projeto chamado "restaurante" — use variáveis de ambiente, nunca deixe chaves no código).
- **Tailwind CSS** para estilização.
- Validação de formulários com **Zod** (e máscaras para telefone e CEP).
- Valores monetários sempre formatados em real (pt-BR, BRL).

Crie um arquivo `.env.local.example` com `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` e me diga onde pegar esses valores no painel do Supabase.

## Banco de dados (Supabase)

Crie o arquivo SQL completo de criação das tabelas (para eu rodar no SQL Editor do Supabase), com estas tabelas:

1. **`menu_items`** — itens do cardápio:
   - `id` (uuid, chave primária)
   - `name` (texto, obrigatório)
   - `description` (texto, opcional)
   - `price` (numeric(10,2), obrigatório, maior que zero)
   - `category` (texto: `prato` ou `bebida`)
   - `image_url` (texto, opcional)
   - `active` (boolean, padrão true — item inativo não aparece para o cliente)
   - `created_at` / `updated_at`

2. **`orders`** — pedidos:
   - `id` (uuid, chave primária)
   - `customer_name`, `customer_phone`, `customer_email`
   - `cep`, `house_number`
   - `street`, `neighborhood`, `city`, `state`, `complement` (opcionais por enquanto — serão preenchidos na integração futura com o ViaCEP)
   - `total` (numeric(10,2))
   - `status` (texto: `novo`, `em_preparo`, `saiu_para_entrega`, `entregue`, `cancelado`; padrão `novo`)
   - `created_at`

3. **`order_items`** — itens de cada pedido:
   - `id` (uuid, chave primária)
   - `order_id` (referência a `orders`, com cascade delete)
   - `menu_item_id` (referência a `menu_items`)
   - `item_name` e `unit_price` (cópia do nome e do preço no momento do pedido, para o histórico não mudar se o cardápio mudar)
   - `quantity` (inteiro, maior que zero)
   - `subtotal` (numeric(10,2))

Ative o **Row Level Security (RLS)** em todas as tabelas, com estas políticas:

- Qualquer visitante pode **ler** os itens ativos do cardápio.
- Qualquer visitante pode **criar** um pedido e seus itens, mas **não** pode ler pedidos de outras pessoas.
- Somente usuário **autenticado** (administrador) pode criar, editar e excluir itens do cardápio, e ler e atualizar o status dos pedidos.

Inclua também um SQL de **seed** com alguns pratos e bebidas de exemplo, para o cardápio não começar vazio.

## Área do cliente (sem login)

1. **Página inicial / cardápio (`/`)**
   - Lista os pratos e as bebidas cadastrados e ativos, vindos do Supabase.
   - Abas ou seções separadas para "Pratos" e "Bebidas".
   - Cada item em um card com foto (ou placeholder elegante quando não houver foto), nome, descrição e preço.
   - Botão para adicionar ao carrinho, com controle de quantidade (+ / −).

2. **Carrinho**
   - Drawer lateral no desktop e barra fixa inferior no mobile, mostrando quantidade de itens e valor total.
   - Permitir alterar quantidades e remover itens.
   - Mostrar subtotal e total sempre atualizados.

3. **Finalização do pedido (`/checkout`)**
   - Formulário pedindo: **nome, telefone, e-mail, CEP e número da casa**.
   - Validação completa: e-mail válido, telefone e CEP com máscara e tamanho correto, campos obrigatórios sinalizados com mensagens claras em português.
   - Resumo do pedido ao lado (ou acima, no mobile) com itens, quantidades e total.
   - Ao confirmar, salvar o pedido e seus itens no Supabase e limpar o carrinho.
   - **Atenção:** nesta etapa, apenas capture o CEP e o número. A integração com o **ViaCEP** para preencher rua, bairro, cidade e UF automaticamente será feita depois — deixe a estrutura preparada (campos no banco e uma função isolada e comentada onde a chamada entrará), mas não implemente a chamada ainda.

4. **Confirmação**
   - Tela de sucesso agradecendo, mostrando o resumo do pedido e o nome do cliente.

## Área do administrador (`/admin`)

1. **Login (`/admin/login`)** com Supabase Auth (e-mail e senha). Todas as rotas `/admin/*` protegidas: quem não estiver logado é redirecionado para o login.
2. **Cardápio (`/admin/cardapio`)**: listar, cadastrar, editar e excluir pratos e bebidas, com nome, descrição, preço, categoria, URL da foto e opção de ativar/desativar o item. Confirmar antes de excluir.
3. **Pedidos (`/admin/pedidos`)**: listar os pedidos recebidos (mais recentes primeiro), com dados do cliente, endereço, itens, total e data/hora. Permitir alterar o status do pedido.

## Layout e design system

- Inspirar-se no **iFood**: plataforma de pedidos, visual limpo, cards arredondados, sombras suaves e muito respiro.
- Cores: vermelho como cor principal (referência: `#EA1D2C`), branco de fundo, cinzas neutros para texto secundário e bordas.
- Tipografia legível, botões grandes e fáceis de tocar no celular.
- 100% responsivo: testar mentalmente em 360px (celular), 768px (tablet) e 1280px (desktop), sem rolagem horizontal em nenhum tamanho.
- Estados de carregamento (skeleton ou spinner), estado vazio ("nenhum item cadastrado ainda") e mensagens de erro amigáveis em português.

## Fora do escopo nesta etapa

Não implemente agora: pagamento online, taxa de entrega, cupons, cadastro de cliente, nem a chamada ao ViaCEP. Deixe o código organizado para essas evoluções entrarem depois sem retrabalho.

## Como entregar

1. Estrutura de pastas organizada e código comentado nos pontos importantes, em português.
2. Um **README.md** com: como rodar o projeto, como criar as tabelas no Supabase (SQL incluso), como preencher o `.env.local` e como criar o usuário administrador no Supabase Auth.
3. Rode `npm run lint` e `npm run build` e corrija todos os erros antes de concluir.
4. Ao final, me apresente um resumo do que foi criado e um checklist de testes manuais (cadastrar um prato como admin → ele aparece no cardápio → adicionar ao carrinho → finalizar pedido sem login → pedido aparece no painel do admin).

Se alguma informação estiver faltando, tome a decisão mais simples e sensata, registre-a no README e siga em frente — não pare para perguntar.
