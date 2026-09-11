import { useEffect, useState } from "react";
import {
  createLabelPrinter,
  createLabelTemplate,
  getLabelSettings,
  listLabelPrinters,
  listLabelTemplates,
  saveLabelSettings,
  updateLabelPrinter
} from "../lib/api";
import PageState from "../components/PageState.jsx";
import { Card } from "../components/ui/Card.jsx";
import { Input } from "../components/ui/Input.jsx";
import { Select } from "../components/ui/Select.jsx";
import { Button } from "../components/ui/Button.jsx";
import { useToast } from "../components/ui/Toast.jsx";

const emptyPrinter = { name: "", connectionType: "USB", identifier: "" };

export default function LabelPrinter() {
  const toast = useToast();
  const [printers, setPrinters] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [settings, setSettings] = useState({ printerId: "", templateId: "", defaultCopies: 1 });
  const [printer, setPrinter] = useState(emptyPrinter);
  const [templateName, setTemplateName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    try {
      const [ps, ts, ss] = await Promise.all([listLabelPrinters(), listLabelTemplates(), getLabelSettings()]);
      setPrinters(ps || []);
      setTemplates(ts || []);
      setSettings({ printerId: ss?.printerId || "", templateId: ss?.templateId || "", defaultCopies: ss?.defaultCopies || 1 });
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }

  useEffect(() => { refresh(); }, []);

  async function addPrinter() {
    try {
      await createLabelPrinter({ ...printer, isDefault: printers.length === 0 });
      setPrinter(emptyPrinter); toast.success("Impressora cadastrada"); refresh();
    } catch (e) { toast.error(e.message); }
  }

  async function addTemplate() {
    if (!templateName.trim()) return;
    try {
      await createLabelTemplate({ name: templateName, content: { fields: ["productName", "date", "price"] } });
      setTemplateName(""); toast.success("Modelo criado"); refresh();
    } catch (e) { toast.error(e.message); }
  }

  async function saveSettings() {
    try { await saveLabelSettings(settings); toast.success("Configuracao salva"); refresh(); }
    catch (e) { toast.error(e.message); }
  }

  async function togglePrinter(item) {
    try { await updateLabelPrinter(item.id, { ...item, active: !item.active }); refresh(); }
    catch (e) { toast.error(e.message); }
  }

  return <div className="grid">
    <PageState loading={loading} error={error} />
    <div className="grid grid-2">
      <Card>
        <div className="section-title">Nova impressora de etiquetas</div>
        <div className="grid" style={{ marginTop: 10 }}>
          <Input value={printer.name} onChange={(e) => setPrinter({ ...printer, name: e.target.value })} placeholder="Nome" />
          <Select value={printer.connectionType} onChange={(e) => setPrinter({ ...printer, connectionType: e.target.value })}>
            <option value="USB">USB</option><option value="NETWORK">Rede</option><option value="BLUETOOTH">Bluetooth</option><option value="OTHER">Outro</option>
          </Select>
          <Input value={printer.identifier} onChange={(e) => setPrinter({ ...printer, identifier: e.target.value })} placeholder="Identificador ou IP" />
          <Button variant="primary" onClick={addPrinter}>Cadastrar impressora</Button>
        </div>
      </Card>
      <Card>
        <div className="section-title">Novo modelo de etiqueta</div>
        <div className="inline" style={{ marginTop: 10 }}>
          <Input value={templateName} onChange={(e) => setTemplateName(e.target.value)} placeholder="Nome do modelo" />
          <Button variant="primary" onClick={addTemplate}>Criar modelo</Button>
        </div>
      </Card>
    </div>

    <Card>
      <div className="section-title">Configuracao padrao</div>
      <div className="grid grid-3" style={{ marginTop: 10 }}>
        <Select value={settings.printerId} onChange={(e) => setSettings({ ...settings, printerId: e.target.value })}>
          <option value="">Sem impressora</option>{printers.filter((p) => p.active).map((p) => <option key={p.id} value={p.id}>{p.name} ({p.identifier})</option>)}
        </Select>
        <Select value={settings.templateId} onChange={(e) => setSettings({ ...settings, templateId: e.target.value })}>
          <option value="">Sem modelo</option>{templates.filter((t) => t.active).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </Select>
        <Input type="number" min="1" value={settings.defaultCopies} onChange={(e) => setSettings({ ...settings, defaultCopies: Number(e.target.value || 1) })} placeholder="Copias" />
      </div>
      <Button variant="primary" onClick={saveSettings} style={{ marginTop: 10 }}>Salvar configuracao</Button>
    </Card>

    <div className="grid grid-2">
      <Card><div className="section-title">Impressoras cadastradas</div><div className="list" style={{ marginTop: 10 }}>
        {printers.map((p) => <div className="state" key={p.id}><div className="inline" style={{ justifyContent: "space-between" }}><div><b>{p.name}</b><div className="muted">{p.connectionType} | {p.identifier} | {p.isDefault ? "Padrao" : ""}</div></div><Button onClick={() => togglePrinter(p)}>{p.active ? "Desativar" : "Ativar"}</Button></div></div>)}
        {!printers.length ? <div className="muted">Nenhuma impressora cadastrada.</div> : null}
      </div></Card>
      <Card><div className="section-title">Modelos</div><div className="list" style={{ marginTop: 10 }}>
        {templates.map((t) => <div className="state" key={t.id}><b>{t.name}</b><div className="muted">{t.widthMm} x {t.heightMm} mm</div></div>)}
        {!templates.length ? <div className="muted">Nenhum modelo cadastrado.</div> : null}
      </div></Card>
    </div>

    <Card><div className="section-title">Impressao</div><div className="muted" style={{ marginTop: 8 }}>A impressao usa a impressora padrao configurada no modulo. Integre o identificador ao driver local para envio automatico.</div><Button onClick={() => { if (!settings.printerId || !settings.templateId) return toast.error("Configure uma impressora e um modelo antes de imprimir"); window.print(); }} style={{ marginTop: 10 }}>Imprimir etiqueta de teste</Button></Card>
  </div>;
}
