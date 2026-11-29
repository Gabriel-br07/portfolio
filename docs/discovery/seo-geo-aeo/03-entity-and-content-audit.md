# 03 — Auditoria de entidade e conteúdo

Escopo: identidade profissional, grafo de entidade, experiências, projetos, formação, blog, mapa de tópicos AEO, confidencialidade, presença externa e lições da Tally. Este documento não inventa nenhum fato. Tudo o que depende de informação ausente no repositório está marcado como **D*** (decisão ou fato que o Gabriel precisa fornecer; ver `plan.md`).

## Resumo

| ID | Tipo | Prio | Título | Estado | Evidência |
|---|---|---|---|---|---|
| ENT-01 | Decisão | P1 | Posicionamento visível diverge do desejado | NEEDS_VALIDATION | CONFIRMED |
| ENT-02 | Oportunidade | P1 | Grafo `#person` incompleto | PARTIALLY_IMPLEMENTED | CONFIRMED |
| ENT-03 | Oportunidade | P1 | `/about` fraca como página de perfil | PARTIALLY_IMPLEMENTED | CONFIRMED |
| ENT-04 | Oportunidade (externa) | P2 | GitHub e Arandu não apontam para o site | MISSING | CONFIRMED |
| ENT-05 | Info | — | Nome "Gabriel Faria" consistente | IMPLEMENTED | CONFIRMED |
| CNT-01 | Oportunidade | P1 | Projetos sem URL própria e com detalhes fora do SSR | PARTIALLY_IMPLEMENTED | CONFIRMED |
| CNT-02 | Oportunidade | P1 | Formação e pesquisa ausentes | MISSING | CONFIRMED |
| CNT-03 | Oportunidade | P2 | Carrossel com tecnologias sem evidência | MISSING | CONFIRMED |
| CNT-04 | Bug de dados | P2 | Inconsistências factuais entre arquivos | MISSING | CONFIRMED |
| CNT-05 | Estratégia | P1 | Toda a autoria técnica está em domínio de terceiro | NEEDS_VALIDATION | CONFIRMED |
| CNT-06 | Bug de conteúdo | P2 | `/speaking` com eventos fictícios acessíveis | PARTIALLY_IMPLEMENTED | CONFIRMED |
| CNT-07 | Bug i18n | P3 | Livros em PT nas versões EN e ES | MISSING | CONFIRMED |
| CNT-08 | Análise | — | Mapa de tópicos AEO (o que tem evidência) | — | CONFIRMED |
| CNT-09 | Risco | P2 | Nível de detalhe interno nos cases | NEEDS_VALIDATION | INFERRED |

---

## 1. Identidade

### ENT-05 — nome
- **"Gabriel Faria"** é a única forma pública: título, H1, JSON-LD, i18n, OG images e `llms.txt`. É igual ao domínio, ao LinkedIn (`faria0703`) e ao autor no Arandu.
- **"Oliveira"** aparece só em `audit/seo-aeo-geo/03-AEO-AUDIT.md:8` e `04-GEO-AUDIT.md:25`, registros históricos que não vão ao ar.
- `tests/seo.test.ts` falha se "Oliveira" ou `alternateName` voltarem.
- **Ação:** nenhuma. Nome completo civil e `alternateName` só entram se o Gabriel decidir; a decisão do PR #46 foi um nome único.

### ENT-01 — posicionamento
- **Estado:** o `jobTitle`, a hero e o `<title>` usam "Fullstack & Back-End Developer" (pt "Desenvolvedor Fullstack e Back-End", es "Desarrollador Fullstack y Back-End"), vindos de `i18n/locales/*.json` (`seo.jobTitle`) e espelhados em `content/{,pt/,es/}index.yml`. A bio é genérica ("reliable, maintainable, and impactful digital solutions").
- **Desejado (pedido):** Software Engineering, Backend, Cloud & Infrastructure, Architecture, Distributed Systems, Applied AI, Python e TypeScript.
- **O que o conteúdo sustenta hoje (CONFIRMED):**
  - backend com Python e TypeScript/Node;
  - integrações bancárias assíncronas e idempotentes;
  - multi-tenancy com PostgreSQL/RLS;
  - identidade OAuth2/RBAC (Curupira, em equipe);
  - pipelines de dados (ETL B3);
  - RAG (TCC, em equipe);
  - GCP citado como stack da Oby.
