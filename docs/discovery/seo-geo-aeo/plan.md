# Plano — SEO · GEO · AEO · Personal Engineering Knowledge Hub

- **Status:** aguardando revisão humana. Nada aqui foi implementado.
- **Base:** `main` @ `1beaf3d`, produção em 2026-11-27.
- **Detalhes e evidências:** `01-current-state.md`, `02-technical-audit.md`, `03-entity-and-content-audit.md`, `04-visibility-baseline-and-measurement.md`.

## 1. Executive Summary

**A base técnica é sólida.** O HTML do SSG já sai completo, com canonical, hreflang e x-default corretos nos 3 idiomas, sitemaps por idioma, robots por ambiente, 404 com `noindex`, cases de experiência com JSON-LD, imagens OG por página, `llms.txt` e testes de SEO no CI. A performance de laboratório em produção é excelente (home mobile LCP 1,18 s, CLS 0). **Não há P0.**

**O gargalo é de entidade e de conteúdo, não de infraestrutura:**
- O posicionamento visível ("Fullstack & Back-End Developer") não reflete o foco desejado.
- O grafo `#person` está incompleto.
- Os projetos não têm URL própria, e os detalhes ficam fora do SSR.
- Formação e pesquisa não aparecem.
- Todos os 14 artigos têm como canonical o domínio de um ex-empregador.

**Bugs confirmados:**
- Redirect de idioma que deixa `noindex` no DOM e hydration mismatch (TECH-01).
- UTM `whatsapp` em todos os links de artigo (ANL-01).
- `www` com 307 (TECH-02).
- Inconsistências factuais entre YAMLs (CNT-04).

**Direção:** completar a arquitetura de informação definida (`/experience`, `/projects/:slug`, `/blog/:slug`, `/education`, `/research`, `/talks`, `/resume`, `/ai-info`). Todas as páginas leem de uma **fonte única de perfil**, e só publicam fatos verificáveis. Nenhum módulo novo e nenhum upgrade de framework.

## 2. Estado atual

Ver `01-current-state.md`. Em uma linha: Nuxt 4.2.2, SSG + ISR no blog, Vercel, i18n `prefix_except_default`, dados em Nuxt Content YAML, módulos de sitemap e robots, JSON-LD manual, GA4 com consentimento, Speed Insights.

## 3. Problemas confirmados

| ID | Prio | Problema | Evidência |
|---|---|---|---|
| TECH-01 | P1 | `/` com navegador em pt → redirect client → `/pt` com meta `noindex, nofollow` e hydration mismatch | Lighthouse 13, 3/3 execuções mais 2 isoladas; acesso direto a `/pt` OK |
| ANL-01 | P1 | `utm_source=whatsapp` em todo link de artigo do site | `shared/utils/article-utm.ts:3-7` |
| CNT-04 | P2 | Cargo da DW Corp, datas do LabTech e Curupira, tribunais do RAG, OAuth2 vs OIDC | YAMLs (ver `03` §3) |
| CNT-06 | P2 | `/speaking` publica eventos fictícios (noindex, mas pública) | `content/speaking.yml` |
| TECH-02 | P2 | `www` → apex com 307 | `curl -I` |
| CNT-07 | P3 | Livros só em PT nas versões EN e ES | `app/data/recommended-books.ts` |
| TECH-07 | P3 | `target-size` no rodapé | Lighthouse |

## 4. Oportunidades

