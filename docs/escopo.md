# Artmetal Engates: escopo do projeto

**Data:** 2026-12-03 · **Estado:** rascunho para validar com o cliente · **Origem:** briefing recebido em 2026-12-03 e perfil @engates_artmetal

## 1. Contexto

A Artmetal fabrica e vende engates para caminhonetes, com envio para todo o Brasil e mais força em MS e SP. O diferencial é a estrutura maciça, mais segura que os modelos ocos da concorrência. Hoje tudo passa pelo WhatsApp: anúncio no Meta, atendimento, catálogo, pagamento e entrega.

| Dado do briefing | Valor |
|---|---|
| Contatos por dia | cerca de 50 |
| Limite da equipe | acima de 30 atendimentos no dia a resposta atrasa |
| Conversão | cerca de 1 venda a cada 20 contatos |
| Equipe | 3 vendedores, 3 números de WhatsApp |
| Canais sem resposta garantida | Instagram e Facebook |
| Pagamento | Pix ou link do PicPay |
| Frete | SuperFrete |
| Prazo de fabricação | 10 dias úteis com peça usinada, 15 dias úteis do zero, mais o transporte |

Dor principal: demora na resposta e venda perdida por falta de retorno.

## 2. Objetivo

Inverter o funil. O cliente chega pelo site, vê o catálogo e paga ali. Em caso de dúvida, fala com a IA no WhatsApp. O vendedor só entra onde a regra comercial exige uma pessoa. Tudo fica visível em um painel no subdomínio `admin` do site.

## 3. Frentes de entrega

### 3.1 Atendente de IA comercial (primeira entrega)

Atende 24 horas no WhatsApp, Instagram e Facebook e segue o fluxo de venda da casa:

1. Cliente pergunta o preço.
2. Kit completo ou só a ponteira.
3. Modelo e ano da caminhonete.
4. Capacidade: 3 ou 5 toneladas.
5. Fotos dos modelos disponíveis.
6. Produto escolhido.
7. Pagamento e entrega.

Também apresenta o diferencial da estrutura maciça, informa preço, formas de pagamento e prazo, e registra o que coletou para o vendedor continuar sem repetir pergunta.

Chama um vendedor quando:

- o cliente pede desconto no Pix;
- o cliente pede desconto no frete;
- o modelo é especial e exige orientação técnica;
- a dúvida sai das regras comerciais cadastradas.

Na passagem, o vendedor recebe o resumo (veículo, ano, tipo, capacidade, etapa, motivo) e a IA para de responder naquela conversa.

### 3.2 Site com catálogo e pagamento

- Catálogo público por caminhonete (marca, modelo, ano) e por capacidade, com fotos reais e prazo.
- Frete calculado na página pela SuperFrete a partir do CEP.
- Pagamento por Pix gerado pela API do PicPay, com confirmação automática.
- Botão para falar com a IA no WhatsApp em toda página de produto, já levando o produto visto.
- Página de acompanhamento do pedido (pagamento, fabricação, despacho, entrega).

### 3.3 Follow-up automático

- Recuperação: quem demonstrou interesse e não comprou recebe retornos em cadência definida (proposta: 24 horas, 3 dias e 7 dias), com parada automática se responder, comprar ou pedir para não receber.
- Pix gerado e não pago: lembrete antes de o código vencer.
- Pós-venda: mensagem depois da entrega confirmada, para saber se chegou bem e se a instalação deu certo.
- Avaliação: pedido de avaliação e de foto do engate instalado alguns dias depois.

### 3.4 Painel administrativo (`admin.`)

