const express = require("express");
const { LabelConnectionType } = require("@prisma/client");
const { auth } = require("../middlewares/auth");
const { prisma } = require("../../lib/prisma");

const router = express.Router();

function clean(value) {
  const text = String(value ?? "").trim();
  return text || null;
}

function printerData(body = {}) {
  const name = clean(body.name);
  const identifier = clean(body.identifier);
  const connectionType = String(body.connectionType || "OTHER").toUpperCase();
  if (!name || !identifier) throw new Error("Nome e identificador sao obrigatorios");
  if (!LabelConnectionType[connectionType]) throw new Error("Tipo de conexao invalido");
  return { name, identifier, connectionType, active: body.active == null ? true : Boolean(body.active) };
}

async function setDefaultPrinter(tenantId, printerId) {
  await prisma.$transaction(async (tx) => {
    await tx.labelPrinter.updateMany({ where: { tenantId }, data: { isDefault: false } });
    if (printerId) await tx.labelPrinter.update({ where: { id: printerId }, data: { isDefault: true } });
  });
}

router.get("/printers", auth, async (req, res) => {
  const printers = await prisma.labelPrinter.findMany({ where: { tenantId: req.user.tenantId }, orderBy: { name: "asc" } });
  res.json(printers);
});

router.post("/printers", auth, async (req, res) => {
  try {
    const data = printerData(req.body);
    const printer = await prisma.labelPrinter.create({ data: { tenantId: req.user.tenantId, ...data, isDefault: false } });
    if (req.body?.isDefault || (await prisma.labelPrinter.count({ where: { tenantId: req.user.tenantId } })) === 1) {
      await setDefaultPrinter(req.user.tenantId, printer.id);
    }
    res.status(201).json(await prisma.labelPrinter.findUnique({ where: { id: printer.id } }));
  } catch (error) {
    res.status(400).json({ error: error.message || "Falha ao cadastrar impressora" });
  }
});

router.patch("/printers/:id", auth, async (req, res) => {
  try {
    const current = await prisma.labelPrinter.findFirst({ where: { id: req.params.id, tenantId: req.user.tenantId } });
    if (!current) return res.status(404).json({ error: "Impressora nao encontrada" });
    const data = printerData({ ...current, ...req.body });
    const printer = await prisma.labelPrinter.update({ where: { id: current.id }, data: { ...data, isDefault: false } });
    if (req.body?.isDefault === true) await setDefaultPrinter(req.user.tenantId, printer.id);
    return res.json(await prisma.labelPrinter.findUnique({ where: { id: printer.id } }));
  } catch (error) {
    return res.status(400).json({ error: error.message || "Falha ao atualizar impressora" });
  }
});

router.delete("/printers/:id", auth, async (req, res) => {
  const printer = await prisma.labelPrinter.findFirst({ where: { id: req.params.id, tenantId: req.user.tenantId } });
  if (!printer) return res.status(404).json({ error: "Impressora nao encontrada" });
  await prisma.labelPrinter.update({ where: { id: printer.id }, data: { active: false, isDefault: false } });
  res.status(204).send();
});

router.get("/templates", auth, async (req, res) => {
  const templates = await prisma.labelTemplate.findMany({ where: { tenantId: req.user.tenantId }, orderBy: { name: "asc" } });
  res.json(templates);
});

router.post("/templates", auth, async (req, res) => {
  const name = clean(req.body?.name);
  if (!name) return res.status(400).json({ error: "Nome do modelo e obrigatorio" });
  const template = await prisma.labelTemplate.create({
    data: {
      tenantId: req.user.tenantId,
      name,
      widthMm: Number(req.body?.widthMm || 100),
      heightMm: Number(req.body?.heightMm || 50),
      content: req.body?.content || { fields: ["productName", "date", "price"] },
      active: true
    }
  });
  res.status(201).json(template);
});

router.patch("/templates/:id", auth, async (req, res) => {
  const current = await prisma.labelTemplate.findFirst({ where: { id: req.params.id, tenantId: req.user.tenantId } });
  if (!current) return res.status(404).json({ error: "Modelo nao encontrado" });
  const template = await prisma.labelTemplate.update({
    where: { id: current.id },
    data: {
      name: req.body?.name !== undefined ? clean(req.body.name) : current.name,
      widthMm: req.body?.widthMm !== undefined ? Number(req.body.widthMm) : current.widthMm,
      heightMm: req.body?.heightMm !== undefined ? Number(req.body.heightMm) : current.heightMm,
      content: req.body?.content !== undefined ? req.body.content : current.content,
      active: req.body?.active !== undefined ? Boolean(req.body.active) : current.active
    }
  });
  res.json(template);
});

router.get("/settings", auth, async (req, res) => {
  const settings = await prisma.labelSettings.findUnique({
    where: { tenantId: req.user.tenantId },
    include: { printer: true, template: true }
  });
  res.json(settings || { printerId: null, templateId: null, defaultCopies: 1, printer: null, template: null });
});

router.put("/settings", auth, async (req, res) => {
  const tenantId = req.user.tenantId;
  const printerId = clean(req.body?.printerId);
  const templateId = clean(req.body?.templateId);
  if (printerId && !(await prisma.labelPrinter.findFirst({ where: { id: printerId, tenantId, active: true } }))) {
    return res.status(400).json({ error: "Impressora invalida" });
  }
  if (templateId && !(await prisma.labelTemplate.findFirst({ where: { id: templateId, tenantId, active: true } }))) {
    return res.status(400).json({ error: "Modelo invalido" });
  }
  const settings = await prisma.labelSettings.upsert({
    where: { tenantId },
    update: { printerId, templateId, defaultCopies: Math.max(1, Number(req.body?.defaultCopies || 1)) },
    create: { tenantId, printerId, templateId, defaultCopies: Math.max(1, Number(req.body?.defaultCopies || 1)) },
    include: { printer: true, template: true }
  });
  if (printerId) await setDefaultPrinter(tenantId, printerId);
  res.json(settings);
});

module.exports = router;
