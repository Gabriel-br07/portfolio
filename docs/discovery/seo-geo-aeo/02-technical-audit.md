# 02 — Auditoria técnica (SEO, i18n, performance, crawlers de IA, ecossistema Nuxt)

As evidências foram coletadas em 2026-11-27 contra `https://gabrielfaria.dev.br`. Comandos reproduzíveis estão no fim do documento. Rótulos explicados em `01-current-state.md`.

## Resumo

**Não há P0:** nada impede descoberta, rastreamento ou indexação.

| ID | Tipo | Prio | Título | Estado | Evidência |
|---|---|---|---|---|---|
| TECH-01 | Bug | P1 | Redirect de idioma no client deixa `noindex, nofollow` no DOM e causa hydration mismatch | MISSING (fix) | CONFIRMED (sintoma) / NEEDS_VALIDATION (causa) |
| TECH-02 | Bug | P2 | `www` → apex com 307 temporário | MISSING | CONFIRMED |
| TECH-03 | Oportunidade | P3 | Variantes com barra final respondem 200 | PARTIALLY_IMPLEMENTED | CONFIRMED |
| TECH-04 | Oportunidade | P1 | JSON-LD fragmentado, sem builder compartilhado | PARTIALLY_IMPLEMENTED | CONFIRMED |
| TECH-05 | Oportunidade | P3 | Sem `lastmod` nem datas de atualização | NOT_APPLICABLE até existir data real | CONFIRMED |
| TECH-06 | Oportunidade | P2 | Metadados genéricos (home, about, projects) e sem headings | PARTIALLY_IMPLEMENTED | CONFIRMED |
| TECH-07 | Bug (a11y) | P3 | `target-size` no rodapé; `landmark-one-main` | MISSING | CONFIRMED (Lighthouse) |
| ANL-01 | Bug | P1 | UTM `whatsapp` em todos os links de artigo do site | MISSING | CONFIRMED |
| GEO-01 | Oportunidade | P3 | `llms.txt` com duplicações; `llms-full` sem projetos nem artigos | PARTIALLY_IMPLEMENTED | CONFIRMED / EXPERIMENTAL (benefício) |
| GEO-02 | Decisão | P3 | Política de bots de treino | NEEDS_VALIDATION (humano) | CONFIRMED (estado atual) |
| GEO-03 | Info | — | Acesso de crawlers de IA | IMPLEMENTED | CONFIRMED (por UA); UNVERIFIED (WAF/IP) |
| PERF-01 | Info | — | Performance de laboratório excelente em produção | IMPLEMENTED | CONFIRMED (lab); UNVERIFIED (campo) |
| ECO-01 | Decisão técnica | — | Não adotar `@nuxtjs/seo` / `nuxt-ai-ready` agora | NOT_APPLICABLE | CONFIRMED (requisito Nuxt ≥ 4.6) |

---

## 1. Crawlability e indexabilidade

| Verificação | Resultado | Evidência |
|---|---|---|
| `robots.txt` | `User-agent: *` com `Disallow:` vazio, mais `Sitemap: …/sitemap_index.xml` | `curl -s /robots.txt` |
| Sitemap | `/sitemap.xml` → **307** → `/sitemap_index.xml` (200), com 3 sitemaps por idioma e `xhtml:link` alternates + `x-default` | `curl` |
| HTTP→HTTPS | 308 | `curl -I http://gabrielfaria.dev.br/` |
| www → apex | **307** (temporário), ver TECH-02 | `curl -I https://www.gabrielfaria.dev.br/` |
| Status | `/`, `/pt`, `/about`, `/projects`, `/books`, `/blog`, `/experience/*`: 200. `/ai-info` e `/rss.xml`: 404 (não existem) | `curl` |
| 404 | `X-Robots-Tag: noindex, nofollow` mais meta `noindex` | `curl -I -H 'Accept: text/html' /nope` |
| Meta robots nas páginas | `index, follow, max-image-preview:large, max-snippet:-1`; `/speaking` tem `noindex, nofollow` | HTML bruto |
| Conteúdo sem JS | Presente: título, H1, texto, links e JSON-LD no HTML inicial | HTML bruto (home ≈ 509 palavras, oby ≈ 421) |
| Previews | `Disallow: /` quando `VERCEL_ENV≠production` (config). O HTML prerenderizado continua com `index`, já documentado em `docs/seo.md` | `nuxt.config.ts` |
| Páginas órfãs | `/speaking` fora do sitemap e fora da navegação, mas acessível | grep em `useNavLinks.ts` / `AppFooter.vue` |
| Links quebrados | Não houve varredura completa. A proposta é um teste sobre `.output` (ver `plan.md`) | — |

