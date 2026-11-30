# Plano — US03: filtrar veículos por categoria (HRMX-14)

> **Status: IMPLEMENTADO** em 2026-11-30 (aprovado na mesma data), conforme o workflow da skill `/plan-backend-issue-from-linear`.
> Branch: `aula-5` (criada a partir da `aula-4`).
> Issue: [HRMX-14](https://linear.app/mmartinho/issue/HRMX-14) — **In Review**, prioridade High, milestone Backend.

## 0. Pré-requisitos

- MCP do Linear disponível (conferido).
- Estados do Hermex Team (conferidos no plano 06): Backlog, Todo, **In Progress**, **In Review**, Done, Canceled, Duplicate.
- Postgres local no ar para a verificação manual (`pnpm db:up`).

## 1. Spec obtida

`get_issue HRMX-14` (com relações), sem comentários.

- Bloqueada por HRMX-5 (US02, domínio Category) e HRMX-12 (US01, campos do Vehicle), ambas implementadas na `aula-4`.
- Bloqueia HRMX-15 (US04, paginação), HRMX-16 (US06, busca por data e local) e HRMX-18 (US14, filtro no front).

## 2. Leitura da spec

| Item | Conteúdo |
|------|----------|
| Contexto | O dropdown "Selecione a categoria" da home filtra o grid. A home só mostra veículos disponíveis |
| Contrato | `vehicles(categoryId: ID)`: a query existente ganha um argumento opcional. Nenhuma query nova |
| Regras | `categoryId` opcional (omitido = todos os disponíveis); sempre `available: true`; categoria populada (`category { id, name }`); um único método com `where` condicional do Prisma |
| Restrições | Sem query nova; sem filtro em memória (o `where` vai para o banco); nunca retornar `available: false` |
| Stack e padrões | `@Args` com `{ nullable: true }`; `prisma.vehicle.findMany({ where, include: { category: true } })`; testes com mock do `PrismaService` |
| Critérios de aceite | Ver o checklist da etapa 7 |
| Verificação | Testes passando; playground com e sem `categoryId`; comparação da implementação com a spec |

## 3. Planejamento

### Referências no código (coesão e não regressão)

- `apps/api/src/vehicles/vehicles.resolver.ts`: query `vehicles` atual (`findMany` com `include` e `orderBy` por marca e modelo, conversão de `dailyRate`). É o único arquivo de código alterado.
- `apps/api/src/vehicles/vehicles.resolver.spec.ts`: padrão de teste com `prisma` mockado e `makeVehicle()`.
- `apps/api/src/auth/auth.resolver.ts`: único uso atual de `@Args` no projeto.
- `apps/api/prisma/schema.prisma`: `Vehicle.categoryId String?` com `@@index([categoryId])`; `Category.id` é `cuid()` em coluna `text`. Um id inexistente (ex.: `"inexistente"`) não gera erro de tipo no Postgres, só lista vazia.

### Divergências entre a spec e o repositório

| Divergência | Tratamento |
|-------------|------------|
| A spec cita `localhost:3001/graphql` | A API roda em `http://localhost:4000/graphql` |
| A spec cita `pnpm --filter @hermex/api test` | O pacote se chama `api`: `pnpm --filter api test` (ou `pnpm test:api`) |
| Hoje `vehicles` retorna também os indisponíveis (o seed tem um com `available: false`) | Mudança de comportamento pedida pela spec. Não há consumidor no front (nenhum `.graphql` usa `vehicles`), então não quebra nada. A descrição da query no schema é atualizada |
| Argumento nullable aceita `null` explícito | `categoryId: null` é tratado como omitido. Repassar `null` ao Prisma buscaria os veículos **sem** categoria |
| Veículos sem categoria (`categoryId` nulo, permitido pela US01) | Aparecem na lista sem filtro (se disponíveis); nunca aparecem num filtro por categoria |

### Decisões do usuário (2026-11-30)

1. Implementar na **nova branch `aula-5`**, criada a partir da `aula-4`.
2. `categoryId: ""` (string vazia) é **tratado como omitido**, igual a `null`: retorna todos os disponíveis.
3. **Sem índice novo nem migration**. O `@@index([categoryId])` atual basta para a frota atual. Rever na US04/US06 se preciso.

### Decisões técnicas

- Argumento: `@Args('categoryId', { type: () => ID, nullable: true }) categoryId?: string | null`. Gera `vehicles(categoryId: ID): [Vehicle!]!` no `schema.gql`.
- Filtro com `where` condicional numa única chamada, tipado com `Prisma.VehicleWhereInput`:
  `where: { available: true, ...(categoryId ? { categoryId } : {}) }`. O teste "truthy" cobre `undefined`, `null` e `""`.
- `include: { category: true }` e `orderBy` (marca, modelo) mantidos.
- Query continua pública e somente leitura. Sem validação extra do id: id inexistente retorna `[]`, não erro.
- Sem dependências novas, sem mudança no `@hermex/shared`.
- `schema.gql` é regenerado ao subir a API. `pnpm codegen` roda para manter `apps/web/src/gql` em dia, mas o front ainda não consulta `vehicles` (isso é a HRMX-18). Nenhuma mudança no código do front.

### ToDo

- [x] Criar a branch `aula-5` a partir da `aula-4`
- [x] Mover a HRMX-14 para **In Progress**
- [x] Argumento `categoryId` e `where` condicional no `VehiclesResolver`
- [x] Testes do resolver (novos casos e ajuste dos existentes)
- [x] Cabeçalhos (Data Atualização), JSDoc e Prettier
- [x] Regenerar `schema.gql` e rodar `pnpm codegen`
- [x] Testes, lint, typecheck e build
- [x] Verificação manual no playground
- [x] Checklist contra a spec
- [x] Commit
- [x] Mover para **In Review** e comentar na issue

## 4. Marcar como "In Progress"

`save_issue(id: "HRMX-14", state: "In Progress")` antes da primeira alteração de código.

## 5. Implementação

1. **Branch:** `git switch -c aula-5` a partir da `aula-4`.
2. **Resolver** (`apps/api/src/vehicles/vehicles.resolver.ts`):
   - importar `Args` e `ID` de `@nestjs/graphql` e `Prisma` de `../generated/prisma/client`;
   - `vehicles(categoryId?)` monta `where: Prisma.VehicleWhereInput` com `available: true` e, se houver `categoryId`, o filtro por categoria;
   - nova descrição da query: "Veículos disponíveis da frota, opcionalmente filtrados por categoria, ordenados por marca e modelo";
   - JSDoc com `@param categoryId`, `@returns`, `@throws`; atualizar cabeçalho (Data Atualização e Descrição).
3. **Schema e codegen:** subir a API (`pnpm dev:api`) para regenerar `apps/api/src/schema.gql` e rodar `pnpm codegen`.

Sem schema Prisma, sem migration, sem seed, sem novo módulo (`nest generate` não é necessário).

## 6. Testes

`apps/api/src/vehicles/vehicles.resolver.spec.ts` (mock do `PrismaService`):

- ajustar o teste de argumentos do `findMany`: sem argumento, `where: { available: true }` junto de `include` e `orderBy`;
- com `categoryId: 'category-hatch'`: `where: { available: true, categoryId: 'category-hatch' }`;
- `null` e `""` geram o mesmo `where` da chamada sem argumento;
- id inexistente: o Prisma devolve `[]` e o resolver devolve `[]` sem erro;
- uma única chamada ao `findMany` em todos os casos (filtro no banco, não em memória);
- manter os casos atuais: campos, `category { id, name }`, conversão de `dailyRate`, veículo sem imagem e sem categoria, lista vazia.

Se um teste existente quebrar por outro motivo, analisar e **perguntar antes de corrigir**.

## 7. Conferência contra a spec

- `pnpm --filter api test`, `pnpm --filter api lint`, `pnpm build:api`, `pnpm typecheck`.
- Playground em `http://localhost:4000/graphql`, com o seed aplicado:
  - `{ vehicles { id brand available category { id name } } }`: nenhum `available: false`;
  - `vehicles(categoryId: "<id de uma categoria do seed>")`: só veículos dela;
  - `vehicles(categoryId: "inexistente")`: `[]`.

Checklist:

- [x] `vehicles()` sem argumentos retorna todos os veículos com `available: true`
- [x] `vehicles(categoryId: "x")` retorna apenas veículos da categoria "x" com `available: true`
- [x] `vehicles(categoryId: "inexistente")` retorna lista vazia (não erro)
- [x] cada veículo retornado inclui `category { id, name }`
- [x] veículos com `available: false` nunca aparecem no resultado
- [x] restrições: nenhuma query nova; filtro via `where` do Prisma; um único método

Resultado: 19 testes (4 suítes), lint, build e typecheck ok. Conferido na API com o seed: sem argumento (e com
`null` ou `""`) retornam os 6 veículos disponíveis de 7; cada categoria retorna só os seus (Hatch não traz o
Polo, indisponível); `"inexistente"` retorna `[]`. A verificação foi feita por requisições HTTP ao endpoint, não
pela interface do playground. Nenhum item da spec ficou sem atender.

Ressalva: `pnpm format:check` acusa só `.claude/settings.local.json`, arquivo local fora desta mudança.

## 8. Marcar como "In Review"

`save_issue(id: "HRMX-14", state: "In Review")` e comentário com resumo, arquivos, checklist, divergências e instruções de verificação.

## 9. Commit e próximos passos

- Commit na `aula-5`: `feat(api): filtra veículos disponíveis por categoria na query vehicles`.
- Push e PR (`aula-5` → `aula-4`) só se o usuário pedir.