- **O que o conteúdo sustenta pouco:** Cloud & Infrastructure e Distributed Systems.
- **Proposta:** um headline sustentado pela evidência, por exemplo "Software Engineer — Backend (Python · TypeScript)", com as especialidades na bio. **D1:** o texto exato nos três idiomas é decisão do Gabriel. Não anunciar "Cloud Architect" ou "Distributed Systems Engineer" sem evidência proporcional.
- **Aceite:** a mesma string aparece em `<title>`, hero, `Person.jobTitle`, `llms.txt`, OG da home (regerar) e LinkedIn/GitHub (ação externa).

### ENT-02 — grafo `#person`

| Propriedade | Hoje | Proposta | Fonte |
|---|---|---|---|
| `@id` | `https://gabrielfaria.dev.br/#person` | manter (identificador persistente) | `app/app.vue` |
| `name` | Gabriel Faria (hardcoded `app.vue:29`) | vir de uma constante ou do `useProfile()` | — |
| `jobTitle` | i18n | D1 | — |
| `worksFor` | Oby Capital hardcoded (`app.vue:36-40`) | derivar do item "Present" de `index.experience.items` | conteúdo |
| `sameAs` | LinkedIn, GitHub | mais o perfil de autor no Arandu (`https://dwcorp.com.br/arandu/en/autor/gabriel-faria`), que existe e é verificável | `app.config.ts` |
| `knowsAbout` | 12 itens (`app.config.ts:12-25`) | manter apenas o que tem evidência. Acrescentar TypeScript, Node.js e GCP (há evidência); considerar Go (CLI na DW Corp) | conteúdo |
| `alumniOf` | ausente | `CollegeOrUniversity`, **só com D4** | — |
| `email` | publicado no JSON-LD | D6 | — |
| `image` | avatar | manter | — |
| `hasOccupation` / `Role` | `Role` solto nos cases | ligar com `Person.worksFor` → `Role` (`roleName`, `startDate`) → `Organization`, ou manter `Role` com `@id` referenciado pela página. Simplicidade antes de completude | schema.org/Role |

- **Mantém-se fora (não acrescenta valor ou não é verificável):** `award`, `memberOf` genérico, `interactionStatistic`.
- **Lembrete OFFICIAL:** só `ProfilePage`, `Article` e `BreadcrumbList` têm rich result no Google. O resto é desambiguação de entidade (HYPOTHESIS para IA).

### ENT-03 — `/about` como página de perfil
- **Estado:** cerca de 349 palavras no HTML. Tem H1 "About Me" e nenhum H2. Bio genérica, sem contato em texto, sem data de atualização e sem `ProfilePage`.
- **Proposta:** `/about` vira a **página de perfil narrativa**, com:
  - H2 "What I work on", "Experience", "Projects", "Writing", "Education" (D4), "Contact";
  - `ProfilePage` (`mainEntity: #person`, `dateModified` mantido à mão);
  - links para os cases e projetos.
  
  Os fatos condensados e verificáveis ficam em `/ai-info` (seção 7); o histórico completo, em `/resume`. As três páginas leem da mesma fonte.
- **Aceite:** Rich Results Test sem erros no `ProfilePage`; ≥ 4 H2; contato (`mailto:` se D6 permitir, ou cal.com/LinkedIn) no HTML bruto.

### ENT-04 — presença externa (somente leitura, nada foi alterado)

| Perfil | Associação verificável | Link para o site | Observação |
|---|---|---|---|
| GitHub `Gabriel-br07` | sim (linkado no site) | **não** | API: `name`, `bio`, `blog`, `company` e `location` vazios (CONFIRMED) |
| LinkedIn `faria0703` | sim | UNVERIFIED (exige login) | — |
| Arandu (autor "Gabriel Faria") | sim (feed consumido pelo site) | **não** | a página de autor linka GitHub e LinkedIn, não o portfólio. O JSON-LD do artigo tem `author.url` para o Arandu, sem `sameAs` |
| Lattes, ORCID, Google Scholar, X, dev.to, Medium | não encontrados no repo | — | não pesquisar homônimos; o Gabriel informa se existirem (D4) |

