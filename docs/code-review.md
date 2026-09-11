# Revisao de Codigo

Data: 2026-06-02

## Escopo Revisado

- API Express/Prisma em `api/src`.
- Schema Prisma e migrations existentes.
- Front ERP em `front-pdr-erp/src`.
- Front cardapio em `front-cardapio/src`.
- Documentacao em `docs`.
- Configuracao raiz, Docker e scripts npm.

## Achados Corrigidos

- Workspace raiz apontava para `front-erp-pdv`, mas a pasta real e `front-pdr-erp`.
  - Corrigido em `package.json`.
  - `package-lock.json` regenerado com workspace correto.
- Documentacao referenciava `api/.env.example`, mas o repo tinha apenas `api/env.exemple`.
  - Adicionado `api/.env.example`.
- Documentacao de API, banco, ERP, cardapio, setup e deploy estava defasada em relacao a WhatsApp e CRUD de contatos.
  - Docs principais atualizados.
- Alguns docs antigos estavam com mojibake de acentuacao.
  - Arquivos regravados em ASCII.

## Achados Pendentes

- `npm install --package-lock-only --ignore-scripts` reportou 13 vulnerabilidades em dependencias.
  - 5 moderadas.
  - 8 altas.
  - Recomendado rodar `npm audit` e avaliar `npm audit fix` em branch separado.
- Node local `v22.11.0` esta abaixo do requisito declarado por Vite 7 e `@vitejs/plugin-react` (`>=22.12.0` ou `^20.19.0`).
  - O build passou, mas com aviso `EBADENGINE`.
  - Recomendado atualizar Node para `22.12+` ou usar `20.19+`.
- Tratamento de erro async na API nao e uniforme.
  - Algumas rotas tratam `P1001` com `503`.
  - Outras fazem `throw error` sem wrapper async dedicado.
  - Recomendado padronizar middleware `asyncHandler` e handler Prisma.
- Exclusao fisica de contato e restrita quando existem vinculos.
  - Correto para preservar historico, mas pode ser necessario criar campo `active`/arquivamento em `Customer`.
- `api/env.exemple` permanece como arquivo legado com nome incorreto.
  - Pode ser removido em limpeza futura depois que `api/.env.example` estiver adotado.

## Validacoes Executadas

- `node.exe --check api/src/http/routes/conversationsRoutes.js`
- `npm.cmd run build` em `front-pdr-erp`
- `npm.cmd run build` em `front-cardapio`
- `npm.cmd install --package-lock-only --ignore-scripts` na raiz
