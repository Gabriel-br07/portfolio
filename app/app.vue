<script setup lang="ts">
import { en, es, pt_br as ptBr } from '@nuxt/ui/locale'

const colorMode = useColorMode()
const { t, locale } = useI18n()
const localePath = useLocalePath()
// Required: @nuxtjs/i18n does not inject canonical, hreflang alternates or <html lang> on its own.
const i18nHead = useLocaleHead()
const appConfig = useAppConfig()
const { mounted: mascotsMounted } = useMascotLayer()
const { public: { siteUrl } } = useRuntimeConfig()

// Language of Nuxt UI's own strings (close buttons, select placeholders and so on).
const uiLocale = computed(() => ({ en, es, pt: ptBr })[locale.value])

const color = computed(() => colorMode.value === 'dark' ? '#020618' : 'white')

// Self-hosted social image, resolved to an absolute URL from the normalized site URL
// (OG/Twitter/JSON-LD all require absolute URLs).
const ogImageUrl = resolveOgImage(siteUrl, '/images/seo/og-home.png')
const ogImageAlt = computed(() => t('seo.ogImageAlt', { jobTitle: t('seo.jobTitle') }))

// Home URL of the current locale, in the same form as the canonical (no trailing slash).
const localeHomeUrl = computed(() => `${siteUrl}${localePath('/')}`.replace(/\/+$/, ''))

// Current employer comes from the index content (the role whose period is open). Only the small
// { name, url } object is returned, so the full index document never lands in the payload.
const { data: employer } = await useAsyncData('current-employer', async () => {
  const doc = await queryCollection('index').where('stem', '=', 'index').first()
  return currentEmployer(doc?.experience.items ?? [])
})

// Person + WebSite structured data. Person carries no email; `sameAs` is SAME_AS (see shared/utils/profile.ts).
const jsonLd = computed(() => graph([
  personNode({
    siteUrl,
    jobTitle: t('seo.jobTitle'),
    description: t('seo.personDescription'),
    image: `${siteUrl}${appConfig.global?.picture?.dark ?? ''}`,
    knowsAbout: appConfig.global?.knowsAbout ?? [],
    worksFor: employer.value
  }),
  {
    '@type': 'WebSite',
    '@id': websiteId(localeHomeUrl.value),
    'name': t('seo.siteTitle'),
    'url': localeHomeUrl.value,
    'inLanguage': locale.value,
    'author': { '@id': personId(siteUrl) }
  }
]))

useHead(() => ({
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { key: 'theme-color', name: 'theme-color', content: color },
    {
      key: 'google-site-verification',
      name: 'google-site-verification',
      content: 'n8I36DrJQ2f64mqoLeZsvx6rMPghTU1p8BdcgQ40BHA'
    }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    ...(i18nHead.value.link || [])
  ],
  htmlAttrs: {
    ...i18nHead.value.htmlAttrs
  },
  script: [
    {
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(jsonLd.value)
    }
  ]
}))

useSeoMeta({
  titleTemplate: (title?: string) => {
    const pageTitle = (title ?? '').trim()
    if (!pageTitle) return t('seo.siteTitle')
    return t('seo.titleWithPage', { title: pageTitle })
  },
  ogImage: ogImageUrl,
  ogImageWidth: OG_IMAGE_WIDTH,
  ogImageHeight: OG_IMAGE_HEIGHT,
  ogImageAlt: () => ogImageAlt.value,
  twitterImage: ogImageUrl,
  twitterImageAlt: () => ogImageAlt.value,
  twitterCard: 'summary_large_image'
})
</script>

<template>
  <UApp :locale="uiLocale">
    <AppSkipLink />

    <BackgroundSiteParticlesBackground />

    <!-- Decorative mascot layer: client-only, teleported to <body>, pointer-events: none. -->
    <ClientOnly>
      <LazyMascotsMascotWorld v-if="mascotsMounted" />
    </ClientOnly>

    <NuxtLayout>
      <UMain
        id="main-content"
        as="main"
        tabindex="-1"
        class="relative focus:outline-none"
      >
        <NuxtPage />
      </UMain>
    </NuxtLayout>

    <LazyContactModal hydrate-on-idle />

    <ClientOnly>
      <AppConsentBanner />
    </ClientOnly>
  </UApp>
</template>