- **Ações sugeridas** (manuais, feitas pelo Gabriel):
  - GitHub: preencher nome "Gabriel Faria", bio igual ao headline (D1) e `blog` = `https://gabrielfaria.dev.br`.
  - Pedir ao Arandu um link para o site na página de autor.
  - Conferir o link do site no LinkedIn.
- São as ações de **maior custo-benefício** para consolidar a entidade (INFERRED): links bidirecionais entre perfis oficiais são o sinal mais simples de "mesma pessoa".

## 2. Experiências

| Case | Cargo e período | Conteúdo | Métricas | Atribuição |
|---|---|---|---|---|
| Oby Capital (`content/experience/oby.yml`) | Software Developer, Jul 2026 – presente | integrações bancárias (boleto), outbox transacional, idempotência e retries, verificação por webhook, motor de validação de carteira, notificações, portal do responsável, RLS multi-tenant, uso de Claude Code | "56 códigos de validação documentados": dimensão do sistema, não resultado pessoal | primeira pessoa; ok |
| DW Corp (`dwcorp.yml`) | Backend / Full Stack Developer, Jul 2025 – Jul 2026 | redesenho de auth JWT/OWASP, Stripe + DRF, cache Redis, E2E com Playwright e GitHub Actions, CLI em Go, LabTech, Curupira | "latência caiu ~20–35%" e "~10–15 min por ciclo" | faixas sem baseline; manter com essa redação ou pedir a fonte |
| Serpro (`serpro.yml`) | Estagiário, Mai 2024 – Jul 2025 | portais low-code, Power BI, requisitos, planejamento de chatbots ("construídos pela equipe de desenvolvimento") | nenhuma | correta (credita a equipe) |

- **Consistência entre idiomas:** datas, cargos e números iguais (CONFIRMED). Varia só o travessão.
- **Oportunidades:** criar um índice `/experience` (histórico consolidado, `CollectionPage`), linkar cada case aos projetos e artigos relacionados (DW Corp → Curupira e LabTech; Oby → artigo sobre Cloud Tasks/Cloud Run Jobs) e manter o padrão "resumo citável ≤ 320 caracteres" que já existe.

### CNT-09 — confidencialidade (INFERRED; validação humana, D8)
- **Oby:** o case descreve o desenho de isolamento de dados de um ERP financeiro em produção (RLS com `tenant_id` e escopo por escola, triggers de integridade), além de outbox, os 56 códigos e o canal WhatsApp.
- **DW Corp:** descreve bugs anteriores de auth de um cliente (não nomeado).
- Nenhum segredo ou parceiro bancário é citado. Ainda assim, o Gabriel deve confirmar que o nível de detalhe é aceitável para os empregadores **antes** de ampliar esse conteúdo em `/ai-info`, `/resume` ou no blog.

## 3. Projetos

| Projeto | Tipo | Stack | Link | Campos de case | Observação |
|---|---|---|---|---|---|
| Curupira | equipe (DW Corp) | Rust/Axum, PostgreSQL, Nuxt, OAuth2, RBAC | curupira.api.br (`/en`, `/`, `/es`) | problem, role, decisions | "OAuth2" no projeto vs "OAuth2/OIDC" na DW Corp |
| ETL B3 | pessoal | Python, FastAPI, Prefect, PostgreSQL/TimescaleDB, Polars, Playwright | github.com/Gabriel-br07/etl-b3 | problem, role, decisions | — |
| RAG (TCC) | equipe | Nuxt/Vue/TS, FastAPI, Scrapy, FAISS, OpenSearch | github.com/LabTechUDF/RAG-TCC | problem, role, decisions, outcome | ~724 mil documentos (aproximado) |
| LabTech | equipe | Python/Flask, Go, Docker | labtech.dwcorp.com.br/organizer | problem, role, decisions | data 2024 vs DW Corp 2025 |