### TECH-01 — o redirect de idioma no client termina com `noindex` no DOM
- **Categoria:** Technical SEO / SSR · **Severidade:** P1 · **Confiança:** alta no sintoma, baixa na causa.
- **Estado atual:** ao abrir `/` num navegador com idioma pt, o `detectBrowserLanguage` (`redirectOn: 'root'`) leva para `/pt` no client. No DOM final aparecem `<meta name="robots" content="noindex, nofollow">` e o console registra `Hydration completed but contains mismatches.` O canonical do DOM final continua presente. Abrir `/pt` direto, ou `/about` com o mesmo navegador, não apresenta o problema.
- **Evidência (CONFIRMED):**

  | Execução | `finalDisplayedUrl` | `is-crawlable` | Erro de hidratação |
  |---|---|---|---|
  | Lighthouse 13 em `/`, Brave headless com sistema em pt, 3 de 3 | `/pt` | 0 | sim |
  | Execução isolada em `/` | `/pt` | 0 | sim |
  | Execução isolada em `/pt` direto | — | 1 | não |

  Esse é o motivo do "SEO 66" da home no Lighthouse; nas outras páginas o SEO é 100.
- **Causa:** NEEDS_VALIDATION. Hipóteses (HYPOTHESIS):
  - (a) Durante o redirect, o head do `app/error.vue:29` (`robots: 'noindex, nofollow'`) é aplicado e não é removido.
  - (b) O head da página `/speaking` (`useRobotsRule`) vaza. Pouco provável, porque não há navegação para lá.
  - (c) Um mismatch entre o HTML de `/` (en) e o estado pt após o redirect deixa o head inconsistente.
- **Impacto esperado:** o Googlebot renderiza sem `Accept-Language` pt e não deve ser redirecionado, então o impacto no Google é INFERRED como baixo. Já renderizadores com locale pt (outros buscadores, fetchers de IA, ferramentas de auditoria) podem ler `noindex`. O hydration mismatch é bug de qualquer forma: pode trocar conteúdo e custa performance.
- **Solução proposta:** reproduzir localmente sobre `.output` (Playwright ou Lighthouse com locale pt), isolar a causa, corrigir na origem e adicionar um teste de regressão. Alternativas a considerar depois do diagnóstico:
  - desligar `detectBrowserLanguage.redirectOn` e deixar a escolha no seletor de idioma, opção que o Google recomenda (OFFICIAL: *Managing multi-regional sites* — evitar redirects automáticos por idioma);
  - ou manter o redirect e corrigir o head.
- **Esforço:** S–M · **Dependências:** nenhuma.
- **Aceite:** Lighthouse/Playwright com locale pt em `/` termina com `is-crawlable`=1 e sem erro no console; teste automatizado no CI.
- **Validação:** `npx lighthouse@13 https://gabrielfaria.dev.br/ --only-categories=seo,best-practices` com o sistema em pt.
- **Referências:** https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites (OFFICIAL); https://i18n.nuxtjs.org/docs/guide/browser-language-detection (OFFICIAL).

### TECH-02 — `www` → apex com 307
- **Estado:** `https://www.gabrielfaria.dev.br/` responde 307 → `https://gabrielfaria.dev.br/`. Redirect temporário transmite um sinal de consolidação mais fraco que 301/308 (OFFICIAL: Google, *Redirects and Google Search*).
- **Severidade:** P2 · **Confiança:** alta · **Esforço:** XS (painel Vercel → Domains → redirect permanente).
- **Dependência:** D9. É mudança de configuração de produção e precisa de aprovação.
- **Aceite:** `curl -sI https://www.gabrielfaria.dev.br/` responde 308.
- **Referência:** https://developers.google.com/search/docs/crawling-indexing/301-redirects.

### TECH-03 — barra final
- **Estado:** `/about/` e `/pt/` respondem 200 com o mesmo HTML; o canonical aponta para a URL sem barra. É PARTIALLY_IMPLEMENTED, mitigado pelo canonical.
- **Severidade:** P3. Um redirect 308 para a versão sem barra (Vercel `trailingSlash: false` ou `routeRules`) eliminaria a duplicata, mas o histórico do prerender com `/pt/` (comentário em `nuxt.config.ts`) recomenda cautela.
- **Aceite:** `curl -sI /about/` responde 308 → `/about`, e `/pt` segue 200 (o teste de SEO precisa cobrir isso).

