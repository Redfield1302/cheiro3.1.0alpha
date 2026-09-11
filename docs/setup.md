# Setup

Root do projeto: `C:\Users\User\Pictures\cheiro3.1.0alpha`

## Requisitos

- Node recomendado: `22.12+` ou `20.19+`.
- npm.
- PostgreSQL local ou Docker.
- Prisma via scripts/dependencias da API.

## API

```bash
cd api
copy .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

Variaveis minimas:

```env
DATABASE_URL=postgresql://cheiro3:cheiro3@localhost:5432/cheiro3?schema=public
JWT_SECRET=dev-secret
PORT=3000
NODE_ENV=development
```

## ERP/PDV

```bash
cd front-pdr-erp
npm install
npm run dev
```

URL padrao: `http://localhost:5173`

## Cardapio

```bash
cd front-cardapio
npm install
npm run dev
```

URL padrao: `http://localhost:5174/t/minhapizzaria`

## Scripts da Raiz

```bash
npm run dev:api
npm run dev:erp
npm run dev:menu
```

O workspace do ERP aponta para a pasta `front-pdr-erp`.

## Docker com Profiles

Na raiz:

```bash
docker compose --profile dev up --build
```

Endpoints dev:

- API: `http://localhost:3000`
- ERP: `http://localhost:5173`
- Cardapio: `http://localhost:5174/t/minhapizzaria`

Parar:

```bash
docker compose down
```
