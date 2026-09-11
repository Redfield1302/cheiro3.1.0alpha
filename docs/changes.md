# Changelog

## 2026-06-02

### Clientes/Fornecedores

- Modulo `/conversations` renomeado para `Clientes/fornecedores`.
- Aba `Contatos` adicionada.
- CRUD de contatos salvo em banco:
  - `Customer`;
  - endereco principal em `Address`;
  - busca por nome, telefone, documento e endereco;
  - link direto de WhatsApp.
- Aba `Conversas` mantida para inbox/mensagens.

### API

- Novas rotas:
  - `GET /api/conversations/contacts`
  - `POST /api/conversations/contacts`
  - `PATCH /api/conversations/contacts/:id`
  - `DELETE /api/conversations/contacts/:id`
- Exclusao de contato protegida quando ha pedidos, conversas ou logs WhatsApp vinculados.

### Configuracao

- Workspace raiz corrigido de `front-erp-pdv` para `front-pdr-erp`.
- Adicionado `api/.env.example`.
- Documentacao principal atualizada.

## 2026-03-03 - v6.0.0

- Modulo de entregas separado do PDV/ERP.
- Login exclusivo para entregador.
- Kanban de entregas.
- Entregador visualiza apenas pedidos do proprio tenant.
- `POST /api/auth/register` retorna links do cardapio.
- `DeliveryPerson` passou a pertencer a `Tenant`.
# Versao 6.1.0

### Etiquetadora

- Novo modulo independente em `/labels` para impressoras de etiquetas.
- Cadastro persistido de impressoras USB, rede, Bluetooth ou outro identificador.
- Cadastro de modelos de etiqueta e configuracao padrao por tenant.
- Impressao de teste pelo navegador com bloqueio quando impressora ou modelo nao estiverem configurados.
- Nova API em `/api/labels/printers`, `/api/labels/templates` e `/api/labels/settings`.

### Produtos e PDV

- Produtos agora possuem `availableInMenu` para controlar a exibicao no cardapio digital sem desativar o produto no PDV.
- Produtos do tipo `RAPIDA` nao aparecem no kanban da cozinha.
- Exclusao de item ficou disponivel no resumo da venda do PDV.
- Precos e custos aceitam entrada com virgula decimal no cadastro.

### Banco

- Aplicar a migration `20260910120000_label_module_and_menu_visibility` com `npm -w api run migrate:dev` em desenvolvimento ou `npx prisma migrate deploy` em producao.

### Proximas fases do plano

- Financeiro, CMV, formacao de precos, DRE, dashboards e integracoes permanecem roadmap da plataforma financeira descrita em `docs/features_versao`.
- Recuperacao de senha e landing page comercial ainda dependem de provedor de e-mail, identidade visual e regras de publicacao.
