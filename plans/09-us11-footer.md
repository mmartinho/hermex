# Plano — US11: organismo Footer (HRMX-11)

> **Status: IMPLEMENTADO** em 2026-11-30 (plano aprovado na mesma data; sem commit — fica com o Agente Líder após o `code-reviewer`), conforme o workflow da skill `/plan-frontend-issue-from-linear`.
> Branch: `aula-5` (a atual; sem branch nova).
> Issue: [HRMX-11](https://linear.app/mmartinho/issue/HRMX-11/us11-criar-organismo-footer) — **Backlog**, prioridade High, milestone Frontend, projeto Home Page. Bloqueia a HRMX-13 (US12 — template HomePage).

## 0. Pré-requisitos

- MCP do Linear disponível (leitura). Estados do Hermex Team (conferidos no plano 07): Backlog, Todo, **In Progress**, **In Review**, Done, Canceled, Duplicate.
- MCP do Figma disponível; skill `figma:figma-design-to-code` carregada antes de `get_design_context`.
  O `get_variable_defs` falhou por limite de chamadas do plano Starter do Figma: os tokens foram conferidos pelo
  código de referência do `get_design_context` (que traz as variáveis com fallback) e pelo `globals.css`.
- MCP `wcag-mcp` disponível (critérios consultados na seção 4).

## 1. Spec obtida

`get_issue HRMX-11` (com relações): sem comentários, sem anexos e **sem link do Figma**. O design foi localizado
pelo mapeamento do plano 02 ("Rodapé" `88:1226`): arquivo "Hermex | Locadora de veículos",
[componente Rodapé no Figma](https://www.figma.com/design/xH1Iw9FAFUBUN28zYdWBJH/Hermex-%7C-Locadora-de-ve%C3%ADculos?node-id=88-1226).

## 2. Leitura da spec

| Item | Conteúdo |
|------|----------|
| Contexto | Rodapé no fundo de todas as páginas: fundo escuro, logo invertido, créditos e links das redes sociais |
| Telas/estados | Sem loading/erro/vazio de dados (estático). Único estado "vazio" possível: lista de redes vazia |
| Componentes | `Footer` em `organisms/Footer.tsx`; reaproveitar `Logo` e `SocialIcon`; **não criar componentes novos** |
| Integrações | Nenhuma: sem fetch; hrefs das redes via props; textos de crédito fixos |
| Esquerda | Logo invertido + "Desenvolvido por Alura. Projeto fictício sem fins comerciais." + subtexto "O carro ideal para sua viagem." |
| Direita | "Siga nossas redes:" + ícones WhatsApp, Instagram, TikTok |
| Cores | Fundo `brand-secondary-pure` (#1D2F40); textos brancos |
| Responsividade | Largura 100%; empilha em mobile |
| Stack e padrões | `organisms/Footer.tsx`, barrel `organisms/index.ts`, `Footer.stories.tsx`, Tailwind (flex, justify-between) |
| Critérios de aceite | Ver o checklist da etapa 8 |
| Verificação | `pnpm web:dev`, comparar com o Figma, clicar nos ícones e confirmar nova aba, listar itens não atendidos |

## 3. Design (Figma)

Componente **Rodapé** (`88:1226`) com três variantes, lidas com `get_design_context`:

| Variante | Node | Layout |
|----------|------|--------|
| 1920 | `48:600` | `px 220` / `py 32`, conteúdo com 1480px. **Três colunas** numa linha, `justify-between`, `items-start`: (1) logo 180×60 + "O carro ideal para sua ocasião" (`gap 24`); (2) crédito "Desenvolvido por Alura…"; (3) "Siga nossas redes:" (`heading-xs`) + ícones 32×32 com `gap 8` (`gap 16` entre título e ícones). Altura ≈ 167px |
| 768 | `88:1227` | `px 60` / `py 32`, `gap 32`, coluna centralizada: crédito **no topo** (centralizado); abaixo, linha `justify-between items-center` com (logo + slogan) à esquerda e (título + ícones) à direita. Altura ≈ 218px |
| 360 | `88:1277` | `px 60` / `py 32`, `gap 32`, tudo empilhado e centralizado: crédito (largura total, alinhado à esquerda, quebra em 2 linhas), logo, slogan, título e ícones (`gap 24`). Altura ≈ 340px |

Tokens: fundo `--brand-color-secondary-dark` **#23384d** (= `secondary-dark` no `globals.css`); textos `neutral-white`;
tipografia `body-md` (Inter 16/1.2) e `heading-xs` (Exo 2 Bold 25/1.25). Logo "Hermex logo 2" (= `Logo variant="inverse"`,
mesmas posições em % já usadas no átomo). Ícones WhatsApp/Instagram/TikTok 32×32 em laranja (já exportados em `public/social`).

### Mapeamento design → código existente

| Elemento do Figma | Componente |
|-------------------|------------|
| "Hermex logo 2" | átomo `Logo` com `variant="inverse"` |
| Slogan e crédito (`body-md`, branco) | átomo `Text` (`size="md"`, `className="text-neutral-white"`) |
| "Siga nossas redes:" (`heading-xs`) | átomo `Heading` (`size="xs"`, tag definida na decisão 4) |
| Ícones sociais | molécula `SocialLinks` (lista `ul` de links 32×32, `target="_blank"` + `rel="noopener noreferrer"`) |

Nenhum asset novo: os SVGs do logo (`public/brand/hermex-logo-inverse-*.svg`) e das redes (`public/social/*.svg`) já existem.

## 4. Planejamento

### Referências no código (coesão e não regressão)

- `organisms/Header.tsx` (US07): organismo presentacional, Server Component, container centralizado com
  `max-w-*`, breakpoints mobile `< md` / tablet `md`–`lg` / desktop `≥ lg`, `p-4` no mobile e `md:px-15`.
- `molecules/SocialLinks.tsx`: já resolve ícones, nomes e nova aba; exporta os tipos `SocialNetwork` e `SocialLink`.
- `atoms/Logo.tsx`: variantes `default` / `inverse`; `role="img"` + `aria-label="Hermex locadora"`.
- `templates/PublicTemplate.tsx`: tem hoje um `<footer>` provisório do bootstrap (classes `slate`/`dark:`), fora do `<main>`.
- `templates/PrivateTemplate.tsx`: não tem rodapé.
- `.storybook/preview.ts`: fundo "Azul (rodapé)" = #23384d (coincide com o Figma).
- Next 16: o Footer não usa API nova do Next (só `next/image`, já usada dentro de `Logo`/`SocialLinks`), então não há
  guia específico em `node_modules/next/dist/docs/` a seguir; continua Server Component, sem `'use client'`.

### Divergências entre a spec, o Figma e o repositório

| # | Divergência | Proposta |
|---|-------------|----------|
| D1 | Spec: fundo `brand-secondary-pure` (#1D2F40). Figma: `brand-color-secondary-dark` (#23384d). No código: `secondary` = #1d2f40 e `secondary-dark` = #23384d (não existe token `brand-secondary-pure`) | **Pergunta 1** |
| D2 | Spec: slogan "O carro ideal para sua **viagem**." Figma: "O carro ideal para sua **ocasião**" (sem ponto) | **Pergunta 2** |
| D3 | Spec: crédito e slogan à esquerda, junto do logo. Figma: crédito numa coluna central (1920) ou no topo (768/360) | **Pergunta 3** |
| D4 | Spec: `SocialIcon` com `platform` e `href`. Código: não existe `SocialIcon`; existe a molécula `SocialLinks` (`links: { network, href }[]`) | Usar `SocialLinks` (equivalente; a spec proíbe criar componentes) |
| D5 | Spec: `Logo variant="inverted"`. Código: a variante chama-se `inverse` | Usar `variant="inverse"` |
| D6 | Spec: `pnpm web:dev`. Projeto: `pnpm dev:web` | Usar `pnpm dev:web` |
| D7 | Figma 360: `px 60`. Em 320px sobram 200px e "Siga nossas redes:" (≈ 210px em 25px bold) estoura → rolagem horizontal (WCAG 1.4.10) | `p-4` no mobile, como o Header; `md:px-15` a partir de 768 |
| D8 | Figma 360: crédito alinhado à esquerda; o resto centralizado | Seguir o Figma (`text-left` no crédito, largura total) |
| D9 | `SocialLinks` não avisa que o link abre em nova aba (`aria-label="Hermex no WhatsApp"`) | **Pergunta 5** |
| D10 | Spec: "aparece no fundo de todas as páginas". `PublicTemplate` tem um rodapé provisório e o `PrivateTemplate`, nenhum | **Pergunta 6** |

### Decisões do usuário

Respostas do usuário (2026-11-30, repassadas pelo Agente Líder): **1a, 2a, 3a, 4a, 5a, 6a, 7a** — fundo `secondary-dark`,
slogan "O carro ideal para sua ocasião", layout do Figma, título `h2`, aviso de nova aba no `aria-label` de
`SocialLinks`, integração nos templates só na HRMX-13 e prop `socialLinks: SocialLink[]`.

Perguntas apresentadas:

1. **Cor de fundo (D1)** — (a) `bg-secondary-dark` (#23384d), como o Figma e o fundo "Azul (rodapé)" do Storybook;
   (b) `bg-secondary` (#1d2f40), o valor da spec. Ambas passam no contraste (branco: 12,04:1 em (a), 13,70:1 em (b)).
   **Recomendação: (a)**, seguir o Figma, como foi feito no Header (US07).
2. **Texto do slogan (D2)** — (a) "O carro ideal para sua ocasião" (Figma); (b) "O carro ideal para sua viagem." (spec).
   **Recomendação: (a)**, Figma, por coerência com o restante do visual.
3. **Posição do crédito (D3)** — (a) seguir o Figma: 3 colunas no desktop (logo+slogan | crédito | redes) e crédito no
   topo no tablet/mobile; (b) seguir a spec: crédito e slogan sob o logo à esquerda, redes à direita, empilhando no mobile.
   **Recomendação: (a)**. A ordem no DOM fica logo → slogan → crédito → redes; no tablet/mobile o crédito sobe com
   `order-first` (só muda a ordem visual de um texto estático; a ordem de foco, que só passa pelos links sociais, não muda).
4. **"Siga nossas redes:" como título (WCAG 1.3.1)** — (a) `Heading size="xs" as="h2"`, seguido da lista
   (navegável por títulos; o rodapé fica depois do `h1` da página, sem pular nível);
   (b) `Heading as="p"` (só visual, sem entrar na hierarquia de títulos). **Recomendação: (a)**.
5. **Aviso de nova aba (D9)** — os links sociais abrem em nova aba (exigido pela spec). Avisar é técnica consultiva
   (G201, ligada a 3.2.1/3.2.2; o critério que cobre janelas novas, 3.2.5, é AAA), então não é falha AA, mas é a boa prática
   de UX. (a) Ajustar o `aria-label` em `SocialLinks` para "Hermex no WhatsApp (abre em nova aba)" — muda só o texto
   acessível da molécula, sem mudar a API nem afetar outras telas (ela só é usada na própria story);
   (b) deixar como está. **Recomendação: (a)**.
6. **Uso nos templates (D10)** — (a) só criar o organismo e a story; a troca do rodapé provisório do `PublicTemplate`
   (e a inclusão no `PrivateTemplate`), com as URLs reais das redes, fica para a HRMX-13; (b) já substituir o rodapé
   provisório do `PublicTemplate` agora (exige definir as URLs das redes nesta issue). **Recomendação: (a)**, pois a spec
   limita o escopo a `Footer.tsx`, barrel e story, e as URLs ainda não estão definidas.
7. **Formato da prop das redes** — (a) `socialLinks: SocialLink[]` (reusa o tipo de `SocialLinks`; a ordem e quais redes
   aparecem ficam com quem usa); (b) três props `whatsappHref`, `instagramHref`, `tiktokHref`.
   **Recomendação: (a)**. Com lista vazia, a coluna "Siga nossas redes:" não é renderizada (evita título sem conteúdo).

### Decisões técnicas

- Server Component, sem estado, sem fetch e sem `'use client'`.
- Raiz `<footer>` com `w-full` e o fundo da decisão 1. Fora de `<main>`/`<article>`/`<section>`, o `<footer>` vira o
  landmark `contentinfo` (WCAG 1.3.1, técnica ARIA11): os templates devem colocá-lo fora do `<main>` (anotado no JSDoc).
- Container `mx-auto max-w-370` (1480px, como no Figma 1920) com `px-4 py-8` no mobile e `md:px-15` a partir de 768;
  em telas largas o container centraliza (equivale ao `px 220` do Figma em 1920).
- Layout (se aprovada a decisão 3a):
  - `< md`: `flex-col items-center gap-8` (crédito `w-full text-left`, bloco logo+slogan centralizado, bloco redes centralizado, `gap-6`);
  - `md`–`lg`: crédito no topo centralizado; abaixo, linha `justify-between items-center` com logo+slogan e redes;
  - `≥ lg`: uma linha `justify-between items-start` com três colunas (crédito com `order-none` no meio).
- Textos com `Text size="md" className="text-neutral-white"`; título com `Heading size="xs"` + `text-neutral-white`.
  Sem alturas fixas em contêineres de texto (zoom 200% / espaçamento de texto, WCAG 1.4.4 e 1.4.12); o crédito pode quebrar linha.
- Logo: `Logo variant="inverse"` (180×60 em todas as larguras, como no Figma), sem link (o design não indica link).
- Redes: `Heading` seguido de `SocialLinks links={socialLinks}`. O `ul` **não** é ligado ao título por
  `aria-labelledby`: isso exigiria mudar a API de `SocialLinks` (hoje só `links` e `className`), e envolver os dois numa
  `<section aria-labelledby>` criaria um landmark `region` extra dentro do rodapé. O título imediatamente antes da lista
  já dá o contexto (1.3.1 pela estrutura título + lista).
- Contraste (calculado com a fórmula de luminância relativa da WCAG):

  | Combinação | Fundo #23384d (a) | Fundo #1d2f40 (b) | Requisito |
  |------------|-------------------|-------------------|-----------|
  | Texto `neutral-white` (16px e 25px bold) | 12,04:1 | 13,70:1 | 4,5:1 (1.4.3) — passa |
  | Ícones laranja `primary` #f29849 | 5,37:1 | 6,11:1 | 3:1 (1.4.11) — passa |
  | Foco `focus` #ff00d0 | 3,53:1 | 4,02:1 | 3:1 (1.4.11 / 2.4.7) — passa |

  Diferente do caso branco sobre `primary` (≈ 2,2:1), aqui não há conflito design × WCAG. O logo é logotipo (isento do 1.4.3).
- Alvos: ícones 32×32 com `gap-2` (8px) → passam no 2.5.8 (mínimo 24×24). Abaixo dos 44×44 preferidos; mantidos
  conforme o Figma (aumentar seria decisão de design — anotado como observação, não como pergunta).
- Foco: o `SocialLinks` já usa `outline-1 outline-solid outline-offset-2 outline-focus` (mesmo padrão do logo no Header);
  visível sobre o fundo escuro (3,53:1). O rodapé não é sobreposto por nada fixo (Header não é `fixed`), então 2.4.11 ok.
- Sem dependências novas e sem componentes novos.

### Critérios WCAG consultados no `wcag-mcp`

- 1.3.1 Info e Relações — ARIA11 (landmarks), título + lista.
- 1.4.3 Contraste (Mínimo) — G18 (4,5:1), G145 (3:1 texto grande); F24 (definir fundo e cor do texto juntos).
- 1.4.11 Contraste Não Textual — F78 (foco); ícones e indicador de foco ≥ 3:1.
- 2.4.4 Finalidade do Link (Em Contexto) — ARIA8 (`aria-label` nos links só com ícone; já atendido em `SocialLinks`).
- 2.5.8 Tamanho do Alvo (Mínimo) — C42.
- 3.2.5 Mudança Mediante Solicitação (AAA) — G200; G201 (aviso de nova janela, consultiva para 3.2.1/3.2.2).
- Não consultados no MCP (aplicados pela regra prática): 1.4.10 Refluxo, 1.4.4/1.4.12, 2.4.7, 2.4.11.

### Arquivos

| Arquivo | Alteração |
|---------|-----------|
| `apps/web/src/components/organisms/Footer.tsx` | **Novo**. Organismo `Footer` com prop `socialLinks` (decisão 7) e layout responsivo; cabeçalho e JSDoc |
| `apps/web/src/components/organisms/Footer.stories.tsx` | **Novo**. Stories `Desktop` (padrão, `layout: 'fullscreen'`), `Tablet` (viewport `tablet`), `Mobile` (viewport `mobile1`, 320px) e `SemRedes` (`socialLinks: []`); URLs de exemplo genéricas (`https://wa.me/`, etc.) |
| `apps/web/src/components/organisms/index.ts` | Exporta `Footer`; atualiza "Data Atualização" |
| `apps/web/src/components/molecules/SocialLinks.tsx` | **Só se aprovada a decisão 5a**: `aria-label` com "(abre em nova aba)"; atualiza cabeçalho |
| `apps/web/src/components/templates/PublicTemplate.tsx` | **Só se aprovada a decisão 6b**: troca o `<footer>` provisório pelo `Footer` |

### ToDo

- [x] Plano aprovado pelo usuário (com as respostas às perguntas 1–7)
- [x] Mover a HRMX-11 para **In Progress** (Agente Líder)
- [x] Criar `Footer.tsx`
- [x] Exportar no barrel `organisms/index.ts`
- [x] (5a) Ajustar o `aria-label` de `SocialLinks`
- [x] Criar `Footer.stories.tsx`
- [x] Prettier, lint, typecheck, build e build do Storybook (sem violações do addon a11y)
- [x] Validar no Storybook/navegador em 320, 768 e 1280 px, teclado e árvore de acessibilidade
- [x] Checklist contra a spec
- [ ] Mover para **In Review**, comentar na issue e commit (Agente Líder)

## 5. Marcar como "In Progress"

`save_issue(id: "HRMX-11", state: "In Progress")` após a aprovação, antes da primeira alteração de código (Agente Líder).

## 6. Implementação

Conforme "Decisões técnicas" e "Arquivos" acima. Qualquer desvio (ex.: mudar a API de `SocialLinks` ou `Logo`) será
reportado antes e registrado aqui.

## 7. Validação no navegador

- `pnpm storybook` → Organismos/Footer em 320, 768 e 1280 px (e 1920 para comparar com o Figma): sem rolagem horizontal,
  layout das três faixas igual aos screenshots `48:600`, `88:1227` e `88:1277`.
- Teclado: Tab percorre só os três links sociais, com foco visível; Enter abre em nova aba (`rel="noopener noreferrer"`).
- Árvore de acessibilidade (`read_page`): landmark `contentinfo`, imagem "Hermex locadora", título nível 2 (se 4a),
  lista com 3 links nomeados.
- Addon a11y nas stories sem violações; console sem erros/warnings novos.
- Se a decisão 6b for aprovada: `pnpm dev:web` → `http://localhost:3000/` e `/login`, mais `pnpm a11y` nessas rotas.

## 8. Conferência contra a spec

- `pnpm --filter web lint`, `pnpm typecheck`, `pnpm build:web`, `pnpm build:storybook` (a web não tem Jest).

Checklist (critérios da spec, com as decisões acima):

- [x] Footer renderiza com o fundo decidido (decisão 1)
- [x] Logo invertido visível à esquerda
- [x] Textos de créditos em branco
- [x] Ícones de redes sociais à direita com links funcionais, abrindo em nova aba
- [x] Responsivo: empilha em mobile (sem rolagem horizontal em 320px)
- [x] Story no Storybook renderiza corretamente
- [x] Sem fetch; hrefs via props; textos de crédito fixos; nenhum componente novo além do `Footer`

Resultado (2026-11-30): `pnpm --filter web lint`, `pnpm typecheck`, `pnpm build:web`, `pnpm build:storybook` e
`prettier --check` ok. Medido no Storybook (iframes de 320, 360, 768, 1024, 1280 e 1920 px): sem rolagem horizontal;
alturas 349px (320/360; Figma 340), 219px (768; Figma 218), 187px (1024, crédito quebra em 2 linhas) e 168px
(1280/1920; Figma 167); em 1920 o conteúdo começa em x = 220, como no Figma. Fundo `rgb(35, 56, 77)`.
Árvore de acessibilidade: `contentinfo` > img "Hermex locadora", textos, heading nível 2 "Siga nossas redes:" e lista
com 3 links "Hermex no … (abre em nova aba)" (`target="_blank"`, `rel="noopener noreferrer"`). Teclado: Tab percorre
só os 3 links, com contorno `focus` visível. axe-core (regras WCAG 2.0–2.2 A/AA + best-practice) em `#storybook-root`
das 4 stories: 0 violações. Console sem erros/warnings.

Ressalvas:

- Ajuste em relação às decisões técnicas: o padding (`px-4 py-8 md:px-15`) ficou no `<footer>` e o `max-w-370` no
  contêiner interno, para o conteúdo ter 1480px em 1920 (com o padding no contêiner sobravam só 1360px).
- Mobile: o espaço entre o bloco do logo e o das redes é 32px (Figma 360: 24px), por usar um único `gap-8` no contêiner.
- `pnpm a11y` na página inteira do iframe do Storybook acusa `document-title`, `landmark-one-main` e
  `page-has-heading-one`: são regras de página, inerentes a um componente isolado (não do Footer). A rota real será
  conferida quando o Footer entrar nos templates (HRMX-13).

## 9. Marcar como "In Review"

`save_issue(id: "HRMX-11", state: "In Review")` e comentário com resumo, arquivos, checklist, divergências e instruções
de verificação (Agente Líder, após o `code-reviewer`).

## 10. Commit e próximos passos

- Commit na `aula-5`: `feat(web): cria o organismo Footer` (Agente Líder).
- `apps/web/AGENTS.md`, se regenerado pelo `next dev`, fica fora do commit.
