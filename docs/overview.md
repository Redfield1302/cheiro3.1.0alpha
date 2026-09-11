# Visao Geral

Cheio Gestor v6.0.0 e um monorepo para operacao de restaurante/pizzaria com tres apps:

- `api`: Node.js + Express + Prisma + PostgreSQL.
- `front-pdr-erp`: ERP interno, PDV, cozinha, caixa, entregas, WhatsApp e contatos.
- `front-cardapio`: cardapio digital publico em React + Vite.

## Arquitetura

- Multi-tenant por `tenantId`.
- ERP protegido por JWT de usuario.
- Entregas com JWT proprio de entregador.
- Cardapio publico por slug em `/t/:slug`.
- Banco relacional via Prisma em `api/prisma/schema.prisma`.
- Regras compartilhadas no backend:
  - `orderBuilder`: montagem de pedido, itens, pizzas e modificadores.
  - `orderStateMachine`: transicoes de status, baixa/estorno de estoque e eventos.
  - `pizzaPricing`: calculo de pizza por maior sabor ou proporcional.
  - `contactUtils`: normalizacao de telefone/endereco em pedidos.

## Fluxos Principais

1. Cliente compra no cardapio digital.
2. API cria pedido, cliente/endereco e pagamento no mesmo banco do ERP.
3. Cozinha acompanha pedidos confirmados, em preparo, prontos e despachados.
4. PDV cria vendas de balcao, mesa/comanda ou delivery.
5. Entregador assume pedidos prontos e finaliza entrega.
6. WhatsApp pode notificar status e receber mensagens via Evolution API.

## Modulos

- Dashboard e pedidos.
- PDV com carrinho, checkout, taxas e impressao.
- Caixa com abertura, fechamento e movimentos.
- Estoque, produtos, categorias, ficha tecnica e pizza.
- Cozinha com status, som e auto-impressao.
- Clientes/fornecedores com CRUD de contatos e enderecos.
- Conversas de atendimento e resposta humana via WhatsApp.
- Etiquetadora independente, com impressoras e modelos proprios.
- Controle de disponibilidade de produtos no cardapio digital.
- Configuracao do estabelecimento e integracao WhatsApp.
- Cardapio digital publico.

## Observacoes de Manutencao

- A pasta correta do ERP e `front-pdr-erp`.
- O package da pasta ainda se chama `front-erp-pdv`; o workspace da raiz aponta para a pasta correta.
- O arquivo correto de exemplo de ambiente e `api/.env.example`; `api/env.exemple` e legado.
- O build do Vite 7 exige Node `^20.19.0` ou `>=22.12.0`. Com Node `22.11.0`, o build passa, mas o npm emite aviso `EBADENGINE`.