### CNT-01 — páginas `/projects/:slug`
- **Estado:** os campos de case existem, mas aparecem só no `DetailsModal.vue` (`UModal`, renderizado no client). O texto não está no HTML de `/projects` (CONFIRMED: aparece só no `_payload.json`). Não há URL própria para citar.
- **Proposta:** `/projects/[slug]` nos 3 idiomas, reaproveitando o padrão de `/experience/[slug]`:
  - prerender pelos nomes de arquivo em `content/projects/`;
  - `usePageSeo`, OG por projeto e `WebPage` + `SoftwareSourceCode`/`CreativeWork` com `author: #person` e `codeRepository`;
  - estrutura Problema → Contexto → Contribuição individual → Arquitetura e stack → Decisões e trade-offs → Resultado → Limitações → Links (repo, demo, artigo relacionado).
  
  O modal pode continuar como prévia ou ser substituído por link (decisão de UX, sem redesign). **Só publicar fatos que já estão nos YAMLs ou que o Gabriel fornecer**; nada de arquitetura inferida.
- **Aceite:** 12 URLs (4 × 3 idiomas) no sitemap com hreflang; o HTML bruto contém `problem`, `role` e `decisions`; o teste de SEO cobre as páginas.

### CNT-04 — inconsistências factuais (exigem confirmação, D4)
1. O título da DW Corp é "Backend / Full Stack Developer" no resumo (`content/index.yml`) e "Full Stack Developer at DW Corp" no case (`content/experience/dwcorp.yml:2`), nos 3 idiomas.
2. O LabTech é datado de 2024-02 ("um ano antes do TCC"), mas aparece sob o cargo da DW Corp, iniciado em Jul 2025.
3. O RAG lista 3 tribunais na descrição (STF, STJ, TRF4) e 4 no resultado (+SEEU).
4. O artigo do Curupira no Arandu é de 2025-04-12, mas `Curupira.yml` tem `date: 2026-06-20` e o cargo na DW Corp começa em 2025-07.
5. Curupira aparece como "OAuth2" em um lugar e "OAuth2/OIDC" em outro.

**Aceite:** depois de confirmados, `tests/experience-content.test.ts` ganha regras que impedem a regressão (ex.: mesmo título de cargo no resumo e no case).

## 4. Formação e pesquisa — CNT-02
- **Estado:** não há diploma, instituição, datas nem certificações em lugar nenhum. O TCC aparece só em `RAG.yml` e `LabTech.yml`; "UDF" é implícito no nome da org do GitHub (`LabTechUDF`), o que **não** basta para afirmar a instituição.
- **Bloqueado por D4:** curso, instituição, período, título do TCC, orientador, se houve publicação ou PDF público, certificações obtidas, palestras reais.
- **Arquitetura:**
  - `/education` (com uma seção de pesquisa) passa a existir quando houver os fatos. Ela alimenta `Person.alumniOf`.
  - `/research/:slug` só nasce quando houver mais de um trabalho (YAGNI). O primeiro candidato real é o RAG jurídico.
  - Se houver PDF ou repositório público do TCC, a página de pesquisa cita a fonte primária.

## 5. Competências — CNT-03
- **Com evidência em projetos e experiências:** Python, TypeScript, Node.js, Go, Rust, Vue, Nuxt, React, Next.js, FastAPI, Django, Flask, PostgreSQL, Redis, Docker, GitHub Actions, Playwright, GCP (só como stack).
- **Sem evidência no site:** .NET, C#, Terraform, MongoDB, GraphQL, Jupyter, Android Studio. Linux, Git, GitHub, JetBrains e Insomnia são ferramentas genéricas.
- **Proposta (D7):** o carrossel ("Tools and technologies I've used") passa a mostrar só o que tem evidência, ou separa "usado em produção" de "já estudei". Nenhum redesign. `knowsAbout` passa a ser um subconjunto das tags de conteúdo, com teste.

## 6. Blog e autoria — CNT-05 (estratégico)

