/* Dados de exemplo do protótipo. Nomes, preços e números são fictícios. */

export const STAGES = [
  'Preço pedido',
  'Kit ou ponteira',
  'Modelo e ano',
  'Capacidade',
  'Fotos enviadas',
  'Produto escolhido',
  'Pagamento e entrega',
] as const;

export type Channel = 'WhatsApp 1' | 'WhatsApp 2' | 'WhatsApp 3' | 'Instagram' | 'Facebook' | 'Site';
export type Owner = 'ia' | 'aguardando' | 'vendedor';
export type Msg = { from: 'cliente' | 'ia' | 'vendedor' | 'sistema'; text: string; time: string };

export type Conversation = {
  id: string;
  name: string;
  city: string;
  channel: Channel;
  origin: string;
  stage: number;
  owner: Owner;
  seller?: string;
  handoff?: string;
  last: string;
  wait?: string;
  vehicle?: string;
  year?: string;
  kind?: 'Kit completo' | 'Só a ponteira';
  capacity?: '3 t' | '5 t';
  product?: string;
  messages: Msg[];
};

export const conversations: Conversation[] = [
  {
    id: 'c1', name: 'Edmilson Tavares', city: 'Presidente Prudente, SP', channel: 'WhatsApp 2', origin: 'Anúncio Meta: Ram cromado',
    stage: 7, owner: 'aguardando', handoff: 'Pediu desconto no Pix', last: '14:32', wait: '6 min',
    vehicle: 'Ram 2500 Laramie', year: '2022', kind: 'Kit completo', capacity: '5 t', product: 'Kit regulável cromado 5 t',
    messages: [
      { from: 'cliente', text: 'Boa tarde, quanto tá o engate da Ram?', time: '14:11' },
      { from: 'ia', text: 'Boa tarde, Edmilson. Sou a assistente da Artmetal. Você quer o kit completo ou só a ponteira?', time: '14:11' },
      { from: 'cliente', text: 'Kit completo. É uma 2500 Laramie 2022', time: '14:13' },
      { from: 'ia', text: 'Para a Ram 2500 2022 temos o kit em 3 ou 5 toneladas. O que você costuma rebocar?', time: '14:13' },
      { from: 'cliente', text: 'Carretinha com trator, uns 4 mil kg', time: '14:15' },
      { from: 'ia', text: 'Então o indicado é o de 5 toneladas. A estrutura é maciça, sem tubo oco. Mando as fotos do cromado e do preto fosco.', time: '14:15' },
      { from: 'sistema', text: '4 fotos enviadas: kit regulável 5 t cromado e preto fosco', time: '14:16' },
      { from: 'cliente', text: 'Gostei do cromado. Fechando no Pix agora faz por quanto?', time: '14:31' },
      { from: 'ia', text: 'O kit cromado 5 t sai por R$ 2.870,00 no Pix. Desconto quem define é o vendedor, já chamei um para falar com você.', time: '14:32' },
      { from: 'sistema', text: 'Passado para vendedor. Motivo: desconto no Pix', time: '14:32' },
    ],
  },
  {
    id: 'c2', name: 'Josué Brandão', city: 'Ribeirão Preto, SP', channel: 'WhatsApp 1', origin: 'Anúncio Meta: engate mais bruto',
    stage: 3, owner: 'aguardando', handoff: 'Modelo especial: F-250 1999 com para-choque alterado', last: '14:20', wait: '18 min',
    vehicle: 'F-250 XLT', year: '1999', kind: 'Kit completo',
    messages: [
      { from: 'cliente', text: 'Vocês fazem pra F-250 99? O para-choque é de ferro, feito sob medida', time: '14:18' },
      { from: 'ia', text: 'Fazemos para F-250, Josué. Com para-choque alterado a fixação muda, então um vendedor técnico vai confirmar as medidas com você.', time: '14:19' },
      { from: 'sistema', text: 'Passado para vendedor. Motivo: modelo especial', time: '14:20' },
    ],
  },
  {
    id: 'c3', name: 'Cláudio Seixas', city: 'Sorriso, MT', channel: 'WhatsApp 3', origin: 'Anúncio Meta: Ranger',
    stage: 7, owner: 'vendedor', seller: 'Rafaela', handoff: 'Pediu desconto no frete', last: '14:05',
    vehicle: 'Ranger Limited', year: '2024', kind: 'Kit completo', capacity: '3 t', product: 'Kit regulável preto fosco 3 t',
    messages: [
      { from: 'cliente', text: 'O frete pra Sorriso ficou caro, consegue melhorar?', time: '13:52' },
      { from: 'ia', text: 'O frete pela SuperFrete para Sorriso é R$ 184,30. Ajuste de frete é com o vendedor, vou chamar.', time: '13:52' },
      { from: 'sistema', text: 'Rafaela assumiu a conversa', time: '13:58' },
      { from: 'vendedor', text: 'Oi Cláudio, Rafaela aqui. Consigo mandar por transportadora parceira, chega em 6 dias úteis.', time: '14:05' },
    ],
  },
  {
    id: 'c4', name: 'Rogério Paniago', city: 'Campo Grande, MS', channel: 'WhatsApp 1', origin: 'Anúncio Meta: Ram cromado',
    stage: 5, owner: 'ia', last: '14:34',
    vehicle: 'Ram 1500 Rebel', year: '2023', kind: 'Kit completo', capacity: '3 t',
    messages: [
      { from: 'cliente', text: 'Tem pra Ram 1500 Rebel 2023?', time: '14:29' },
      { from: 'ia', text: 'Tem sim, Rogério. Kit completo ou só a ponteira?', time: '14:29' },
      { from: 'cliente', text: 'Completo, 3 toneladas tá bom', time: '14:33' },
      { from: 'ia', text: 'Perfeito. Seguem as fotos do kit 3 t instalado em uma Ram 1500.', time: '14:34' },
      { from: 'sistema', text: '3 fotos enviadas: kit regulável cromado 3 t', time: '14:34' },
    ],
  },
  {
    id: 'c5', name: 'Valdirene Okada', city: 'Dourados, MS', channel: 'Instagram', origin: 'Direct do perfil',
    stage: 4, owner: 'ia', last: '14:30',
    vehicle: 'Hilux SRX', year: '2021', kind: 'Só a ponteira',
    messages: [
      { from: 'cliente', text: 'Oi, já tenho o engate, queria só a ponteira regulável', time: '14:26' },
      { from: 'ia', text: 'Oi, Valdirene. Qual é a caminhonete e o ano?', time: '14:26' },
      { from: 'cliente', text: 'Hilux SRX 2021', time: '14:30' },
      { from: 'ia', text: 'Você reboca até 3 toneladas ou precisa da ponteira de 5?', time: '14:30' },
    ],
  },
  {
    id: 'c6', name: 'Marlene Figueiredo', city: 'Três Lagoas, MS', channel: 'Site', origin: 'Página do kit S10',
    stage: 7, owner: 'ia', last: '13:47',
    vehicle: 'S10 High Country', year: '2020', kind: 'Kit completo', capacity: '3 t', product: 'Kit regulável cromado 3 t',
    messages: [
      { from: 'cliente', text: 'Fiz o pedido no site, o Pix vale até quando?', time: '13:46' },
      { from: 'ia', text: 'O código do pedido 1048 vale até hoje às 15:40, Marlene. Assim que o pagamento cair eu aviso aqui e a fabricação começa.', time: '13:47' },
    ],
  },
  {
    id: 'c7', name: 'Thaís Nogueira', city: 'Bauru, SP', channel: 'Facebook', origin: 'Comentário em anúncio',
    stage: 1, owner: 'ia', last: '14:35',
    messages: [
      { from: 'cliente', text: 'Valor?', time: '14:35' },
      { from: 'ia', text: 'Oi, Thaís. O valor depende da caminhonete. Você quer o kit completo ou só a ponteira?', time: '14:35' },
    ],
  },
];

