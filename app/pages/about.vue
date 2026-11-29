<script setup lang="ts">
const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()

const { data: page } = await useAsyncData(
  () => `about-${locale.value}`,
  async () => {
    for (const p of contentPathVariants(localePath('/about'), route.path)) {
      const doc = await queryCollection('about').path(p).first()
      if (doc) return doc
    }
    return null
  }
)
if (!page.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

const { global } = useAppConfig()

usePageSeo(() => page.value)

const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()
usePageJsonLd('about-jsonld', () => {
  const doc = page.value
  if (!doc) return []
  // ProfilePage: mainEntity defaults to the Person (#person) in webPageNode.
  return [webPageNode({
    type: 'ProfilePage',
    url: pageUrl.value,
    name: doc.title,
    description: doc.description,
    inLanguage: locale.value,
    siteUrl,
    localeHomeUrl: localeHomeUrl.value
  })]
})
</script>

<template>
  <UPage v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      orientation="horizontal"
      :ui="{
        container: 'lg:flex sm:flex-row items-center',
        title: '!mx-0 text-left',
        description: '!mx-0 text-left',
        links: 'justify-start'
      }"
    >
      <UColorModeAvatar
        class="sm:rotate-4 size-36 rounded-lg ring ring-default ring-offset-3 ring-offset-(--ui-bg)"
        width="144"
        height="144"
        :light="global.picture?.light!"
        :dark="global.picture?.dark!"
        :alt="t('hero.profileAlt')"
      />
    </UPageHero>
    <UPageSection
      :ui="{
        container: '!pt-0'
      }"
    >
      <MDC
        :value="page.content"
        unwrap="p"
      />
      <div class="flex flex-row justify-center items-center py-10 space-x-[-2rem]">
        <PolaroidItem
          v-for="(image, index) in page.images"
          :key="index"
          :image="image"
          :index
        />
      </div>
    </UPageSection>
  </UPage>
</template>
