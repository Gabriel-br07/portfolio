<script setup lang="ts">
const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

const slug = computed(() => String(route.params.slug))
const { data: project } = await useProjectCase(slug)
if (!project.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Page not found',
    fatal: true
  })
}

// Meta description: the project description cut at a word boundary.
const description = computed(() => truncateAtWord(project.value?.description ?? '', 160))
const isRepository = computed(() => project.value?.url.includes('github.com') ?? false)

// One generated share image per project (`pnpm generate:og`).
const ogImagePath = computed(() => `/images/seo/og-project-${slug.value}.png`)

usePageSeo(() => project.value
  ? {
      title: project.value.title,
      description: description.value,
      ogType: 'article',
      image: ogImagePath.value,
      imageAlt: t('projects.ogImageAlt', { title: project.value.title })
    }
  : null)

const breadcrumbs = computed(() => [
  { label: t('projectCase.breadcrumbHome'), to: localePath('/') },
  { label: t('projectCase.breadcrumbProjects'), to: localePath('/projects') },
  { label: project.value?.title ?? '' }
])

// Same URL forms as app.vue, so `isPartOf` and the breadcrumb Home item point at existing nodes.
usePageJsonLd(`project-${slug.value}-jsonld`, () => {
  const current = project.value
  if (!current) return []
  const url = pageUrl.value
  const projectsUrl = `${siteUrl}${localePath('/projects')}`
  const repository = current.url.includes('github.com')
  return [
    {
      ...webPageNode({
        url,
        name: current.title,
        description: description.value,
        inLanguage: locale.value,
        siteUrl,
        localeHomeUrl: localeHomeUrl.value,
        mainEntityId: `${url}#project`,
        image: { url: resolveOgImage(siteUrl, ogImagePath.value), width: OG_IMAGE_WIDTH, height: OG_IMAGE_HEIGHT }
      }),
      author: { '@id': personId(siteUrl) }
    },
    {
      '@type': repository ? 'SoftwareSourceCode' : 'CreativeWork',
      '@id': `${url}#project`,
      'name': current.title,
      'description': current.description,
      'keywords': current.tags.join(', '),
      'dateCreated': new Date(current.date).toISOString().slice(0, 10),
      'author': { '@id': personId(siteUrl) },
      ...(repository ? { codeRepository: current.url } : { url: current.url })
    },
    breadcrumbNode([
      { name: t('projectCase.breadcrumbHome'), url: localeHomeUrl.value },
      { name: t('projectCase.breadcrumbProjects'), url: projectsUrl },
      { name: current.title, url }
    ])
  ]
})
</script>

<template>
  <UPage v-if="project">
    <UPageHero
      :title="project.title"
      :description="project.description"
      :ui="{ title: '!mx-0 text-left', description: '!mx-0 text-left' }"
    >
      <template #headline>
        <UBreadcrumb :items="breadcrumbs" />
      </template>
    </UPageHero>

    <UPageSection :ui="{ container: '!pt-0' }">
      <div class="max-w-prose space-y-10 leading-relaxed text-default">
        <section
          v-if="project.problem"
          class="space-y-2"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.problem') }}
          </h2>
          <p>{{ project.problem }}</p>
        </section>

        <section
          v-if="project.role"
          class="space-y-2"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.role') }}
          </h2>
          <p>{{ project.role }}</p>
        </section>

        <section
          v-if="project.decisions?.length"
          class="space-y-2"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.decisions') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5">
            <li
              v-for="decision in project.decisions"
              :key="decision"
            >
              {{ decision }}
            </li>
          </ul>
        </section>

        <section
          v-if="project.outcome"
          class="space-y-2"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.outcome') }}
          </h2>
          <p>{{ project.outcome }}</p>
        </section>

        <section
          v-if="project.tags?.length"
          class="space-y-2"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.stack') }}
          </h2>
          <TechTagList
            class="exp-scope exp-scope--primary"
            :tags="project.tags"
            :show-icons="false"
          />
        </section>

        <section class="space-y-2">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('projectCase.links') }}
          </h2>
          <div class="flex flex-wrap items-center gap-3">
            <UButton
              :to="project.url"
              target="_blank"
              rel="noopener noreferrer"
              color="primary"
              variant="soft"
              trailing-icon="i-lucide-external-link"
              :label="isRepository ? t('projectCase.viewRepository') : t('projectCase.viewProject')"
            />
            <UButton
              :to="localePath('/projects')"
              color="neutral"
              variant="ghost"
              icon="i-lucide-arrow-left"
              :label="t('projectCase.backToProjects')"
            />
          </div>
        </section>
      </div>
    </UPageSection>
  </UPage>
</template>
