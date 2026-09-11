# Front-PDR-ERP

App: `front-pdr-erp`

Stack: React 19, Vite, React Router.

## Rotas

- `/login`: login ERP.
- `/register`: cadastro de tenant/admin.
- `/delivery/login`: login de entregador.
- `/delivery/board`: kanban do entregador.
- `/dashboard`: indicadores.
- `/pdv`: PDV e checkout.
- `/cash`: caixa.
- `/inventory`: estoque.
- `/products`: produtos, pizza e ficha tecnica.
- `/categories`: categorias.
- `/orders`: pedidos.
- `/kitchen`: cozinha.
- `/conversations`: Clientes/fornecedores, contatos e conversas.
- `/settings/tenant`: dados do estabelecimento.
- `/settings/whatsapp`: QR, bot e notificacoes WhatsApp.

## Controle de Acesso

- Sessao ERP: `cg_session_v3`.
- Sessao entregador: `cg_delivery_session_v1`.
- `RoleGuard` protege rotas internas.
- Roles usadas:
  - `ADMIN`
  - `MANAGER`
  - `CASHIER`
  - `ATTENDANT`

## Modulos

### PDV

- Carrinho interno.
- Venda rapida, mesa/comanda e delivery.
- Checkout com dinheiro, PIX, credito, debito e voucher.
- Taxa de entrega e taxa de cartao.
- Impressao de cupom/comanda.
- Criacao/atualizacao de cliente e endereco no checkout.

### Cozinha

- Colunas por status.
- Acoes de status via `/api/kitchen/orders/:id/status`.
- Detalhes de cliente, telefone, endereco, itens, modificadores e observacoes.
- Atalho WhatsApp e Google Maps.
- Som e auto-impressao opcionais.

### Clientes/Fornecedores

- Aba `Contatos`:
  - lista contatos salvos em banco;
  - busca por nome, telefone, documento e endereco;
  - CRUD de contato;
  - endereco principal;
  - link de WhatsApp.
- Aba `Conversas`:
  - lista conversas;
  - mostra mensagens;
  - permite manter o fluxo de atendimento ligado ao WhatsApp.

### Produtos

- CRUD de produto.
- Upload de imagem local/base64 ou URL.
- Configuracao de pizza:
  - tamanhos;
  - sabores;
  - precos por sabor/tamanho;
  - regra `MAIOR_SABOR` ou `PROPORCIONAL`.
- Ficha tecnica por produto.

### Entregas

- Login separado para entregador.
- Listagem de pedidos `READY` e `DISPATCHED`.
- Acao de assumir entrega.
- Acao de marcar como entregue.

### Configuracoes

- Dados do estabelecimento.
- Logo, capa e icone.
- Horarios de funcionamento.
- PIX, taxa de entrega e taxa de cartao.
- Configuracao WhatsApp/Evolution API.

## API Consumida

- Auth: `/api/auth/*`
- Tenant: `/api/tenant/*`
- PDV: `/api/pdv/*`
- Caixa: `/api/cash/*`
- Estoque: `/api/inventory/*`
- Produtos/Categorias: `/api/products/*`, `/api/categories/*`
- Pedidos/Dashboard: `/api/orders/*`
- Cozinha: `/api/kitchen/*`
- Entregas: `/api/delivery/*`
- Clientes/Atendimento: `/api/conversations/*`
- WhatsApp: `/api/whatsapp/*`

## Desenvolvimento

```bash
cd front-pdr-erp
npm install
npm run dev
```

Vite usa proxy para `VITE_API_PROXY_TARGET` ou `http://localhost:3000`.