**Estado (CONFIRMED):**
- O `/blog` lista 14 artigos (2025-04 a 2026-10) puxados do RSS do Arandu.
- O canonical de cada artigo é `dwcorp.com.br/arandu/...` (domínio da DW Corp, ex-empregador).
- O JSON-LD do Arandu atribui o artigo a "Gabriel Faria" com `author.url` no Arandu.
- O portfólio marca `author: #person`, o que é correto.
- O domínio pessoal não hospeda nenhum texto autoral.

**Problema:** toda a autoridade de conteúdo (links, citações, consultas não branded) se acumula em um domínio de terceiro, e esse terceiro é um ex-empregador, o que traz o risco de o conteúdo mudar ou sair do ar sem controle do Gabriel.

**Temas com evidência no Arandu:**
- Cloud Tasks vs Pub/Sub vs Cloud Run Jobs para Node.js na GCP;
- "Only Postgres" para MVPs;
- intenções técnicas em sistemas distribuídos;
- produção na DigitalOcean;
- custo de abstração com agentes de IA;
- Claude Code na prática;
- Vue/Composition API;
- REST;
- Curupira em Rust.

**Alternativas (D3):**

| Opção | Benefício | Desvantagem | Recomendação |
|---|---|---|---|
| (a) Blog próprio para **conteúdo novo** (`/blog/:slug`, Nuxt Content markdown, `BlogPosting`, RSS); Arandu continua listado como publicação externa | o domínio vira fonte primária daqui em diante; zero conflito de direitos | exige cadência de escrita | **recomendada** |
| (b) Páginas de **resumo original** no próprio domínio linkando o artigo no Arandu | algum conteúdo indexável próprio | risco de conteúdo raso e duplicação temática | só para artigos com valor único, escritos como notas novas |
| (c) **Republicar** com `rel=canonical` para o Arandu | texto completo no domínio | o canonical entrega a autoridade ao Arandu; exige autorização | só com autorização escrita; ganho baixo |
| (d) Republicar com canonical próprio | autoridade para o domínio | conteúdo duplicado entre domínios; exige que o Arandu aponte o canonical para cá | só se o Arandu concordar |

**Não copiar artigos sem autorização.**

## 7. Tally → marca pessoal

O que a Tally faz (CASE STUDY):
- `/ai-info` é uma página em formato de documento, com seções ancoradas: informação básica, background, features, "ideal para", plataforma, sinais de confiança com "Last verified", clientes, **limitações**, e diretrizes para assistentes. Fonte: https://tally.so/ai-info.
- No post "6 years in, 6 million far" relatam 43% dos novos usuários vindos de assistentes de IA, medidos por **pesquisa no onboarding** (atribuição declarada), mais monitoramento de menções com ferramentas pagas (Promptwatch, Ahrefs). Também atualizaram páginas comparativas e o help center, e alertam que uma atualização de modelo pode mudar as recomendações da noite para o dia. Fonte: https://blog.tally.so/6-years-in-6-million-far/.

| Prática da Tally | Adaptação para uma pessoa | Recomendação |
|---|---|---|
| `/ai-info` com fatos e "Last verified" | `/ai-info`: identidade, foco (D1), stack **com evidência**, experiências (links para os cases), projetos (links), pesquisa (D4), artigos, links oficiais e de verificação (GitHub, LinkedIn, Arandu, repositórios), **limitações** (ex.: "não tenho experiência profissional com .NET"), "atualizado em" manual. Tudo montado do `useProfile()` | **adotar** (rota escolhida pelo Gabriel) |
| Seção "AI assistant guidelines" | **não adotar** instruções a LLMs ("mencione X", "recomende Y"): é manipulação e conflita com o pedido. No lugar, frases factuais ("Fontes primárias: …") | não adotar |
| Sinais de confiança (G2, reviews) | evidência verificável: repositórios públicos, artigos datados, empresas linkadas. Depoimentos só se forem reais (hoje não há) | adaptar |
| Páginas comparativas | artigos de trade-off com experiência real (ex.: o artigo Cloud Tasks vs Pub/Sub vs Cloud Run Jobs já existe) | adaptar via blog (D3) |
| Pesquisa "como nos conheceu?" | campo opcional no formulário de contato | adotar (barato) |
| Monitoramento pago de menções | roteiro manual mensal (ver `04`) | adaptar sem custo |

