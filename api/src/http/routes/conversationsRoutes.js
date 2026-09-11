const express = require("express");
const { MessageSender } = require("@prisma/client");
const { auth } = require("../middlewares/auth");
const { sendWhatsAppText } = require("../../lib/whatsapp/botService");

const router = express.Router();
const { prisma } = require("../../lib/prisma");

function clean(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  return text || null;
}

function buildAddressData(tenantId, customerId, body = {}) {
  const address = body.address || {};
  const street = clean(address.street ?? body.street);
  if (!street) return null;

  return {
    tenantId,
    customerId,
    street,
    number: clean(address.number ?? body.number),
    complement: clean(address.complement ?? body.complement),
    neighborhood: clean(address.neighborhood ?? body.neighborhood),
    city: clean(address.city ?? body.city) || "Nao informado",
    state: clean(address.state ?? body.state) || "NA",
    postalCode: clean(address.postalCode ?? body.postalCode),
    reference: clean(address.reference ?? body.reference)
  };
}

function contactInclude() {
  return {
    addresses: {
      orderBy: { updatedAt: "desc" }
    }
  };
}

// GET /api/conversations
router.get("/", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const conversations = await prisma.conversation.findMany({
    where: { tenantId },
    orderBy: { createdAt: "desc" },
    include: { customer: true }
  });
  res.json(conversations);
});

// GET /api/conversations/contacts
router.get("/contacts", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const q = String(req.query.q || "").trim();

  const contacts = await prisma.customer.findMany({
    where: {
      tenantId,
      ...(q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" } },
              { phone: { contains: q, mode: "insensitive" } },
              { document: { contains: q, mode: "insensitive" } },
              { addresses: { some: { street: { contains: q, mode: "insensitive" } } } },
              { addresses: { some: { neighborhood: { contains: q, mode: "insensitive" } } } },
              { addresses: { some: { city: { contains: q, mode: "insensitive" } } } }
            ]
          }
        : {})
    },
    orderBy: { updatedAt: "desc" },
    include: contactInclude()
  });

  res.json(contacts);
});

// POST /api/conversations/contacts
router.post("/contacts", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const name = clean(req.body?.name);
  const phone = clean(req.body?.phone);
  const document = clean(req.body?.document);

  if (!name) return res.status(400).json({ error: "Nome e obrigatorio" });

  try {
    const contact = await prisma.$transaction(async (tx) => {
      const created = await tx.customer.create({
        data: {
          tenantId,
          name,
          phone,
          document
        }
      });

      const addressData = buildAddressData(tenantId, created.id, req.body);
      if (addressData) await tx.address.create({ data: addressData });

      return tx.customer.findUnique({
        where: { id: created.id },
        include: contactInclude()
      });
    });

    res.status(201).json(contact);
  } catch (error) {
    if (error?.code === "P2002") return res.status(409).json({ error: "Ja existe contato com este WhatsApp" });
    throw error;
  }
});

// PATCH /api/conversations/contacts/:id
router.patch("/contacts/:id", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const id = req.params.id;
  const existing = await prisma.customer.findFirst({
    where: { id, tenantId },
    include: contactInclude()
  });
  if (!existing) return res.status(404).json({ error: "Contato nao encontrado" });

  const name = clean(req.body?.name);
  if (!name) return res.status(400).json({ error: "Nome e obrigatorio" });

  try {
    const contact = await prisma.$transaction(async (tx) => {
      await tx.customer.update({
        where: { id },
        data: {
          name,
          phone: clean(req.body?.phone),
          document: clean(req.body?.document)
        }
      });

      const addressData = buildAddressData(tenantId, id, req.body);
      const addressId = existing.addresses?.[0]?.id;
      if (addressData && addressId) {
        await tx.address.update({
          where: { id: addressId },
          data: addressData
        });
      } else if (addressData) {
        await tx.address.create({ data: addressData });
      } else if (addressId) {
        await tx.address.delete({ where: { id: addressId } });
      }

      return tx.customer.findUnique({
        where: { id },
        include: contactInclude()
      });
    });

    res.json(contact);
  } catch (error) {
    if (error?.code === "P2002") return res.status(409).json({ error: "Ja existe contato com este WhatsApp" });
    throw error;
  }
});

// DELETE /api/conversations/contacts/:id
router.delete("/contacts/:id", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const id = req.params.id;
  const existing = await prisma.customer.findFirst({
    where: { id, tenantId },
    include: {
      orders: { select: { id: true }, take: 1 },
      conversations: { select: { id: true }, take: 1 },
      whatsappOutboundLogs: { select: { id: true }, take: 1 }
    }
  });
  if (!existing) return res.status(404).json({ error: "Contato nao encontrado" });

  if (existing.orders.length || existing.conversations.length || existing.whatsappOutboundLogs.length) {
    return res.status(409).json({ error: "Contato possui pedidos, conversas ou logs vinculados e nao pode ser excluido" });
  }

  await prisma.$transaction([
    prisma.address.deleteMany({ where: { tenantId, customerId: id } }),
    prisma.customer.delete({ where: { id } })
  ]);

  res.status(204).send();
});

// GET /api/conversations/:id
router.get("/:id", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const conv = await prisma.conversation.findUnique({
    where: { id: req.params.id },
    include: { messages: { orderBy: { createdAt: "asc" } }, customer: true }
  });
  if (!conv || conv.tenantId !== tenantId) return res.status(404).json({ error: "Conversa nao encontrada" });
  res.json(conv);
});

// POST /api/conversations/:id/messages
router.post("/:id/messages", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const { content, sender = "HUMAN" } = req.body || {};
  if (!content) return res.status(400).json({ error: "content e obrigatorio" });

  const conv = await prisma.conversation.findUnique({ where: { id: req.params.id } });
  if (!conv || conv.tenantId !== tenantId) return res.status(404).json({ error: "Conversa nao encontrada" });

  const s = Object.values(MessageSender).includes(sender) ? sender : MessageSender.HUMAN;
  const msg = await prisma.message.create({
    data: {
      conversationId: conv.id,
      sender: s,
      content
    }
  });

  if (s === MessageSender.HUMAN && conv.customerId) {
    const customer = await prisma.customer.findUnique({ where: { id: conv.customerId } });
    if (customer?.phone) {
      sendWhatsAppText({
        tenantId,
        phone: customer.phone,
        text: String(content),
        category: "HUMAN_REPLY",
        customerId: customer.id,
        requireConnected: true
      }).catch((err) => {
        console.error("conversation_human_whatsapp_error", err?.message || err);
      });
    }
  }

  res.status(201).json(msg);
});

module.exports = router;