export type Order = {
  id: string;
  customer: string;
  city: string;
  product: string;
  total: number;
  freight: number;
  carrier: string;
  pix: 'Aguardando pagamento' | 'Pago' | 'Vencido';
  pixNote: string;
  buildDay: number;
  buildTotal: 10 | 15;
  step: number;
  eta: string;
  source: 'Site' | 'IA no WhatsApp' | 'Vendedor';
};

export const ORDER_STEPS = ['Pix gerado', 'Pago', 'Em fabricação', 'Despachado', 'Entregue', 'Pós-venda'] as const;

export const orders: Order[] = [
  { id: '1048', customer: 'Marlene Figueiredo', city: 'Três Lagoas, MS', product: 'Kit regulável cromado 3 t · S10 2020', total: 2412.6, freight: 72.6, carrier: 'Jadlog', pix: 'Aguardando pagamento', pixNote: 'vence às 15:40', buildDay: 0, buildTotal: 10, step: 0, eta: 'a definir', source: 'Site' },
  { id: '1047', customer: 'Anderson Mello', city: 'Campo Grande, MS', product: 'Kit regulável cromado 5 t · Ram 2500 2023', total: 2921.9, freight: 51.9, carrier: 'Correios Sedex', pix: 'Pago', pixNote: 'hoje, 11:02', buildDay: 1, buildTotal: 10, step: 2, eta: '19 dez', source: 'IA no WhatsApp' },
  { id: '1046', customer: 'Ivone Carrasco', city: 'Araçatuba, SP', product: 'Ponteira regulável preto fosco 3 t', total: 1718.4, freight: 78.4, carrier: 'Jadlog', pix: 'Pago', pixNote: '1 dez, 16:44', buildDay: 2, buildTotal: 10, step: 2, eta: '18 dez', source: 'Site' },
  { id: '1043', customer: 'Gilmar Pontes', city: 'Sinop, MT', product: 'Kit regulável preto fosco 5 t · Silverado 2024', total: 3168.2, freight: 198.2, carrier: 'Braspress', pix: 'Pago', pixNote: '24 nov, 09:15', buildDay: 7, buildTotal: 15, step: 2, eta: '24 dez', source: 'Vendedor' },
  { id: '1039', customer: 'Sueli Barbosa', city: 'Marília, SP', product: 'Kit regulável cromado 3 t · Ranger 2023', total: 2426.1, freight: 86.1, carrier: 'Jadlog', pix: 'Pago', pixNote: '17 nov, 20:31', buildDay: 10, buildTotal: 10, step: 3, eta: '5 dez', source: 'IA no WhatsApp' },
  { id: '1031', customer: 'Nivaldo Arruda', city: 'Ponta Porã, MS', product: 'Kit regulável cromado 5 t · Ram 3500 2022', total: 2934.7, freight: 64.7, carrier: 'Correios Sedex', pix: 'Pago', pixNote: '7 nov, 08:12', buildDay: 10, buildTotal: 10, step: 4, eta: 'entregue em 28 nov', source: 'Site' },
  { id: '1044', customer: 'Renan Queiroz', city: 'Londrina, PR', product: 'Ponteira regulável cromada 5 t', total: 1896.3, freight: 56.3, carrier: 'Jadlog', pix: 'Vencido', pixNote: 'venceu ontem, 18:00', buildDay: 0, buildTotal: 10, step: 0, eta: 'a definir', source: 'Site' },
];