| ID | Prio | Oportunidade |
|---|---|---|
| ENT-01 | P1 | Headline e bio alinhados ao foco, sustentados pela evidência (D1) |
| ENT-02 / TECH-04 | P1 | Grafo JSON-LD único: `WebPage` em toda página, `ProfilePage`, `worksFor` derivado, `sameAs` com Arandu, `knowsAbout` com evidência, `alumniOf` (D4) |
| ENT-03 | P1 | `/about` como página de perfil narrativa |
| CNT-01 | P1 | `/projects/:slug` com SSR |
| CNT-05 | P1 | Domínio próprio como fonte primária de conteúdo novo (D3) |
| CNT-02 | P1 | `/education` e pesquisa (D4) |
| — | P2 | `/experience`, `/ai-info`, `/resume` |
| TECH-06 | P2 | Descriptions específicas e H2 em todas as páginas |
| ENT-04 | P2 | GitHub e Arandu linkando o site (ação manual) |
| MEAS | P2 | Bing Webmaster, evento `click_article`, campo "como me encontrou?" |
| CNT-03 | P2 | Carrossel só com evidência (D7) |
| GEO-01 | P3 | `llms.txt` sem duplicações, cobrindo as rotas novas |
| GEO-02 | P3 | Política de bots de treino (D2) |
| TECH-03/05 | P3 | 308 para a versão sem barra final; `dateModified` manual em `/about` e `/ai-info` |

## 5. Arquitetura atual e proposta

### 5.1 Rotas

| Rota | Finalidade | Hoje | Fonte de verdade | Schema |
|---|---|---|---|---|
| `/` | Apresentação profissional | existe | `content/index.yml` | WebPage + Person + WebSite |
| `/about` | Identidade e biografia | existe (fraca) | `content/about.yml` + perfil | **ProfilePage** |
| `/experience` | Histórico consolidado | **nova** | `index.experience.items` | CollectionPage |
| `/experience/:slug` | Experiência detalhada (oby, dwcorp, serpro) | existe | `content/experience/*` | WebPage + Role + Breadcrumb |
| `/projects` | Portfólio | existe | `content/projects/*` | CollectionPage + ItemList |
| `/projects/:slug` | Estudo de caso | **nova** | `content/projects/*` | WebPage + SoftwareSourceCode/CreativeWork + Breadcrumb |
| `/blog` | Catálogo de artigos | existe (Arandu) | RSS Arandu + coleção `posts` | CollectionPage + Blog |
| `/blog/:slug` | Conteúdo autoral | **nova** (D3) | nova coleção `posts` (markdown, por idioma) | BlogPosting + Breadcrumb |
| `/books` | Leituras e resenhas | existe | dados de livros (localizar) | WebPage |
| `/education` | Formação acadêmica | **nova** (D4) | nova coleção `education` | WebPage; alimenta `alumniOf` |
| `/research` (`/:slug` quando houver mais de 1) | Pesquisa científica | **nova** (D4) | coleção `research` | WebPage + ScholarlyArticle/CreativeWork |
| `/talks` | Palestras | renomear `/speaking` (308) | `content/speaking.yml` com eventos reais | WebPage (noindex enquanto vazia) |
| `/resume` | Currículo indexável (+ PDF opcional) | **nova** | perfil | WebPage `about: #person` |
| `/ai-info` | Perfil consolidado e verificável | **nova** | perfil | WebPage `about: #person` |
| `/llms.txt`, `/llms-full.txt` | Índices para LLMs | existem | perfil + coleções | — |
| `/sitemap.xml`, `/robots.txt` | Descoberta | existem | módulos | — |

**Três páginas sobre a mesma pessoa, sem triplicar texto:** cada uma tem um propósito distinto e todas leem do mesmo `useProfile()`.
- `/about`: narrativa, o "porquê".
- `/resume`: cronológico e completo, o "o quê/quando".
- `/ai-info`: fatos condensados e fontes de verificação. Sem instruções a LLMs.

### 5.2 Fluxo de dados proposto

```mermaid
flowchart LR
  subgraph Content["content/ (YAML/MD por idioma)"]
    IDX[index.yml]
    EXP[experience/*.yml]
    PRJ[projects/*.yml]
    EDU[education.yml — D4]
    POSTS[posts/*.md — D3]
    TALKS[speaking.yml]
  end
  CFG[app.config.ts: email, links, knowsAbout]
  ARANDU[(RSS Arandu)]

  IDX & EXP & PRJ & EDU & CFG --> PROFILE[useProfile / server util]
  PROFILE --> JSONLD[jsonLd builder: #person, #website, WebPage]
  PROFILE --> ABOUT[/about/]
  PROFILE --> RESUME[/resume/]
  PROFILE --> AIINFO[/ai-info/]
  PROFILE --> LLMS[/llms.txt, /llms-full.txt/]
  EXP --> EXPPAGES[/experience, /experience/:slug/]
  PRJ --> PRJPAGES[/projects, /projects/:slug/]
  EDU --> EDUPAGE[/education, /research/]
  POSTS --> BLOG[/blog/:slug + RSS/]
  ARANDU --> BLOGIDX[/blog/]
  POSTS --> BLOGIDX
  TALKS --> TALKSPAGE[/talks/]
  JSONLD --> ABOUT & RESUME & AIINFO & EXPPAGES & PRJPAGES & BLOG & EDUPAGE
```

