# AetherForge — Documento de especificação

> Estado atual do projeto. Histórico de decisões: `docs/adr/` (seção 9).
> Última atualização: 2026-12-14

---

## 1. Visão geral

**AetherForge** é um sistema pessoal para desenvolver projetos de software
usando agentes de IA de forma padronizada e reutilizável, em vez de
resolver cada projeto do zero. Metáfora de RPG: guildas definem padrões,
heróis (agentes) executam missões (aplicações) seguindo esses padrões.

**Nomenclatura:** "AetherForge" é o projeto/metodologia como um todo.
`guildhall` é o repositório central dentro dele — o motor de padrões
(Guilds) e de orquestração de agentes. Mesma relação de "Docker" e
Docker Engine. Num RPG, o guildhall também despacha aventureiros para
missões, por isso o nome comporta as duas funções.

**Objetivo duplo:**

1. Um pipeline real para criar projetos pessoais mais rápido e com mais
   consistência.
2. Peça de portfólio para empresas globais — por isso todo artefato de
   código é em inglês (seção 8).

**Status atual:**

- CLI funcional: `init`, `update`, `review-proposals`, `check` (seção 7).
- 11 Guilds completas (8 core + 3 condicionais, seção 4).
- Orquestração em três skills de fase: `/quest-embark`,
  `/quest-forge <feature>`, `/quest-ship`; `/quest-adopt` (seção 5).
- Versões vigentes: `guildhallVersion` (`guilds/manifest.json`)
  **`0.1.56`**, `agentTemplatesVersion` (`templates/manifest.json`)
  **`0.1.27`**, CLI (`package.json`) **`0.11.2`**.
- Quests reais: `calculator-quest` (até o deploy, fluxo antigo, ADR
  0003); `storva`, em andamento no modelo de três fases.
- **Último ciclo concluído:** ADR 0012 (tag `v0.11.0`). **Em andamento:**
  ADR 0015 (perfis de stack), passo 2; ADR 0009 (tag `v0.7.0`), adoção
  não provada; ADR 0010, passos 2 a 5. Economia de 0010/0011 não medida.

---

## 2. Terminologia (glossário)

- **AetherForge** — nome do projeto/metodologia como um todo.
- **Guild** — conjunto de padrões reutilizáveis (arquitetura, segurança,
  estilo...) que toda Quest segue. Não contém código de aplicação.
- **Quest** — uma aplicação construída a partir das Guilds.
- **Quest Brief** — `docs/quest-brief.md`, a visão da Quest, escrita por
  `/quest-embark`. Propositalmente incompleto: visão, `type` e critérios
  de sucesso gerais, sem detalhe por feature.
- **Feature backlog** — `docs/feature-backlog.md`, lista solta de
  features candidatas (1-2 frases cada), status `planned` /
  `in-progress` / `done`.
- **Feature Brief** — `docs/features/<slug>.md`, requisitos detalhados
  de uma única feature (critérios de aceite, escopo, casos de borda),
  escrito por `/quest-forge <feature>`.
- **Chronicle** — `guild-proposals/`, propostas de regra de Guild
  surgidas numa Quest, aguardando revisão humana (seção 6).
- **Process gaps** — `process-gaps/`, achados reais que um agente
  concluiu não serem seu escopo agir ou virar regra agora (seção 6).
- **Codemap** — `docs/codemap.md`, índice curto dos módulos de uma Quest:
  o que cada um faz e do que depende (Architecture Guild, em definição).
- **Guildhall** — o repositório central, empacotado como CLI.
- **Checkpoint** — aprovação humana explícita. Acontece depois de todo
  agente nomeado, em toda skill, inclusive a cada passagem pelo ciclo
  de correção do Warden e no último agente de cada skill (a fase só vira
  `done` depois dele). O Checkpoint de **escopo** do `/quest-ship` é um
  tipo à parte: decide o que entra no deploy antes de qualquer agente
  agir. Nunca inferido do silêncio (ADR 0006).

**Agentes (nomes definitivos):**