export type FollowUp = {
  id: string;
  name: string;
  context: string;
  reason: string;
  touch: string;
  when: string;
  channel: Channel;
  preview: string;
};

export const recovery: FollowUp[] = [
  { id: 'r1', name: 'Renan Queiroz', context: 'Ponteira cromada 5 t · R$ 1.896,30', reason: 'Pix gerado e vencido', touch: '1º retorno', when: 'hoje, 15:00', channel: 'WhatsApp 1', preview: 'Oi, Renan. O código Pix da sua ponteira venceu ontem. Quer que eu gere um novo com o mesmo valor?' },
  { id: 'r2', name: 'Patrícia Lemos', context: 'Kit 3 t · Amarok 2022', reason: 'Recebeu as fotos e não respondeu', touch: '2º retorno', when: 'hoje, 16:30', channel: 'WhatsApp 3', preview: 'Oi, Patrícia. Ficou alguma dúvida sobre o kit da Amarok? Posso te mandar o vídeo da instalação.' },
  { id: 'r3', name: 'Dorival Assis', context: 'Kit 5 t · F-350 2019', reason: 'Achou o prazo longo', touch: '2º retorno', when: 'hoje, 18:00', channel: 'WhatsApp 2', preview: 'Oi, Dorival. Entrou uma peça usinada para F-350: o prazo cai para 10 dias úteis. Ainda tem interesse?' },
  { id: 'r4', name: 'Kelly Antunes', context: 'Kit 3 t · Hilux 2023', reason: 'Parou no frete', touch: '3º retorno', when: 'amanhã, 09:00', channel: 'Instagram', preview: 'Oi, Kelly. Recalculei o frete para Rondonópolis com outra transportadora. Posso te passar o valor?' },
];