As rotas dinâmicas novas seguem o padrão já testado de `experienceSlugs` no `nuxt.config.ts`: os slugs vêm dos nomes de arquivo e entram explicitamente em `nitro.prerender.routes`.

## 6. Decisões técnicas e trade-offs

| Decisão | Escolha | Alternativa descartada | Motivo |
|---|---|---|---|
| Suite de SEO | Manter os módulos atuais e o builder próprio | `@nuxtjs/seo` v6, `nuxt-schema-org`, `nuxt-ai-ready` | exigem Nuxt ≥ 4.6 (temos 4.2.2); redundantes; KISS |
| OG images | Script existente com PNG commitado | `nuxt-og-image` | já funciona e é testado; basta rodar para as rotas novas |
| JSON-LD | Estender `app/utils/jsonLd.ts` | Montar por página (como hoje) | DRY; grafo coerente; testável |
| Fonte do perfil | `useProfile()` + util de servidor compartilhado com `llms.ts` | Copiar texto entre páginas | single source of truth |
| Redirect de idioma | Decidir depois do diagnóstico de TECH-01 (corrigir ou desligar `redirectOn`) | — | o Google recomenda evitar redirect automático por idioma |
| Blog | Coleção Nuxt Content markdown própria (D3) | Republicar o Arandu | autoridade no domínio próprio sem conflito de direitos |
| `/research` | Começa como seção de `/education` | Rota própria já | YAGNI: hoje existe um único trabalho |
| `/talks` | 308 de `/speaking`; `noindex` até haver eventos reais | Indexar já | não publicar fatos inventados |
| Markdown por página, content negotiation | Não implementar | `nuxt-ai-ready` | benefício EXPERIMENTAL; exige upgrade |
| `llms.txt` | Manter e corrigir as duplicações | Remover ou expandir muito | custo baixo; sem evidência de ganho |
| Datas | `dateModified` manual só em `/about` e `/ai-info` | `lastmod` gerado no build | o Google pede datas de edição humana |

## 7. Roadmap incremental

| Onda | Objetivo | Tasks | Gate para avançar |
|---|---|---|---|
| 0 — Decisões | Destravar conteúdo | D1–D9 | respostas registradas neste arquivo |
| 1 — Correções e fundações | Bugs e infraestrutura de dados | T02, T03, T05, T12, T13 | CI verde; Lighthouse em `/` com locale pt e `is-crawlable`=1 |
| 2 — Fonte única e projetos | Perfil centralizado; projetos indexáveis | T17, T08, T04 | 12 URLs novas no sitemap; `llms.ts` sem strings hardcoded |
| 3 — Páginas de perfil | `/about`, `/experience`, `/ai-info`, `/resume`, grafo Person | T06, T07, T18, T19, T20 | Rich Results sem erros; `seo.test.ts` cobre todas as páginas |
| 4 — Conteúdo dependente de fatos | educação, pesquisa, talks, blog, carrossel, bots | T21, T22, T23, T09, T11, T15 | fatos confirmados pelo Gabriel |
| Contínuo | `llms.txt`, ações externas, mensuração | T10, T14, T16, M1–M7 | — |

## 8. Backlog (XP: pequeno, testável, incremental)

Ciclo de cada task:
1. Contrato escrito pelo orquestrador (Sonnet).
2. Implementação por `haiku-implementer`.
3. Review independente por Sonnet (diff + contrato).
4. `pnpm lint && pnpm typecheck && pnpm build && pnpm test`.
5. Commit pequeno, só com pedido explícito.