## 2. Metadados

| Página | Title | Description | OG image | og:type | Observação |
|---|---|---|---|---|---|
| `/` | "Fullstack & Back-End Developer — Gabriel Faria Portfolio" | genérica ("reliable, maintainable, and impactful…") | og-home | website | cargo depende de D1 |
| `/about` | "About Me — Gabriel Faria Portfolio" | genérica | og-home | website | sem H2 |
| `/projects` | "Projects — …" | genérica ("intuitive, reliable digital experiences") | og-home | website | sem H2; detalhes no modal |
| `/blog` | "Blog — …" | "Articles on software engineering, cloud and Vue, published on Arandu." | og-home | website | |
| `/experience/oby` | "Software Developer at Oby Capital — …" | específica e boa | og-oby | article | modelo a seguir |
| `/speaking` | "Talks & Workshops — …" | | og-home | website | `noindex` |

### TECH-06 — metadados e headings genéricos
- **Estado:** as descrições da home, de `/about` e de `/projects` não citam especialidades nem evidências. `/about` e `/projects` não têm nenhum H2, e `/books` pula de h1 para h3.
- **Problema:** títulos e descrições genéricos competem mal em consultas não branded e dão pouco contexto a quem extrai trechos.
- **Severidade:** P2 · **Confiança:** alta · **Dependência:** D1 (posicionamento).
- **Solução:**
  - Reescrever `seo.description` de home, about e projects com fatos que já existem no conteúdo: RAG jurídico, integrações bancárias idempotentes, identidade multi-tenant, Python/TypeScript.
  - Adicionar H2 por seção.
  - Não inventar nada.
- **Aceite:** o teste de SEO garante uma description de 70 a 165 caracteres e pelo menos um H2 em toda página indexável.
- **Referência:** https://developers.google.com/search/docs/appearance/snippet (OFFICIAL).

### ANL-01 — UTM errada nos links de artigo
- **Estado:** `shared/utils/article-utm.ts:3-7` aplica `utm_source=whatsapp&utm_medium=social&utm_campaign=article-share` a **todo** link de artigo renderizado no site (CONFIRMED no HTML de `/blog`).
- **Problema:** o analytics do Arandu registra cliques vindos do portfólio como WhatsApp, o que distorce qualquer medição de distribuição.
- **Severidade:** P1 (dado de mensuração errado) · **Esforço:** XS.
- **Solução:** `utm_source=gabrielfaria.dev.br&utm_medium=referral&utm_campaign=portfolio`. Reservar `whatsapp` para links compartilhados de fato via WhatsApp.
- **Aceite:** `tests/article-utm.test.ts` atualizado; o HTML de `/blog` não contém `utm_source=whatsapp`.

## 3. Dados estruturados

**Estado observado em produção:**
- **Todas as páginas:** `@graph` com `Person` (`@id …/#person`, `name`, `jobTitle` localizado, `description`, `email`, `image`, `knowsAbout`[12], `worksFor` Oby Capital, `sameAs` [LinkedIn, GitHub]) e `WebSite` (`@id …/#website`, `author → #person`).
- **`/projects`:** `ItemList` de `CreativeWork`/`SoftwareSourceCode`, sem `@id` e sem `author`.
- **`/blog`:** `Blog` sem `url`/`@id`, com `BlogPosting[]` cujo `author` é `#person` e cujo `url` é o canonical do Arandu.
- **`/experience/:slug`:** `WebPage`, `Role` e `BreadcrumbList`. `Role` não está ligado ao `#person`.

### TECH-04 — o JSON-LD não forma um grafo único
- **Problemas (CONFIRMED):**
  - (1) Só os cases emitem `WebPage`.
  - (2) Não há `ProfilePage`.
  - (3) `Role` está solto, sem ligação a `Person`.
  - (4) `worksFor` está hardcoded (`app/app.vue:36-40`).
  - (5) `ItemList` não tem `author` nem `@id`.
  - (6) `Blog` não tem `url`.
  - (7) Cada página monta seu JSON-LD sem um builder compartilhado.