export const afterSale: FollowUp[] = [
  { id: 'p1', name: 'Nivaldo Arruda', context: 'Pedido 1031 · entregue em 28 nov', reason: 'Avaliação pendente', touch: 'Pedido de avaliação', when: 'hoje, 17:00', channel: 'WhatsApp 1', preview: 'Oi, Nivaldo. Como ficou o engate na Ram? Se puder, manda uma foto e uma nota de 1 a 5.' },
  { id: 'p2', name: 'Lourdes Vilela', context: 'Pedido 1034 · entregue em 1 dez', reason: 'Entrega confirmada pela transportadora', touch: 'Chegou bem?', when: 'hoje, 15:30', channel: 'WhatsApp 2', preview: 'Oi, Lourdes. Seu kit foi entregue na segunda. Chegou tudo certo? Precisa de ajuda na instalação?' },
  { id: 'p3', name: 'Sueli Barbosa', context: 'Pedido 1039 · chega em 5 dez', reason: 'Despachado', touch: 'Aviso de entrega', when: '5 dez, 10:00', channel: 'WhatsApp 3', preview: 'Oi, Sueli. Seu kit sai para entrega hoje. O código de rastreio é o mesmo que te enviei.' },
];

export type Product = {
  id: string;
  name: string;
  finish: 'Cromado' | 'Preto fosco' | 'Vermelho';
  capacity: '3 t' | '5 t';
  holes: number;
  kind: 'Kit completo' | 'Ponteira';
  price: number;
  fits: string;
  lead: string;
  active: boolean;
};

export const products: Product[] = [
  { id: 'k5c', name: 'Kit regulável cromado 5 t', finish: 'Cromado', capacity: '5 t', holes: 7, kind: 'Kit completo', price: 2870, fits: 'Ram 2500 e 3500, F-250, Silverado', lead: '10 ou 15 dias úteis', active: true },
  { id: 'k3c', name: 'Kit regulável cromado 3 t', finish: 'Cromado', capacity: '3 t', holes: 5, kind: 'Kit completo', price: 2340, fits: 'Ram 1500, Ranger, Hilux, S10, Amarok', lead: '10 ou 15 dias úteis', active: true },
  { id: 'k5p', name: 'Kit regulável preto fosco 5 t', finish: 'Preto fosco', capacity: '5 t', holes: 7, kind: 'Kit completo', price: 2970, fits: 'Ram 2500 e 3500, F-250, Silverado', lead: '15 dias úteis', active: true },
  { id: 'p5c', name: 'Ponteira regulável cromada 5 t', finish: 'Cromado', capacity: '5 t', holes: 7, kind: 'Ponteira', price: 1840, fits: 'Encaixe de 2 polegadas', lead: '10 dias úteis', active: true },
  { id: 'p3p', name: 'Ponteira regulável preto fosco 3 t', finish: 'Preto fosco', capacity: '3 t', holes: 5, kind: 'Ponteira', price: 1640, fits: 'Encaixe de 2 polegadas', lead: '10 dias úteis', active: true },
  { id: 'p3v', name: 'Ponteira regulável vermelha 3 t', finish: 'Vermelho', capacity: '3 t', holes: 5, kind: 'Ponteira', price: 1690, fits: 'Encaixe de 2 polegadas', lead: '15 dias úteis', active: false },
];

/* contatos por hora, hoje até as 14h; a equipe atende das 8h às 18h */
export const hourly = [1, 0, 0, 0, 1, 1, 2, 3, 4, 5, 6, 5, 4, 6, 5];

export const funnel = [
  { label: 'Contatos', value: 348 },
  { label: 'Modelo e ano informados', value: 201 },
  { label: 'Fotos enviadas', value: 127 },
  { label: 'Pix gerado', value: 31 },
  { label: 'Pix pago', value: 22 },
];

export const channels = [
  { label: 'WhatsApp 1', value: 121 },
  { label: 'WhatsApp 2', value: 96 },
  { label: 'WhatsApp 3', value: 71 },
  { label: 'Instagram', value: 33 },
  { label: 'Site', value: 18 },
  { label: 'Facebook', value: 9 },
];

export const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
