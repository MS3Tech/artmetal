import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Check, Hammer, MessageCircle, Minus, PackageCheck, Pause, Play, Plus, QrCode, Rotate3d, Ruler, Search, ShieldCheck, ShoppingCart, Truck as TruckIcon } from 'lucide-react';
import { BRANDS, TRUCKS, WHATSAPP, YEARS, brl, fits, products, quoteFreight, truckName, type Product, type Truck } from './data';
import type { Finish } from './hitch3d';
import { initWave } from './wave';
import { Chips, FakeQr, HitchArt, HitchViewer, Listbox, Sheet, Words, useReveal } from './ui';

const KINDS = ['Tudo', 'Kit completo', 'Ponteira'] as const;
const CAPS = ['Qualquer capacidade', '3 t', '5 t'] as const;
const FINISHES: readonly Finish[] = ['Cromado', 'Preto fosco', 'Vermelho'];
const PALETTES = ['pintura', 'ranger', 'sinal'] as const;
type Palette = (typeof PALETTES)[number];

function Freight({ items, onQuote }: { items: number; onQuote?: (v: number | null) => void }) {
  const [cep, setCep] = useState('');
  const quote = useMemo(() => quoteFreight(cep, Math.max(items, 1)), [cep, items]);
  useEffect(() => { onQuote?.(quote?.value ?? null); }, [quote, onQuote]);
  const mask = (v: string) => { const d = v.replace(/\D/g, '').slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
  return (
    <div className="freight">
      <label htmlFor="cep">Calcular frete pelo CEP</label>
      <div className="freight-row">
        <input id="cep" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000" value={cep} onChange={(e) => setCep(mask(e.target.value))} />
        <p className="freight-out" aria-live="polite">
          {quote ? <><strong>{brl(quote.value)}</strong> · {quote.carrier}, {quote.days} dias úteis de transporte</> : <span className="muted">Digite os 8 números do CEP</span>}
        </p>
      </div>
      <p className="hint">Cotação de exemplo. No site final o valor vem da SuperFrete.</p>
    </div>
  );
}

export function App() {
  const [brand, setBrand] = useState<string | null>(null);
  const [model, setModel] = useState<string | null>(null);
  const [year, setYear] = useState<string | null>(null);
  const [truck, setTruck] = useState<Truck | null>(null);
  const [kind, setKind] = useState<(typeof KINDS)[number]>('Tudo');
  const [cap, setCap] = useState<(typeof CAPS)[number]>('Qualquer capacidade');
  const [openId, setOpenId] = useState<string | null>(null);
  const [showDims, setShowDims] = useState(true);
  const [finish, setFinish] = useState<Finish>('Cromado');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [cartFreight, setCartFreight] = useState<number | null>(null);
  const [pix, setPix] = useState(false);
  const [paused, setPaused] = useState(false);
  const [palette, setPalette] = useState<Palette>(() => { const p = new URLSearchParams(location.search).get('paleta'); return PALETTES.find((x) => x === p) ?? 'pintura'; });
  const waveRef = useRef<HTMLCanvasElement>(null);
  const wave = useRef<ReturnType<typeof initWave> | null>(null);
  useReveal();

  useEffect(() => {
    if (!waveRef.current) return;
    const w = initWave(waveRef.current);
    wave.current = w;
    return () => { w.destroy(); wave.current = null; };
  }, []);
  useEffect(() => { wave.current?.setPaused(paused); }, [paused]);
  useEffect(() => {
    document.documentElement.dataset['paleta'] = palette;
    const url = new URL(location.href);
    if (palette === 'pintura') url.searchParams.delete('paleta'); else url.searchParams.set('paleta', palette);
    history.replaceState(null, '', url);
    wave.current?.recolor();
  }, [palette]);

  const goCatalog = () => document.getElementById('catalogo')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  const search = (e: FormEvent) => { e.preventDefault(); if (brand && model && year) { setTruck({ brand, model, year }); goCatalog(); } };
  const browse = () => { setTruck(null); goCatalog(); };

  const shown = products.filter((p) => fits(p, truck) && (kind === 'Tudo' || p.kind === kind) && (cap === 'Qualquer capacidade' || p.capacity === cap));
  const open = products.find((p) => p.id === openId) ?? null;
  const lines = Object.entries(cart).flatMap(([id, qty]) => { const p = products.find((x) => x.id === id); return p && qty > 0 ? [{ p, qty }] : []; });
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const subtotal = lines.reduce((a, l) => a + l.p.price * l.qty, 0);
  const add = (p: Product) => { setCart((c) => ({ ...c, [p.id]: (c[p.id] ?? 0) + 1 })); setPix(false); };
  const change = (id: string, by: number) => { setCart((c) => ({ ...c, [id]: Math.max(0, (c[id] ?? 0) + by) })); setPix(false); };
  const view = (p: Product) => { setFinish(p.finish); setOpenId(p.id); };
  const closeProduct = useCallback(() => setOpenId(null), []);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const onCartFreight = useCallback((v: number | null) => setCartFreight(v), []);

  return (
    <>
      <a className="skip" href="#catalogo">Pular para o catálogo</a>
      <header className="nav">
        <a className="brand" href="#topo" aria-label="Artmetal Engates, início"><span>Artmetal</span><small>engates</small></a>
        <nav aria-label="Seções">
          <a href="#catalogo">Catálogo</a>
          <a href="#macico">Aço maciço</a>
          <a href="#compra">Prazo e entrega</a>
        </nav>
        <a className="btn btn-quiet nav-wa" href={WHATSAPP}><MessageCircle size={16} aria-hidden="true" />Tirar dúvida no WhatsApp</a>
        <button type="button" className="btn btn-primary cart-btn" onClick={() => setCartOpen(true)}>
          <ShoppingCart size={16} aria-hidden="true" />Carrinho<span className="cart-count" aria-label={`${count} itens`}>{count}</span>
        </button>
      </header>

      <main>
        <section className="hero" id="topo">
          <canvas className="wave" ref={waveRef} aria-hidden="true" />
          <div className="wrap hero-grid">
            <div className="hero-text">
              <p className="label"><Hammer size={16} aria-hidden="true" />Engates reguláveis de aço maciço</p>
              <h1><Words text="Qual caminhonete vai puxar a carga?" accentFrom={3} /></h1>
              <p className="sub">Diga o modelo e o ano. Você vê só o engate que serve, com preço, frete e prazo antes de pagar.</p>

              <form className="finder" onSubmit={search} aria-label="Encontrar engate pela caminhonete">
                <div className="finder-fields">
                  <Listbox label="Marca" value={brand} options={BRANDS} placeholder="Escolha" onChange={(v) => { setBrand(v); setModel(null); }} />
                  <Listbox label="Modelo" value={model} options={brand ? TRUCKS[brand] ?? [] : []} placeholder="Escolha" onChange={setModel} disabled={!brand} />
                  <Listbox label="Ano" value={year} options={YEARS} placeholder="Escolha" onChange={setYear} />
                </div>
                <div className="finder-actions">
                  <button type="submit" className="btn btn-primary btn-lg" disabled={!(brand && model && year)}><Search size={20} aria-hidden="true" />Ver engates que servem</button>
                  <button type="button" className="link" onClick={browse}>Só quero dar uma olhada</button>
                </div>
              </form>

              <ul className="facts-line">
                <li><Check size={16} aria-hidden="true" />70,2 mil seguidores no Instagram</li>
                <li><Check size={16} aria-hidden="true" />Envio para todo o Brasil</li>
                <li><Check size={16} aria-hidden="true" />Pix confirmado na hora</li>
              </ul>
            </div>

            <div className="hero-visual">
              <HitchViewer holes={7} finish="Cromado" dims auto={!paused} label="Modelo 3D do kit regulável cromado de 5 toneladas" />
              <p className="float float-a"><ShieldCheck size={16} aria-hidden="true" />Estrutura maciça, sem tubo oco</p>
              <p className="float float-b"><Rotate3d size={16} aria-hidden="true" />Arraste para girar</p>
            </div>
          </div>
        </section>

        <section className="wrap sec" id="catalogo" aria-labelledby="cat-title">
          <div className="sec-head">
            <div>
              <p className="label">{truck ? 'Só o que serve na sua caminhonete' : 'Catálogo completo'}</p>
              <h2 id="cat-title">{truck ? `Engates para ${truckName(truck)}` : 'Todos os engates'}</h2>
            </div>
            {truck ? <button type="button" className="btn btn-quiet" onClick={() => setTruck(null)}>Ver todos os modelos</button> : <a className="btn btn-quiet" href="#topo">Filtrar pela caminhonete</a>}
          </div>
          <div className="filters">
            <Chips label="Tipo de produto" value={kind} options={KINDS} onChange={setKind} />
            <Chips label="Capacidade" value={cap} options={CAPS} onChange={setCap} />
            <p className="muted" aria-live="polite">{shown.length} {shown.length === 1 ? 'produto' : 'produtos'}</p>
          </div>

          {shown.length ? (
            <ul className="grid">
              {shown.map((p) => (
                <li key={p.id} className="product">
                  <button type="button" className="product-art" onClick={() => view(p)} aria-label={`Ver ${p.name} em 3D`}>
                    <HitchArt holes={p.holes} finish={p.finish} />
                    <span className="cap">{p.capacity}</span>
                    <span className="see"><Rotate3d size={16} aria-hidden="true" />Ver em 3D</span>
                  </button>
                  <div className="product-body">
                    <p className="kind">{p.kind}</p>
                    <h3>{p.name}</h3>
                    <p className="muted">{p.note}</p>
                    {truck ? <p className="fit"><Check size={16} aria-hidden="true" />{p.models === 'encaixe' ? 'Serve em engate com encaixe de 2 polegadas' : `Serve na ${truckName(truck)}`}</p> : null}
                    <p className="price">{brl(p.price)}<span>no Pix · pronto em {p.lead} dias úteis</span></p>
                    <div className="product-actions">
                      <button type="button" className="btn btn-primary" onClick={() => add(p)}><Plus size={16} aria-hidden="true" />Adicionar ao carrinho</button>
                      <button type="button" className="btn btn-quiet" onClick={() => view(p)}><Ruler size={16} aria-hidden="true" />Ver medidas</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty">
              <h3>Nenhum produto com esses filtros</h3>
              <p className="muted">Para modelo especial ou para-choque alterado, o vendedor confirma as medidas com você.</p>
              <a className="btn btn-primary" href={WHATSAPP}><MessageCircle size={16} aria-hidden="true" />Falar com a Artmetal</a>
            </div>
          )}
        </section>

        <section className="wrap sec solid" id="macico" aria-labelledby="solid-title">
          <div data-reveal>
            <p className="label">Por que o Artmetal aguenta</p>
            <h2 id="solid-title">Aço maciço onde o concorrente usa tubo oco</h2>
            <p className="sub">A haste e o trilho são barras inteiras de aço. Não há parede fina para amassar nem solda escondida segurando a carga.</p>
            <dl className="big">
              <div><dt>5 t</dt><dd>capacidade da linha pesada</dd></div>
              <div><dt>7</dt><dd>furos de regulagem de altura</dd></div>
              <div><dt>2 pol</dt><dd>encaixe e esfera padrão</dd></div>
            </dl>
          </div>
          <div className="sections" data-reveal style={{ ['--i' as string]: 1 }}>
            <figure>
              <svg viewBox="0 0 120 120" aria-hidden="true"><rect className="cut-solid" x="14" y="14" width="92" height="92" rx="6" /></svg>
              <figcaption><strong>Artmetal</strong>Seção da haste: aço em toda a área</figcaption>
            </figure>
            <figure>
              <svg viewBox="0 0 120 120" aria-hidden="true"><rect className="cut-hollow" x="19" y="19" width="82" height="82" rx="6" /></svg>
              <figcaption><strong>Engate oco</strong>Seção da haste: só a parede do tubo</figcaption>
            </figure>
          </div>
        </section>

        <section className="wrap sec" id="compra" aria-labelledby="buy-title">
          <p className="label">Do pedido à instalação</p>
          <h2 id="buy-title">Você acompanha cada etapa</h2>
          <ol className="steps">
            <li data-reveal><span className="n">1</span><QrCode size={20} aria-hidden="true" /><h3>Pagamento por Pix</h3><p className="muted">O código é gerado aqui no site e a confirmação chega na hora.</p></li>
            <li data-reveal style={{ ['--i' as string]: 1 }}><span className="n">2</span><Hammer size={20} aria-hidden="true" /><h3>Fabricação</h3><p className="muted">10 dias úteis com peça usinada, 15 dias úteis quando é feita do zero.</p></li>
            <li data-reveal style={{ ['--i' as string]: 2 }}><span className="n">3</span><TruckIcon size={20} aria-hidden="true" /><h3>Envio com rastreio</h3><p className="muted">Frete calculado pelo CEP antes de pagar. O código de rastreio vai pelo WhatsApp.</p></li>
            <li data-reveal style={{ ['--i' as string]: 3 }}><span className="n">4</span><PackageCheck size={20} aria-hidden="true" /><h3>Chegou e instalou</h3><p className="muted">Depois da entrega a Artmetal confirma se deu tudo certo com a instalação.</p></li>
          </ol>
        </section>
      </main>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <p className="brand"><span>Artmetal</span><small>engates</small></p>
            <p className="muted">Pioneiros no Brasil em engates reguláveis. Razão social, CNPJ e endereço entram aqui.</p>
          </div>
          <div className="foot-links">
            <a href={WHATSAPP}>WhatsApp</a>
            <a href="https://www.instagram.com/engates_artmetal/">Instagram</a>
            <a href="#catalogo">Catálogo</a>
          </div>
          <div className="foot-tools">
            <div className="chips chips-small" role="group" aria-label="Escolher paleta">
              {PALETTES.map((p) => <button key={p} type="button" aria-pressed={p === palette} onClick={() => setPalette(p)}>{p}</button>)}
            </div>
            <button type="button" className="btn btn-quiet" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
              {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}{paused ? 'Retomar animação' : 'Pausar animação'}
            </button>
          </div>
        </div>
        <p className="wrap fine">Prévia de layout. Preços, compatibilidade e medidas são de exemplo.</p>
      </footer>

      {open ? (
        <Sheet title={open.name} onClose={closeProduct}>
          <div className="pdp">
            <div className="pdp-view">
              <HitchViewer holes={open.holes} finish={finish} dims={showDims} auto={false} label={`Modelo 3D: ${open.name}`} />
              <div className="pdp-tools">
                <Chips label="Acabamento no modelo" value={finish} options={FINISHES} onChange={setFinish} />
                <button type="button" className="btn btn-quiet" aria-pressed={showDims} onClick={() => setShowDims((v) => !v)}><Ruler size={16} aria-hidden="true" />{showDims ? 'Esconder medidas' : 'Mostrar medidas'}</button>
              </div>
              <p className="hint"><Rotate3d size={16} aria-hidden="true" />Arraste para girar. Medidas de exemplo, em milímetros.</p>
            </div>
            <div className="pdp-info">
              <p className="kind">{open.kind} · {open.capacity}</p>
              <p className="price price-lg">{brl(open.price)}<span>no Pix</span></p>
              <p className="muted">{open.note}</p>
              {truck ? <p className="fit"><Check size={16} aria-hidden="true" />{open.models === 'encaixe' ? 'Serve em engate com encaixe de 2 polegadas' : `Serve na ${truckName(truck)}`}</p> : null}
              <dl className="facts">
                <div><dt>Capacidade</dt><dd>{open.capacity === '5 t' ? '5 toneladas' : '3 toneladas'}</dd></div>
                <div><dt>Regulagem</dt><dd>{open.holes} furos de altura</dd></div>
                <div><dt>Serve em</dt><dd>{open.models === 'encaixe' ? 'Qualquer engate com encaixe de 2 polegadas' : open.models.join(', ')}</dd></div>
                <div><dt>Fabricação</dt><dd>{open.lead} dias úteis, mais o transporte</dd></div>
              </dl>
              <Freight items={1} />
              <div className="product-actions">
                <button type="button" className="btn btn-primary btn-lg" onClick={() => { add(open); setOpenId(null); setCartOpen(true); }}><ShoppingCart size={20} aria-hidden="true" />Adicionar ao carrinho</button>
                <a className="btn btn-quiet btn-lg" href={WHATSAPP}><MessageCircle size={20} aria-hidden="true" />Tirar dúvida no WhatsApp</a>
              </div>
            </div>
          </div>
        </Sheet>
      ) : null}

      {cartOpen ? (
        <Sheet title="Seu carrinho" side onClose={closeCart}>
          {lines.length ? (
            <div className="cart">
              <ul className="cart-lines">
                {lines.map(({ p, qty }) => (
                  <li key={p.id}>
                    <div className="cart-art"><HitchArt holes={p.holes} finish={p.finish} /></div>
                    <div><strong>{p.name}</strong><span className="muted">{brl(p.price)} · {p.lead} dias úteis</span></div>
                    <div className="qty">
                      <button type="button" className="icon-btn" aria-label={`Tirar um ${p.name}`} onClick={() => change(p.id, -1)}><Minus size={16} aria-hidden="true" /></button>
                      <span aria-live="polite">{qty}</span>
                      <button type="button" className="icon-btn" aria-label={`Somar um ${p.name}`} onClick={() => change(p.id, 1)}><Plus size={16} aria-hidden="true" /></button>
                    </div>
                  </li>
                ))}
              </ul>
              <Freight items={count} onQuote={onCartFreight} />
              <dl className="totals">
                <div><dt>Produtos</dt><dd>{brl(subtotal)}</dd></div>
                <div><dt>Frete</dt><dd>{cartFreight === null ? 'Informe o CEP' : brl(cartFreight)}</dd></div>
                <div className="total"><dt>Total no Pix</dt><dd>{brl(subtotal + (cartFreight ?? 0))}</dd></div>
              </dl>
              {pix ? (
                <div className="pix">
                  <FakeQr seed={`${subtotal}-${count}`} />
                  <div>
                    <strong>Pix copia e cola</strong>
                    <code>00020126580014br.gov.bcb.pix…6304A1F2</code>
                    <p className="hint">Exemplo: nenhum pagamento é gerado nesta prévia. No site final o código vem do PicPay e a confirmação é automática.</p>
                  </div>
                </div>
              ) : (
                <button type="button" className="btn btn-primary btn-lg" disabled={cartFreight === null} onClick={() => setPix(true)}><QrCode size={20} aria-hidden="true" />Gerar Pix do pedido</button>
              )}
            </div>
          ) : (
            <div className="empty">
              <h3>O carrinho está vazio</h3>
              <p className="muted">Escolha a caminhonete e veja os engates que servem.</p>
              <button type="button" className="btn btn-primary" onClick={() => { setCartOpen(false); goCatalog(); }}>Ver o catálogo</button>
            </div>
          )}
        </Sheet>
      ) : null}
    </>
  );
}
