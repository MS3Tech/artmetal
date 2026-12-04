/* Dados de exemplo da prévia. Preços, compatibilidade e medidas são fictícios até a Artmetal enviar a tabela real. */
import type { Finish } from './hitch3d';

export const TRUCKS: Record<string, string[]> = {
  Ram: ['1500', '2500', '3500'],
  Ford: ['Ranger', 'F-250', 'F-350'],
  Toyota: ['Hilux'],
  Chevrolet: ['S10', 'Silverado'],
  Volkswagen: ['Amarok'],
};
export const BRANDS = Object.keys(TRUCKS);
export const YEARS = Array.from({ length: 15 }, (_, i) => String(2026 - i));
const HEAVY = ['2500', '3500', 'F-250', 'F-350', 'Silverado'];
const LIGHT = ['1500', 'Ranger', 'Hilux', 'S10', 'Amarok'];

export type Capacity = '3 t' | '5 t';
export type Kind = 'Kit completo' | 'Ponteira';
export type Product = {
  id: string;
  name: string;
  kind: Kind;
  capacity: Capacity;
  finish: Finish;
  holes: number;
  price: number;
  models: string[] | 'encaixe';
  lead: 10 | 15;
  note: string;
};

export const products: Product[] = [
  { id: 'k5c', name: 'Kit regulável cromado 5 t', kind: 'Kit completo', capacity: '5 t', finish: 'Cromado', holes: 7, price: 2870, models: HEAVY, lead: 10, note: 'Engate, ponteira regulável, esfera e pinos.' },
  { id: 'k3c', name: 'Kit regulável cromado 3 t', kind: 'Kit completo', capacity: '3 t', finish: 'Cromado', holes: 5, price: 2340, models: [...LIGHT, ...HEAVY], lead: 10, note: 'Engate, ponteira regulável, esfera e pinos.' },
  { id: 'k5p', name: 'Kit regulável preto fosco 5 t', kind: 'Kit completo', capacity: '5 t', finish: 'Preto fosco', holes: 7, price: 2970, models: HEAVY, lead: 15, note: 'Pintura eletrostática preta. Feito sob pedido.' },
  { id: 'k3p', name: 'Kit regulável preto fosco 3 t', kind: 'Kit completo', capacity: '3 t', finish: 'Preto fosco', holes: 5, price: 2440, models: LIGHT, lead: 15, note: 'Pintura eletrostática preta. Feito sob pedido.' },
  { id: 'p5c', name: 'Ponteira regulável cromada 5 t', kind: 'Ponteira', capacity: '5 t', finish: 'Cromado', holes: 7, price: 1840, models: 'encaixe', lead: 10, note: 'Para quem já tem o engate com encaixe de 2 polegadas.' },
  { id: 'p3p', name: 'Ponteira regulável preto fosco 3 t', kind: 'Ponteira', capacity: '3 t', finish: 'Preto fosco', holes: 5, price: 1640, models: 'encaixe', lead: 10, note: 'Para quem já tem o engate com encaixe de 2 polegadas.' },
  { id: 'p3v', name: 'Ponteira regulável vermelha 3 t', kind: 'Ponteira', capacity: '3 t', finish: 'Vermelho', holes: 5, price: 1690, models: 'encaixe', lead: 15, note: 'Pintura eletrostática vermelha. Feito sob pedido.' },
];

export type Truck = { brand: string; model: string; year: string };

export const fits = (p: Product, t: Truck | null) => !t || p.models === 'encaixe' || p.models.includes(t.model);
export const truckName = (t: Truck) => `${t.brand} ${t.model} ${t.year}`;
export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

/* cotação de exemplo: no site real o valor vem da SuperFrete */
export function quoteFreight(cep: string, items: number) {
  const digits = cep.replace(/\D/g, '');
  if (digits.length !== 8) return null;
  const region = Number(digits[0]);
  const base = [64.9, 58.4, 71.3, 69.8, 92.6, 118.2, 131.5, 46.7, 84.1, 97.3][region] ?? 80;
  return { value: Math.round((base + (items - 1) * 22.5) * 100) / 100, days: region === 7 ? 3 : region <= 1 ? 4 : 7, carrier: region === 7 ? 'Jadlog' : 'Correios Sedex' };
}

export const WHATSAPP = 'https://wa.me/5500000000000';