| Task | Prio | Depende de | Resultado | Aceite objetivo | Executor |
|---|---|---|---|---|---|
| **T02** Corrigir noindex e hydration no redirect de idioma | P1 | — | Redirect não deixa `noindex` | Teste Playwright (ou Lighthouse) sobre `.output` com locale pt em `/` → sem meta `noindex` e sem erro de hidratação no console | Sonnet diagnostica; Haiku implementa a correção especificada e o teste |
| **T03** UTM correta | P1 | — | `utm_source=gabrielfaria.dev.br&utm_medium=referral` | `tests/article-utm.test.ts` atualizado; sem `whatsapp` no HTML de `/blog` | Haiku |
| **T05** Builder JSON-LD | P1 | — | `personNode`, `websiteNode`, `webPageNode(type)`, `breadcrumb` em `app/utils/jsonLd.ts` | Testes unitários do builder; `seo.test.ts`: toda página indexável tem um nó `WebPage` (ou subtipo) com `isPartOf: #website` e `about: #person` | Sonnet define a interface; Haiku implementa |
| **T12** Livros localizados | P3 | — | Texto de livros por idioma | EN e ES sem texto em PT (teste simples no HTML prerenderizado) | Haiku |
| **T13** Mensuração mínima | P2 | — | Evento `click_article`; meta `msvalidate.01` (token fornecido pelo Gabriel); campo opcional "como me encontrou?" | `tests/analytics-events.test.ts` cobre o evento; meta presente no HTML | Haiku |
| **T17** `useProfile()` + util de servidor | P1 | T05 | Fonte única: nome, headline, links, experiência atual (`worksFor`), `knowsAbout` | Teste unitário; `server/utils/llms.ts` e `app/app.vue` sem nome ou contato hardcoded | Sonnet define a interface; Haiku implementa |
| **T08** `/projects/[slug]` | P1 | T05 | 4 projetos × 3 idiomas, SSR | Sitemap com 12 URLs novas e hreflang recíproco; HTML bruto com `problem`, `role` e `decisions`; OG por projeto gerada; teste de SEO | Haiku |
| **T04** Corrigir dados (CNT-04) | P1 | D4 | YAMLs consistentes | `tests/experience-content.test.ts` com as regras novas | Haiku |
| **T06** `/about` como ProfilePage | P1 | T05, T17, D1, D6 | H2 por seção, contato no HTML, `dateModified` visível | Rich Results sem erros; ≥ 4 H2; `mailto:` ou link de contato no HTML bruto | Haiku |
| **T07** Person completo | P1 | T17, D1, D4 | `worksFor` derivado, `sameAs` + Arandu, `knowsAbout` ⊆ tags de conteúdo, `alumniOf` (se D4) | Teste: `knowsAbout` ⊆ união das stacks e tags | Haiku |
| **T18** `/experience` | P2 | T17 | Índice consolidado | 3 URLs no sitemap; links para os 3 cases; CollectionPage | Haiku |
| **T19** `/ai-info` | P2 | T17, D1 | Perfil factual e verificável | HTML bruto com seções Identidade, Foco, Stack com evidência, Experiência, Projetos, Escrita, Links oficiais, Limitações, Atualizado em; nenhum imperativo dirigido a IA (teste por regex simples) | Haiku |
| **T20** `/resume` | P2 | T17, D4, D5 | Currículo HTML (+ PDF opcional) | Datas e cargos idênticos aos de `/experience` (teste) | Haiku |
| **T21** `/education` (+ seção de pesquisa) | P2 | T17, D4 | Formação real | `alumniOf` no Person; dados conferidos pelo Gabriel | Haiku |
| **T22** `/research/:slug` | P3 | T21 + mais de 1 trabalho | — | — | Haiku |
| **T23** `/speaking` → `/talks` | P2 | — (remoção dos fictícios); D4 (eventos reais) | Rota nova, 308 da antiga, sem eventos fictícios | `curl -I /speaking` → 308; `noindex` enquanto vazia; teste no `seo.test.ts` | Haiku |
| **T09** Blog próprio + RSS | P2 | D3, T05 | Coleção `posts`, `/blog/:slug`, `BlogPosting`, feed RSS por idioma | Artigo de exemplo **escrito pelo Gabriel** publicado; feed válido (W3C); hreflang só quando houver tradução | Haiku (infra); conteúdo é humano |
| **T11** Carrossel com evidência | P2 | D7 | Só tecnologias com evidência | Teste: cada ícone tem correspondência em stack ou tag | Haiku |
| **T15** Bots de treino | P3 | D2 | `robots.groups` conforme decisão | Teste do `robots.txt` gerado | Haiku |
| **T10** `llms.txt` atualizado | P3 | T06, T08, T18, T19, T20 | Lista as rotas novas e aponta para `/ai-info` | `tests/llms.test.ts` | Haiku |
| **T14** Perfis externos | P2 | D1 | GitHub (nome, bio, site), Arandu → site, LinkedIn → site | Checklist; API do GitHub mostra `blog` preenchido | Gabriel |
| **T16** `www` 308 | P3 | D9 | Redirect permanente | `curl -sI` → 308 | Gabriel (painel Vercel) |
| **T24** Teste de links internos | P2 | — | Vitest percorre `.output/public` e valida `href` internos | Falha com link interno quebrado | Haiku |
| **T25** Descriptions e H2 (TECH-06) | P2 | D1 | Descriptions específicas em home, about, projects | Teste: description com 70 a 165 caracteres e ≥ 1 H2 por página indexável | Haiku |

