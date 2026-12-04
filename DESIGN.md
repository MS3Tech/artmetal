# DESIGN.md: painel Artmetal Engates

**Data:** 2026-12-03 · Gosto e regras: `~/.claude/knowledge-base/frontend/gosto-do-dono.md` (base de conhecimento local, fora do repositório). Referência de formato: `skills/awesome-design-md`.

1. **Tema visual.** Assunto: engate regulável de aço maciço para caminhonete. Ideia: a regulagem por furos e pino vira a régua de etapas da venda. O painel parece uma ferramenta de oficina limpa: fundo quase branco, lateral preta da marca, números gordos.
2. **Cores e papéis.** Tokens em OKLCH em `admin/src/styles/tokens.css`. Fundo quase branco tingido; tinta quase preta (preto do logo); `--accent` = IA e ação principal; `--human` = vendedor; `--ok` = pago ou entregue; `--warn` = pede atenção. Três paletas em `?paleta=`: `pintura` (vermelho da pintura do engate e azul do cantão da bandeira, padrão), `ranger` (azul da Ranger e tangerina da luz de reboque), `sinal` (preto fosco, amarelo de sinalização, azul do aço). O dono ainda não escolheu.
3. **Tipografia.** Archivo variável larga (700 a 800, largura 108 a 122%) em títulos e números: ecoa o logotipo largo da Artmetal. Figtree no texto (família já aprovada pelo dono). `tabular-nums` em tudo. Mono só no código Pix.
4. **Componentes.** Card branco raio 14 separado por tom; só o que flutua (indicadores do dia, detalhe do pedido) ganha borda fina e sombra leve. Botão primário em tinta, raio 8. Etiquetas de estado com texto e ícone. Régua de furos (`Pins`) para etapa. Controles próprios (`Switch`, `Segmented`), nada nativo do navegador.
5. **Layout.** Casca com lateral de 15rem e conteúdo até 96rem; abaixo de 64rem a lateral vira barra superior rolável. Componentes decidem por container query. Tabela em região rolável com colunas terciárias escondidas.
6. **Profundidade.** Uma sombra (`--shadow-float`). Lateral mais escura que o conteúdo.
7. **Faça e não faça.** Cor só com significado. Sem gradiente, glow, glass, emoji, ícone em tile colorido, card dentro de card. Ícones Lucide 16 ou 20. Copy em português, sentence case, verbo + objeto.
8. **Responsivo.** Alvos de 44 px abaixo de 64rem; nada rola de lado de 360 a 1920 px (teste Playwright).
9. **Guia para agentes.** Movimento só em `transform` e cor de fundo, até 150 ms, nenhum loop no painel. Dados em `admin/src/data.ts` são fictícios e ficam marcados como "Dados de exemplo" na tela.
