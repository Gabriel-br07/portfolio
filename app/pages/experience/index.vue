<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

const profile = useProfile()
await profile
const experience = computed(() => profile.data.value?.experience ?? [])

usePageSeo(() => ({
  title: t('experienceIndex.title'),
  description: t('experienceIndex.description')
}))

usePageJsonLd('experience-index-jsonld', () => [
  webPageNode({
    type: 'CollectionPage',
    url: pageUrl.value,
    name: t('experienceIndex.title'),
    description: t('experienceIndex.description'),
    inLanguage: locale.value,
    siteUrl,
    localeHomeUrl: localeHomeUrl.value
  }),
  breadcrumbNode([
    { name: t('experience.breadcrumbHome'), url: localeHomeUrl.value },
    { name: t('experienceIndex.title'), url: pageUrl.value }
  ])
])
</script>

<template>
  <UPage>
    <UPageHero
      :title="t('experienceIndex.title')"
      :description="t('experienceIndex.intro')"
      :ui="{ title: '!mx-0 text-left', description: '!mx-0 text-left' }"
    />

    <UPageSection :ui="{ container: '!pt-0' }">
      <div class="max-w-prose space-y-14">
        <article
          v-for="item in experience"
          :key="item.slug"
          class="space-y-4"
        >
          <h2 class="text-xl font-semibold text-highlighted">
            {{ item.position }} {{ item.company?.name }}
          </h2>
          <p class="text-sm text-muted">
            {{ item.date }}
          </p>
          <p class="leading-relaxed text-default">
            {{ item.summary }}
          </p>
          <ul
            :aria-label="t('experience.highlights')"
            class="list-disc space-y-1 pl-5 text-sm text-default"
          >
            <li
              v-for="highlight in item.highlights"
              :key="highlight"
            >
              {{ highlight }}
            </li>
          </ul>
          <TechTagList :tags="item.stack" />
          <UButton
            :to="localePath(`/experience/${item.slug}`)"
            :label="t('experienceIndex.readCase')"
            color="neutral"
            variant="ghost"
            trailing-icon="i-lucide-arrow-right"
          />
        </article>
      </div>
    </UPageSection>
  </UPage>
</template>
