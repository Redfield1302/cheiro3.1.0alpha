# Deploy

Indice rapido:

- Producao Docker/Traefik: `docs/deploy-production.md`
- Setup local: `docs/setup.md`
- Revisao e riscos: `docs/code-review.md`

## Variaveis de Dominio

Defina no ambiente do host/EasyPanel:

```env
API_DOMAIN=api.seudominio.com
ERP_DOMAIN=erp.seudominio.com
MENU_DOMAIN=menu.seudominio.com
```

## Subir Producao

```bash
docker compose --profile prod up -d --build
docker compose --profile prod exec api npx prisma migrate deploy
```

## Subir Desenvolvimento

```bash
docker compose --profile dev up --build
```