**Paralelizáveis:**
- Onda 1 inteira: T02, T03, T05, T12, T13, T24.
- Depois de T05: T08 e T17.
- Depois de T17: T18, T19 e T20.
- T14 e T16 a qualquer momento (ações humanas).
- Tasks independentes rodam em worktrees isoladas.

## 9. DAG de dependências

```mermaid
flowchart TD
  subgraph W1["Onda 1 — paralelo"]
    T02[T02 fix redirect noindex]
    T03[T03 UTM]
    T05[T05 builder JSON-LD]
    T12[T12 livros i18n]
    T13[T13 mensuração mínima]
    T24[T24 teste links internos]
  end
  subgraph W2["Onda 2"]
    T17[T17 useProfile]
    T08[T08 /projects/:slug]
    T04[T04 dados consistentes]
  end
  subgraph W3["Onda 3 — paralelo"]
    T06[T06 /about ProfilePage]
    T07[T07 Person completo]
    T18[T18 /experience]
    T19[T19 /ai-info]
    T20[T20 /resume]
    T25[T25 descriptions + H2]
  end
  subgraph W4["Onda 4 — depende de fatos"]
    T21[T21 /education]
    T22[T22 /research/:slug]
    T23[T23 /talks]
    T09[T09 blog próprio + RSS]
    T11[T11 carrossel]
    T15[T15 bots de treino]
  end
  T10[T10 llms.txt]
  T14[T14 perfis externos — humano]
  T16[T16 www 308 — humano]

  D1{{D1 headline}} --> T06 & T07 & T19 & T25 & T14
  D2{{D2 bots}} --> T15
  D3{{D3 blog}} --> T09
  D4{{D4 fatos}} --> T04 & T07 & T20 & T21 & T23
  D5{{D5 PDF resume}} --> T20
  D6{{D6 e-mail}} --> T06
  D7{{D7 carrossel}} --> T11
  D9{{D9 www}} --> T16

  T05 --> T17 & T08 & T09
  T17 --> T06 & T07 & T18 & T19 & T20 & T21
  T21 --> T22
  T06 & T08 & T18 & T19 & T20 --> T10
```

## 10. Estratégia de testes

A infraestrutura existente basta: vitest sobre `.output`, `tests/seo.test.ts`, que pula sem build, e o CI no push. Extensões:

