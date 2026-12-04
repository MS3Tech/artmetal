# Artmetal Engates

Protótipos para a Artmetal Engates, fabricante de engates reguláveis para caminhonetes:

- `site/`: prévia da loja. O cliente escolhe marca, modelo e ano (ou só olha o catálogo), vê o engate em 3D com medidas, calcula frete pelo CEP e gera o Pix.
- `admin/`: prévia do painel interno. Conversas da IA nos canais, passagem para vendedor, pedidos e Pix, follow-up, catálogo, regras da IA e integrações.
- `docs/escopo.md`: escopo do projeto em fases.
- `DESIGN.md`: direção visual. `CLAUDE.md`: contexto para o Claude Code.

Tudo roda com dados fictícios. Preços, nomes, medidas, frete e Pix são de exemplo e não há backend nem integração conectada.

## O que instalar

| Ferramenta | Versão | Para quê |
|---|---|---|
| Node.js | 22 ou mais novo | rodar e compilar os dois projetos |
| npm | 10 ou mais novo | vem com o Node |
| Git | qualquer recente | clonar |
| Chromium do Playwright | instalado pelo `npm run setup` | só para os testes |

Não há variável de ambiente nem banco de dados.

## Como rodar

```bash
git clone https://github.com/MS3Tech/artmetal.git
```

```bash
cd artmetal
```

```bash
npm run setup
```

O `setup` instala as dependências de `admin/` e `site/` e baixa o Chromium do Playwright.

| Comando (na raiz) | O que faz | Endereço |
|---|---|---|
| `npm run dev:site` | loja em modo desenvolvimento | http://127.0.0.1:5220 |
| `npm run dev:admin` | painel em modo desenvolvimento | http://127.0.0.1:5210 |
| `npm run build` | compila os dois (`admin/dist`, `site/dist`) | |
| `npm run preview:site` | serve o build da loja | http://127.0.0.1:4220 |
| `npm run preview:admin` | serve o build do painel | http://127.0.0.1:4210 |
| `npm test` | Playwright nos dois projetos, contra o build | |

Os testes salvam screenshots em `admin/test-results/shots/` e `site/test-results/shots/` (desktop 1440, celular e movimento reduzido). As portas são fixas: se uma estiver ocupada, o comando falha em vez de trocar de porta.

Paletas: acrescente `?paleta=pintura`, `?paleta=ranger` ou `?paleta=sinal` ao endereço, ou use o seletor (rodapé da loja, lateral do painel).

## Prompt para replicar em outra máquina

Cole no Claude Code, em uma pasta vazia:

```text
Clone https://github.com/MS3Tech/artmetal.git nesta pasta e entre nela.
Leia README.md, CLAUDE.md, DESIGN.md e docs/escopo.md antes de qualquer coisa.
Confira se o Node é 22 ou mais novo (se não for, me avise e pare).
Rode `npm run setup` na raiz para instalar as dependências de admin/ e site/ e o Chromium do Playwright.
Rode `npm test` e me diga o resultado com a saída. Os testes sobem o build sozinhos nas portas 4210 e 4220.
Depois suba os dois previews (`npm run preview:site` e `npm run preview:admin`, ou as entradas site-preview e admin-preview de .claude/launch.json) e abra http://127.0.0.1:4220 e http://127.0.0.1:4210 no navegador.
Não altere código nem dados nesta etapa. Tudo é protótipo com dados fictícios: não há backend, variável de ambiente ou integração real.
```

## Estrutura

```text
admin/   painel (Vite, React 19, TypeScript, lucide-react, CSS puro com tokens)
  src/App.tsx            casca, navegação por hash, paleta
  src/views/             Hoje, Conversas, Pedidos, Outros (follow-up, catálogo, regras, integrações)
  src/data.ts            dados fictícios
  tests/painel.spec.ts   Playwright
site/    loja (mesma stack)
  src/App.tsx            página, busca por caminhonete, catálogo, produto, carrinho
  src/hitch3d.ts         engate em 3D com cotas, WebGL puro, sem biblioteca
  src/wave.ts            onda de partículas da primeira dobra, WebGL puro
  src/data.ts            dados fictícios
  tests/loja.spec.ts     Playwright
docs/escopo.md           escopo em fases
.claude/skills/          skills de design usadas pelo Claude Code (taste-skill, web-design-guidelines)
skills/awesome-design-md referência de formato do DESIGN.md
```

## Observações

- O `CLAUDE.md` cita uma base de conhecimento em `~/.claude/knowledge-base/`. Ela é local, fica fora do repositório e não é necessária para rodar.
- As pastas `.claude/skills/` e `skills/awesome-design-md/` são projetos de terceiros (Leonxlnx/taste-skill, vercel-labs/agent-skills e VoltAgent/awesome-design-md), copiados aqui como ferramenta de trabalho, com as licenças dos autores.
- O modelo 3D é desenhado por código com medidas de exemplo. Ele será refeito quando a Artmetal enviar fotos e o desenho técnico das peças.
