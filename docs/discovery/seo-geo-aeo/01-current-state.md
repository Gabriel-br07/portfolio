# 01 — Estado atual

- **Data:** 2026-11-27 · **Código auditado:** `main` @ `1beaf3d` (PR #46), idêntico ao que está em produção (cache Vercel `age` ≈ 4,5 dias, compatível com o merge de 2026-11-22).
- **Escopo:** somente leitura. Nenhum arquivo da aplicação foi alterado.
- **Documentos desta pasta:** `01` estado atual · `02` auditoria técnica · `03` entidade e conteúdo · `04` baseline de visibilidade e mensuração · `plan.md` plano, backlog e DAG.
- **Consolidação:** os 7 documentos sugeridos viraram 5. "Oportunidades" mora no `plan.md`, porque um catálogo separado duplicaria os findings de `02` e `03`.
- **Relação com `audit/seo-aeo-geo/` (2026-11-20):** aquele registro é histórico (`docs/seo.md`). Abaixo está o status de cada item dele; nada foi refeito.

## Rótulos usados em todos os documentos

| Tipo | Valores |
|---|---|
| Estado | IMPLEMENTED · PARTIALLY_IMPLEMENTED · MISSING · NEEDS_VALIDATION · NOT_APPLICABLE |
| Evidência | CONFIRMED (observado neste audit) · INFERRED (dedução de evidência direta) · EXPERIMENTAL (prática sem prova de efeito) · UNVERIFIED (não foi possível checar) |
| Fonte | OFFICIAL (documentação do fornecedor) · RESEARCH (estudo/paper) · CASE STUDY · COMMUNITY · HYPOTHESIS |

## Stack e versões instaladas (CONFIRMED em `node_modules/.pnpm`)

| Pacote | Versão |
|---|---|
| nuxt | 4.2.2 |
| @nuxtjs/i18n | 10.2.4 |
| @nuxt/content | 3.9.0 (coleções YAML) |
| @nuxtjs/sitemap | 8.2.1 |
| @nuxtjs/robots | 6.1.1 |
| nuxt-site-config | 4.1.0 (transitivo) |
| @nuxt/ui | 4.x |
| @nuxt/image | 2.x |
| @vercel/speed-insights | 2.0.0 |

Não instalados: `@nuxtjs/seo`, `nuxt-schema-org`, `nuxt-og-image`, `nuxt-link-checker`, `nuxt-ai-ready`.

## Renderização e hospedagem

- **SSG** via `nitro.prerender` (`/`, `/pt`, `/es`, `/llms.txt`, `/llms-full.txt` e os cases de experiência nos 3 idiomas), com `crawlLinks: true` (`nuxt.config.ts`).
- **ISR 3600 s** em `/blog`, `/pt/blog` e `/es/blog`, porque a lista vem do RSS do Arandu.
- **Vercel**, CDN `gru1`. HTML com `cache-control: public, max-age=0, must-revalidate` e `x-vercel-cache: HIT`.
- **Indexação por ambiente:** `site.indexable` só fica true em `VERCEL_ENV=production`. Previews recebem `Disallow: /`.
- **CI** (`.github/workflows/ci.yml`, a cada push): install → lint → typecheck → build (`NUXT_PUBLIC_SITE_URL` de produção) → vitest.

## Internacionalização

- **Locales:** `en` (padrão, sem prefixo), `pt`, `es`. Strategy `prefix_except_default`.
- **Detecção de idioma:** `detectBrowserLanguage` com cookie `i18n_redirected`, `redirectOn: 'root'`.
- **Head:** canonical, hreflang, `x-default` e `<html lang>` vêm de `useLocaleHead()` em `app/app.vue`; `og:locale` vem do mapa `OG_LOCALES` em `usePageSeo`.
- **Slugs:** não são traduzidos (`/pt/experience/oby`). Decisão aceitável: o hreflang resolve, e traduzir slugs criaria redirects e manutenção sem ganho comprovado.

## Origem dos dados profissionais (single source of truth)

| Dado | Fonte |
|---|---|
| Home (hero, resumo das experiências, FAQ/testimonials vazios) | `content/{,pt/,es/}index.yml` |
| Cases de experiência | `content/{,pt/,es/}experience/{oby,dwcorp,serpro}.yml` (slug = nome do arquivo) |
| Projetos | `content/{,pt/,es/}projects/{Curupira,ETL-B3,LabTech,RAG}.yml` (campos `problem`, `role`, `decisions`, `outcome` opcionais) |
| About | `content/{,pt/,es/}about.yml` |
| Strings de SEO e UI | `i18n/locales/{en,pt,es}.json` (`seo.*`) |
| E-mail, cal.com, `knowsAbout` | `app/app.config.ts` |
| Livros | `app/data/recommended-books.ts` (texto só em PT) |
| Artigos | RSS do Arandu (`dwcorp.com.br/arandu/{lang}/autor/gabriel-faria/feed`) via `server/api/articles.get.ts`, com fallback commitado em `server/assets/articles/*.json` |
| JSON-LD Person | `app/app.vue:23-54`. Nome e `worksFor` hardcoded (`:29`, `:36-40`) |
| `/llms.txt`, `/llms-full.txt` | `server/routes/*` e `server/utils/llms.ts`. Derivados das coleções, exceto o cabeçalho e os contatos (hardcoded) |

## Já implementado e a preservar

| Item | Estado | Evidência |
|---|---|---|
| HTML completo no response (título, H1, texto, JSON-LD) | IMPLEMENTED | `curl` em 12 páginas de produção. A home tem cerca de 509 palavras de texto no HTML bruto |
| Canonical por idioma, hreflang recíproco, `x-default` | IMPLEMENTED | HTML de `/`, `/pt`, `/about`, `/experience/oby` e sitemaps |
| Sitemap index com um sitemap por idioma e alternates | IMPLEMENTED | `/sitemap_index.xml` → `/__sitemap__/{en,pt,es}.xml` |
| `robots.txt` permissivo com o sitemap declarado | IMPLEMENTED | `curl /robots.txt` |
| 404 com `noindex` (meta e `X-Robots-Tag`) | IMPLEMENTED | `curl -I -H 'Accept: text/html' /nope` |
| HTTP→HTTPS 308; `/livros` 308 → `/books` | IMPLEMENTED | `curl` |
| Cases `/experience/[slug]` com WebPage, Role e BreadcrumbList | IMPLEMENTED | `app/pages/experience/[slug].vue` |
| OG image 1200×630 por página e teste de tamanho | IMPLEMENTED | `public/images/seo/`, `tests/seo-images.test.ts` |
| Nome único "Gabriel Faria" com teste que falha se aparecer "Oliveira" ou `alternateName` | IMPLEMENTED | `tests/seo.test.ts` (suíte "public name") |
| `/llms.txt` e `/llms-full.txt` | IMPLEMENTED | `curl` em produção |
| Testes de SEO sobre o build (sitemap, hreflang, canonical, robots, OG, JSON-LD dos cases) | IMPLEMENTED | `tests/seo.test.ts` e mais cerca de 15 suítes |
| Script Lighthouse com mediana de N execuções | IMPLEMENTED | `scripts/audit-lighthouse.sh` |
| GA4 com consentimento e 11 eventos de clique | IMPLEMENTED (ativação em produção: NEEDS_VALIDATION) | `app/plugins/gtag.client.ts`, `app/utils/analytics.ts` |
| Verificação do Google Search Console | IMPLEMENTED | meta `google-site-verification` em `app/app.vue` |

## Status dos itens da auditoria de 2026-11-20

| ID antigo | Status | Evidência |
|---|---|---|
| AEO-001 contato no HTML estático | PARTIALLY_IMPLEMENTED | O rodapé tem links de cal.com e LinkedIn em texto (`AppFooter.vue`). Continua com 0 `mailto:` em `/` e `/about`: o e-mail abre um modal |
| GEO-002 `llms.txt` "Stack: ." | IMPLEMENTED | Guarda em `server/utils/llms.ts` |
| AEO-010 URL do Curupira | IMPLEMENTED (intencional por idioma) | `/en`, `/` e `/es` |
| SEO-001 404 noindex | IMPLEMENTED | `server/plugins/robots-404.ts`, `app/error.vue` |
| AEO-003 cargo na hero | IMPLEMENTED | `Hero.vue` usa `t('seo.jobTitle')` |
| AEO-004 carrossel sem evidência | MISSING | .NET, C#, Terraform, MongoDB e GraphQL continuam lá |
| AEO-002 projetos como case | PARTIALLY_IMPLEMENTED | Os campos existem, mas o conteúdo só aparece no modal (fora do SSR) e não há URL própria |
| PERF-001 baseline | IMPLEMENTED | `docs/performance.md`, script, Speed Insights |
| AEO-008 speaking | PARTIALLY_IMPLEMENTED | Continua com `noindex`, e os eventos continuam fictícios |
| AEO-006 headings | MISSING | `/about` e `/projects` sem nenhum H2; `/books` vai de h1 direto a h3 |
| AEO-005 resenha de livros no DOM e alts localizados | MISSING | |
| GEO-004 Arandu no `sameAs` | MISSING | |
| STRUCT `ProfilePage` e `author` no ItemList | MISSING | |
| GEO-003 e-mail no JSON-LD | MISSING (decisão pendente) | `app/app.vue:32` |
| AEO-009 link de CV | MISSING | |
| MEAS-001 GSC e Bing | PARTIALLY_IMPLEMENTED | Google verificado; Bing não |
| MEAS-002 logs por UA e referrers de IA | MISSING | |
| GEO-001 política de bots de treino | MISSING (decisão pendente) | |
| SEO-002 barra final | MISSING | `/about/` e `/pt/` respondem 200; o canonical mitiga |
| SEO-003 `lastmod` | NOT_APPLICABLE por enquanto | Omissão intencional (`docs/seo.md`): o conteúdo não tem data real de alteração |
| PERF-002 cache da OG image | MISSING (baixo impacto) | |
| EXP-001 `llms.txt` multilíngue | PARTIALLY_IMPLEMENTED | Os cases já linkam pt e es |

## Lacunas arquiteturais e duplicações (visão geral; detalhes em 02 e 03)

1. O JSON-LD é montado ad hoc em cada página: não existe builder compartilhado nem WebPage em todas as páginas.
2. Dados de perfil se repetem em `app.vue`, `llms.ts`, `llms.txt.ts`, `app.config.ts` e `sync-articles.mts` (nome, contatos, tagline).
3. `worksFor` está hardcoded e vai divergir quando o emprego mudar.
4. Os detalhes de projeto aparecem só no client (modal).
5. Livros em TypeScript, com texto em um único idioma.
6. `scripts/generate-og-images.mts` lê YAML com regex, o que é frágil se a indentação mudar.
