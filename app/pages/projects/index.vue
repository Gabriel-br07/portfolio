<script setup lang="ts">
import type { ProjectCollectionItem } from '~/composables/useProjectsCollection'

const route = useRoute()
const { locale, t } = useI18n()
const localePath = useLocalePath()

const { data: page } = await useAsyncData(
  () => `projects-page-${locale.value}`,
  async () => {
    for (const p of contentPathVariants(localePath('/projects'), route.path)) {
      const doc = await queryCollection('pages').path(p).first()
      if (doc) return doc
    }
    // Fallback: page-type paths can miss `.path()` lookup; YAML stem matches locale folder (e.g. `projects`, `pt/projects`).
    const stem = localePath('/projects').replace(/^\/+|\/+$/g, '')
    const all = await queryCollection('pages').all()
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

const { data: projects } = await useProjectsCollection()

const { open: openContactModal } = useContactModal()
const { track, trackContactLink } = useAnalytics()

function onMailClick() {
  track('click_contact', { method: 'email', placement: 'projects' })
  openContactModal()
}

usePageSeo(() => page.value)

const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

/** Slug of the internal case-study page (`/projects/<slug>`), from the content stem. */
function caseSlug(project: ProjectCollectionItem): string {
  return projectSlug((project as { stem?: string }).stem ?? '')
}

// CollectionPage + ItemList JSON-LD so search engines and LLMs can read the project catalogue.
usePageJsonLd('projects-jsonld', () => {
  const url = pageUrl.value
  return [
    webPageNode({
      type: 'CollectionPage',
      url,
      name: page.value?.title ?? '',
      description: page.value?.description,
      inLanguage: locale.value,
      siteUrl,
      localeHomeUrl: localeHomeUrl.value,
      mainEntityId: `${url}#projects`
    }),
    {
      '@type': 'ItemList',
      '@id': `${url}#projects`,
      'itemListElement': (projects.value ?? []).map((project, index) => {
        const isRepository = project.url.includes('github.com')
        return {
          '@type': 'ListItem',
          'position': index + 1,
          'item': {
            '@type': isRepository ? 'SoftwareSourceCode' : 'CreativeWork',
            'name': project.title,
            'description': project.description,
            'keywords': project.tags.join(', '),
            'dateCreated': new Date(project.date).toISOString().slice(0, 10),
            'author': { '@id': personId(siteUrl) },
            'url': `${siteUrl}${localePath(`/projects/${caseSlug(project)}`)}`,
            ...(isRepository ? { codeRepository: project.url } : { sameAs: project.url })
          }
        }
      })
    }
  ]
})
</script>

<template>
  <UPage v-if="page">
    <UPageHero
      :title="page.title"
      :description="page.description"
      :links="page.links"
      :ui="{
        title: '!mx-0 text-left',
        description: '!mx-0 text-left',
        links: 'justify-start'
      }"
    >
      <template #title>
        <span data-mascot-anchor="projects-title">{{ page.title }}</span>
      </template>
      <template #links>
        <div
          v-if="page.links"
          class="flex items-center gap-2"
        >
          <UButton
            :label="page.links[0]?.label"
            :color="page.links[0]?.color"
            @click="onMailClick"
          />
          <UButton
            v-bind="page.links[1]"
            target="_blank"
            rel="noopener noreferrer"
            @click="trackContactLink(page.links[1]?.to, 'projects')"
          />
        </div>
      </template>
    </UPageHero>
    <UPageSection
      :ui="{
        container: '!pt-0'
      }"
    >
      <MotionReveal
        v-for="(project, index) in projects"
        :key="project.title"
        :initial="{ opacity: 0, transform: 'translateY(10px)' }"
        :while-in-view="{ opacity: 1, transform: 'translateY(0)' }"
        :transition="{ delay: 0.2 * index }"
        :in-view-options="{ once: true }"
      >
        <UPageCard
          :title="project.title"
          :to="localePath(`/projects/${caseSlug(project)}`)"
          orientation="horizontal"
          variant="naked"
          :reverse="index % 2 === 1"
          class="group"
          :ui="{
            wrapper: 'max-sm:order-last',
            footer: 'relative z-10 flex items-center'
          }"
          @click="track('click_project', { project: project.title, placement: 'card' })"
        >
          <template #leading>
            <span class="text-sm text-muted">
              {{ new Date(project.date).getFullYear() }}
            </span>
          </template>
          <template #description>
            <p>{{ project.description }}</p>
            <TechTagList
              v-if="project.tags?.length"
              class="exp-scope exp-scope--primary mt-2"
              :tags="project.tags"
              :show-icons="false"
            />
          </template>
          <template #footer>
            <ProjectsDetailsModal
              v-if="project.problem || project.role || project.decisions?.length"
              :project="project"
              class="mr-3"
            />
            <ULink
              :to="project.url"
              class="text-sm text-primary flex items-center"
              @click.stop="track('click_project', { project: project.title, placement: 'link' })"
            >
              {{ t('locale.viewProject') }}
              <UIcon
                name="i-lucide-arrow-right"
                class="size-4 text-primary transition-all opacity-0 group-hover:translate-x-1 group-hover:opacity-100"
              />
            </ULink>
          </template>
          <NuxtImg
            :src="project.image"
            :alt="project.title"
            class="object-cover w-full h-48 rounded-lg"
            width="960"
            height="477"
            sizes="sm:100vw md:600px"
            :loading="index === 0 ? 'eager' : 'lazy'"
            :fetchpriority="index === 0 ? 'high' : 'auto'"
            decoding="async"
          />
        </UPageCard>
      </MotionReveal>
    </UPageSection>
  </UPage>
</template>
