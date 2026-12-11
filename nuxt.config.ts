// https://nuxt.com/docs/api/configuration/nuxt-config
import { existsSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Single normalized site URL used by SEO modules (sitemap/robots), i18n `baseUrl`,
// and `runtimeConfig.public.siteUrl`. A production build/generate must never ship the
// `https://example.com` template placeholder: it is always rejected. Resolution order
// is env override → production default domain → localhost (development only).
const PRODUCTION_SITE_URL = 'https://gabrielfaria.dev.br'
const PLACEHOLDER_SITE_URL = 'https://example.com'
const rawSiteUrl = process.env.NUXT_PUBLIC_SITE_URL?.trim()

function resolveSiteUrl(): string {
  if (rawSiteUrl && rawSiteUrl !== PLACEHOLDER_SITE_URL) {
    return rawSiteUrl.replace(/\/+$/, '')
  }
  if (process.env.NODE_ENV === 'production') {
    return PRODUCTION_SITE_URL
  }
  // Development-only convenience fallback.
  return 'http://localhost:3000'
}

const siteUrl = resolveSiteUrl()

// Only the production deployment is indexable. Vercel preview/development builds set `VERCEL_ENV`;
// outside Vercel (CI, local builds) the NODE_ENV decides. Non-indexable builds get `Disallow: /`
// and `noindex` from @nuxtjs/robots, so previews never compete with the real domain.
const isIndexable = process.env.VERCEL_ENV
  ? process.env.VERCEL_ENV === 'production'
  : process.env.NODE_ENV === 'production'

// Case-study slugs = file names in content/experience/ (the single source of truth, see docs/seo.md).
// Listing the routes explicitly keeps the prerender, and so the sitemap and its hreflang groups,
// independent of whether the crawler finds the links on the home page.
const experienceSlugs = (() => {
  let slugs: string[] = []
  try {
    slugs = readdirSync(fileURLToPath(new URL('./content/experience', import.meta.url)))
      .filter(f => f.endsWith('.yml'))
      .map(f => f.replace(/\.yml$/, ''))
  } catch {
    // handled below
  }
  // Fail loudly in CI: silently prerendering zero case studies would ship broken links.
  if (!slugs.length && process.env.CI) throw new Error('No experience case studies found in content/experience')
  return slugs
})()
const experienceRoutes = ['', '/pt', '/es'].flatMap(prefix => experienceSlugs.map(slug => `${prefix}/experience/${slug}`))

// Project case-study slugs = file names in content/projects/ lowercased (same rule as `projectSlug` in app/utils/projects.ts).
const projectSlugs = (() => {
  let slugs: string[] = []
  try {
    slugs = readdirSync(fileURLToPath(new URL('./content/projects', import.meta.url)))
      .filter(f => f.endsWith('.yml'))
      .map(f => f.replace(/\.yml$/, '').toLowerCase())
  } catch {
    // handled below
  }
  // Fail loudly in CI: silently prerendering zero project pages would ship broken links.
  if (!slugs.length && process.env.CI) throw new Error('No projects found in content/projects')
  return slugs
})()
const projectRoutes = ['', '/pt', '/es'].flatMap(prefix => projectSlugs.map(slug => `${prefix}/projects/${slug}`))

// Report-only until a Vercel preview shows no violations. `'unsafe-inline'` covers the color-mode and Nuxt payload
// scripts and NuxtImg's `onerror` (static HTML cannot carry nonces); `'wasm-unsafe-eval'` and `blob:` workers are for
// the SQLite that Nuxt Content runs on client-side navigation.
const CONTENT_SECURITY_POLICY = [
  'default-src \'self\'',
  'base-uri \'self\'',
  'object-src \'none\'',
  'frame-ancestors \'none\'',
  'form-action \'self\'',
  'script-src \'self\' \'unsafe-inline\' \'wasm-unsafe-eval\' https://www.googletagmanager.com',
  'style-src \'self\' \'unsafe-inline\'',
  'font-src \'self\' data:',
  'worker-src \'self\' blob:',
  'img-src \'self\' data: blob: https://dwcorp.com.br https://buckets.dwcorp.com.br https://*.google-analytics.com https://*.googletagmanager.com',
  'connect-src \'self\' https://api.web3forms.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com'
].join('; ')

// Vercel routing rules. `continue: true` keeps ISR and the SSR fallback routing; a `/**` routeRule would not.
const VERCEL_HEADER_ROUTES = [
  {
    src: '/(.*)',
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'DENY',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
      'Content-Security-Policy-Report-Only': CONTENT_SECURITY_POLICY
    },
    continue: true
  },
  // Files from public/ have no hash in their names, so a week and no `immutable`. Matched by extension because
  // /books and /projects are also pages.
  {
    src: '/((?!_nuxt/).*)\\.(svg|webp|avif|jpg|jpeg|png|ico)',
    headers: { 'Cache-Control': 'public, max-age=604800, stale-while-revalidate=86400' },
    continue: true
  }
]

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    '@nuxtjs/i18n',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    '@vueuse/nuxt',
    'motion-v/nuxt',
    // Real-user Web Vitals; client-only, no-op until enabled in the Vercel dashboard.
    '@vercel/speed-insights/nuxt'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  // Single source of truth for Nuxt SEO modules (sitemap, robots).
  site: {
    url: siteUrl,
    name: 'Gabriel Faria Portfolio',
    indexable: isIndexable
  },
  colorMode: {
    preference: 'dark',
    fallback: 'dark'
  },

  // Generate Nuxt UI themes (and so Tailwind utilities) only for the components the app uses:
  // the 112 theme files otherwise add ~190 KB of unused utilities to the render-blocking entry CSS.
  // List dynamically resolved components here if one loses its styles.
  ui: {
    experimental: {
      componentDetection: true
    }
  },
  runtimeConfig: {
    public: {
      siteUrl,
      gaMeasurementId: '',
      // The /resume page links the PDF only when the owner has added it to public/ (see docs/seo.md).
      resumePdf: existsSync(fileURLToPath(new URL('./public/resume/gabriel-faria-resume.pdf', import.meta.url))),
      web3formsAccessKey: process.env.NUXT_PUBLIC_WEB3FORMS_ACCESS_KEY ?? ''
    },
    // Overridable with NUXT_ARANDU_FEED_URL. `{lang}` is replaced per locale (see server/utils/arandu.ts).
    arandu: {
      feedUrl: 'https://dwcorp.com.br/arandu/{lang}/autor/gabriel-faria/feed'
    }
  },

  routeRules: {
    '/livros': { redirect: { to: '/books', statusCode: 308 } },
    '/livros/': { redirect: { to: '/books', statusCode: 308 } },
    '/pt/livros': { redirect: { to: '/pt/books', statusCode: 308 } },
    '/pt/livros/': { redirect: { to: '/pt/books', statusCode: 308 } },
    '/es/livros': { redirect: { to: '/es/books', statusCode: 308 } },
    '/es/livros/': { redirect: { to: '/es/books', statusCode: 308 } },
    '/speaking': { redirect: { to: '/about', statusCode: 308 } },
    '/speaking/': { redirect: { to: '/about', statusCode: 308 } },
    '/pt/speaking': { redirect: { to: '/pt/about', statusCode: 308 } },
    '/pt/speaking/': { redirect: { to: '/pt/about', statusCode: 308 } },
    '/es/speaking': { redirect: { to: '/es/about', statusCode: 308 } },
    '/es/speaking/': { redirect: { to: '/es/about', statusCode: 308 } },
    '/blog': { isr: 3600 },
    '/pt/blog': { isr: 3600 },
    '/es/blog': { isr: 3600 }
  },

  // Client sourcemaps are opt-in (audit builds only) so production does not
  // publish the source. See docs/performance.md.
  sourcemap: {
    client: process.env.NUXT_SOURCEMAP === 'true',
    server: false
  },

  compatibilityDate: '2024-11-01',

  nitro: {
    vercel: { config: { routes: VERCEL_HEADER_ROUTES } },
    prerender: {
      routes: [
        '/',
        '/pt',
        '/es',
        '/llms.txt',
        '/llms-full.txt',
        ...experienceRoutes,
        ...projectRoutes
      ],
      crawlLinks: true,
      // The crawler also finds `/pt/` and `/es/`; on Vercel that trailing-slash copy replaces the
      // `/pt` and `/es` static overrides, so the real URLs fall through to the SSR function and 404.
      // Redirect routeRules make i18n generate double-prefixed client routes (`/pt/es/speaking`) and
      // `/{pt,es}/sitemap.xml` shells; they are empty indexable pages, so they are never prerendered.
      ignore: [/^\/(pt|es)\/$/, /^\/(pt|es)\/(pt|es)(\/|$)/, /^\/(pt|es)\/sitemap\.xml/]
    }
  },

  // Dev: first SSR transform of large graphs (Tailwind, Nuxt UI, etc.) can exceed 60s on Windows — see nuxt/nuxt#32789
  vite: {
    viteNode: {
      requestTimeout: 120000
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  // Only the faces the site renders: no italic (no <em>/blockquote content), latin subset
  // (all content and UI strings fit in it). 700 stays for Nuxt UI `font-bold` and the mascot bubble.
  // Public Sans's latin file is the only font preloaded; it is a variable file covering 400-700.
  fonts: {
    families: [
      { name: 'Public Sans', weights: [400, 500, 600, 700], styles: ['normal'], subsets: ['latin'], preload: true },
      { name: 'Instrument Serif', weights: [400], styles: ['normal'], subsets: ['latin'], preload: false }
    ]
  },
  i18n: {
    baseUrl: siteUrl,
    defaultLocale: 'en',
    strategy: 'prefix_except_default',
    // Resolved under `restructureDir` (default `i18n/`) → `i18n/locales/*.json`
    langDir: 'locales',
    locales: [
      { code: 'en', language: 'en', name: 'English', file: 'en.json' },
      { code: 'pt', language: 'pt', name: 'Português', file: 'pt.json' },
      { code: 'es', language: 'es', name: 'Español', file: 'es.json' }
    ],
    // No automatic redirect by browser language. On the prerendered site, the client-side
    // redirect ran during hydration of `/` without the target locale's payload and rendered
    // the 404 page (noindex). Google also recommends against language auto-redirects, so
    // visitors switch language with the language switcher.
    detectBrowserLanguage: false
  },

  // Icons never go through api.iconify.design: scanned icons are bundled in the client.
  // `ColorModeButton` builds its name dynamically, so the scan cannot see sun/moon.
  icon: {
    clientBundle: {
      scan: true,
      icons: ['lucide:sun', 'lucide:moon']
    },
    fallbackToApi: false
  },

  // Article covers are hotlinked from Arandu (see app/components/blog/BlogArticleCard.vue).
  image: {
    domains: ['dwcorp.com.br', 'buckets.dwcorp.com.br'],
    // Vercel's optimizer defaults to q=100, which can outweigh the source file.
    quality: 80
  },

  // `/speaking*` and `/livros*` are 308 redirects (see routeRules), never canonical URLs.
  // Images are not listed: the auto-discovered ones are decorative icons/avatars.
  sitemap: {
    exclude: [
      '/speaking', '/pt/speaking', '/es/speaking',
      '/livros', '/pt/livros', '/es/livros'
    ],
    discoverImages: false
  }
})
