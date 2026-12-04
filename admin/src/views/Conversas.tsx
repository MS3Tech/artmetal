import { useState, type FormEvent } from 'react';
import { Bot, Send, UserRound } from 'lucide-react';
import { conversations as seed, STAGES, type Conversation, type Owner } from '../data';
import { OwnerTag, Pins, Segmented } from '../ui';

const FILTERS = ['Todas', 'Aguardando vendedor', 'Com a IA'] as const;
type Filter = (typeof FILTERS)[number];

const matches = (f: Filter, o: Owner) => f === 'Todas' || (f === 'Com a IA' ? o === 'ia' : o !== 'ia');

export function Conversas() {
  const [list, setList] = useState<Conversation[]>(seed);
  const [filter, setFilter] = useState<Filter>('Todas');
  const [openId, setOpenId] = useState(seed[0]?.id ?? '');
  const [draft, setDraft] = useState('');
  const shown = list.filter((c) => matches(filter, c.owner));
  const open = list.find((c) => c.id === openId) ?? shown[0];

  const patch = (id: string, fn: (c: Conversation) => Conversation) => setList((l) => l.map((c) => (c.id === id ? fn(c) : c)));

  function take(c: Conversation) {
    patch(c.id, (x) => ({ ...x, owner: 'vendedor', seller: 'Você', messages: [...x.messages, { from: 'sistema', text: 'Você assumiu a conversa. A IA parou de responder aqui.', time: 'agora' }] }));
  }
  function giveBack(c: Conversation) {
    patch(c.id, (x) => ({ ...x, owner: 'ia', messages: [...x.messages, { from: 'sistema', text: 'Conversa devolvida para a IA', time: 'agora' }] }));
  }
  function send(e: FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!open || !text) return;
    patch(open.id, (x) => ({ ...x, messages: [...x.messages, { from: 'vendedor', text, time: 'agora' }] }));
    setDraft('');
  }

  return (
    <div className="inbox">
      <aside className="inbox-list" aria-label="Lista de conversas">
        <Segmented label="Filtrar conversas" value={filter} options={FILTERS} onChange={setFilter} />
        <ul>
          {shown.map((c) => (
            <li key={c.id}>
              <button type="button" className="conv" aria-current={c.id === open?.id ? 'true' : undefined} onClick={() => setOpenId(c.id)}>
                <span className="conv-top"><strong>{c.name}</strong><span className="muted">{c.last}</span></span>
                <span className="conv-last">{c.messages[c.messages.length - 1]?.text}</span>
                <span className="conv-meta"><span className="muted">{c.channel}</span><Pins stage={c.stage} /></span>
                {c.owner !== 'ia' ? <OwnerTag owner={c.owner} seller={c.seller} /> : null}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      {open ? (
        <>
          <section className="thread" aria-label={`Conversa com ${open.name}`}>
            <header className="thread-head">
              <div>
                <h2>{open.name}</h2>
                <p className="muted">{open.channel} · {open.origin}</p>
              </div>
              <OwnerTag owner={open.owner} seller={open.seller} />
            </header>
            <ol className="msgs">
              {open.messages.map((m, i) => (
                <li key={i} className={`msg msg-${m.from}`}>
                  {m.from === 'ia' ? <span className="who"><Bot size={16} aria-hidden="true" />IA</span> : null}
                  {m.from === 'vendedor' ? <span className="who"><UserRound size={16} aria-hidden="true" />Vendedor</span> : null}
                  <p>{m.text}</p>
                  <time>{m.time}</time>
                </li>
              ))}
            </ol>
            {open.owner === 'vendedor' ? (
              <form className="composer" onSubmit={send}>
                <label className="sr-only" htmlFor="draft">Mensagem para {open.name}</label>
                <input id="draft" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Escreva a resposta" autoComplete="off" />
                <button type="submit" className="btn btn-primary"><Send size={16} aria-hidden="true" />Enviar resposta</button>
              </form>
            ) : (
              <div className="composer composer-idle">
                <p className="muted">{open.owner === 'ia' ? 'A IA está respondendo esta conversa.' : 'A IA parou e espera um vendedor.'}</p>
                <button type="button" className="btn btn-primary" onClick={() => take(open)}>Assumir conversa</button>
              </div>
            )}
          </section>

          <aside className="ficha" aria-label="Ficha coletada pela IA">
            <h2>Ficha da venda</h2>
            <p className="muted">O que a IA já coletou. O vendedor continua daqui.</p>
            <ol className="stages">
              {STAGES.map((s, i) => (
                <li key={s} className={i + 1 < open.stage ? 'done' : i + 1 === open.stage ? 'now' : ''}>
                  <span className="pin-dot" aria-hidden="true" />{s}
                </li>
              ))}
            </ol>
            <dl className="facts">
              <div><dt>Cidade</dt><dd>{open.city}</dd></div>
              <div><dt>Caminhonete</dt><dd>{open.vehicle ?? 'Ainda não informou'}</dd></div>
              <div><dt>Ano</dt><dd>{open.year ?? 'Ainda não informou'}</dd></div>
              <div><dt>Tipo</dt><dd>{open.kind ?? 'Ainda não informou'}</dd></div>
              <div><dt>Capacidade</dt><dd>{open.capacity ?? 'Ainda não informou'}</dd></div>
              <div><dt>Produto</dt><dd>{open.product ?? 'Ainda não escolheu'}</dd></div>
            </dl>
            {open.handoff ? (
              <div className="note note-human">
                <strong>Por que a IA chamou</strong>
                <p>{open.handoff}</p>
              </div>
            ) : null}
            {open.owner === 'vendedor' ? (
              <button type="button" className="btn btn-quiet" onClick={() => giveBack(open)}>Devolver para a IA</button>
            ) : null}
          </aside>
        </>
      ) : (
        <p className="empty">Nenhuma conversa neste filtro.</p>
      )}
    </div>
  );
}
