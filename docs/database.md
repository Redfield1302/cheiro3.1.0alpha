# Banco (Prisma)

Schema principal: `api/prisma/schema.prisma`

Provider: PostgreSQL.

## Entidades

- `Tenant`: raiz multi-tenant, configuracoes, horarios, midias e checkout.
- `User`: usuario do ERP/PDV.
- `Customer`: contato/cliente vinculado ao tenant.
- `Address`: endereco de cliente e/ou pedido.
- `ProductCategory`: categorias do catalogo.
- `Product`: produto, pizza, imagem, preco e flags.
- `ProductPizzaSize`: tamanho de pizza e limite de sabores.
- `ProductPizzaFlavor`: sabor disponivel em um produto pizza.
- `ProductPizzaFlavorPrice`: preco por sabor/tamanho.
- `ProductModifierGroup`: grupo de adicionais/remocoes/sabores.
- `ProductModifierOption`: opcao de modificador.
- `Order`: pedido/carrinho.
- `OrderItem`: snapshot de item vendido.
- `OrderItemModifier`: snapshot de modificador vendido.
- `OrderEvent`: historico de status/eventos.
- `Payment`: pagamento do pedido.
- `InventoryItem`: insumo/estoque.
- `InventoryMovement`: entrada, saida ou ajuste.
- `RecipeItem`: ficha tecnica de produto.
- `CashRegister`: caixa aberto/fechado.
- `CashMovement`: movimentos manuais de caixa.
- `DeliveryPerson`: entregador por tenant.
- `Delivery`: vinculo de entrega a pedido.
- `Conversation`: conversa de atendimento.
- `Message`: mensagens de atendimento.
- `WhatsAppInstance`: configuracao e estado da instancia.
- `WhatsAppWebhookEvent`: eventos recebidos do provedor.
- `WhatsAppOutboundLog`: mensagens/notificacoes enviadas.
- `LabelPrinter`: impressora exclusiva de etiquetas, com tipo de conexao, identificador, status e padrao.
- `LabelTemplate`: modelo e dimensoes da etiqueta.
- `LabelSettings`: configuracao padrao do tenant, impressora, modelo e copias.

`Product.availableInMenu` controla a exibicao no cardapio digital sem desativar o produto no PDV.

## Enums

- `OrderStatus`: `OPEN`, `CONFIRMED`, `PREPARING`, `READY`, `DISPATCHED`, `DELIVERED`, `CANCELED`.
- `PaymentMethod`: `CASH`, `PIX`, `CREDIT`, `DEBIT`, `MEAL_VOUCHER`.
- `PaymentStatus`: `PENDING`, `PAID`, `CANCELED`, `REFUNDED`.
- `DeliveryStatus`: `PENDING`, `ASSIGNED`, `PICKED_UP`, `DELIVERED`, `CANCELED`.
- `InventoryMovementType`: `IN`, `OUT`, `ADJUSTMENT`.
- `CashMovementType`: `INCOME`, `EXPENSE`, `SUPPLY`, `WITHDRAW`.
- `MessageSender`: `CUSTOMER`, `BOT`, `HUMAN`.
- `WhatsAppSessionStatus`: `DISCONNECTED`, `CONNECTING`, `QR_REQUIRED`, `CONNECTED`, `ERROR`.
- `ModifierGroupType`: `ADD`, `REMOVE`, `FLAVOR`.
- `PizzaPricingRule`: `MAIOR_SABOR`, `PROPORCIONAL`.

## Regras Importantes

- `Customer` tem unicidade por `tenantId + phone`.
- `DeliveryPerson` tem unicidade por `tenantId + email`.
- Pedido guarda snapshots de itens, precos e modificadores para preservar historico.
- Baixa de estoque e estorno ficam centralizados em `orderStateMachine`.
- Contatos com pedidos/conversas/logs WhatsApp nao devem ser apagados diretamente.

## Migrations Relevantes

- `20260216193337_pizza_config`: configuracao de pizzas.
- `20260303001000_delivery_person_tenant`: entregadores por tenant.
- `20260422163000_whatsapp_integration`: tabelas WhatsApp.
- `20260423130603_whatsappintegration`: ajustes de timestamps WhatsApp.
- `20260910120000_label_module_and_menu_visibility`: Etiquetadora e disponibilidade no cardapio.
