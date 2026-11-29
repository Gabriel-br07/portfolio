<script setup lang="ts">
const route = useRoute()
const { locale } = useI18n()
const localePath = useLocalePath()

const { data: page } = await useAsyncData(
  () => `index-${locale.value}`,
  async () => {
    for (const p of contentPathVariants(localePath('/'), route.path)) {
      const doc = await queryCollection('index').path(p).first()
      if (doc) return doc
    }
    // Fallback: `.path()` can miss page-type routes; YAML stem matches locale folder (e.g. `index`, `pt/index`).
    const stem = indexCollectionStem(localePath('/'))
    const all = await queryCollection('index').all()
    return all.find(item => (item as { stem?: string }).stem === stem) ?? null
  }
)
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

usePageSeo(() => page.value)

const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()
usePageJsonLd('home-jsonld', () => {
  const doc = page.value
  if (!doc) return []
  return [webPageNode({
    type: 'WebPage',
    url: pageUrl.value,
    name: doc.seo?.title || doc.title,
    description: doc.seo?.description || doc.description,
    inLanguage: locale.value,
    siteUrl,
    localeHomeUrl: localeHomeUrl.value
  })]
})
</script>

<template>
  <UPage v-if="page">
    <div
      id="contact"
      class="sr-only"
      tabindex="-1"
    />
    <LandingHero :page />
    <LandingTechCarousel />
    <UPageSection
      :ui="{
        container: '!pt-0 lg:grid lg:grid-cols-2 lg:gap-8'
      }"
    >
      <LandingAbout :page />
      <LazyLandingWorkExperience
        hydrate-on-visible
        :page
      />
    </UPageSection>
    <LandingBlog />
    <LazyLandingTestimonials
      hydrate-on-visible
      :page
    />
    <LazyLandingFAQ
      hydrate-on-visible
      :page
    />
  </UPage>
</template>
