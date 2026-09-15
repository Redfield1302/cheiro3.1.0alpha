# Cheio Gestor v6.0.0 (Monorepo)

## Documentacao

- Visao geral: `docs/overview.md`
- API: `docs/api.md`
- Banco/Prisma: `docs/database.md`
- Front Cardapio: `docs/front-cardapio.md`
- Front ERP/PDV: `docs/front-pdr-erp.md`
- Deploy: `docs/deploy.md`
- Revisao de codigo: `docs/code-review.md`
- Changelog: `docs/changes.md`
- Setup completo: `docs/setup.md`

## Rodar API

```
cd api
copy .env.example .env
npm install
npx prisma migrate dev
npm run dev
```

## Rodar ERP/PDV

```
cd front-pdr-erp
npm install
npm run dev
```

## Rodar Cardapio

```
cd front-cardapio
npm install
npm run dev
```

## Cliente local de impressao

Para impressao automatica em impressora termica no Windows/Linux, instale o cliente local em `print-client`.

Windows:

```bat
cd print-client
install-windows.cmd
npm.cmd start
```

Linux:

```bash
cd print-client
chmod +x install-linux.sh
./install-linux.sh
```

O PDV tenta enviar a comanda para `http://127.0.0.1:49731/print`. Se o cliente nao estiver rodando, usa a impressao normal do navegador como fallback.

## Rodar com Docker

Na raiz:

```bash
docker compose --profile prod up --build
```

- ERP: `http://localhost:8080`
- Cardapio: `http://localhost:8081/t/minhapizzaria`
- API: `http://localhost:3000`

Profile de desenvolvimento (hot reload):

```bash
docker compose --profile dev up --build
```

- ERP (Vite): `http://localhost:5173`
- Cardapio (Vite): `http://localhost:5174/t/minhapizzaria`

## Observacoes

- A pasta do ERP e `front-pdr-erp`.
- O arquivo de exemplo da API e `api/.env.example`.
- Node recomendado para o Vite atual: `22.12+` ou `20.19+`.