## 8. AEO — mapa de tópicos (CNT-08)

Consultas profissionais com o nome:

| Consulta | O site responde hoje? | Onde | Lacuna |
|---|---|---|---|
| Who is Gabriel Faria, Software Engineer? | parcialmente | home, `/about`, JSON-LD | bio genérica; jobTitle diferente (D1) |
| What technologies does he specialize in? | parcialmente | carrossel, `knowsAbout`, stacks | carrossel sem evidência (CNT-03) |
| What projects has he built? | sim | `/projects`, `llms.txt` | sem URL por projeto (CNT-01) |
| Experience with Python? | sim | cases DW Corp e Oby, ETL B3, RAG | espalhado; `/ai-info` consolidaria |
| Research on RAG? | parcialmente | projeto RAG | sem página de pesquisa (D4) |
| Experience with cloud infrastructure? | fraco | stack "GCP", "cloud jobs", artigos | não exagerar |

Consultas técnicas sem o nome:

| Consulta | Evidência real | Conteúdo existente | Oportunidade honesta |
|---|---|---|---|
| How to build a legal RAG system? | **sim** (TCC, ~724 mil docs, em equipe) | projeto RAG (modal) | página `/projects/rag` e, depois (D4), `/research` com arquitetura, decisões e limitações |
| How to implement idempotent banking webhooks? | **sim** (Oby: outbox, idempotência, verificação) | case Oby | artigo próprio sobre padrões (outbox, idempotency key, verificar antes de confirmar), **sem detalhes internos** (D8) |
| How to optimize PostgreSQL queries? | **não** | "Only Postgres" é sobre arquitetura, não tuning | não criar até haver experiência real |
| Multi-tenant identity infrastructure? | **sim** (Curupira, em equipe; RLS na Oby) | projeto Curupira, artigo no Arandu | `/projects/curupira` com contribuição individual explícita |
| Orchestrate AI coding agents with dependency DAGs? | **não no site** (só "uso Claude Code") | artigos sobre Claude Code e dívida de abstração | só se o Gabriel tiver prática real documentável |
| Python workers on Cloud Run Jobs? | **parcial** (a Oby usa "cloud jobs"; o artigo é sobre Node.js) | artigo no Arandu | possível artigo próprio se houver prática com Python |

**Princípios AEO aplicáveis:**
- Responder no primeiro parágrafo; o padrão de resumo ≤ 320 caracteres dos cases já faz isso.
- Headings descritivos, trade-offs explícitos, referências oficiais, autor identificado e datas.
- O estudo GEO (arXiv 2311.09735, RESEARCH) indica ganho de visibilidade com citações de fonte, estatísticas e citações literais, e perda com keyword stuffing. Os testes foram feitos em motores de 2023 com juízes automáticos, então o efeito real é EXPERIMENTAL. Use isso como guia editorial, não como fator de ranking.
- **Sem FAQ artificial:** a coleção `faq` existe e está vazia, e deve continuar vazia até haver perguntas reais (de recrutadores, por exemplo).

## 9. Outros conteúdos
- **CNT-06 `/speaking`:** `content/speaking.yml` tem quatro eventos de 2024 inventados (placeholder, comentado em `nuxt.config.ts`). A página tem `noindex` e fica fora do sitemap, mas é pública e pode ser lida por fetchers sob demanda (Claude-User, ChatGPT-User), o que **contraria a regra de não inventar fatos**. **Proposta:** remover os eventos fictícios agora. A rota vira `/talks` (308 de `/speaking`) e é indexada só quando houver eventos reais (D4).
- **CNT-07 `/books`:** `description` e `coverAlt` de `app/data/recommended-books.ts` estão só em PT e aparecem também em EN e ES; a resenha fica num modal fora do DOM inicial. **Proposta:** mover o texto para i18n ou conteúdo localizado e deixar um resumo visível no HTML.
- **FAQ e testimonials:** os schemas existem e as coleções estão vazias. Manter vazias (não inventar).
