# SEO técnico: sitemap, hreflang, canonical e robots

Domínio canônico: `https://gabrielfaria.dev.br` (`PRODUCTION_SITE_URL` em `nuxt.config.ts`; sobrescrito por `NUXT_PUBLIC_SITE_URL`).
**URL para enviar ao Google Search Console:** `https://gabrielfaria.dev.br/sitemap_index.xml` (`/sitemap.xml` redireciona para ela).

## Como é gerado

| Item | Quem gera | Onde configurar |
|---|---|---|
| Sitemap | `@nuxtjs/sitemap`, um arquivo por idioma (`/__sitemap__/{en,pt,es}.xml`) listado em `sitemap_index.xml` | `sitemap` em `nuxt.config.ts` |
| hreflang + `x-default` | `useLocaleHead()` em `app/app.vue` (HTML) e o módulo de sitemap (`xhtml:link`) | `i18n.locales` |
| canonical | `useLocaleHead()` (`baseUrl` = site URL), sem barra final | `i18n.baseUrl` |
| `og:*` / `twitter:*` / `og:locale` | `usePageSeo()` (`app/composables/usePageSeo.ts`); mapa `OG_LOCALES` | chaves `seo*` em `i18n/locales/*.json` |
| robots.txt | `@nuxtjs/robots` (rota dinâmica, não há arquivo em `public/`) | `site.indexable` |
| JSON-LD | `app/app.vue` (Person + WebSite por idioma), `projects/index.vue`, `projects/[slug].vue`, `blog/index.vue`, `experience/[slug].vue` (WebPage + Role + BreadcrumbList, ligados à Person) | |

Não existe `lastmod`, `priority` nem `changefreq`: o conteúdo não tem uma data real de alteração e o Google ignora os dois últimos. Se uma coleção ganhar um campo `updatedAt`, informe-o em `sitemap.sources`.

## Nome público

Um único nome em título, H1, JSON-LD (`Person.name`, sem `alternateName`), textos de i18n, imagens de compartilhamento e `llms.txt`: **Gabriel Faria**, igual ao domínio, ao LinkedIn (`faria0703`) e ao autor no Arandu. Não reintroduza outra forma do nome; `tests/seo.test.ts` (suíte "public name") falha se o JSON-LD ou as páginas prerenderizadas divergirem. Os arquivos em `audit/` são registros históricos e não são atualizados.

## Imagens de compartilhamento

Cartões 1200×630 PNG em `public/images/seo/`: `og-home.png` (site inteiro), `og-<slug>.png` (um por case de `content/experience/`) e `og-project-<slug>.png` (um por projeto de `content/projects/`). São gerados por `scripts/generate-og-images.mts` a partir do `content/index.yml` (cargo, logo, `colorDark`) e dos títulos em inglês de cases e projetos, e **commitados**; o build não precisa de navegador.

```bash
CHROME_PATH=/usr/bin/brave-browser pnpm generate:og   # precisa de internet (fonte Public Sans) e de um Chromium
```

Rode de novo quando mudar o nome, o cargo, uma cor, um logo ou o título de um case ou projeto, e **ao criar um case ou projeto novo** (o cartão usa o slug). O script falha se algum PNG não tiver 1200×630 ou passar de 300 KB; `tests/seo-images.test.ts` confere isso no CI. Logos sem variante escura (`DARK_LOGO_VARIANTS` em `app/utils/experienceLogos.ts`) vão sobre um selo claro.

## Rotas e idiomas

Idiomas: `en` (padrão, sem prefixo), `pt`, `es`. Páginas indexáveis em cada idioma: `/`, `/about`, `/experience`, `/experience/<slug>` (3: oby, dwcorp, serpro), `/projects`, `/projects/<slug>` (4: curupira, etl-b3, labtech, rag), `/books`, `/blog`, `/resume` e `/ai-info`: 15 × 3 = 45 URLs (ex.: `/`, `/pt/books`, `/es/experience/oby`).
O PDF do currículo é opcional: coloque `public/resume/gabriel-faria-resume.pdf` e rode o build de novo para o link aparecer em `/resume`.
Fora do sitemap: `/speaking*` (redirecionam 308 para `/about`), `/livros*` (redirecionam 308 para `/books`) e páginas de erro (noindex, sem canonical).
Não há redirecionamento automático pelo idioma do navegador (`detectBrowserLanguage: false`): o redirect no cliente, durante a hidratação do `/` prerenderizado, renderizava a página 404 com `noindex`; o visitante troca de idioma pelo seletor.

