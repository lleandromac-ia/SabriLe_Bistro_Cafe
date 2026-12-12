# SabriLe Bistro Café — Sistema de pedidos online

Aplicação **Next.js (App Router) + TypeScript + Tailwind CSS + Supabase** para pedidos sem login na área do cliente e gestão de cardápio/pedidos na área administrador.

## Pré-requisitos

- Node.js 20+
- Conta e projeto Supabase (**restaurante**)

## Configuração rápida

### 1. Dependências

```bash
npm install
```

### 2. Variáveis de ambiente

Copie o exemplo e preencha:

```bash
copy .env.local.example .env.local
```

No painel do Supabase (**projeto restaurante**):

1. [Dashboard](https://supabase.com/dashboard) → projeto **restaurante**
2. **Project Settings** (engrenagem) → **API**
3. **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
4. Chave **anon / public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Banco de dados

No Supabase, abra **SQL Editor** e execute o arquivo completo:

`supabase/schema.sql`

Isso cria tabelas, políticas RLS, **GRANTs** e dados de exemplo (seed).

Se o cardápio ficar vazio e o console mostrar `permission denied for table menu_items`, execute também `supabase/grants-fix.sql` no SQL Editor.

Para cadastro de cliente + cashback (10% após 24h) em um projeto que já rodou o schema antigo, execute:

`supabase/customers-cashback.sql`

A chave **service_role / secret** (`SUPABASE_SERVICE_ROLE_KEY` no `.env.local`) é usada no servidor para upsert do cliente e cálculo de cashback, sem expor pedidos de outras pessoas.

### 4. Usuário administrador

No Supabase: **Authentication** → **Users** → **Add user** → e-mail e senha.

Esse usuário acessa `/admin/login`.

> Decisão registrada: qualquer usuário autenticado no Supabase Auth é tratado como administrador (sem papéis extras nesta versão).

### 5. Executar

```bash
npm run dev
```

- Cliente: [http://localhost:3000](http://localhost:3000)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

## Estrutura principal

```
src/
  app/                 # Rotas (cliente, checkout, admin)
  components/          # UI, cardápio, carrinho, admin
  context/             # Carrinho (localStorage)
  lib/
    data/              # Consultas Supabase
    integrations/      # ViaCEP (stub para fase futura)
    supabase/          # Clientes browser/server/middleware
    validations/       # Schemas Zod
supabase/schema.sql    # DDL + RLS + seed
```

## Funcionalidades

### Cliente (sem login)

- Cardápio em `/` com abas Pratos / Bebidas
- Carrinho (drawer desktop, barra inferior mobile)
- Checkout em `/checkout` com validação Zod e máscaras de telefone/CEP
- Cadastro do cliente no primeiro pedido (sem senha); próximos pedidos vêm preenchidos
- Cashback de 10% do subtotal, liberado 24h depois, aplicável no próximo pedido
- Confirmação em `/pedido/sucesso` (resumo via `sessionStorage`)

### Administrador

- Login em `/admin/login` (rotas `/admin/*` protegidas por middleware, exceto login)
- Cardápio em `/admin/cardapio` (CRUD)
- Pedidos em `/admin/pedidos` (lista e atualização de status)

## Design

- Referência visual: arquivo `SabriLe Layout.jpeg` (tons quentes da marca no hero e avatar)
- UX inspirada no iFood: vermelho `#EA1D2C`, cards arredondados, layout mobile-first

## Fora do escopo (preparado para evoluir)

- Pagamento online, taxa de entrega, cupons
- ViaCEP no checkout: ao completar o CEP, preenche rua, bairro, cidade e UF
- Observações do pedido (rode `supabase/order-notes.sql` se o banco já existir)

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm start
```

## Checklist de testes manuais

1. [ ] Rodar `supabase/schema.sql` e configurar `.env.local`
2. [ ] Criar usuário admin no Supabase Auth
3. [ ] Login em `/admin/login`
4. [ ] Cadastrar um prato em `/admin/cardapio` (ativo)
5. [ ] Abrir `/` em aba anônima e confirmar que o prato aparece
6. [ ] Adicionar itens ao carrinho e abrir o drawer/barra
7. [ ] Finalizar em `/checkout` com dados válidos
8. [ ] Ver tela de sucesso com nome e resumo
9. [ ] Em `/admin/pedidos`, conferir pedido e alterar status