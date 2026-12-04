import { useEffect, useState } from 'react';
import { Gauge, MessagesSquare, Package, Plug, ReceiptText, RefreshCcw, SlidersHorizontal, type LucideIcon } from 'lucide-react';
import { conversations, orders } from './data';
import { Hoje } from './views/Hoje';
import { Conversas } from './views/Conversas';
import { Pedidos } from './views/Pedidos';
import { Catalogo, FollowUpView, Integracoes, Regras } from './views/Outros';

export type ViewId = 'hoje' | 'conversas' | 'pedidos' | 'followup' | 'catalogo' | 'regras' | 'integracoes';

const NAV: { id: ViewId; label: string; icon: LucideIcon; title: string; sub: string; count?: number }[] = [
  { id: 'hoje', label: 'Hoje', icon: Gauge, title: 'Hoje, quinta, 3 de dezembro', sub: 'O que precisa de você agora e como o atendimento está andando.' },
  { id: 'conversas', label: 'Conversas', icon: MessagesSquare, title: 'Conversas', sub: 'Os 3 números, Instagram, Facebook e site na mesma caixa.', count: conversations.filter((c) => c.owner === 'aguardando').length },
  { id: 'pedidos', label: 'Pedidos', icon: ReceiptText, title: 'Pedidos e pagamentos', sub: 'Do Pix gerado no site até a entrega.', count: orders.filter((o) => o.pix === 'Aguardando pagamento').length },
  { id: 'followup', label: 'Follow-up', icon: RefreshCcw, title: 'Follow-up', sub: 'Retornos automáticos de recuperação e de pós-venda.' },
  { id: 'catalogo', label: 'Catálogo', icon: Package, title: 'Catálogo', sub: 'Produtos, capacidade, compatibilidade, preço e prazo.' },
  { id: 'regras', label: 'Regras da IA', icon: SlidersHorizontal, title: 'Regras da IA', sub: 'O que o atendente responde sozinho e quando passa para uma pessoa.' },
  { id: 'integracoes', label: 'Integrações', icon: Plug, title: 'Integrações', sub: 'WhatsApp, Meta, PicPay, SuperFrete e site.' },
];

const PALETTES = ['pintura', 'ranger', 'sinal'] as const;
type Palette = (typeof PALETTES)[number];
const isView = (v: string): v is ViewId => NAV.some((n) => n.id === v);
const isPalette = (v: string | null): v is Palette => PALETTES.some((p) => p === v);

export function App() {
  const [view, setView] = useState<ViewId>(() => { const h = location.hash.slice(1); return isView(h) ? h : 'hoje'; });
  const [palette, setPalette] = useState<Palette>(() => { const p = new URLSearchParams(location.search).get('paleta'); return isPalette(p) ? p : 'pintura'; });

  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (isView(h)) setView(h); };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset['paleta'] = palette;
    const url = new URL(location.href);
    if (palette === 'pintura') url.searchParams.delete('paleta'); else url.searchParams.set('paleta', palette);
    history.replaceState(null, '', url);
  }, [palette]);

  const go = (v: ViewId) => { location.hash = v; setView(v); };
  const current = NAV.find((n) => n.id === view) ?? NAV[0]!;

  return (
    <div className="shell">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <aside className="side">
        <div className="brand" aria-label="Artmetal Engates">
          <span className="brand-name">Artmetal</span>
          <span className="brand-sub">engates · painel</span>
        </div>
        <nav aria-label="Seções do painel">
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} aria-current={n.id === view ? 'page' : undefined} onClick={() => setView(n.id)}>
                  <n.icon size={20} aria-hidden="true" />
                  <span>{n.label}</span>
                  {n.count ? <span className="count" aria-label={`${n.count} pendentes`}>{n.count}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="side-foot">
          <span className="side-note">Paleta</span>
          <div className="palettes" role="group" aria-label="Escolher paleta">
            {PALETTES.map((p) => (
              <button key={p} type="button" aria-pressed={p === palette} onClick={() => setPalette(p)}>{p}</button>
            ))}
          </div>
        </div>
      </aside>

      <main id="conteudo" className="main">
        <header className="top">
          <div>
            <h1>{current.title}</h1>
            <p className="muted">{current.sub}</p>
          </div>
          <span className="tag tag-mute">Dados de exemplo</span>
        </header>
        {view === 'hoje' ? <Hoje go={go} /> : null}
        {view === 'conversas' ? <Conversas /> : null}
        {view === 'pedidos' ? <Pedidos /> : null}
        {view === 'followup' ? <FollowUpView /> : null}
        {view === 'catalogo' ? <Catalogo /> : null}
        {view === 'regras' ? <Regras /> : null}
        {view === 'integracoes' ? <Integracoes /> : null}
      </main>
    </div>
  );
}
