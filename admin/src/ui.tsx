import type { ReactNode } from 'react';
import { Bot, Hand, UserRound } from 'lucide-react';
import { STAGES, type Owner } from './data';

/* Régua de furos: a etapa da venda desenhada como a regulagem do engate, com o pino na etapa atual. */
export function Pins({ stage, total = STAGES.length, label }: { stage: number; total?: number; label?: string }) {
  const text = label ?? `Etapa ${stage} de ${total}: ${STAGES[stage - 1] ?? ''}`;
  return (
    <span className="pins" role="img" aria-label={text} title={text}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={i + 1 < stage ? 'pin done' : i + 1 === stage ? 'pin now' : 'pin'} />
      ))}
    </span>
  );
}

export function OwnerTag({ owner, seller }: { owner: Owner; seller?: string | undefined }) {
  if (owner === 'ia') return <span className="tag tag-ia"><Bot size={16} aria-hidden="true" />IA atendendo</span>;
  if (owner === 'aguardando') return <span className="tag tag-wait"><Hand size={16} aria-hidden="true" />Aguardando vendedor</span>;
  return <span className="tag tag-human"><UserRound size={16} aria-hidden="true" />{seller ?? 'Vendedor'}</span>;
}

export function Card({ title, hint, action, children, className = '' }: { title?: string; hint?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      {title ? (
        <header className="card-head">
          <div>
            <h2>{title}</h2>
            {hint ? <p className="muted">{hint}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

export function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

/* Desenho do engate regulável: haste, trilho com furos e esfera. O número de furos acompanha a capacidade. */
export function HitchArt({ holes, finish }: { holes: number; finish: 'Cromado' | 'Preto fosco' | 'Vermelho' }) {
  const top = 14;
  const gap = 15;
  const railH = holes * gap + 14;
  return (
    <svg className={`hitch hitch-${finish === 'Cromado' ? 'chrome' : finish === 'Vermelho' ? 'red' : 'black'}`} viewBox="0 0 160 150" aria-hidden="true">
      <rect className="h-shank" x="8" y="20" width="64" height="20" rx="3" />
      <circle className="h-hole" cx="24" cy="30" r="3.5" />
      <rect className="h-rail" x="66" y={top - 6} width="26" height={railH} rx="4" />
      {Array.from({ length: holes }, (_, i) => (
        <circle key={i} className="h-hole" cx="79" cy={top + 6 + i * gap} r="4" />
      ))}
      <rect className="h-mount" x="88" y={top + railH - 34} width="54" height="14" rx="3" />
      <rect className="h-neck" x="118" y={top + railH - 46} width="10" height="12" />
      <circle className="h-ball" cx="123" cy={top + railH - 56} r="13" />
    </svg>
  );
}
