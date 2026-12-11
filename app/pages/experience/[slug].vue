<script setup lang="ts">
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { track } = useAnalytics()
const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

const slug = computed(() => String(route.params.slug))
const { data } = await useExperienceCase(slug)
if (!data.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

// One generated share image per case (`pnpm generate:og`), named after the slug.
const ogImagePath = computed(() => `/images/seo/og-${slug.value}.png`)

usePageSeo(() => ({
  title: data.value?.detail.title,
  description: data.value?.detail.description,
  ogType: 'article',
  image: ogImagePath.value,
  imageAlt: t('experience.ogImageAlt', { role: data.value?.detail.title ?? '' })
}))

// Reading progress for the side rail (desktop) and the top progress bar (phones/tablets).
const spy = useScrollSpy(() => (data.value?.detail.themes ?? []).map((_, i) => `theme-${i}`))

const breadcrumbs = computed(() => [
  { label: t('experience.breadcrumbHome'), to: localePath('/') },
  { label: t('experience.breadcrumbExperience'), to: localePath('/experience') },
  { label: data.value?.item.company?.name ?? '' }
])

// Same URL forms as app.vue, so `isPartOf` and the breadcrumb Home item point at existing nodes.
usePageJsonLd(`experience-${slug.value}-jsonld`, () => {
  const url = pageUrl.value
  const company = data.value?.item.company
  return [
    {
      ...webPageNode({
        type: 'WebPage',
        url,
        name: data.value?.detail.title ?? '',
        description: data.value?.detail.description,
        inLanguage: locale.value,
        siteUrl,
        localeHomeUrl: localeHomeUrl.value,
        // The role is the main entity; the Person is linked via `about`/`author` below.
        mainEntityId: `${url}#role`,
        image: { url: resolveOgImage(siteUrl, ogImagePath.value), width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT }
      }),
      author: { '@id': personId(siteUrl) }
    },
    {
      '@type': 'Role',
      '@id': `${url}#role`,
      // `position` keeps a trailing "at/na/no/en" for llms.txt; the role name must not.
      'roleName': data.value?.item.position.replace(/\s+(at|na|no|en)$/i, ''),
      // The content only has a display string for the period, so no ISO start/end dates are invented here.
      'description': data.value?.item.summary,
      'memberOf': { '@type': 'Organization', 'name': company?.name, 'url': company?.url }
    },
    // schema.org Role pattern: Person → memberOf → Role → memberOf → Organization (merged into the Person node by @id).
    { '@id': personId(siteUrl), 'memberOf': { '@id': `${url}#role` } },
    // Same trail as the visible crumbs: Home → Experience index (a real page, not a `/#experience` fragment) → this case.
    breadcrumbNode([
      { name: t('experience.breadcrumbHome'), url: localeHomeUrl.value },
      { name: t('experience.breadcrumbExperience'), url: `${siteUrl}${localePath('/experience')}` },
      { name: company?.name ?? data.value?.detail.title ?? '', url }
    ])
  ]
})

onMounted(() => track('open_experience_details', { experience: slug.value, surface: 'page' }))
</script>

<template>
  <UPage v-if="data">
    <div
      class="exp-scope"
      :style="accentStyle(data.item.company)"
    >
      <ExperienceProgressBar :overall="spy.overall" />

      <UPageHero
        :title="data.detail.title"
        :description="data.item.summary"
        :ui="{ title: '!mx-0 text-left', description: '!mx-0 text-left' }"
      >
        <template #headline>
          <UBreadcrumb :items="breadcrumbs" />
        </template>
      </UPageHero>

      <UPageSection :ui="{ container: '!pt-0 lg:grid lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10' }">
        <ExperienceTocMobile
          :themes="data.detail.themes"
          :active="spy.active"
        />
        <ExperienceRail
          :themes="data.detail.themes"
          :active="spy.active"
          :segments="spy.segments"
        />
        <div>
          <ExperienceDetail
            :item="data.item"
            :detail="data.detail"
            :show-summary="false"
          />
          <nav
            v-if="data.newer || data.older"
            :aria-label="t('experience.pagination')"
            class="mt-10 flex flex-col gap-3 border-t border-default pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <UButton
              v-if="data.newer"
              :to="localePath(`/experience/${data.newer.slug}`)"
              color="neutral"
              variant="ghost"
              icon="i-lucide-arrow-left"
              class="min-w-0 max-w-full"
              :ui="{ label: 'truncate' }"
              :label="t('experience.newerLabel', { company: data.newer.company?.name ?? '' })"
              @click="track('click_experience_nav', { experience: slug, direction: 'newer' })"
            />
            <span v-else />
            <UButton
              v-if="data.older"
              :to="localePath(`/experience/${data.older.slug}`)"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-arrow-right"
              class="min-w-0 max-w-full"
              :ui="{ label: 'truncate' }"
              :label="t('experience.olderLabel', { company: data.older.company?.name ?? '' })"
              @click="track('click_experience_nav', { experience: slug, direction: 'older' })"
            />
          </nav>
        </div>
      </UPageSection>
    </div>
  </UPage>
</template>