| Tela | O que mostra |
|---|---|
| Hoje | Conversas aguardando vendedor, Pix pendentes, retornos do dia, contatos por hora, funil da semana, canais |
| Conversas | Caixa única dos 3 números, Instagram, Facebook e site; etapa da venda; ficha coletada; assumir conversa |
| Pedidos | Pix do PicPay, frete da SuperFrete, dia da fabricação, entrega prevista |
| Follow-up | Fila de recuperação, fila de pós-venda, cadência e resultado |
| Catálogo | Produtos, capacidade, compatibilidade, preço e prazo que a IA e o site usam |
| Regras da IA | Quando chamar vendedor e regras comerciais |
| Integrações | Estado de WhatsApp, Instagram, Facebook, PicPay, SuperFrete e site |

Indicadores pedidos no briefing: quantidade de contatos, vendas geradas pelo atendimento, tempo da primeira resposta.

## 4. Fases

| Fase | Entrega | Critério de pronto |
|---|---|---|
| 1 | Atendente de IA nos 3 números, passagem para vendedor, painel com Hoje, Conversas e Regras | Todo contato recebe a primeira resposta em menos de 1 minuto, a qualquer hora |
| 2 | Follow-up de recuperação e pós-venda, indicadores de contato e venda | Nenhum interessado fica sem retorno; vendas recuperadas medidas |
| 3 | Site com catálogo, frete SuperFrete e Pix PicPay; tela de Pedidos | Pedido pago no site sem passar pelo vendedor |
| 4 | Instagram e Facebook na mesma caixa, avaliações publicadas no site | Nenhuma mensagem de rede social sem resposta |

A ordem segue a recomendação do briefing: começar enxuto pelo atendente, medir, ganhar confiança e só depois abrir o site e o restante. CRM completo, controle de estoque e gestão da produção ficam fora deste escopo.

## 5. Integrações a validar

| Integração | Uso | O que confirmar |
|---|---|---|
| WhatsApp Business Platform (API oficial da Meta) | Receber e responder nos 3 números; modelos de mensagem aprovados para follow-up fora da janela de 24 horas | Se os números atuais migram mantendo o aplicativo no celular (coexistência), custo por conversa, aprovação dos modelos |
| Instagram e Messenger (API da Meta) | Mensagens diretas na mesma caixa | Permissões da conta profissional e revisão do aplicativo |
| PicPay | Gerar cobrança Pix no site e receber a confirmação por webhook | Qual produto da API atende conta PJ, taxa, prazo de vencimento do código, estorno |
| SuperFrete | Cotação por CEP, emissão de etiqueta e rastreio | Token de produção, peso e dimensões por produto, limite de peso das transportadoras |

Nenhuma das quatro foi testada ainda. A viabilidade técnica é o primeiro trabalho da fase 1 (WhatsApp) e da fase 3 (PicPay e SuperFrete).

## 6. O que precisamos da Artmetal

1. Tabela de produtos com preço, capacidade, compatibilidade por modelo e ano, peso e dimensões da embalagem.
2. Fotos e vídeos por produto.
3. Regras comerciais por escrito: parcelamento, desconto máximo que o vendedor pode dar, política de troca e garantia.
4. Lista dos modelos especiais que exigem orientação técnica.
5. Acesso ao Gerenciador de Negócios da Meta, à conta PicPay PJ e à conta SuperFrete.
6. Exemplos de conversas reais que terminaram em venda, para calibrar o tom.
7. Domínio do site e quem responde por cada número de WhatsApp.

## 7. Riscos e cuidados

- Parte dos clientes prefere falar com uma pessoa: o caminho para o vendedor fica sempre visível e a IA se identifica como assistente.
- Follow-up fora da janela de 24 horas do WhatsApp depende de modelo aprovado pela Meta e de consentimento; excesso de mensagem derruba a qualidade do número.
- Compatibilidade errada gera devolução de peça sob medida: modelo fora da tabela vai para o vendedor.
- LGPD: guardar só o necessário para a venda, com opção de sair da lista de retorno.

## 8. Protótipo

A tela do painel está em `admin/` (Vite, React, dados de exemplo). Preços, nomes e números do protótipo são fictícios e serão trocados pelos dados reais do item 6.
