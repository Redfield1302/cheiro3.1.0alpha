# Deploy em Producao

Este guia publica `api`, `front-pdr-erp` e `front-cardapio` com Docker Compose.

## Pre-requisitos

- Docker e Docker Compose.
- Banco PostgreSQL.
- Dominios para API, ERP e cardapio.
- Rede Traefik externa, quando usar as labels do compose.

## Variaveis da API

Crie `api/.env` no servidor:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB_NAME?schema=public
JWT_SECRET=SUA_CHAVE_FORTE_AQUI
PORT=3000
NODE_ENV=production
```

Com `NODE_ENV=production`, o seed automatico nao roda.

## Variaveis de Roteamento

```env
API_DOMAIN=api.seudominio.com
ERP_DOMAIN=erp.seudominio.com
MENU_DOMAIN=menu.seudominio.com
```

## Rede Traefik

Criar uma vez no host:

```bash
docker network create traefik-public
```

O Traefik deve estar conectado nessa rede e possuir entrypoint HTTPS `websecure`.

## Build e Subida

```bash
docker compose --profile prod up -d --build
```

Servicos esperados:

- API via `API_DOMAIN`.
- ERP via `ERP_DOMAIN`.
- Cardapio via `MENU_DOMAIN`.

## Migracoes

```bash
docker compose --profile prod exec api npx prisma migrate deploy
```

## Onboarding Inicial

1. Acesse o ERP em `/register`.
2. Cadastre estabelecimento e usuario admin.
3. Entre em `/login`.
4. Configure estabelecimento, horarios, PIX e WhatsApp se necessario.

## Operacao

```bash
docker compose --profile prod ps
docker compose --profile prod logs -f api
docker compose --profile prod restart api
docker compose --profile prod down
```

Atualizacao:

```bash
git pull
docker compose --profile prod up -d --build
docker compose --profile prod exec api npx prisma migrate deploy
```

## Checklist

- `JWT_SECRET` forte.
- Banco com backup automatico.
- HTTPS ativo.
- `/health` monitorado.
- Plano de restore testado.
- Node compatavel no pipeline de build.
- `npm audit` revisado antes de producao.