| Papel     | Nome              | Modelo   | Skill(s)                                        |
| --------- | ----------------- | -------- | ----------------------------------------------- |
| Product   | **Herald**        | `opus`   | `/quest-embark`, `/quest-adopt`, `/quest-forge` |
| Architect | **Loremaster**    | `opus`   | `/quest-embark` + `/quest-adopt`                |
| Builder   | **Artificer**     | `sonnet` | `/quest-embark`, `/quest-adopt`, `/quest-forge` |
| QA        | **Sentinel**      | `sonnet` | `/quest-forge`                                  |
| Reviewer  | **Warden**        | `opus`   | `/quest-forge`, `/quest-adopt`                  |
| Ops       | **Quartermaster** | `sonnet` | `/quest-ship`                                   |
| Docs      | **Scribe**        | `sonnet` | `/quest-ship` (atualização incremental)         |

Cada nome é também o arquivo do subagente em `templates/claude/agents/`,
escrito para o modelo de três fases.

---

## 3. O que é e o que não é uma Guild

**Uma Guild é:** fonte de verdade sobre _como fazer_, não _o que
construir_; agnóstica de produto; lida por agentes antes de agir;
versionada e evolutiva; prescritiva.

**Uma Guild não é:** código de aplicação; uma Quest; uma decisão válida
para um único projeto (isso vai no Quest Brief); um depósito de "tudo
que pode ser útil" (nasce de repetição real); estática.

**Teste de generalização:** _"Se eu criar 5 Quests completamente
diferentes, essa regra se aplicaria igual a todas?"_ Sim → Guild. Depende
do projeto → decisão da Quest.

### 3.1 Guilds condicionais

Regras que valem só para um _tipo_ de Quest (ex: com interface visual)
ainda são Guild, desde que consistentes para todo Quest daquele tipo.
Cada Guild condicional declara o escopo no cabeçalho (`Applies to` /
`Does not apply to`). O `type` da Quest (`web-app | api | cli | script`)
é fixado no `init` e usado pelo CLI para escolher o que copiar.

### 3.2 Formato padrão de um documento de Guild

1. **Cabeçalho** — `Applies to`, opcionalmente `Scope:`, e `Status`
   (`draft` | `active`).
2. **Purpose** — o que a Guild define e como se relaciona com outras.
3. **Rules** — cada regra com tag `> Enforcement:` (seção 10) e o
   "porquê" quando não for óbvio.
4. **Out of scope** — dois grupos separados: "Real gap, not a conscious
   decision" e "Conscious minimum-scope decisions" (com justificativa).
5. **Enforcement maturity** — regras `agent-reviewed` candidatas a
   `automated`; o que já é mecânico é automatizado na hora.
6. **Proposal log** — referência à seção 6.