- **Distinção importante (OFFICIAL):** o Google diz que AI Overviews e AI Mode **não exigem** schema especial (https://developers.google.com/search/docs/appearance/ai-features). Dos tipos aqui, os que podem gerar rich result são `ProfilePage`, `Article`/`BlogPosting` e `BreadcrumbList`. `Person.knowsAbout`, `Role` e `alumniOf` são semanticamente válidos (schema.org), mas não geram rich result. O valor deles é a desambiguação da entidade (HYPOTHESIS para IA).
- **Solução:** estender `app/utils/jsonLd.ts` com um builder pequeno e tipado: `personNode()`, `webPageNode(page)`, `profilePageNode()`, `breadcrumb()`. Toda página emite `WebPage` (ou `ProfilePage`/`CollectionPage`) com `isPartOf #website` e `about #person`. `worksFor` passa a vir do primeiro item de `index.experience.items` com data "Present". Sem novo módulo (ver ECO-01).
- **Severidade:** P1 · **Esforço:** M · **Dependências:** nenhuma para o builder; D1/D4 para o conteúdo do Person.
- **Aceite:**
  - `tests/seo.test.ts` valida que toda página indexável tem exatamente um nó `WebPage` (ou subtipo) com `isPartOf` e `about` corretos.
  - `/about` emite `ProfilePage` com `mainEntity: #person`.
  - O Rich Results Test não acusa erro em `/about` e `/experience/oby`.
- **Referências:**
  - https://developers.google.com/search/docs/appearance/structured-data/profile-page (OFFICIAL)
  - https://schema.org/Person
  - https://schema.org/Role
  - https://validator.schema.org/

### TECH-05 — datas
- **Estado:** nenhuma coleção tem `updatedAt`. O sitemap não tem `lastmod` (decisão documentada); os `BlogPosting` têm só `datePublished`.
- **Recomendação:** criar `dateModified` apenas para `/about` (o `ProfilePage` recomenda) e para `/ai-info`, mantido à mão em YAML **e exibido na página**. Não gerar a data a partir do build, porque o Google pede que `dateModified` reflita edição humana (OFFICIAL, ProfilePage).
- **Severidade:** P3.

## 4. SEO internacional

| Item | Estado | Evidência |
|---|---|---|
| hreflang en/pt/es + `x-default` → en | IMPLEMENTED | HTML e sitemap |
| Alternates recíprocos | IMPLEMENTED | teste `seo.test.ts` |
| Canonical por idioma (auto-referente) | IMPLEMENTED | `/pt` → canonical `/pt` |
| `<html lang>` | IMPLEMENTED | `en`, `pt` |
| Títulos e descrições traduzidos | IMPLEMENTED | i18n e conteúdo |
| Sitemaps localizados | IMPLEMENTED | `/__sitemap__/{en,pt,es}.xml` |
| Slugs traduzidos | NOT_APPLICABLE | decisão de simplicidade |
| Redirect automático por idioma | IMPLEMENTED, mas causa TECH-01 | `redirectOn: 'root'` |
| Consistência entre traduções | PARTIALLY_IMPLEMENTED | livros só em PT nas três línguas (ver `03`) |
| `Person.knowsAbout` em inglês nas páginas pt/es | aceitável | termos técnicos |

**O inglês continua como idioma principal?** Sim (recomendação, INFERRED). O público internacional, os recrutadores fora do Brasil e a maioria dos assistentes de IA operam melhor em inglês, e o `x-default` já aponta para en. O pt continua importante para consultas brasileiras: Arandu, `/pt` e as consultas branded nacionais.

## 5. Performance

**Baseline de laboratório:** Lighthouse 13 contra **produção**, Brave headless, 3 execuções por perfil, mediana. Os JSONs ficam em `.lighthouse/` quando o comando é repetido.

| Página | Perfil | Perf | FCP | LCP (3 runs) | TBT | CLS | TTFB | Peso |
|---|---|---|---|---|---|---|---|---|
| `/` | mobile | 100 | 1,18 s | 1,18 s (1176/1174/1181 ms) | 82 ms | 0 | 35 ms | 735 KB |
| `/` | desktop | 100 | 0,41 s | 0,41 s (407/537/406 ms) | 4 ms | 0 | 35 ms | 735 KB |
| `/experience/oby` | mobile | 98 | 1,06 s | 1,06 s | 155 ms | 0 | 35 ms | 420 KB |
| `/experience/oby` | desktop | 100 | 0,29 s | 0,29 s | 3 ms | 0 | 35 ms | 420 KB |

- **Dados de campo (INP, LCP real):** UNVERIFIED.
  - A API do PageSpeed Insights negou o acesso por cota diária esgotada.
  - O CrUX provavelmente não tem volume para esta origem.
  - O Vercel Speed Insights está instalado, mas o painel não foi acessado.
- **Divergência com `docs/performance.md`:** o documento registra LCP mobile de 7,5 a 7,9 s **contra o servidor Node local**. Em produção (CDN, HTML em cache) o LCP mobile simulado é 1,18 s. A diferença é INFERRED: vem do ambiente (servidor local sem cache e FCP bimodal já documentado), não de uma regressão. Nenhum dos dois números é dado de campo.
- **Conclusão:** performance não é gargalo de SEO hoje. Não abrir trabalho de performance antes de haver dado de campo.

### TECH-07 — acessibilidade (Lighthouse)
- `target-size`: um link do rodapé tem área de toque de 128×16 px.
- `landmark-one-main`: registrado no DOM após o redirect de TECH-01. Revalidar depois da correção.
- Acessibilidade 94 a 97. **P3.**

## 6. Crawlers de IA

### GEO-03 — acesso (estado atual)
- O `robots.txt` não tem regra por bot; tudo é permitido.
- Os UAs abaixo receberam **200 com o mesmo corpo** (77 789 bytes em `/experience/oby`): Googlebot, Bingbot, GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended.
- **Limite:** isso simula só o User-Agent. A proteção anti-bot e o WAF da Vercel agem por IP e por reputação, e o painel não foi acessado. Também não comprova rastreamento real; para isso servem os logs da Vercel e o GSC/Bing (ver `04`).

### Política oficial dos fornecedores (consultada em 2026-11-27)

| Agente | Finalidade | Respeita robots.txt? | Bloquear afeta aparecer em busca? | Fonte |
|---|---|---|---|---|
| OAI-SearchBot | Índice do ChatGPT Search | sim | **sim** | developers.openai.com/api/docs/bots (OFFICIAL) |
| GPTBot | Treinamento | sim | não ("each setting is independent") | idem |
| ChatGPT-User | Fetch sob demanda do usuário | "may not apply" | não determina inclusão | idem |
| ClaudeBot | Treinamento | sim | não | support.claude.com, artigo 8896518 (OFFICIAL) |
| Claude-SearchBot | Índice de busca do Claude | sim | **sim** | idem |
| Claude-User | Fetch sob demanda | sim | reduz visibilidade | idem |
| PerplexityBot | Índice de busca do Perplexity (não treina modelos) | sim | **sim** | docs.perplexity.ai/guides/bots (OFFICIAL) |
| Perplexity-User | Fetch sob demanda | "generally ignores" | — | idem |
| Googlebot | Busca, AI Overviews, AI Mode | sim | **sim** | developers.google.com/search/docs/appearance/ai-features (OFFICIAL) |
| Google-Extended | Token (não é crawler): treino e grounding do Gemini | sim | "does not impact inclusion in Google Search" | developers.google.com/search/docs/crawling-indexing/google-common-crawlers (OFFICIAL) |
| Bingbot | Bing e Copilot | sim | sim | bing.com/webmasters (OFFICIAL) |

### GEO-02 — política de treinamento (decisão humana; nada será alterado sem aprovação)

| Opção | `robots.txt` | Efeito |
|---|---|---|
| A (atual, recomendada para visibilidade) | sem regras por bot | aparece em buscas e pode entrar em treino |
| B | `Disallow: /` só para GPTBot, ClaudeBot, Google-Extended, CCBot | continua em ChatGPT Search, Claude, Perplexity e Google; sai de futuros treinos |
| C | bloquear também os bots de busca de IA | **não recomendado**: remove o site das respostas citadas |

- Permitir treinamento **não é necessário** para aparecer em respostas com busca (OFFICIAL, OpenAI e Google).
- Para um portfólio cujo objetivo é ser lembrado, a opção A tem uma lógica plausível (HYPOTHESIS): presença em pesos de modelo ajuda respostas sem busca. Não há evidência pública que quantifique isso.
- Implementação, se B: `robots.groups` no `nuxt.config.ts` (o `@nuxtjs/robots` 6 já suporta) mais um teste do `robots.txt` esperado.

### GEO-01 — `llms.txt` e `llms-full.txt`
- **Estado:** existem, são derivados das coleções e estão bem formados segundo o spec (H1, blockquote, seções H2 com links).
- **Problemas:**
  - Contatos, nome e tagline estão hardcoded (`server/routes/llms.txt.ts:31-33`, `server/utils/llms.ts:125-181`) e duplicam `app.config.ts` e o i18n.
  - O `llms-full.txt` (≈ 756 palavras) inclui só os cases de experiência: ficam de fora projetos, artigos e o perfil.
- **Evidência de benefício:** EXPERIMENTAL.
  - O Google diz que a Busca não usa `llms.txt` (OFFICIAL, AI optimization guide).
  - OpenAI e Anthropic não citam o arquivo em suas documentações de crawler.
  - A Ahrefs (137 mil sites, maio/2026) encontrou 97% dos `llms.txt` com zero requisições (RESEARCH).
- **Recomendação:** manter, porque o custo é baixo e o arquivo já existe. Corrigir as duplicações quando o `useProfile()` existir (T17) e apontar para `/ai-info`. **P3; não é alavanca de ranking.**
- **Outros formatos:**

  | Formato | Recomendação |
  |---|---|
  | Markdown por página (`.md`, `rel="alternate" type="text/markdown"`) | Adiar. O `nuxt-ai-ready` faria isso, mas exige Nuxt ≥ 4.6. O ganho é EXPERIMENTAL |
  | Content negotiation | Não implementar: complexidade sem evidência |
  | RSS/Atom | Implementar **junto com o blog próprio** (T09); hoje não há conteúdo próprio para alimentar um feed |

## 7. Ecossistema Nuxt — ECO-01

| Solução | Instalada? | Equivalente existente | Recomendação |
|---|---|---|---|
| `@nuxtjs/seo` v6 (suite) | não | sitemap, robots, site-config já instalados; gerador de OG e builder de JSON-LD próprios | **Não adotar agora.** Exige Nuxt ≥ 4.6.1 (OFFICIAL, nuxtseo.com), e o projeto está em 4.2.2. Atualizar o framework só por isso foge do escopo. Reavaliar no próximo upgrade de Nuxt |
| @nuxtjs/sitemap 8.2.1 | sim | — | manter |
| @nuxtjs/robots 6.1.1 | sim | — | manter; usar `groups` se GEO-02 = B |
| nuxt-site-config 4.1.0 | sim (transitivo) | — | manter |
| nuxt-schema-org | não | `app/utils/jsonLd.ts` | não adotar; estender o builder próprio (TECH-04) |
| nuxt-og-image | não | `scripts/generate-og-images.mts` mais PNGs commitados | não adotar; adicionar uma página nova exige rodar o script |
| nuxt-link-checker | não | — | opcional; preferir um teste vitest que percorra `.output` |
| Nuxt SEO Utils | não | `usePageSeo()` | não adotar |
| nuxt-ai-ready | não | `/llms*.txt` próprios | não adotar (exige Nuxt 4.6; benefício EXPERIMENTAL) |
| `useSeoMeta` / `useHead` / `useLocaleHead` | em uso | — | manter |
| Nitro `routeRules` | em uso (redirects, ISR) | — | usar para os 308 de `/speaking` → `/talks` |

## Comandos de reprodução

```bash
B=https://gabrielfaria.dev.br
curl -s $B/robots.txt; curl -s $B/sitemap_index.xml; curl -s $B/__sitemap__/en.xml
for u in http://gabrielfaria.dev.br/ https://www.gabrielfaria.dev.br/ $B/pt/ $B/about/ $B/ai-info; do
  curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "$u"; done
curl -sI -H 'Accept: text/html' $B/nope | grep -i x-robots
for ua in GPTBot/1.1 OAI-SearchBot/1.0 ClaudeBot/1.0 Claude-SearchBot/1.0 PerplexityBot/1.0; do
  curl -s -o /dev/null -w "$ua %{http_code} %{size_download}\n" -A "Mozilla/5.0 (compatible; $ua)" $B/experience/oby; done
curl -s $B/blog | grep -o 'utm_source=[a-z]*' | sort | uniq -c
# Lighthouse (3 runs por perfil) contra produção
CHROME_PATH=/usr/bin/brave-browser npx lighthouse@13 $B/ --preset=desktop --output=json --output-path=desktop-1.json
```