| Área | Teste | Onde |
|---|---|---|
| Titles e descriptions | comprimento 70–165, único por página e idioma | `seo.test.ts` |
| Canonical e hreflang | todas as rotas novas, reciprocidade | `seo.test.ts` (já existe; ampliar a lista) |
| robots.txt | conteúdo esperado conforme D2 | `seo.test.ts` |
| Sitemap | rotas novas presentes; `/speaking` ausente; `/talks` presente só se indexável | `seo.test.ts` |
| JSON-LD | um WebPage por página, `@id` estáveis, `ProfilePage` em `/about`, `author: #person` em projetos e posts, `knowsAbout` ⊆ evidência | `seo.test.ts` + `jsonLd.test.ts` |
| Links internos | nenhum `href` interno 404 | novo `links.test.ts` (T24) |
| SSR | texto-chave de cada página presente no HTML prerenderizado (ex.: `problem` dos projetos) | `seo.test.ts` |
| Traduções | paridade de arquivos por idioma (já existe para experience; estender a projects, education, posts) | `experience-content.test.ts` / novo |
| OG images | 1200×630, ≤ 300 KB, uma por rota com imagem própria | `seo-images.test.ts` |
| Arquivos de IA | `llms.txt` lista as rotas novas; sem strings hardcoded | `llms.test.ts` |
| Identidade | nome único (já existe), jobTitle igual em title, hero, JSON-LD e llms | `seo.test.ts` |
| Redirect de idioma | Playwright com locale pt em `/` (T02) | novo e2e, só local/CI, sem rede externa |

**Fora do CI (não determinístico):** posição no Google, respostas de LLM, Lighthouse com limites rígidos.

## 11. Estratégia de mensuração

Ver `04-visibility-baseline-and-measurement.md`. Resumo:
- **Agora:** GSC (já verificado) e Bing Webmaster com AI Performance (T13).
- **GA4:** referrers de IA e eventos `click_article`, `generate_lead`, `click_contact`.
- **Campo declarado:** "como me encontrou?".
- **Rotina mensal:** logs da Vercel por UA, mais o roteiro manual de assistentes com 3 execuções por prompt.

## 12. Riscos e limitações

| Risco | Mitigação |
|---|---|
| Três páginas de perfil virarem conteúdo duplicado | `useProfile()` como fonte única; propósitos distintos; teste de que `/ai-info` não repete parágrafos de `/about` |
| Publicar detalhes confidenciais de empregadores | D8 antes de ampliar os cases; revisão humana de cada página nova |
| Inventar fatos (formação, palestras, métricas) | Rotas bloqueadas até D4; nenhum conteúdo gerado sem fonte |
| Corrigir TECH-01 desligando o redirect muda a UX | Decidir após o diagnóstico; o seletor de idioma continua |
| Rotas novas sem OG image | O script `generate:og` precisa cobrir projetos e páginas novas; o teste falha sem a imagem |
| Esforço editorial do blog não sustentado | Começar com 1 artigo; o blog não bloqueia o resto |
| Expectativa de ganho com `llms.txt` ou `/ai-info` | Documentado como EXPERIMENTAL; o que move a busca é indexação + conteúdo original + links (OFFICIAL, Google) |

**Limitações da auditoria:**
- Sem acesso a GSC, Bing, GA4 nem aos painéis e WAF da Vercel.
- Cota do PSI esgotada: sem dados de campo.
- Teste de crawler só por UA.
- LinkedIn não verificado.
- Sem baseline em assistentes de IA (roteiro manual em `04`).
- Causa raiz de TECH-01 não isolada.

## 13. Decisões que precisam de aprovação humana

| # | Decisão | Opções / recomendação |
|---|---|---|
| D1 | Headline e jobTitle nos 3 idiomas | Recomendo algo sustentado por evidência, ex.: "Software Engineer — Backend (Python · TypeScript)" |
| D2 | Bots de treino | A (atual, permitir tudo) ou B (bloquear só GPTBot, ClaudeBot, Google-Extended, CCBot). Nunca bloquear os bots de busca |
| D3 | Blog próprio e direitos sobre os artigos do Arandu | Recomendo (a): blog próprio para conteúdo novo; Arandu listado como externo |
| D4 | Fatos: curso, instituição, período, TCC (título, orientador, PDF), certificações, palestras reais; confirmar as inconsistências de CNT-04 | — |
| D5 | `/resume` com PDF para download? | Opcional |
| D6 | E-mail em texto no HTML e no JSON-LD | Hoje: só JSON-LD + modal. Recomendo link `mailto:` visível ou só cal.com/LinkedIn |
| D7 | Carrossel | Recomendo só tecnologias com evidência |
| D8 | Nível de detalhe aceitável nos cases Oby e DW Corp | Revisão do Gabriel |
| D9 | `www` com 308 no painel Vercel | Recomendo sim |