## Como novas páginas entram

Qualquer arquivo novo em `app/pages/` que seja prerenderizado ou alcançável por link (`crawlLinks`) entra no sitemap nos três idiomas. Para tirar uma página: `useRobotsRule('noindex, nofollow')` na página **e** `sitemap.exclude`. As rotas dinâmicas são `/experience/[slug]` e `/projects/[slug]`. Os slugs são os nomes dos arquivos YAML em `content/experience/` e `content/projects/` (em projetos, em minúsculas). O `nuxt.config.ts` lê esses arquivos para listar as rotas em `nitro.prerender.routes` nos três idiomas (não dependemos só do `crawlLinks`); cada slug precisa existir nos três idiomas. Para publicar uma vaga nova crie o YAML nos três idiomas (`content/experience/`, `content/pt/experience/`, `content/es/experience/`) e o sitemap, o hreflang e o `/llms.txt` passam a incluí-la. Vaga em apenas um idioma quebra o hreflang recíproco e o teste de SEO. Os artigos do blog são links externos para o Arandu e não pertencem a este sitemap.

## Traduções ausentes

As relações hreflang vêm do próprio i18n: uma página só tem alternates dos idiomas em que existe. Não crie conteúdo em outro idioma copiando o original; sem tradução, não publique a rota naquele idioma.

## Ambientes

`site.indexable` é `true` apenas em produção (`VERCEL_ENV=production`, ou `NODE_ENV=production` fora da Vercel). Previews recebem `Disallow: /` no robots.txt. Observação: os HTMLs prerenderizados ainda carregam a meta `index` e são servidos pela CDN, então confie no `robots.txt` e na proteção de deploys da Vercel para previews, não na meta.
Um build com `VERCEL_ENV` definido usa o preset Vercel e grava em `.vercel/output`, não em `.output`.

## Como testar

Local:

```bash
NUXT_PUBLIC_SITE_URL=https://gabrielfaria.dev.br pnpm build
pnpm test            # inclui tests/seo.test.ts (sitemap, hreflang, canonical, robots meta)
NODE_ENV=production node .output/server/index.mjs
curl -s localhost:3000/robots.txt
curl -s localhost:3000/sitemap_index.xml
curl -s localhost:3000/pt/books | grep -E 'canonical|alternate|og:'
```

`tests/seo.test.ts` pula sozinho se não houver build. Em produção, repita os `curl` contra o domínio e valide o JSON-LD no Rich Results Test (`https://search.google.com/test/rich-results`).

O cache do feed do Arandu (`server/api/articles.get.ts`) usa como `integrity` os parâmetros de UTM, então mudar a UTM invalida o cache; se um build ainda mostrar links antigos, apague `node_modules/.cache/nuxt/.nuxt/cache/nitro`.

## Google Search Console

1. **Propriedade:** adicione `gabrielfaria.dev.br` (propriedade de domínio, via registro DNS TXT) ou o prefixo `https://gabrielfaria.dev.br/`. A meta `google-site-verification` já está em `app/app.vue` e cobre a propriedade de prefixo de URL.
2. Abra **Sitemaps** no menu lateral.
3. Em "Adicionar um novo sitemap", informe `sitemap_index.xml` e envie.
4. Confira a linha do sitemap: status "Sucesso", data da última leitura e número de páginas descobertas (esperado: 45). Erros aparecem ao clicar nela.
5. Em **Inspeção de URL**, inspecione `/`, `/pt` e `/es` (e uma página interna por idioma). Verifique "Canonical declarado pelo usuário" = "Canonical selecionado pelo Google" e, se necessário, **Solicitar indexação**.
6. Em **Indexação > Páginas**, veja quantas URLs estão indexadas e a lista de motivos para as não indexadas.
7. Investigue cada motivo: "Rastreada, mas não indexada no momento" e "Descoberta, mas não indexada" indicam fila ou baixa prioridade, não erro; "Página alternativa com tag canônica adequada" e "Redirecionamento" são esperados para `/livros` e `/speaking`.
8. Após cada deploy, acompanhe o relatório por alguns dias. Enviar o sitemap ajuda na descoberta, mas **não garante** que todas as páginas serão indexadas, nem quando.

## Auditoria SEO/GEO/AEO (2026-11-27)

Diagnóstico, findings, backlog e DAG em `docs/discovery/seo-geo-aeo/` (comece por `plan.md`).
