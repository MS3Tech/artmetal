# Artmetal Engates

Projeto para a Artmetal (fabricante de engates para caminhonetes, @engates_artmetal): atendente de IA comercial no WhatsApp, site com catálogo e Pix pelo PicPay, frete pela SuperFrete, follow-up automático e painel no subdomínio admin. Escopo em `docs/escopo.md` (rascunho de 2026-12-03, a validar com o cliente). Direção visual em `DESIGN.md`.

Gosto e regras de front: `~/.claude/knowledge-base/frontend/gosto-do-dono.md` (base de conhecimento local, fora do repositório).

## Estado (2026-12-03)
Só existe o protótipo do painel em `admin/`, com dados fictícios em `admin/src/data.ts` (preços, nomes e números não são da Artmetal). Não há backend nem integração conectada. As três paletas (`?paleta=pintura|ranger|sinal`) aguardam escolha do dono.

## Loja (`site/`, prévia de 2026-12-03)
Página única em Vite e React com dados fictícios (`site/src/data.ts`): busca por marca, modelo e ano ou "só quero dar uma olhada", catálogo filtrado, janela do produto com modelo 3D e cotas, frete por CEP de exemplo, carrinho e Pix de exemplo. O 3D é WebGL próprio (`site/src/hitch3d.ts`, modelo montado por código em milímetros, medidas de exemplo) e a onda de partículas do hero está em `site/src/wave.ts`; sem Three.js. O dono vai enviar fotos reais dos engates para refazer o modelo. Rodar: `npm --prefix site run dev` (5220), `run preview` (4220), `test`.

## Como rodar
`npm --prefix admin run dev` (5210) · `npm --prefix admin run build` · `npm --prefix admin run preview` (4210) · `npm --prefix admin test` (Playwright contra o build; screenshots em `admin/test-results/shots/`).

## Skills instaladas
`.claude/skills/design-taste-frontend` (taste-skill), `.claude/skills/web-design-guidelines`, `skills/awesome-design-md`, Playwright (Chromium) em `admin/`.

## Mapa
`admin/src/App.tsx` (casca, navegação por hash, paleta) · `admin/src/views/` (Hoje, Conversas, Pedidos, Outros: follow-up, catálogo, regras, integrações) · `admin/src/ui.tsx` (régua de furos, etiquetas, switch, desenho do engate) · `admin/src/styles/{tokens,app}.css`.
