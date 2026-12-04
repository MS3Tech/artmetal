import { Clock, Hand, QrCode, RefreshCcw } from 'lucide-react';
import { channels, conversations, funnel, hourly, orders, recovery, afterSale } from '../data';
import { Card, OwnerTag, Pins } from '../ui';
import type { ViewId } from '../App';

export function Hoje({ go }: { go: (v: ViewId) => void }) {
  const waiting = conversations.filter((c) => c.owner === 'aguardando');
  const pixOpen = orders.filter((o) => o.pix === 'Aguardando pagamento').length;
  const due = [...recovery, ...afterSale].filter((f) => f.when.startsWith('hoje')).length;
  const total = hourly.reduce((a, b) => a + b, 0);
  const offHours = hourly.slice(0, 8).reduce((a, b) => a + b, 0);
  const maxH = Math.max(...hourly);
  const first = funnel[0]?.value ?? 1;
  const maxC = Math.max(...channels.map((c) => c.value));

  return (
    <div className="stack">
      <div className="now-grid">
        <button type="button" className="ncard ncard-human" onClick={() => go('conversas')}>
          <span className="ncard-label"><Hand size={16} aria-hidden="true" />Aguardando vendedor</span>
          <strong>{waiting.length}</strong>
          <span className="muted">A mais antiga espera há {waiting[1]?.wait ?? waiting[0]?.wait}</span>
        </button>
        <button type="button" className="ncard" onClick={() => go('pedidos')}>
          <span className="ncard-label"><QrCode size={16} aria-hidden="true" />Pix aguardando pagamento</span>
          <strong>{pixOpen}</strong>
          <span className="muted">Pedido 1048 vence às 15:40</span>
        </button>
        <button type="button" className="ncard" onClick={() => go('followup')}>
          <span className="ncard-label"><RefreshCcw size={16} aria-hidden="true" />Retornos programados para hoje</span>
          <strong>{due}</strong>
          <span className="muted">3 de recuperação, 2 de pós-venda</span>
        </button>
      </div>

      <div className="split">
        <Card title="Contatos de hoje" hint="Por hora, até as 14h. A equipe atende das 8h às 18h.">
          <div className="kpis">
            <div><strong>{total}</strong><span className="muted">contatos</span></div>
            <div><strong>{offHours}</strong><span className="muted">fora do horário, respondidos pela IA</span></div>
            <div><strong>9 s</strong><span className="muted">até a primeira resposta</span></div>
            <div><strong>2</strong><span className="muted">vendas pagas</span></div>
          </div>
          <ol className="hours" aria-label="Contatos por hora">
            {hourly.map((n, h) => (
              <li key={h} className={h < 8 ? 'off' : ''}>
                <span className="bar" style={{ blockSize: `${(n / maxH) * 100}%` }} title={`${h}h: ${n} contatos`} />
                <span className="hour">{h % 2 === 0 ? `${h}h` : ''}</span>
              </li>
            ))}
          </ol>
          <p className="legend"><span className="sw sw-accent" />Horário da equipe<span className="sw sw-off" />Fora do horário</p>
        </Card>

        <Card title="Funil dos últimos 7 dias" hint="1 venda a cada 15,8 contatos. Antes da IA: 1 a cada 20.">
          <ul className="funnel">
            {funnel.map((f, i) => (
              <li key={f.label}>
                <span className="f-label">{f.label}</span>
                <span className="f-track"><span className={i === funnel.length - 1 ? 'f-bar f-ok' : 'f-bar'} style={{ inlineSize: `${(f.value / first) * 100}%` }} /></span>
                <span className="f-value">{f.value}</span>
                <span className="f-pct muted">{Math.round((f.value / first) * 100)}%</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="split">
        <Card title="Precisam de uma pessoa agora" hint="A IA parou nessas conversas e deixou o resumo pronto." action={<button type="button" className="btn btn-quiet" onClick={() => go('conversas')}>Abrir conversas</button>}>
          <ul className="rows">
            {conversations.filter((c) => c.owner !== 'ia').map((c) => (
              <li key={c.id} className="row">
                <div className="row-main">
                  <strong>{c.name}</strong>
                  <span className="muted">{c.handoff}</span>
                </div>
                <Pins stage={c.stage} />
                <OwnerTag owner={c.owner} seller={c.seller} />
                <span className="row-time muted"><Clock size={16} aria-hidden="true" />{c.wait ?? c.last}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="De onde vieram" hint="Contatos dos últimos 7 dias por canal.">
          <ul className="funnel channels">
            {channels.map((c) => (
              <li key={c.label}>
                <span className="f-label">{c.label}</span>
                <span className="f-track"><span className="f-bar f-ink" style={{ inlineSize: `${(c.value / maxC) * 100}%` }} /></span>
                <span className="f-value">{c.value}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
