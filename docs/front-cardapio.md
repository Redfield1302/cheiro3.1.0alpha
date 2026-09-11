# Front-Cardapio

App: `front-cardapio`

Stack: React 19, Vite, React Router.

## Rotas

- `/t/:slug`: home publica do tenant.
- `/t/:slug/menu`: vitrine de produtos.
- `/t/:slug/p/:id`: detalhe/customizacao do produto.
- `/t/:slug/cart`: carrinho e checkout.
- `/t/:slug/order/:id`: acompanhamento de pedido.

## Funcionalidades

- Layout mobile-first.
- Produtos e categorias vindos da API publica.
- Imagens do tenant e produtos via URL/base64.
- Pizza fracionada:
  - tamanho;
  - limite de sabores;
  - regra de preco por maior sabor ou proporcional.
- Carrinho em storage local:
  - adicionar item;
  - alterar quantidade;
  - remover linha;
  - limpar carrinho.
- Checkout:
  - nome;
  - telefone;
  - endereco;
  - referencia;
  - observacoes;
  - forma de pagamento;
  - chave PIX quando forma = `PIX`;
  - taxa de entrega;
  - taxa de cartao.
- Acompanhamento de pedido com polling.

## API Consumida

- `GET /api/menu/:slug`
- `GET /api/menu/:slug/categories`
- `GET /api/menu/:slug/products`
- `GET /api/menu/:slug/products/:id`
- `POST /api/menu/:slug/orders`
- `GET /api/menu/orders/:id`

## Storage Local

- Carrinho: `cg_cart`.

## Desenvolvimento

```bash
cd front-cardapio
npm install
npm run dev
```

Vite usa proxy para `VITE_API_PROXY_TARGET` ou `http://localhost:3000`.