**Tamanho:** arquivo principal até 250 linhas; detalhe vai para anexos em
`guilds/<id>/<anexo>.md`, lidos sob demanda (AI/Agents Guild, "Size
limits for agent-read markdown"; seção 10).

**Sincronização cruzada:** quando uma Guild fecha uma pendência aberta
por outra ("belongs to Guild X"), a de origem é atualizada no mesmo
commit (AI/Agents Guild; o check confirma que o arquivo foi tocado, não
que a referência foi substituída — proposta aberta, seção 11).

---

## 4. Lista de Guilds

**Core — toda Quest:** Architecture, Security, Data, Ops/Infra,
Testing/QA, Monitoring/Observability, Code Style, AI/Agents.

**Condicionais — conforme o tipo:** Documentation, Product/Ideation,
UX/Frontend.

Todas as 11 estão completas. Arquivos em `guilds/`, registrados em
`guilds/manifest.json` (`id`, `file`, `type`, `applies_to`).

---

## 5. Fluxo de desenvolvimento de uma Quest

| Fase                             | Skill                    | Cardinalidade           |
| -------------------------------- | ------------------------ | ----------------------- |
| Fundação da Quest                | `/quest-embark`          | Uma vez por Quest       |
| Detalhar + construir uma feature | `/quest-forge <feature>` | Repetível, por feature  |
| Publicar                         | `/quest-ship`            | Repetível, sob demanda  |
| Adotar ou atualizar (ADR 0009)   | `/quest-adopt`           | Sob demanda             |

**`/quest-embark`:**

1. Da sua ideia em 2-3 frases, **Herald** faz as 6 perguntas fixas do
   Modo Visão (ADR 0005) e espera as respostas.
2. **Herald** escreve o Quest Brief + o backlog → Checkpoint.
3. **Loremaster** desenha a arquitetura, favorecendo extensibilidade
   (Architecture + Data Guild) → Checkpoint. Se a Quest depende de outra
   aplicação ainda não construída, decide a estratégia de mock e cria o
   esqueleto de `docs/integration-contract.md` (ADR 0007).
4. **Artificer** roda o scaffold (Code Style, Ops/Infra, Security) →
   Checkpoint. Só então `foundation.status` vira `done`.

**`/quest-forge <feature>`:**

1. **Herald**, Modo Feature Brief: escreve `docs/features/<slug>.md`,
   perguntando só se a feature for ambígua → Checkpoint.
2. **Artificer** implementa → Checkpoint. Divisão por camada: lógica
   pura (`/lib`) primeiro, depois a UI que a consome. Se houver
   dependência externa, atualiza `mocks/` e o contrato juntos.
3. **Sentinel** gera os testes (Testing/QA) → Checkpoint.
4. **Warden** revisa (Security + Code Style, incluindo idioma; confere
   mocks × contrato) → Checkpoint. Se reprovar, o ciclo Artificer →
   Sentinel → Warden se repete. Aprovado, o PR entra na `main`, o que
   não publica: o host gera um deploy de produção *staged* (ADR 0013).

**`/quest-ship`:**

1. **Checkpoint de escopo** — você escolhe quais features `done` ainda
   não publicadas entram.
2. **Quartermaster** verifica o deploy staged do commit (suíte, CI,
   Lighthouse na URL dele) e o promove → Checkpoint (ADR 0013, 0014).
3. **Scribe** atualiza a documentação só para as features desse deploy
   → Checkpoint.

**`/quest-adopt`:** Herald (só na adoção) → Loremaster → Artificer →
Warden, com Checkpoint em cada um; documenta o código, põe as ferramentas
e a linha de base, e registra desvios em `docs/conformance.md`.

**Chronicle:** não é etapa de skill; qualquer agente propõe (seção 6).

### 5.1 Orquestração dos agentes

Princípio: **automação máxima dentro de cada fase**, com intervenção
humana só nos Checkpoints e nas ações `agent-recommended,
human-confirmed` (seção 10).

- Cada agente é um subagente real do Claude Code, um arquivo por papel
  em `templates/claude/agents/`, com `model:` explícito (seção 2, ADR
  0011); uma Quest o troca em `modelOverrides` no `quest-manifest.json`.
- Skills em `templates/claude/skills/<dir>/SKILL.md`; o comando é o `<dir>`.
- Checkpoint não é mecanismo especial: a skill apresenta o relatório e
  termina o turno; a retomada vem da próxima mensagem do desenvolvedor.
  O último Checkpoint de cada skill (e o que pede ação fora da conversa)
  termina com "Next step": o que você faz agora e o que muda (ADR 0013).
  A rodada de intake do Herald usa o mesmo mecanismo, mas não é
  Checkpoint (pergunta antes, não aprova depois).
- Progresso fica em `.quest-progress.json` na raiz da Quest (AI/Agents
  Guild, schema `"3.0"`), em disco, sobrevivendo a `/clear` e a limites
  de uso:
  - `foundation` — uma vez; `steps` de `herald`, `loremaster`,
    `artificer` (e `warden`, se adotada). `upgrades[]` — por atualização.
  - `features[]` — uma entrada por `/quest-forge`; `steps` de `herald`,
    `artificer`, `sentinel`, `warden`. O ciclo de correção reseta
    `artificer`/`sentinel`/`warden` para `pending`.
  - `deploys[]` — uma entrada por `/quest-ship`, com `featuresIncluded`,
    o `checkpoint` de escopo e `steps` de `quartermaster`/`scribe`.
- Aplicabilidade por tipo em duas camadas: o agente sabe dizer "não se
  aplica" (Quartermaster em `cli`/`script`), e a skill consulta
  `.claude/quest-manifest.json` antes de invocar um agente inútil.

---

## 6. Mecanismo de aprendizado (Guild ← Quest)

1. Durante uma Quest, qualquer agente que identifique uma lacuna ou
   padrão reutilizável registra uma proposta em `guild-proposals/` (na
   própria Quest), um arquivo por proposta, no formato:

   ```markdown
   ## Proposta: <título>

   **Guild afetada**: <nome da guild>
   **Contexto**: <o que motivou a proposta>
   **Regra proposta**: <a regra em si>
   **Evidência**: <Quest e data>
   **Teste de generalização**: <por que se aplicaria a outras Quests>
   **Status**: aberta
   ```

2. Periodicamente, você revisa as propostas de todas as Quests com
   `guildhall review-proposals` (seção 7).
3. Você decide: aceitar (vira regra na Guild, com bump de versão e
   changelog), rejeitar ou adiar; resolvida, a entrada vai para `archive/`.
4. Quests existentes ficam fixas na versão que instalaram até um
   `update` manual.

**Princípio:** captura automática (qualquer agente propõe), promoção
sempre humana.

**`process-gaps/`:** achados reais que o agente concluiu não serem seu
escopo agir ou propor como regra agora. Mesma distribuição e
armazenamento do Chronicle, formato próprio (observado, por que não virou
proposta, próximo passo, status), regra na AI/Agents Guild. Revisado em
seção separada pelo `review-proposals`. Sem tag de severidade (seção 11).

**Armazenamento** (ADR 0012): um arquivo `YYYY-MM-DD-slug.md` por entrada
e um índice `README.md`, o único lido por padrão (200 linhas; entrada,
80); `archive/` não tem limite nem é lido (seção 10). O guildhall tem seu
`guild-proposals/` próprio, sobre o mecanismo de Guilds/CLI.

---

## 7. Distribuição das Guilds

Guilds distribuídas como **pacote/CLI instalável** (`bin/cli.js`, sem
dependências externas) — motivo e alternativas em ADR 0001.

- **`init <dir> --type=<t> [--stack=<s>]`** — copia Guilds core + condicionais
  do tipo (núcleo e anexos), o perfil de stack (`guilds/stack/`, ADR 0015),
  agentes aplicáveis (`.claude/agents/`), skills (`.claude/skills/`), manifesto
  (`.claude/quest-manifest.json`) e escreve uma vez os arquivos vivos:
  `guild-proposals/` e `process-gaps/` (com índice), `docs/feature-backlog.md`,
  `docs/features/README.md`, `docs/codemap.md`. Recusa se sobrescreveria.
- **`update <dir>`** — re-copia Guilds, perfil (salvo `custom`) e templates; remove
  agentes/skills aposentados, cria arquivos vivos que faltam (nunca altera
  os existentes; migra registros de arquivo único, ADR 0012), aplica
  `modelOverrides` e imprime o relatório do `check`.
- **`review-proposals <dirs…>`** — imprime as entradas abertas de
  `guild-proposals/` e `process-gaps/` de cada Quest, em seções separadas.
- **`check [dir]`** — falha se algum markdown lido por agentes passa do
  seu limite de linhas ou de 100 caracteres por linha (seção 10), ou se
  um agente não declara `model:`. No CI de uma Quest roda via
  `npx github:renangirardi/guildhall#v<versão>`, na versão do CLI do lock.

**Versionamento** — três números independentes, rastreados na Quest em
`.guildhall-lock.json`:

- `guilds/manifest.json` → `guildhallVersion` (Guilds).
- `templates/manifest.json` → `agentTemplatesVersion` (agentes e skills).
- `package.json` → `cliVersion` (o próprio CLI); cada versão ganha uma
  tag git `v<versão>`.

Toda mudança de Guild: bump no manifesto + changelog da Guild +
`CHANGELOG.md` da raiz (convenção no README, "Adding or editing a
guild").

---

## 8. Política de idioma

- **Todo artefato do repositório é em inglês**: código, nomes,
  comentários, testes, commits, documentação (README, Quest Brief,
  Guilds, ADRs), mensagens de erro.
- **A conversa com o desenvolvedor permanece em português** — não é
  artefato do repositório.
- A regra consta na Code Style Guild; o Warden checa vazamento de
  português em código/comentários/docs.

---

## 9. Histórico de decisões (ADRs)

Decisões e contexto em `docs/adr/` (Documentation Guild, "ADR format");
este spec é só o estado atual; versões no `CHANGELOG.md`.

| ADR  | Decisão | Data |
| ---- | ------- | ---- |
| 0001 | Guilds distribuídas como CLI instalável | 2026-08-24 |
| 0002 | MVP valida "ler a Guild antes de agir" | MVP |
| 0003 | Correções da retrospectiva da `calculator-quest` | 2026-08-25 |
| 0004 | Três skills de fase substituem `/quest-flow` | 2026-08-25/26 |
| 0005 | Rodada fixa de perguntas no Modo Visão do Herald | 2026-08-30 |
| 0006 | Checkpoint depois de todo agente | 2026-08-30 |
| 0007 | Mocks e contrato de integração | 2026-08-30 |
| 0008 | Limites de tamanho, spec só com estado atual, histórico em ADRs | 2026-12-01 |
| 0009 | Trazer projetos existentes para o estado atual | 2026-12-03 |
| 0010 | Menos tokens no `/quest-forge` | 2026-12-04 |
| 0011 | Modelo explícito por agente | 2026-12-14 |
| 0012 | Um arquivo por proposta e por process gap | 2026-12-14 |
| 0013 | Merge na `main` não publica; `/quest-ship` promove | 2026-12-21 |
| 0014 | O Quartermaster promove o deploy staged | 2026-12-21 |
| 0015 | Guilds com princípios; um perfil de stack por Quest | 2026-12-22 |

Referências antigas a "master spec, section 9" apontam para cá.

---

## 10. Validação/enforcement das regras de Guild

Cada regra carrega uma tag explícita de enforcement:

- **`automated`** — checagem mecânica em CI/CD (ESLint/Prettier,
  gitleaks, cobertura, axe-core, eslint-plugin-jsx-a11y).
- **`automated (custom)`** — objetiva, mas exige script próprio (ex:
  lógica de negócio fora de componentes via dependency-cruiser;
  `guildhall check` para limites de tamanho).
- **`agent-reviewed`** — depende de julgamento; validada pelo Warden
  e/ou pelos Checkpoints humanos (ex: qualidade de arquitetura,
  aderência aos critérios de aceite).
- **`agent-recommended, human-confirmed`** — o agente detecta e propõe,
  mas um humano confirma antes de executar. Reservada para ações de
  impacto direto e potencialmente irreversível fora do ambiente de
  desenvolvimento (ex: rollback de produção). É uma barreira contra
  execução autônoma, mesmo com o agente certo.

**Limites de tamanho** (AI/Agents Guild, "Size limits for agent-read
markdown"; ADR 0008): todo markdown lido por agentes tem limite de
linhas e de 100 caracteres por linha, verificado por `guildhall check`,
que bloqueia. Este spec: 400 linhas.

**Caso de destaque — UX/Frontend Guild:** a condicional mais
automatizável. Tokens (cores, espaçamento, tipografia, radius, sizing)
validados por lint contra hardcoding, defaults de um app real, desvio
justificado no Quest Brief; acessibilidade quase toda `automated`
(axe-core/Lighthouse CI), parte `agent-reviewed` (ex: leitor de tela).

Regras `agent-reviewed` consistentes ao longo de várias Quests são
candidatas a virar `automated` — via proposta no Chronicle (seção 6).

---

## 11. Decisões em aberto

- **Design system da UX/Frontend Guild** — adiado de propósito. Começar
  só por tokens; extrair componentes (Button, Input, Card...) depois de
  se repetirem em 2-3 Quests com UI.
- **Perfis de stack** — decidido no ADR 0015, em implementação. Até lá,
  Architecture, Code Style e outras só cobrem a stack de `web-app`/`api`.
- **Tag de severidade em `process-gaps/`** — adiado até haver entradas reais.
- **Propostas abertas do guildhall** — ver `guild-proposals/README.md`
  (sincronização cruzada com o spec; check exigindo referência de volta;
  gate de rollback do Quartermaster no nível de ferramenta).

---

## 12. Como retomar este projeto em uma nova conversa

Peça ao agente para ler este documento e diga em qual item da seção 11
(ou do ciclo em andamento, seção 1) quer continuar. Ao fechar uma
decisão nova: escreva um ADR em `docs/adr/`, atualize a seção afetada
deste spec para o novo estado atual e rode `guildhall check`. Não
acrescente subseções de histórico aqui.
