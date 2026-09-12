import brandLogo from "../assets/logo.png";

const modules = [
  ["PDV rapido", "Venda no balcao, mesa, comanda e delivery com carrinho, taxas, descontos e fechamento direto."],
  ["Cozinha em tempo real", "Pedidos organizados por status para reduzir atraso, retrabalho e confusao na producao."],
  ["Cardapio digital", "Cliente compra pelo link publico e o pedido entra conectado ao ERP, sem redigitar informacao."],
  ["Caixa e dashboard", "Abertura, fechamento, movimentos e indicadores de venda, CMV, margem e ticket medio."],
  ["Estoque e ficha tecnica", "Controle produtos, categorias, disponibilidade, custo e baixa automatica quando o pedido avanca."],
  ["WhatsApp integrado", "Atendimento, notificacoes de status e conversas conectadas ao fluxo operacional."]
];

const advantages = [
  "Menos pedidos perdidos entre WhatsApp, balcão, cozinha e entrega.",
  "Operacao padronizada para equipe trabalhar do mesmo jeito todos os dias.",
  "Visao clara de vendas, custos e margem para decidir com dados.",
  "Pronto para pizzarias, restaurantes, hamburguerias, acaiterias e delivery local."
];

const flow = [
  "Cliente pede no cardapio ou atendente lanca no PDV",
  "Pedido entra no ERP e segue para a cozinha",
  "Caixa, entrega, estoque e cliente ficam atualizados"
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <header className="landing-nav">
        <a className="landing-brand" href="/landing" aria-label="Cheiro Gestor">
          <img src={brandLogo} alt="" />
          <span>Cheiro Gestor</span>
        </a>
        <nav className="landing-nav-links" aria-label="Navegacao principal">
          <a href="#modulos">Modulos</a>
          <a href="#vantagens">Vantagens</a>
          <a href="#contato">Comecar</a>
        </nav>
        <a className="landing-login" href="/login">Entrar</a>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-overlay" />
        <div className="landing-hero-content">
          <p className="landing-kicker">ERP, PDV e cardapio digital para food service</p>
          <h1>Cheiro Gestor</h1>
          <p className="landing-hero-copy">
            O software que conecta venda, cozinha, caixa, estoque, entregas e WhatsApp em uma operacao unica para
            restaurantes e pizzarias venderem mais com menos perda de tempo.
          </p>
          <div className="landing-hero-actions">
            <a className="landing-primary" href="/register">Criar conta</a>
            <a className="landing-secondary" href="/login">Acessar sistema</a>
          </div>
        </div>
        <div className="landing-product-preview" aria-label="Previa do Cheiro Gestor">
          <div className="preview-topbar">
            <span />
            <span />
            <span />
          </div>
          <div className="preview-shell">
            <aside className="preview-rail">
              <strong>PDV</strong>
              <span>Caixa</span>
              <span>Cozinha</span>
              <span>Pedidos</span>
            </aside>
            <section className="preview-panel">
              <div className="preview-stat-row">
                <div><small>Vendas hoje</small><strong>R$ 4.820</strong></div>
                <div><small>Pedidos</small><strong>86</strong></div>
                <div><small>Margem</small><strong>42%</strong></div>
              </div>
              <div className="preview-board">
                <div>
                  <small>Novo pedido</small>
                  <strong>Pizza grande + refrigerante</strong>
                  <span>Cardapio digital</span>
                </div>
                <div>
                  <small>Em preparo</small>
                  <strong>Comanda 018</strong>
                  <span>Cozinha</span>
                </div>
                <div>
                  <small>Pronto</small>
                  <strong>Entrega bairro Centro</strong>
                  <span>Entregador</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </section>

      <section className="landing-strip" aria-label="Resumo de valor">
        <div><strong>Multiempresa</strong><span>Ambientes separados por tenant.</span></div>
        <div><strong>Fluxo completo</strong><span>Da venda ao estoque em uma tela conectada.</span></div>
        <div><strong>Pronto para delivery</strong><span>Cardapio, WhatsApp, cozinha e entregas integrados.</span></div>
      </section>

      <section className="landing-section" id="modulos">
        <div className="landing-section-head">
          <p className="landing-kicker">O que ja trabalhamos no produto</p>
          <h2>Uma plataforma para operar o restaurante inteiro</h2>
          <p>
            Em vez de separar pedido, producao, caixa e atendimento em ferramentas soltas, o Cheiro Gestor amarra
            tudo no mesmo fluxo operacional.
          </p>
        </div>
        <div className="landing-module-grid">
          {modules.map(([title, description]) => (
            <article className="landing-module-card" key={title}>
              <span className="landing-module-mark">{title.slice(0, 2).toUpperCase()}</span>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-band" id="vantagens">
        <div className="landing-band-copy">
          <p className="landing-kicker">Vantagem competitiva</p>
          <h2>Venda no ritmo do atendimento, com controle de gestao por tras.</h2>
          <p>
            O cliente enxerga praticidade. A equipe enxerga uma fila clara de trabalho. O gestor enxerga numeros,
            custos e gargalos para melhorar a operacao.
          </p>
        </div>
        <div className="landing-advantages">
          {advantages.map((item) => (
            <div className="landing-check" key={item}>
              <span aria-hidden="true">OK</span>
              <p>{item}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-section landing-flow-section">
        <div className="landing-section-head">
          <p className="landing-kicker">Como se liga ao seu software</p>
          <h2>O pedido nasce em qualquer canal e continua dentro do Cheiro Gestor</h2>
        </div>
        <div className="landing-flow">
          {flow.map((step, index) => (
            <div className="landing-flow-step" key={step}>
              <strong>{String(index + 1).padStart(2, "0")}</strong>
              <p>{step}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="landing-cta" id="contato">
        <div>
          <p className="landing-kicker">Esboco pronto para evoluir</p>
          <h2>Transforme sua operacao em uma maquina de venda organizada.</h2>
          <p>
            Esta pagina ja destaca o valor central do produto. Na proxima rodada podemos ajustar promessa,
            depoimentos, planos, demonstracao em video e identidade comercial.
          </p>
        </div>
        <div className="landing-cta-actions">
          <a className="landing-primary" href="/register">Quero testar o Cheiro Gestor</a>
          <a className="landing-secondary" href="/login">Ja tenho acesso</a>
        </div>
      </section>
    </main>
  );
}
