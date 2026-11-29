# 04 — Baseline de visibilidade e estratégia de mensuração

Este documento junta "baseline" e "mensuração" porque o baseline possível hoje é, em grande parte, a primeira execução da própria estratégia de mensuração.

## 1. O que foi e o que não foi medido (2026-11-27)

| Dimensão | Status | Valor / motivo |
|---|---|---|
| Rastreabilidade técnica | MEDIDO (CONFIRMED) | ver `02` |
| Performance de laboratório | MEDIDO (CONFIRMED) | home mobile LCP 1,18 s; ver `02` §5 |
| Core Web Vitals de campo (INP, LCP, CLS) | **NÃO MEDIDO** | cota do PSI esgotada; CrUX provavelmente sem volume; painel Speed Insights não acessado |
| Páginas indexadas, impressões, cliques, CTR, posição | **NÃO MEDIDO** | GSC exige login do dono |
| Bing (índice, AI Performance / citações no Copilot) | **NÃO MEDIDO** | site não verificado no Bing Webmaster |
| Backlinks | **NÃO MEDIDO** | sem ferramenta autenticada (GSC Links, Bing, Ahrefs) |
| Tráfego por origem, inclusive assistentes de IA | **NÃO MEDIDO** | GA4: ativação em produção NEEDS_VALIDATION |
| Menções e citações em assistentes de IA | **NÃO MEDIDO** | sem acesso às interfaces comerciais com contexto controlado; respostas via API não equivalem às interfaces |
| Rastreamento real por bots de IA | **NÃO MEDIDO** | exige logs da Vercel |

**Nenhum número de indexação, tráfego ou visibilidade aparece neste documento sem ter sido medido.**

## 2. Roteiro manual de baseline (primeira execução: o Gabriel; repetir mensalmente)

### 2.1 Buscadores (janela anônima, sem login, registrar localização e idioma)

| # | Consulta | Google | Bing | Registrar |
|---|---|---|---|---|
| 1 | `Gabriel Faria` | ☐ | ☐ | posição do site, do LinkedIn, do GitHub e do Arandu; homônimos à frente |
| 2 | `Gabriel Faria software engineer` / `desenvolvedor` | ☐ | ☐ | idem |
| 3 | `gabrielfaria.dev.br` e `site:gabrielfaria.dev.br` | ☐ | ☐ | nº aproximado de URLs (o operador `site:` é impreciso, use só como sinal) |
| 4 | `Gabriel Faria Python`, `Gabriel Faria backend`, `Gabriel Faria RAG` | ☐ | ☐ | qual URL aparece |
| 5 | `Curupira identity provider rust`, `ETL B3 Prefect`, `RAG direito penal STF STJ` | ☐ | ☐ | aparece o site, o GitHub ou o Arandu? |
| 6 | títulos dos artigos (ex.: "Cloud Tasks, Pub/Sub, and Cloud Run Jobs") | ☐ | ☐ | Arandu ranqueia? e o site? |
| 7 | consultas técnicas sem o nome (lista de `03` §8) | ☐ | ☐ | algum domínio do Gabriel aparece? (esperado: não, hoje) |

### 2.2 Assistentes de IA

**Template de registro** (uma linha por consulta), em uma planilha simples:

| Campo | Exemplo |
|---|---|
| Data / hora | 2026-12-01 10:00 BRT |
| Plataforma | ChatGPT / Claude / Gemini / Perplexity / Copilot / Google AI Mode |
| Modelo (se exibido) | — |
| Busca web ativa? | sim/não |
| Idioma do prompt | en / pt |
| Contexto | conta logada? memória ou personalização ligada? (preferir janela limpa, memória desligada) |
| Prompt | texto exato |
| Menciona Gabriel Faria? | sim/não |
| Cita domínio próprio? | URLs citadas |
| Cita LinkedIn / GitHub / Arandu? | URLs |
| Precisão factual | correta / parcial / errada (descrever o erro) |
| Confunde com homônimo? | sim/não |

**Prompts branded** (en e pt):
1. Who is Gabriel Faria, the software engineer from Brazil with the website gabrielfaria.dev.br?
2. What technologies does Gabriel Faria specialize in?
3. What projects has Gabriel Faria built?
4. What experience does Gabriel Faria have with Python?
5. What research has Gabriel Faria conducted on RAG?
6. What experience does Gabriel Faria have with cloud infrastructure?

