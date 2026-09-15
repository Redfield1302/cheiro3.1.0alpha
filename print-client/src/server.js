#!/usr/bin/env node
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFile } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const CONFIG_PATH = path.join(ROOT, "config.json");
const DEFAULT_CONFIG = { host: "127.0.0.1", port: 49731, printerName: "", paper: "56", copies: 1 };

function readConfig() {
  try {
    return { ...DEFAULT_CONFIG, ...JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8")) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(payload),
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 1024 * 256) {
        reject(new Error("Payload muito grande"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("JSON invalido"));
      }
    });
    req.on("error", reject);
  });
}

function moneyPlain(value) {
  return Number(value || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function line(left, right, width) {
  const l = String(left || "");
  const r = String(right || "");
  const spaces = Math.max(1, width - l.length - r.length);
  return `${l}${" ".repeat(spaces)}${r}`;
}

function wrap(text, width) {
  const words = String(text || "").split(/\s+/).filter(Boolean);
  const lines = [];
  let current = "";
  for (const word of words) {
    if (!current) current = word;
    else if (`${current} ${word}`.length <= width) current += ` ${word}`;
    else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function formatTicket(ticket = {}, paper = "56") {
  const width = String(paper) === "80" ? 42 : 32;
  const sep = "-".repeat(width);
  const out = [];
  out.push("SIMPLES CONFERENCIA DA CONTA");
  out.push(new Date(ticket.printedAt || Date.now()).toLocaleString("pt-BR"));
  out.push("*** NAO E DOCUMENTO FISCAL ***");
  out.push(sep);
  out.push(ticket.customerName || "Nao informado");
  if (ticket.customerPhone) out.push(ticket.customerPhone);
  if (ticket.customerAddress) wrap(ticket.customerAddress, width).forEach((x) => out.push(x));
  if (ticket.customerReference) wrap(ticket.customerReference, width).forEach((x) => out.push(x));
  if (ticket.customerNotes) wrap(`obs: ${ticket.customerNotes}`, width).forEach((x) => out.push(x));
  out.push(`Comanda: ${ticket.comanda || "-"}`);
  if (ticket.deliveryPerson) out.push(`Entregador: ${ticket.deliveryPerson}`);
  if (ticket.orderId) out.push(`Pedido N.: ${String(ticket.orderId).slice(0, 8)}`);
  out.push(sep);
  out.push(line("ITEM", "TOTAL", width));
  for (const item of ticket.items || []) {
    const qtyName = `${item.quantity || 1} ${item.name || ""}`;
    const total = moneyPlain(item.totalPrice);
    const firstWidth = Math.max(10, width - total.length - 1);
    const parts = wrap(qtyName, firstWidth);
    out.push(line(parts[0], total, width));
    parts.slice(1).forEach((part) => out.push(`  ${part}`));
    for (const mod of item.modifiers || []) wrap(`+ ${mod.name || mod}`, width - 2).forEach((x) => out.push(`  ${x}`));
    if (item.notes && !(item.modifiers?.length && String(item.notes).toLowerCase().startsWith("pizza "))) {
      wrap(`obs: ${item.notes}`, width - 2).forEach((x) => out.push(`  ${x}`));
    }
  }
  out.push(sep);
  out.push(line("TOTAL:", moneyPlain(ticket.subtotal), width));
  if (Number(ticket.deliveryFee || 0)) out.push(line("+ ENTREGA:", moneyPlain(ticket.deliveryFee), width));
  if (Number(ticket.cardFeeAmount || 0)) out.push(line("+ TAXA CARTAO:", moneyPlain(ticket.cardFeeAmount), width));
  out.push(line("= TOTAL A PAGAR:", moneyPlain(ticket.total), width));
  if (ticket.pay) out.push(line("PAGAMENTO:", ticket.pay, width));
  if (ticket.pay === "PIX" && ticket.pixKey) wrap(`CHAVE PIX: ${ticket.pixKey}`, width).forEach((x) => out.push(x));
  out.push(sep);
  out.push(`Usuario: ${ticket.customerName || "operador"}`);
  out.push("");
  out.push("");
  return out.join(os.EOL);
}

function execFilePromise(command, args) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { windowsHide: true }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr || error.message));
      else resolve(stdout);
    });
  });
}

async function listPrinters() {
  if (process.platform === "win32") {
    const script = "Get-Printer | Select-Object -ExpandProperty Name";
    const stdout = await execFilePromise("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", script]);
    return stdout.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);
  }
  const stdout = await execFilePromise("lpstat", ["-p"]);
  return stdout.split(/\r?\n/).map((x) => (x.match(/^printer\s+([^\s]+)/) || [])[1]).filter(Boolean);
}

async function printText(text, options = {}) {
  const config = readConfig();
  const printerName = options.printerName ?? config.printerName;
  const copies = Math.max(1, Number(options.copies || config.copies || 1));
  const file = path.join(os.tmpdir(), `cheiro-ticket-${Date.now()}.txt`);
  fs.writeFileSync(file, text, "utf8");

  if (process.platform === "win32") {
    const escapedFile = file.replace(/'/g, "''");
    const escapedPrinter = String(printerName || "").replace(/'/g, "''");
    const verb = printerName ? "PrintTo" : "Print";
    const args = printerName ? `-Verb ${verb} -ArgumentList '${escapedPrinter}'` : `-Verb ${verb}`;
    await execFilePromise("powershell.exe", [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-Command",
      `Start-Process -FilePath '${escapedFile}' ${args} -WindowStyle Hidden -Wait`
    ]);
    return;
  }

  const args = [];
  if (printerName) args.push("-d", printerName);
  args.push("-n", String(copies), file);
  await execFilePromise("lp", args);
}

async function handle(req, res) {
  if (req.method === "OPTIONS") return send(res, 200, { ok: true });
  if (req.method === "GET" && req.url === "/health") {
    return send(res, 200, { ok: true, name: "cheiro-print-client", config: readConfig() });
  }
  if (req.method === "GET" && req.url === "/printers") {
    try {
      return send(res, 200, { ok: true, printers: await listPrinters() });
    } catch (error) {
      return send(res, 500, { ok: false, error: error.message });
    }
  }
  if (req.method === "POST" && req.url === "/print") {
    try {
      const body = await readBody(req);
      const config = readConfig();
      const paper = body.paper || config.paper || "56";
      const content = body.content || formatTicket(body.ticket || body, paper);
      await printText(content, body);
      return send(res, 200, { ok: true });
    } catch (error) {
      return send(res, 500, { ok: false, error: error.message });
    }
  }
  return send(res, 404, { ok: false, error: "Nao encontrado" });
}

const config = readConfig();
http.createServer((req, res) => handle(req, res)).listen(config.port, config.host, () => {
  console.log(`Cheiro Print Client em http://${config.host}:${config.port}`);
});
