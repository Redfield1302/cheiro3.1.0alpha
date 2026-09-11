import { useEffect, useState } from "react";
import PageState from "../components/PageState.jsx";
import { Card } from "../components/ui/Card.jsx";
import { EmptyState } from "../components/ui/EmptyState.jsx";
import { useToast } from "../components/ui/Toast.jsx";
import { listConversations, getConversation, listContacts, createContact, updateContact, deleteContact } from "../lib/api";
import { buildWhatsAppLink } from "../lib/contact";

const emptyContactForm = {
  name: "",
  phone: "",
  document: "",
  street: "",
  number: "",
  neighborhood: "",
  city: "",
  state: "",
  postalCode: "",
  reference: ""
};

function formatAddress(address) {
  if (!address) return "";
  return [
    address.street,
    address.number,
    address.neighborhood,
    address.city,
    address.state,
    address.postalCode,
    address.reference ? `ref: ${address.reference}` : ""
  ]
    .map((part) => String(part || "").replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join(", ");
}

export default function Conversations() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activeTab, setActiveTab] = useState("contacts");
  const [search, setSearch] = useState("");
  const [contactForm, setContactForm] = useState(emptyContactForm);
  const [editingContactId, setEditingContactId] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  async function refresh() {
    setErr("");
    setLoading(true);
    try {
      const [contactsData, conversationsData] = await Promise.all([
        listContacts(search ? { q: search } : {}),
        listConversations()
      ]);
      setContacts(Array.isArray(contactsData) ? contactsData : []);
      setItems(Array.isArray(conversationsData) ? conversationsData : []);
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function openConversation(id) {
    try {
      const data = await getConversation(id);
      setSelected(data);
      setMessages(data?.messages || []);
    } catch (e) {
      setErr(e.message);
    }
  }

  function updateForm(field, value) {
    setContactForm((current) => ({ ...current, [field]: value }));
  }

  function startCreate() {
    setEditingContactId("");
    setContactForm(emptyContactForm);
    setFormOpen(true);
  }

  function startEdit(contact) {
    const address = contact.addresses?.[0] || {};
    setEditingContactId(contact.id);
    setContactForm({
      name: contact.name || "",
      phone: contact.phone || "",
      document: contact.document || "",
      street: address.street || "",
      number: address.number || "",
      neighborhood: address.neighborhood || "",
      city: address.city || "",
      state: address.state || "",
      postalCode: address.postalCode || "",
      reference: address.reference || ""
    });
    setFormOpen(true);
  }

  function cancelForm() {
    setEditingContactId("");
    setContactForm(emptyContactForm);
    setFormOpen(false);
  }

  async function saveContact() {
    setErr("");
    setSaving(true);
    try {
      const payload = {
        name: contactForm.name,
        phone: contactForm.phone,
        document: contactForm.document,
        address: {
          street: contactForm.street,
          number: contactForm.number,
          neighborhood: contactForm.neighborhood,
          city: contactForm.city,
          state: contactForm.state,
          postalCode: contactForm.postalCode,
          reference: contactForm.reference
        }
      };

      if (editingContactId) {
        await updateContact(editingContactId, payload);
        toast.success("Contato atualizado");
      } else {
        await createContact(payload);
        toast.success("Contato criado");
      }

      cancelForm();
      await refresh();
    } catch (e) {
      setErr(e.message);
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function removeContact(contact) {
    if (!window.confirm(`Excluir contato ${contact.name}?`)) return;

    setErr("");
    try {
      await deleteContact(contact.id);
      toast.success("Contato excluido");
      await refresh();
    } catch (e) {
      setErr(e.message);
      toast.error(e.message);
    }
  }

  useEffect(()=>{ refresh(); },[]);

  return (
    <div className="grid">
      <PageState loading={loading} error={err} />

      <Card>
        <div className="inline contacts-head">
          <div className="section-title">Clientes/fornecedores</div>
          <div className="inline contacts-tabs">
            <button className={`btn ${activeTab === "contacts" ? "btn-primary" : ""}`} onClick={() => setActiveTab("contacts")}>Contatos</button>
            <button className={`btn ${activeTab === "conversations" ? "btn-primary" : ""}`} onClick={() => setActiveTab("conversations")}>Conversas</button>
          </div>
        </div>
      </Card>

      {activeTab === "contacts" ? (
        <Card>
          <div className="grid contacts-shell">
            <div className="inline contacts-toolbar">
              <input
                className="input"
                placeholder="Buscar por nome, telefone ou endereco"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") refresh();
                }}
              />
              <button className="btn" onClick={refresh}>Buscar</button>
              <button className="btn btn-primary" onClick={startCreate}>Novo contato</button>
            </div>

            {formOpen ? (
              <div className="state contact-form">
                <div className="inline contacts-head">
                  <b>{editingContactId ? "Editar contato" : "Novo contato"}</b>
                  <button className="btn btn-ghost" onClick={cancelForm} disabled={saving}>Cancelar</button>
                </div>
                <div className="contact-form-grid">
                  <label className="pdv-field">
                    <span>Nome</span>
                    <input className="input" value={contactForm.name} onChange={(e) => updateForm("name", e.target.value)} />
                  </label>
                  <label className="pdv-field">
                    <span>WhatsApp</span>
                    <input className="input" value={contactForm.phone} onChange={(e) => updateForm("phone", e.target.value)} placeholder="(00) 00000-0000" />
                  </label>
                  <label className="pdv-field">
                    <span>Documento</span>
                    <input className="input" value={contactForm.document} onChange={(e) => updateForm("document", e.target.value)} />
                  </label>
                  <label className="pdv-field contact-form-wide">
                    <span>Endereco</span>
                    <input className="input" value={contactForm.street} onChange={(e) => updateForm("street", e.target.value)} placeholder="Rua, numero e complemento" />
                  </label>
                  <label className="pdv-field">
                    <span>Numero</span>
                    <input className="input" value={contactForm.number} onChange={(e) => updateForm("number", e.target.value)} />
                  </label>
                  <label className="pdv-field">
                    <span>Bairro</span>
                    <input className="input" value={contactForm.neighborhood} onChange={(e) => updateForm("neighborhood", e.target.value)} />
                  </label>
                  <label className="pdv-field">
                    <span>Cidade</span>
                    <input className="input" value={contactForm.city} onChange={(e) => updateForm("city", e.target.value)} />
                  </label>
                  <label className="pdv-field">
                    <span>UF</span>
                    <input className="input" value={contactForm.state} onChange={(e) => updateForm("state", e.target.value)} maxLength={2} />
                  </label>
                  <label className="pdv-field">
                    <span>CEP</span>
                    <input className="input" value={contactForm.postalCode} onChange={(e) => updateForm("postalCode", e.target.value)} />
                  </label>
                  <label className="pdv-field contact-form-wide">
                    <span>Referencia</span>
                    <input className="input" value={contactForm.reference} onChange={(e) => updateForm("reference", e.target.value)} />
                  </label>
                </div>
                <div className="inline contact-form-actions">
                  <button className="btn btn-primary" onClick={saveContact} disabled={saving}>{saving ? "Salvando..." : "Salvar contato"}</button>
                  <button className="btn" onClick={cancelForm} disabled={saving}>Cancelar</button>
                </div>
              </div>
            ) : null}

            <div className="table-wrap">
              <table className="table contacts-table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Endereco</th>
                    <th>WhatsApp</th>
                    <th>Atualizado</th>
                    <th>Acoes</th>
                  </tr>
                </thead>
                <tbody>
                  {contacts.map((contact) => {
                    const address = formatAddress(contact.addresses?.[0]);
                    const whatsappLink = buildWhatsAppLink(contact.phone);
                    return (
                      <tr key={contact.id}>
                        <td><b>{contact.name}</b></td>
                        <td>{address || "-"}</td>
                        <td>
                          {whatsappLink ? (
                            <a className="btn" href={whatsappLink} target="_blank" rel="noreferrer">{contact.phone}</a>
                          ) : "-"}
                        </td>
                        <td>{new Date(contact.updatedAt || contact.createdAt).toLocaleString()}</td>
                        <td>
                          <div className="inline contacts-actions">
                            <button className="btn" onClick={() => startEdit(contact)}>Editar</button>
                            <button className="btn btn-ghost" onClick={() => removeContact(contact)}>Excluir</button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="table-cards">
              {contacts.map((contact) => {
                const address = formatAddress(contact.addresses?.[0]);
                const whatsappLink = buildWhatsAppLink(contact.phone);
                return (
                  <div key={contact.id} className="state contact-card">
                    <div className="inline" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
                      <b>{contact.name}</b>
                      {whatsappLink ? <a className="btn" href={whatsappLink} target="_blank" rel="noreferrer">WhatsApp</a> : null}
                    </div>
                    <div className="muted">{contact.phone || "Sem WhatsApp"}</div>
                    <div>{address || "Endereco nao informado"}</div>
                    <div className="inline contacts-actions">
                      <button className="btn" onClick={() => startEdit(contact)}>Editar</button>
                      <button className="btn btn-ghost" onClick={() => removeContact(contact)}>Excluir</button>
                    </div>
                  </div>
                );
              })}
            </div>

            {contacts.length === 0 ? (
              <EmptyState title="Nenhum contato encontrado" description="Clientes aparecem aqui quando pedidos ou conversas criarem cadastro." />
            ) : null}
          </div>
        </Card>
      ) : (
        <div className="grid grid-2 conversations-grid">
            <Card>
              <div className="section-title">Conversas</div>
              <div className="list" style={{ marginTop: 10 }}>
                {items.length === 0 ? (
                  <EmptyState title="Inbox vazio" description="Sem conversas no momento." />
                ) : items.map(c => (
                  <Card key={c.id} style={{ padding: 10 }}>
                    <div className="inline" style={{ justifyContent: "space-between" }}>
                      <b>{c.customer?.name || c.customerId || c.id}</b>
                      <button className="btn" onClick={()=>openConversation(c.id)}>Abrir</button>
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>Atualizado: {new Date(c.updatedAt || c.createdAt).toLocaleString()}</div>
                  </Card>
                ))}
              </div>
            </Card>

            <Card>
              <div className="section-title">Mensagens</div>
              {selected ? (
                <div className="list" style={{ marginTop: 10 }}>
                  {messages.length === 0 ? (
                    <EmptyState title="Sem mensagens" />
                  ) : messages.map(m => (
                    <div key={m.id} className="state">{m.sender}: {m.content}</div>
                  ))}
                </div>
              ) : (
                <EmptyState title="Selecione uma conversa" description="Clique em uma conversa para ver mensagens." />
              )}
            </Card>
          </div>
      )}
    </div>
  );
}