### Decisões tomadas (2026-11-27)

| # | Decisão | Efeito no backlog |
|---|---|---|
| D1 | **Backend Software Engineer** (pt "Engenheiro de Software Backend", es "Ingeniero de Software Backend"). "Forward Deployed Engineer" foi avaliado e descartado como cargo oficial: não há experiência comprovável alocado dentro de um cliente | T25, T06, T07, T19, OG da home regerada |
| D2 | Permitir todos os bots (estado atual) | T15 cancelada |
| D3 | Só Arandu por enquanto | T09 adiada |
| D4 | Formação: dados virão depois. Palestras: **remover a página** (`/speaking` → 308 para `/about`). Inconsistências: escolha conservadora (DW Corp "Backend / Full Stack Developer" nos dois lugares; tribunais STF, STJ, TRF4 e SEEU; Curupira "OAuth2/OIDC"; datas do LabTech e do Curupira **mantidas**, pendentes de confirmação) | T04, T23 (remoção), T21 aguardando dados |
| D5 | `/resume` em HTML + PDF (o Gabriel coloca o arquivo em `public/`; o link só aparece se o arquivo existir) | T20 |
| D6 | Sem e-mail em texto nem no JSON-LD; contato por cal.com, LinkedIn e o formulário do modal | T06, T07 |
| D7 | Manter todas as tecnologias do carrossel | T11 cancelada |
| D8 | O nível de detalhe atual dos cases está aprovado | — |
| D9 | `www` → 308: ação manual no painel da Vercel | T16 |

## 14. Referências

**Oficiais:**
- Google Search Central:
  - SEO starter guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
  - AI features: https://developers.google.com/search/docs/appearance/ai-features
  - AI optimization guide: https://developers.google.com/search/docs/fundamentals/ai-optimization-guide
  - ProfilePage: https://developers.google.com/search/docs/appearance/structured-data/profile-page
  - Article: https://developers.google.com/search/docs/appearance/structured-data/article
  - Localized versions: https://developers.google.com/search/docs/specialty/international/localized-versions
  - Multi-regional sites: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites
  - Redirects: https://developers.google.com/search/docs/crawling-indexing/301-redirects
  - Crawlers comuns e Google-Extended: https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers
  - JavaScript SEO: https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- OpenAI bots: https://developers.openai.com/api/docs/bots
- Anthropic crawlers: https://support.claude.com/en/articles/8896518
- Perplexity bots: https://docs.perplexity.ai/guides/bots
- Bing:
  - Webmaster Tools: https://www.bing.com/webmasters
  - AI Performance: https://blogs.bing.com/webmaster/February-2026/Introducing-AI-Performance-in-Bing-Webmaster-Tools-Public-Preview
  - IndexNow: https://www.indexnow.org/
- Nuxt:
  - Nuxt: https://nuxt.com/docs
  - Nuxt SEO: https://nuxtseo.com/ (requisitos v6: https://nuxtseo.com/docs/nuxt-seo/getting-started/installation)
  - Nuxt AI Ready: https://nuxtseo.com/docs/ai-ready/getting-started/introduction
  - i18n SEO: https://i18n.nuxtjs.org/docs/guide/seo/
  - Nuxt Content: https://content.nuxt.com/
- Schema.org:
  - Person: https://schema.org/Person
  - ProfilePage: https://schema.org/ProfilePage
  - BlogPosting: https://schema.org/BlogPosting
  - SoftwareSourceCode: https://schema.org/SoftwareSourceCode
  - Role: https://schema.org/Role
  - Validador: https://validator.schema.org/
