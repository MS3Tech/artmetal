import { useState } from 'react';
import { AtSign, Globe, MessageCircle, QrCode, Star, Truck } from 'lucide-react';
import { afterSale, brl, products, recovery, type FollowUp } from '../data';
import { Card, HitchArt, Switch } from '../ui';

function Queue({ items }: { items: FollowUp[] }) {
  const [paused, setPaused] = useState<string[]>([]);
  return (
    <ul className="queue">
      {items.map((f) => {
        const off = paused.includes(f.id);
        return (
          <li key={f.id} className={off ? 'is-off' : ''}>
            <div className="q-head">
              <div><strong>{f.name}</strong><span className="sub muted">{f.context}</span></div>
              <span className="q-when">{off ? 'Pausado' : f.when}</span>
            </div>
            <p className="q-msg">{f.preview}</p>
            <div className="q-foot">
              <span className="muted">{f.touch} · {f.channel} · {f.reason}</span>
              <button type="button" className="btn btn-quiet" onClick={() => setPaused((p) => (off ? p.filter((x) => x !== f.id) : [...p, f.id]))}>
                {off ? 'Retomar envio' : 'Pausar envio'}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function FollowUpView() {
  return (
    <div className="stack">
      <div className="kpis kpis-bar">
        <div><strong>9 de 64</strong><span className="muted">interessados recuperados em 30 dias</span></div>
        <div><strong>{brl(22410)}</strong><span className="muted">em vendas que voltaram pelo retorno</span></div>
        <div><strong>4,8</strong><span className="muted">nota média em 17 avaliações</span></div>
      </div>
      <div className="split">
        <Card title="Recuperação" hint="Quem demonstrou interesse e não comprou.">
          <Queue items={recovery} />
        </Card>
        <Card title="Pós-venda" hint="Depois da entrega: chegou bem, instalação e avaliação.">
          <Queue items={afterSale} />
        </Card>
      </div>
      <Card title="Cadência" hint="A sequência para se o cliente responder, comprar ou pedir para não receber.">
        <ol className="cadence">
          <li><strong>24 horas</strong><span>1º retorno com a dúvida que ficou aberta</span></li>
          <li><strong>3 dias</strong><span>2º retorno com vídeo da instalação ou prazo novo</span></li>
          <li><strong>7 dias</strong><span>3º e último retorno</span></li>
          <li><strong>2 dias após a entrega</strong><span>Pergunta se chegou bem</span></li>
          <li><strong>7 dias após a entrega</strong><span>Pedido de avaliação e foto</span></li>
        </ol>
      </Card>
    </div>
  );
}

export function Catalogo() {
  const [active, setActive] = useState<Record<string, boolean>>(Object.fromEntries(products.map((p) => [p.id, p.active])));
  return (
    <div className="stack">
      <p className="lead muted">É desta lista que a IA e o site tiram preço, compatibilidade e prazo. Produto desligado não é oferecido.</p>
      <ul className="catalog">
        {products.map((p) => (
          <li key={p.id} className={active[p.id] ? 'product' : 'product is-off'}>
            <div className="product-art"><HitchArt holes={p.holes} finish={p.finish} /><span className="cap">{p.capacity}</span></div>
            <div className="product-body">
              <div className="product-top">
                <h2>{p.name}</h2>
                <Switch checked={active[p.id] ?? false} onChange={(v) => setActive((a) => ({ ...a, [p.id]: v }))} label={`Oferecer ${p.name}`} />
              </div>
              <p className="price">{brl(p.price)}<span className="muted"> no Pix</span></p>
              <dl className="facts facts-tight">
                <div><dt>Tipo</dt><dd>{p.kind}</dd></div>
                <div><dt>Serve em</dt><dd>{p.fits}</dd></div>
                <div><dt>Fabricação</dt><dd>{p.lead}</dd></div>
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

const HANDOFF = [
  { id: 'pix', title: 'Desconto no Pix', text: 'A IA informa o preço de tabela e chama o vendedor.' },
  { id: 'frete', title: 'Desconto no frete', text: 'A IA informa a cotação da SuperFrete e chama o vendedor.' },
  { id: 'especial', title: 'Modelo especial', text: 'Caminhonete fora da tabela ou com para-choque alterado pede orientação técnica.' },
  { id: 'fora', title: 'Fora das regras cadastradas', text: 'Qualquer dúvida que a IA não encontra nas regras abaixo.' },
  { id: 'pedido', title: 'Cliente pede uma pessoa', text: 'Se o cliente pedir para falar com alguém, a IA passa na hora.' },
];

export function Regras() {
  const [on, setOn] = useState<Record<string, boolean>>(Object.fromEntries(HANDOFF.map((h) => [h.id, true])));
  return (
    <div className="split">
      <Card title="Quando chamar um vendedor" hint="Nesses casos a IA para de responder e entrega o resumo.">
        <ul className="rules">
          {HANDOFF.map((h) => (
            <li key={h.id}>
              <div><strong>{h.title}</strong><p className="muted">{h.text}</p></div>
              <Switch checked={on[h.id] ?? false} onChange={(v) => setOn((s) => ({ ...s, [h.id]: v }))} label={h.title} />
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Regras comerciais" hint="O que a IA pode afirmar sem consultar ninguém.">
        <dl className="facts">
          <div><dt>Atendimento</dt><dd>24 horas, todos os dias. Primeira resposta em menos de 1 minuto.</dd></div>
          <div><dt>Pagamento</dt><dd>Pix pelo site ou link do PicPay.</dd></div>
          <div><dt>Frete</dt><dd>Cotação da SuperFrete pelo CEP do cliente.</dd></div>
          <div><dt>Prazo</dt><dd>10 dias úteis com peça usinada, 15 dias úteis do zero, mais o transporte.</dd></div>
          <div><dt>Capacidades</dt><dd>3 toneladas e 5 toneladas.</dd></div>
          <div><dt>Diferencial</dt><dd>Estrutura maciça. Não é tubo oco.</dd></div>
          <div><dt>Apresentação</dt><dd>A IA se identifica como assistente da Artmetal na primeira mensagem.</dd></div>
        </dl>
      </Card>
    </div>
  );
}

const INTEGRATIONS = [
  { icon: MessageCircle, name: 'WhatsApp Business', use: '3 números na mesma caixa, com modelos de mensagem para retorno', state: 'A validar', note: 'Confirmar migração dos números para a API oficial' },
  { icon: AtSign, name: 'Instagram e Facebook', use: 'Mensagens diretas e comentários de anúncio', state: 'A validar', note: 'Depende da revisão do aplicativo pela Meta' },
  { icon: QrCode, name: 'PicPay', use: 'Pix gerado no site com confirmação automática', state: 'A validar', note: 'Confirmar o produto da API para conta PJ' },
  { icon: Truck, name: 'SuperFrete', use: 'Cotação por CEP, etiqueta e rastreio', state: 'A validar', note: 'Falta peso e dimensão de cada produto' },
  { icon: Globe, name: 'Site', use: 'Catálogo, pagamento e acompanhamento do pedido', state: 'Fase 3', note: 'Entra depois do atendente validado' },
  { icon: Star, name: 'Avaliações', use: 'Notas e fotos do pós-venda publicadas no site', state: 'Fase 4', note: 'Com autorização do cliente' },
];

export function Integracoes() {
  return (
    <Card title="Integrações" hint="Nenhuma foi conectada ainda. Este é o estado da validação técnica.">
      <ul className="rules integrations">
        {INTEGRATIONS.map((i) => (
          <li key={i.name}>
            <i.icon size={20} aria-hidden="true" />
            <div><strong>{i.name}</strong><p className="muted">{i.use}</p></div>
            <div className="i-state"><span className={i.state === 'A validar' ? 'tag tag-warn' : 'tag tag-mute'}>{i.state}</span><span className="sub muted">{i.note}</span></div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
