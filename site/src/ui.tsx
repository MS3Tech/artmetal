import { Fragment, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { createViewer, type Finish } from './hitch3d';

/* Lista de opções própria, com teclado: nada de select nativo do navegador. */
export function Listbox({ label, value, options, placeholder, onChange, disabled = false }: { label: string; value: string | null; options: string[]; placeholder: string; onChange: (v: string) => void; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);

  const choose = (v: string) => { onChange(v); setOpen(false); };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { setOpen(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) { setOpen(true); setActive(Math.max(0, options.indexOf(value ?? ''))); return; }
      setActive((a) => (a + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length);
    }
    if ((e.key === 'Enter' || e.key === ' ') && open) { e.preventDefault(); const v = options[active]; if (v) choose(v); }
  };

  return (
    <div className="field" ref={root}>
      <span className="field-label" id={`${id}-l`}>{label}</span>
      <button type="button" className="select" role="combobox" aria-haspopup="listbox" aria-expanded={open} aria-controls={`${id}-list`} aria-labelledby={`${id}-l ${id}-v`} disabled={disabled}
        onClick={() => { setOpen((o) => !o); setActive(Math.max(0, options.indexOf(value ?? ''))); }} onKeyDown={onKey}>
        <span id={`${id}-v`} className={value ? '' : 'placeholder'}>{value ?? placeholder}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open ? (
        <ul className="options" role="listbox" id={`${id}-list`} aria-labelledby={`${id}-l`}>
          {options.map((o, i) => (
            <li key={o} role="option" aria-selected={o === value} className={i === active ? 'is-active' : ''} onPointerEnter={() => setActive(i)} onClick={() => choose(o)}>
              {o}{o === value ? <Check size={16} aria-hidden="true" /> : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export function Chips<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>)}
    </div>
  );
}

/* Janela e gaveta do sistema: foco entra, Escape fecha, foco volta para quem abriu. */
export function Sheet({ title, side = false, onClose, children }: { title: string; side?: boolean; onClose: () => void; children: ReactNode }) {
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    document.documentElement.classList.add('is-locked');
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') { onClose(); return; }
      if (e.key !== 'Tab' || !panel.current) return;
      const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input, canvas[tabindex]');
      const first = f[0], last = f[f.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', key);
    return () => { document.removeEventListener('keydown', key); document.documentElement.classList.remove('is-locked'); before?.focus(); };
  }, [onClose]);
  return (
    <div className={side ? 'sheet sheet-side' : 'sheet'} onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="sheet-panel" role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} ref={panel}>
        <header className="sheet-head">
          <h2 id={id}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Fechar" onClick={onClose}><X size={20} aria-hidden="true" /></button>
        </header>
        {children}
      </div>
    </div>
  );
}

export function HitchViewer({ holes, finish, dims, auto, label }: { holes: number; finish: Finish; dims: boolean; auto: boolean; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const viewer = useRef<ReturnType<typeof createViewer> | null>(null);
  useEffect(() => {
    if (!canvas.current || !overlay.current) return;
    const v = createViewer(canvas.current, overlay.current, { holes, finish, dims, auto });
    viewer.current = v;
    return () => { v.destroy(); viewer.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { viewer.current?.update({ holes, finish, dims, auto }); }, [holes, finish, dims, auto]);
  return (
    <div className="viewer">
      <canvas ref={canvas} tabIndex={0} role="img" aria-label={`${label}. Arraste ou use as setas para girar.`} />
      <div className="viewer-dims" ref={overlay} aria-hidden="true" />
    </div>
  );
}

/* miniatura do engate para os cards: o 3D abre na página do produto */
export function HitchArt({ holes, finish }: { holes: number; finish: Finish }) {
  const railH = holes * 15 + 14;
  return (
    <svg className={`hitch hitch-${finish === 'Cromado' ? 'chrome' : finish === 'Vermelho' ? 'red' : 'black'}`} viewBox="0 0 160 136" aria-hidden="true">
      <rect className="h-shank" x="8" y="14" width="64" height="20" rx="3" />
      <circle className="h-hole" cx="24" cy="24" r="3.5" />
      <rect className="h-rail" x="66" y="8" width="26" height={railH} rx="4" />
      {Array.from({ length: holes }, (_, i) => <circle key={i} className="h-hole" cx="79" cy={20 + i * 15} r="4" />)}
      <rect className="h-mount" x="88" y={railH - 20} width="54" height="14" rx="3" />
      <rect className="h-neck" x="118" y={railH - 32} width="10" height="12" />
      <circle className="h-ball" cx="123" cy={railH - 42} r="13" />
    </svg>
  );
}

/* Desenho de exemplo com cara de QR: não é um código válido. */
export function FakeQr({ seed }: { seed: string }) {
  const n = 21;
  let s = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < n * n; i++) { s = (s * 1664525 + 1013904223) >>> 0; cells.push(s % 100 < 46); }
  const eye = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  const eyeOn = (x: number, y: number) => {
    const lx = x >= n - 7 ? x - (n - 7) : x, ly = y >= n - 7 ? y - (n - 7) : y;
    return lx === 0 || lx === 6 || ly === 0 || ly === 6 || (lx > 1 && lx < 5 && ly > 1 && ly < 5);
  };
  return (
    <svg className="qr" viewBox={`0 0 ${n} ${n}`} role="img" aria-label="Exemplo de QR code do Pix">
      {cells.map((on, i) => { const x = i % n, y = Math.floor(i / n); return (eye(x, y) ? eyeOn(x, y) : on) ? <rect key={i} x={x} y={y} width="1" height="1" /> : null; })}
    </svg>
  );
}

export function Words({ text, accentFrom }: { text: string; accentFrom?: number }) {
  return (
    <>
      {text.split(' ').map((w, i) => (
        <Fragment key={i}><span className={accentFrom !== undefined && i >= accentFrom ? 'w w-accent' : 'w'}><span style={{ ['--wi' as string]: i }}>{w}</span></span>{' '}</Fragment>
      ))}
    </>
  );
}

/* entrada única ao rolar; sem movimento reduzido e só depois do observer ligado */
export function useReveal() {
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.documentElement.classList.add('io');
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
    return () => { io.disconnect(); document.documentElement.classList.remove('io'); };
  }, []);
}