- Performance:
  - Web Vitals: https://web.dev/vitals/
  - Lighthouse: https://developer.chrome.com/docs/lighthouse/
  - PageSpeed Insights: https://pagespeed.web.dev/

**Especificação experimental:** https://llmstxt.org/

**Pesquisa:**
- GEO, Aggarwal et al., KDD 2024: https://arxiv.org/abs/2311.09735
- Ahrefs, estudo sobre llms.txt: https://ahrefs.com/blog/llmstxt-study/

**Estudos de caso:**
- Tally `/ai-info`: https://tally.so/ai-info
- Tally, "6 years in, 6 million far": https://blog.tally.so/6-years-in-6-million-far/

## 15. Status da implementação (2026-11-28, branch `feat/seo-geo-aeo-hub`, não commitado)

| Task | Status | Evidência |
|---|---|---|
| T02 redirect de idioma | FEITO: `detectBrowserLanguage: false`. Causa raiz: o redirect no cliente ocorria durante a hidratação do `/` prerenderizado, sem o payload do idioma de destino; `index.vue` lançava 404 e o `error.vue` aplicava `noindex` | Playwright com locale pt/es em `/` → `index, follow`, sem erro de hidratação |
| T03 UTM | FEITO: `utm_source=gabrielfaria.dev.br&utm_medium=referral` | `tests/article-utm.test.ts`; 0 ocorrências de `whatsapp` no build |
| T04 dados | FEITO (escolha conservadora; datas do LabTech e do Curupira mantidas, pendentes de confirmação) | `content/**` |
| T05 builders JSON-LD | FEITO: `shared/utils/{profile,structured-data}.ts`, `usePageJsonLd`; todas as páginas emitem WebPage, ProfilePage, CollectionPage ou AboutPage; Person sem e-mail, `sameAs` com Arandu, `worksFor` derivado do conteúdo | `tests/structured-data.test.ts`, HTML do build |
| T06 `/about` | FEITO: ProfilePage, H2s, seção "What I work on" com links. `dateModified` ficou só em `/ai-info` | HTML do build |
| T07 Person | FEITO (sem `alumniOf` até D4) | — |
| T08 `/projects/:slug` | FEITO: 4 × 3 idiomas, SSR, JSON-LD | `tests/seo.test.ts` ("project case studies") |
| T10 `llms.txt` | FEITO: novas páginas e links de case study | `tests/llms.test.ts` |
| T12 livros | FEITO: `coverAlt` localizado | — |
| T13 mensuração | FEITO: evento `click_article`, campo "como me encontrou?". **Pendente (Gabriel):** verificação no Bing Webmaster | `tests/analytics-events.test.ts` |
| T17 fonte única | FEITO: `PROFILE_LINKS` e `PERSON_NAME`. `app.config.ts` mantém literais, porque imports de `shared/` não resolvem no bundle de app config; um teste garante a sincronia | `tests/profile.test.ts` |
| T18 `/experience` | FEITO | sitemap: 45 URLs |
| T19 `/ai-info` | FEITO: sem instruções a IAs, data "Last updated" manual (`PROFILE_UPDATED_AT`) | `tests/ai-info-copy.test.ts` |
| T20 `/resume` | FEITO. O PDF aparece quando existir `public/resume/gabriel-faria-resume.pdf` (exige rebuild) | — |
| T23 `/speaking` | REMOVIDO: 308 → `/about` | `curl -I` local |
| T25 headline e descriptions | FEITO: "Backend Software Engineer"; OG da home regerada | `seo.test`: description de 70 a 165 caracteres em **toda** página do sitemap (teste novo) |
| T09, T11, T15, T21, T22 | Cancelados ou aguardando decisão/dados (D3, D7, D2, D4) | — |
| T14, T16 | Ação manual do Gabriel (GitHub/Arandu/LinkedIn; `www` 308 na Vercel) | — |

Gates executados no fim: `pnpm lint` ✓, `nuxt typecheck` ✓, `pnpm build` ✓ (160 rotas prerenderizadas), `vitest` ✓ (232 testes).
