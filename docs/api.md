# Documentacao da API

Base URL em desenvolvimento: `http://localhost:3000`

## Convencoes

- Rotas protegidas usam `Authorization: Bearer <token>`.
- Resposta de erro padrao: `{ "error": "mensagem" }`.
- Dados sao isolados por `tenantId` nas rotas autenticadas.
- Payload JSON tem limite de `5mb`.

## Health

- `GET /health`

## Auth

- `POST /api/auth/register`
  - Cria tenant e usuario `ADMIN`.
  - Retorna token, usuario, tenant e links do cardapio.
- `POST /api/auth/login`
  - Login do ERP/PDV.

## Tenant

- `GET /api/tenant/me`
  - Retorna dados do estabelecimento, `checkoutSettings`, `homeSettings`, horarios e midias.
- `PATCH /api/tenant/me`
  - Atualiza dados do tenant, logo, capa, icone, horarios, checkout e home settings.

## Cardapio Publico

- `GET /api/menu/:slug`
- `GET /api/menu/:slug/categories`
- `GET /api/menu/:slug/products`
- `GET /api/menu/:slug/products/:id`
- `POST /api/menu/:slug/orders`
  - Cria pedido publico.
  - Suporta cliente, telefone, endereco, referencia, observacoes, forma de pagamento, itens, pizzas, modificadores, taxa de entrega e taxa de cartao.
- `POST /api/menu/payments/pix`
  - Fluxo simulado de PIX.
- `GET /api/menu/payments/:id`
- `GET /api/menu/orders/:id`

## PDV

- `GET /api/pdv/products`
- `POST /api/pdv/cart`
- `GET /api/pdv/cart/:cartId`
- `POST /api/pdv/cart/:cartId/items`
- `DELETE /api/pdv/cart/:cartId/items/:itemId`
- `POST /api/pdv/checkout`
  - Fecha carrinho.
  - Suporta venda rapida, mesa/comanda e delivery.
  - Cria/atualiza cliente e endereco quando houver dados de cliente.

## Produtos, Categorias e Ficha Tecnica

- `GET /api/categories`
- `POST /api/categories`
- `PATCH /api/categories/:id`
- `GET /api/products`
- `POST /api/products`
- `PATCH /api/products/:id`
- `GET /api/products/:id/pizza-config`
- `PUT /api/products/:id/pizza-config`
- `GET /api/products/:id/recipe`
- `PUT /api/products/:id/recipe`

## Estoque

- `GET /api/inventory/items`
- `POST /api/inventory/items`
- `POST /api/inventory/movements`
- `GET /api/inventory/items/:id/movements`

## Caixa

- `GET /api/cash/status`
- `POST /api/cash/open`
- `POST /api/cash/close`
- `GET /api/cash/movements`
- `POST /api/cash/movements`

## Pedidos e Dashboard

- `GET /api/orders`
- `GET /api/orders/dashboard`

## Cozinha

- `GET /api/kitchen/orders`
- `PATCH /api/kitchen/orders/:id/status`

## Entregas

- `POST /api/delivery/auth/login`
- `GET /api/delivery/orders`
- `PATCH /api/delivery/orders/:id/claim`
- `PATCH /api/delivery/orders/:id/status`
- `POST /api/delivery/agents`
- `GET /api/delivery/agents`
- `PATCH /api/delivery/agents/:id`

## Clientes/Fornecedores e Atendimento

- `GET /api/conversations/contacts`
  - Lista contatos do tenant com enderecos.
  - Aceita `?q=` para buscar por nome, telefone, documento, rua, bairro ou cidade.
- `POST /api/conversations/contacts`
  - Cria contato em `Customer` e endereco principal em `Address`.
- `PATCH /api/conversations/contacts/:id`
  - Atualiza contato e endereco principal.
- `DELETE /api/conversations/contacts/:id`
  - Exclui apenas contatos sem pedidos, conversas ou logs WhatsApp vinculados.
- `GET /api/conversations`
  - Lista conversas.
- `GET /api/conversations/:id`
  - Retorna conversa e mensagens.
- `POST /api/conversations/:id/messages`

## Etiquetadora

- `GET/POST /api/labels/printers`
- `PATCH/DELETE /api/labels/printers/:id`
- `GET/POST /api/labels/templates`
- `PATCH /api/labels/templates/:id`
- `GET/PUT /api/labels/settings`

As rotas exigem autenticacao e isolam os registros pelo tenant. A configuracao define impressora, modelo e quantidade padrao de copias.
  - Cria mensagem.
  - Quando `sender=HUMAN`, tenta enviar texto ao WhatsApp do cliente.

## WhatsApp

- `GET /api/whatsapp/` ou `GET /api/whatsapp/health`
- `GET /api/whatsapp/session`
- `GET /api/whatsapp/status` (alias compatível)
- `GET /api/whatsapp/session/qr`
- `GET /api/whatsapp/qr` (alias compatível)
- `GET /api/whatsapp/session/webhook`
- `GET /api/whatsapp/webhook-url` (alias compatível)
- `POST /api/whatsapp/session/config`
- `POST /api/whatsapp/config` (alias compatível)
- `POST /api/whatsapp/session/connect`
- `POST /api/whatsapp/connect` (alias compatível)
- `POST /api/whatsapp/session/disconnect`
- `POST /api/whatsapp/disconnect` (alias compatível)
- `POST /api/whatsapp/session/webhook`
- `POST /api/whatsapp/webhook/config` (configura o webhook na Evolution API)
- `POST /api/whatsapp/notify/test`
- `POST /api/whatsapp/test` e `/api/whatsapp/send-test` (aliases compatíveis)
- `POST /api/whatsapp/webhook`
- `POST /api/whatsapp/webhook/:tenantId`

## Falhas Conhecidas

- Algumas rotas tratam `P1001` com `503`, mas nem todas tem middleware async/global para erros de Prisma.
- Integracao WhatsApp depende de variaveis da Evolution API e de Prisma Client atualizado.
- Na VPS, defina `WHATSAPP_WEBHOOK_BASE_URL` ou `APP_BASE_URL` com a URL publica HTTPS da API. O endpoint gerado sera `/api/whatsapp/webhook/:tenantId`.
