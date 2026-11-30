# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão geral

Hermex é uma locadora de veículos. Monorepo PNPM (`pnpm-workspace.yaml`) com três pacotes:

- `apps/web` — Next.js 16 (App Router, Tailwind 4, Atomic Design, Auth.js v5, Apollo Client)
- `apps/api` — Nest.js 11 (GraphQL code-first/Apollo, Prisma 7 + `@prisma/adapter-pg`, JWT/Passport), Postgres 17 via `docker-compose.yaml`
- `packages/shared` — `@hermex/shared`, tipos/constantes comuns; consumido a partir de `dist/`, então **precisa ser compilado** (`pnpm build:shared`) após alterações. `pnpm dev` e `postinstall` já fazem isso.

Requer pnpm 12. O Node 24 é fixado por projeto via `devEngines.runtime` no `package.json` raiz: o pnpm o baixa no `pnpm install` e o usa em todos os scripts `pnpm ...`, sem tocar no Node global (`node` digitado direto no terminal continua sendo o global). Os planos de implementação ficam em `plans/` e o PRD em `PRD.md`. Documentação em português; código e cabeçalhos de arquivo seguem o formato de comentários do CLAUDE.md global do usuário.

## Git
- Repositório único do monorepo (remoto `origin`: github.com/mmartinho/hermex). `apps/web` e `apps/api` **não** podem ter `.git` próprio — scaffolders como `create-next-app` e `nest new` criam um; remova-o.
- Branches por aula do curso (`aula-1`, `aula-2`, ...), não por feature.
- Branches **acumulativas**: cada `aula-N` nasce da `aula-(N-1)` (não da `main`), então a mais recente contém as alterações de todas as anteriores. O PR de cada aula usa a aula anterior como base (ex.: `aula-2` → `aula-1`).
- A `main` é a branch padrão no GitHub e aponta para a versão consolidada mais recente. Não se commita direto nela: ao fim de cada aula, avança por fast-forward até a `aula-N` (`git fetch . aula-N:main` e `git push origin main`), sem merge commit, squash ou rebase.
- Mensagens em **Conventional Commits, em português do Brasil**: `tipo(escopo opcional): descrição` com tipo em inglês (`feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `style`, `perf`, `build`, `ci`) e descrição/corpo em pt-BR, no imperativo da 3ª pessoa e minúscula (ex.: `feat(api): adiciona resolver de reservas`). Escopos usuais: `web`, `api`, `shared`. Mudança incompatível: `!` após o tipo e rodapé `BREAKING CHANGE:`.

## Comandos (rodar na raiz)

Os scripts da raiz usam `--filter`, então não é preciso entrar nas pastas.

- Setup: `pnpm install`, copiar `.env.example` → `.env`, `apps/api/.env.example` → `apps/api/.env`, `apps/web/.env.example` → `apps/web/.env.local`; depois `pnpm db:up`, `pnpm db:migrate`, `pnpm db:seed`
- Dev: `pnpm dev` (web :3000 + API :4000/graphql); `pnpm dev:web` / `pnpm dev:api` isolados
- Build: `pnpm build` (shared → api → web)
- Qualidade: `pnpm lint`, `pnpm typecheck`, `pnpm format` / `pnpm format:check`
- Storybook (só web): `pnpm storybook` (:6006), `pnpm build:storybook` (saída em `apps/web/storybook-static`, ignorada)
- Acessibilidade (só web): `pnpm a11y <url...>` roda o axe (`@axe-core/cli`, regras WCAG 2.0–2.2 A/AA + best-practice) numa página já servida (ex.: `pnpm a11y http://localhost:3000/login`) e sai com código 1 se houver violação. Rotas privadas exigem sessão e o CLI não faz login: teste-as no navegador. Pré-requisito, uma vez por máquina: `pnpm dlx browser-driver-manager install chrome`, que baixa Chrome for Testing + chromedriver da mesma versão em `~/.browser-driver-manager` (o CLI lê de lá; o build do pacote `chromedriver` fica desligado em `allowBuilds`)
- Testes (só a API tem Jest): `pnpm test:api`; um arquivo/teste: `pnpm api test auth.service` ou `pnpm api test -t "nome do teste"`
- Prisma: `pnpm db:migrate --name <nome>` (sem `--`: com ele o Prisma ignora o nome e trava no prompt interativo), `db:generate`, `db:studio`, `db:deploy`. O client gerado fica em `apps/api/src/generated/prisma` (não editar à mão)
- Comando arbitrário num pacote: `pnpm web <cmd>`, `pnpm api <cmd>`, `pnpm shared <cmd>`

## Arquitetura

### Fluxo do schema GraphQL
O schema é **code-first**: a API gera `apps/api/src/schema.gql` ao subir. O front deriva tipos dele com `pnpm codegen` (GraphQL Codegen client-preset), lendo as operações de `apps/web/src/graphql/**/*.graphql` e gerando `apps/web/src/gql/`. Ao mudar resolvers/models: subir a API → `pnpm codegen`.

### Autenticação (atravessa web e api)
- A **API é a fonte da verdade**. No login social (Google/Facebook) ou email/senha, o servidor Next (`apps/web/src/auth.ts`) chama a mutation `authenticateWithProvider`, protegida pelo header `x-internal-api-key` (`InternalApiKeyGuard`), que cria/vincula o usuário e devolve o JWT da API.
- `INTERNAL_API_KEY` deve ter o **mesmo valor** em `apps/api/.env` e `apps/web/.env.local`.
- O JWT da API vive no token de sessão do Auth.js (cookie httpOnly) e nunca vai ao navegador. Client Components falam com a API via proxy `apps/web/src/app/api/graphql/route.ts`, que anexa o token no servidor.
- Conta social só é vinculada a usuário existente se o provedor garantir email verificado (Google); senão retorna erro de conflito.
- Na API: `auth/` (guards `GqlAuthGuard`, `RolesGuard`, `InternalApiKeyGuard`, strategy JWT, decorators `@CurrentUser`/`@Roles`), `common/graphql/format-error.ts` mapeia status HTTP para `extensions.code` (ex.: 409 → `CONFLICT`), `config/env.validation.ts` valida o ambiente.

### Front-end
- Componentes em Atomic Design: `src/components/{atoms,molecules,organisms,templates}` com `index.ts` de barrel em cada nível. Cada componente tem uma story ao lado (`Componente.stories.tsx`).
- Design system do Figma em `src/app/globals.css` (`@theme`): cores (`primary`, `secondary`, `neutral-*`, `focus`…), tipografia (`text-heading-*`, `text-body-*`, fontes em `src/app/fonts.ts`), sombras `shadow-elevation-*`. Use esses tokens, não cores/tamanhos arbitrários. Ícones: `<Icon name="…" />` (Material Icons). Só modo claro.
- Tailwind 4: o Next usa `@tailwindcss/turbopack`; o Storybook usa `@tailwindcss/vite` (em `.storybook/main.ts`). Ao usar `outline-none` + `focus-visible:outline-*`, declare também `focus-visible:outline-solid`.
- Rotas em grupos `(public)` e `(private)`; o grupo privado é protegido por layout + `src/proxy.ts`.
- Next 16: `proxy.ts` substitui `middleware.ts`, e **Cache Components está ativo** — leituras de sessão/dados dinâmicos devem ficar sob `<Suspense>`.

## Subagents (`.claude/agents/`)

- `backend-api` (apps/api) e `frontend-web` (apps/web) implementam; `code-reviewer` revisa e não edita código.
- O `backend-api` e o `frontend-web` recebem do Agente Líder (sessão principal) o id/link da issue do Linear e **sempre planejam primeiro**, com as skills `plan-backend-issue-from-linear` e `plan-frontend-issue-from-linear`, respectivamente: escrevem o plano em `plans/` e devolvem o resumo com as perguntas em aberto. O líder leva o plano ao usuário e, só com aprovação explícita, retoma o mesmo subagent via `SendMessage` (com as respostas) para implementar. Status/comentário no Linear e commit continuam com o líder.
- Toda entrega de um subagent implementador passa pelo `code-reviewer` antes de seguir (validação final, commit, status no Linear). Informe ao revisor qual subagent fez o trabalho e o plano/issue.
- Veredito **APROVADO**: o subagent/fluxo prossegue. **CORREÇÕES NECESSÁRIAS**: repasse a "Mensagem para o subagent" do relatório, sem editar, ao mesmo subagent (via `SendMessage`, mantendo o contexto dele) e, após a correção, chame o revisor de novo.
- No máximo 3 rodadas de correção; se ainda houver achados, ou se um achado exigir decisão de produto/design (ex.: cores do design system), pare e leve ao usuário.

### Fluxo do time de agentes

```mermaid
flowchart TD
    U([Usuário]) -- "issue do Linear (id/link)" --> L

    subgraph Lider["Agente Líder (sessão principal)"]
        L[Recebe a issue e escolhe o especialista<br/>apps/api → backend-api · apps/web → frontend-web]
        AP{Usuário aprova<br/>o plano?}
        IP[Move a issue para In Progress]
        CNT{Rodada de<br/>correção ≤ 3?}
        FIM[Move a issue para In Review + comentário<br/>commit · PR se pedido]
    end

    subgraph Especialista["backend-api / frontend-web"]
        P[Fase 1 · Planejamento<br/>skill plan-backend/frontend-issue-from-linear<br/>passos 0–3 back / 0–4 front<br/>só leitura + plano em plans/ AGUARDANDO APROVAÇÃO]
        I[Fase 2 · Execução<br/>plano APROVADO → implementa, testa,<br/>valida no navegador se front e confere a spec<br/>plano IMPLEMENTADO]
        C[Aplica as correções do revisor]
    end

    subgraph Revisor["code-reviewer (só lê e verifica)"]
        R{Veredito}
    end

    L -- "Agent: id/link da issue" --> P
    P -- "resumo do plano + perguntas em aberto" --> L
    L -- "apresenta plano e perguntas" --> U
    U -- "resposta" --> AP
    AP -- "ajustes pedidos<br/>SendMessage" --> P
    AP -- "aprovado + respostas" --> IP
    IP -- "SendMessage: pode implementar" --> I
    I -- "relatório de entrega<br/>(subagent não chama subagent)" --> L
    L -- "Agent: repassa a implementação<br/>(subagent + plano/issue + arquivos)" --> R
    R -- "CORREÇÕES NECESSÁRIAS" --> CNT
    CNT -- "sim · repassa a mensagem<br/>sem editar (SendMessage)" --> C
    C -- "nova entrega" --> R
    CNT -- "não, ou decisão de<br/>produto/design" --> U
    R -- "APROVADO" --> FIM
    FIM -- "entrega concluída" --> U
```

Subagents não invocam outros subagents (não têm a ferramenta `Agent`): toda passagem entre especialista e revisor é feita pelo líder, que recebe o relatório de entrega e chama o `code-reviewer`.

Quando a issue envolve web e API, o líder planeja primeiro com o `backend-api` (contrato GraphQL), roda `pnpm codegen` após a entrega da API e só então segue com o `frontend-web`. O `frontend-web` registra no plano o contrato de API que estiver faltando.

## Restrições de versão (não "atualizar" sem checar)
- **Nest 11** e **GraphQL Codegen CLI 7 + client-preset 5** são mantidos por decisão do projeto. O motivo original (Nest CLI 12 e Codegen CLI > 7 quebravam no Node 22.13 com `ERR_REQUIRE_CYCLE_MODULE`) deixou de existir com o Node 24 (Nest CLI 12 e Codegen CLI 8 iniciam normalmente nele), mas a migração para Nest 12 / Codegen 8 não foi feita nem validada — não atualizar sem pedido explícito.
- Prisma fixado em 7.10.1 (o `latest` do npm era um RC do Prisma 8); usa `prisma.config.ts` e adapter `pg`.
- `bcryptjs` em vez de `bcrypt` (evita build nativo no Windows). Scripts de build de dependências são controlados por `allowBuilds` em `pnpm-workspace.yaml`.