**Prompts técnicos sem o nome:**
1. How to build a legal RAG system?
2. How to implement idempotent banking webhooks?
3. How to choose between Cloud Tasks, Pub/Sub and Cloud Run Jobs?
4. How to implement multi-tenant identity infrastructure?
5. How to run Python workers using Google Cloud Run Jobs?

**Regras para ler o resultado:**
- As respostas não são determinísticas. Rode cada prompt **3 vezes** e registre a taxa (ex.: 1 de 3 menciona).
- Não compare plataformas entre si como se fossem o mesmo experimento.
- Não use API no lugar da interface.

## 3. Estratégia de mensuração incremental (gratuita)

| Etapa | Ferramenta | O que dá | Custo | Status |
|---|---|---|---|---|
| M1 | **Google Search Console** (já verificado) | indexação, consultas branded e não branded, CTR, posição, links. O tráfego de AI Overviews e AI Mode entra no tipo de busca "Web" (OFFICIAL, ai-features). O "Generative AI performance report" citado no AI optimization guide é NEEDS_VALIDATION no painel | 0 | conferir se `sitemap_index.xml` foi enviado (`docs/seo.md`) |
| M2 | **Bing Webmaster Tools** | índice Bing e Copilot; **AI Performance** (preview desde fev/2026; jun/2026 adicionou Intents, Topics, Citation Share). Conta citações, não cliques (OFFICIAL + COMMUNITY) | 0 | MISSING: verificar via meta `msvalidate.01` ou importar do GSC |
| M3 | **IndexNow** | aviso imediato de URL nova ao Bing, Yandex e outros. Não inclui o Google | 0 | opcional; só faz sentido com publicações frequentes (blog) |
| M4 | **GA4** (já integrado com consentimento) | referrers de IA (`chatgpt.com`, `perplexity.ai`, `claude.ai`, `gemini.google.com`, `copilot.microsoft.com`) num segmento ou exploração; eventos de clique existentes (`click_contact`, `generate_lead`, `click_project`…) | 0 | NEEDS_VALIDATION: o `gaMeasurementId` está definido em produção? Falta um evento **`click_article`** (outbound para o Arandu) |
| M5 | **Logs da Vercel por UA** | rastreamento real por GPTBot, OAI-SearchBot, ClaudeBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot | 0 (retenção curta no plano gratuito) | amostragem manual mensal; não construir pipeline |
| M6 | **Campo "Como você me encontrou?"** no formulário de contato (opcional; opções Google / LinkedIn / GitHub / ChatGPT / Claude / Perplexity / Outro) | atribuição declarada (método da Tally, CASE STUDY) | 0 | MISSING |
| M7 | **Roteiro manual** (§2) | menções e citações por tópico | tempo | mensal |
| M8 | Lighthouse (script existente) mais Speed Insights | regressões de lab e dados de campo | 0 | existente |

**Não recomendado:**
- dashboard customizado;
- ferramentas pagas de monitoramento de LLM nesta fase (pouco volume, custo alto);
- Lighthouse CI com limites rígidos (lab é ruidoso, `docs/performance.md` documenta FCP bimodal).

## 4. Indicadores de resultado profissional

| Indicador | Fonte |
|---|---|
| Contatos recebidos (formulário, cal.com) | `generate_lead`, `click_contact` (GA4); caixa de e-mail |
| Cliques para LinkedIn e GitHub | `click_contact` com destino (conferir o parâmetro no evento) |
| Visitas a `/resume` e `/ai-info` (quando existirem) | GA4 page_view |
| Origem declarada | campo M6 |
| Oportunidades e recrutadores | registro manual (planilha) |

## 5. Ritmo sugerido

- **Mensal (cerca de 30 min):**
  - GSC: consultas, páginas, indexação;
  - Bing AI Performance;
  - GA4: referrers de IA e eventos;
  - roteiro de assistentes (§2.2) com 3 execuções por prompt;
  - amostra de logs por UA.
- **Trimestral:** revisar o mapa de tópicos de `03` §8, ver quais consultas não branded começaram a trazer o domínio, e decidir o próximo conteúdo.

**O que não usar como gate de CI:** posição no Google, respostas de LLM, contagem de citações. São não determinísticos e externos.
