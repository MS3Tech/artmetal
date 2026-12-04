import { useState } from 'react';
import { Check, Copy, Truck } from 'lucide-react';
import { brl, ORDER_STEPS, orders, type Order } from '../data';
import { Card, Pins } from '../ui';

const PIX_CLASS: Record<Order['pix'], string> = { 'Pago': 'tag tag-ok', 'Aguardando pagamento': 'tag tag-warn', 'Vencido': 'tag tag-mute' };

/* Desenho de exemplo com cara de QR: não é um código válido. */
function FakeQr({ seed }: { seed: string }) {
  const n = 21;
  let s = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) { s = (s * 1664525 + 1013904223) >>> 0; cells.push(s % 100 < 46); }
  const eye = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const eyeOn = (x: number, y: number) => {
    const lx = x >= n - 7 ? x - (n - 7) : x;
    const ly = y >= n - 7 ? y - (n - 7) : y;
    return lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx > 1 && lx < 5 && ly > 1 && ly < 5);
  };
  return (
    <svg className="qr" viewBox={`0 0 ${n} ${n}`} role="img" aria-label="Exemplo de QR code do Pix">
      {cells.map((on, i) => {
        const x = i % n;
        const y = Math.floor(i / n);
        const fill = eye(x, y) ? eyeOn(x, y) : on;
        return fill ? <rect key={i} x={x} y={y} width="1" height="1" /> : null;
      })}
    </svg>
  );
}

export function Pedidos() {
  const [openId, setOpenId] = useState(orders[0]?.id ?? '');
  const [copied, setCopied] = useState(false);
  const open = orders.find((o) => o.id === openId) ?? orders[0];
  const paid = orders.filter((o) => o.pix === 'Pago');

  return (
    <div className="stack">
      <div className="kpis kpis-bar">
        <div><strong>{brl(paid.reduce((a, o) => a + o.total, 0))}</strong><span className="muted">pagos por Pix nos pedidos da lista</span></div>
        <div><strong>{orders.filter((o) => o.step === 2).length}</strong><span className="muted">em fabricação</span></div>
        <div><strong>{orders.filter((o) => o.source !== 'Vendedor').length} de {orders.length}</strong><span className="muted">sem passar por vendedor</span></div>
      </div>

      <div className="split split-wide">
        <Card title="Pedidos" hint="Pagamento pelo PicPay, frete pela SuperFrete, prazo contado em dias úteis.">
          <div className="table-wrap" role="region" aria-label="Tabela de pedidos" tabIndex={0}>
            <table>
              <thead>
                <tr><th>Pedido</th><th>Cliente</th><th className="col-3">Produto</th><th className="num">Total</th><th>Pix</th><th className="col-2">Fabricação</th><th className="col-2">Entrega</th></tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} aria-selected={o.id === open?.id}>
                    <td><button type="button" className="link" onClick={() => { setOpenId(o.id); setCopied(false); }}>{o.id}</button></td>
                    <td><strong>{o.customer}</strong><span className="sub muted">{o.city}</span></td>
                    <td className="col-3">{o.product}</td>
                    <td className="num">{brl(o.total)}</td>
                    <td><span className={PIX_CLASS[o.pix]}>{o.pix}</span><span className="sub muted">{o.pixNote}</span></td>
                    <td className="col-2">
                      {o.step >= 2 ? (
                        <>
                          <span className="meter"><span style={{ inlineSize: `${(o.buildDay / o.buildTotal) * 100}%` }} /></span>
                          <span className="sub muted">dia {o.buildDay} de {o.buildTotal} úteis</span>
                        </>
                      ) : <span className="muted">Começa com o pagamento</span>}
                    </td>
                    <td className="col-2">{o.eta}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {open ? (
          <Card title={`Pedido ${open.id}`} hint={`${open.customer} · origem: ${open.source}`} className="order">
            <Pins stage={open.step + 1} total={ORDER_STEPS.length} label={`${ORDER_STEPS[open.step]}, passo ${open.step + 1} de ${ORDER_STEPS.length}`} />
            <ol className="steps">
              {ORDER_STEPS.map((s, i) => (
                <li key={s} className={i < open.step ? 'done' : i === open.step ? 'now' : ''}>
                  {i < open.step ? <Check size={16} aria-hidden="true" /> : <span className="pin-dot" aria-hidden="true" />}{s}
                </li>
              ))}
            </ol>
            <dl className="facts">
              <div><dt>Produto</dt><dd>{open.product}</dd></div>
              <div><dt>Frete</dt><dd><Truck size={16} aria-hidden="true" /> {open.carrier} · {brl(open.freight)}</dd></div>
              <div><dt>Total</dt><dd>{brl(open.total)}</dd></div>
              <div><dt>Prazo</dt><dd>{open.buildTotal} dias úteis de fabricação mais o transporte</dd></div>
            </dl>
            {open.pix !== 'Pago' ? (
              <div className="pix">
                <FakeQr seed={open.id} />
                <div>
                  <strong>{open.pix === 'Vencido' ? 'Código vencido' : 'Pix copia e cola'}</strong>
                  <p className="muted">{open.pix === 'Vencido' ? 'A IA oferece um código novo no próximo retorno.' : `Gerado pelo PicPay no site, ${open.pixNote}.`}</p>
                  <code>00020126580014br.gov.bcb.pix…{open.id}6304A1F2</code>
                  <button type="button" className="btn btn-quiet" onClick={() => setCopied(true)}>
                    {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? 'Código copiado' : open.pix === 'Vencido' ? 'Gerar código novo' : 'Copiar código'}
                  </button>
                </div>
              </div>
            ) : null}
          </Card>
        ) : null}
      </div>
    </div>
  );
}
