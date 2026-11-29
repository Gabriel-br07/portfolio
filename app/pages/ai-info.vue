<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

const profile = useProfile()
const { name, links, knowsAbout } = profile
await profile
const experience = computed(() => profile.data.value?.experience ?? [])
const projects = computed(() => profile.data.value?.projects ?? [])

// Headline first, then the first eight topics of the Person `knowsAbout`.
const focusAreas = computed(() => [t('seo.jobTitle'), ...knowsAbout.slice(0, 8)])
const contactFormUrl = computed(() => `${localePath('/')}#contact`)
const aranduUrl = computed(() => aranduAuthorUrl(locale.value))

usePageSeo(() => ({
  title: t('aiInfo.title'),
  description: t('aiInfo.description')
}))

usePageJsonLd('ai-info-jsonld', () => [
  webPageNode({
    type: 'AboutPage',
    url: pageUrl.value,
    name: t('aiInfo.title'),
    description: t('aiInfo.description'),
    inLanguage: locale.value,
    siteUrl,
    localeHomeUrl: localeHomeUrl.value,
    dateModified: PROFILE_UPDATED_AT
  })
])
</script>

<template>
  <UPage>
    <UPageHero
      :title="t('aiInfo.title')"
      :description="t('aiInfo.description')"
      :ui="{ title: '!mx-0 text-left', description: '!mx-0 text-left' }"
    />

    <UPageSection :ui="{ container: '!pt-0' }">
      <div class="max-w-prose space-y-10">
        <section
          id="identity"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.identity') }}
          </h2>
          <p class="font-semibold text-default">
            {{ name }}
          </p>
          <p class="text-default">
            {{ t('seo.personDescription') }}
          </p>
          <dl class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-sm">
            <dt class="text-muted">
              {{ t('aiInfo.headline') }}
            </dt>
            <dd class="text-default">
              {{ t('seo.jobTitle') }}
            </dd>
            <dt class="text-muted">
              {{ t('aiInfo.website') }}
            </dt>
            <dd>
              <ULink :to="localeHomeUrl">{{ localeHomeUrl }}</ULink>
            </dd>
          </dl>
        </section>

        <section
          id="focus-areas"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.focus') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5 text-sm text-default">
            <li
              v-for="topic in focusAreas"
              :key="topic"
            >
              {{ topic }}
            </li>
          </ul>
        </section>

        <section
          id="experience"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.experience') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5 text-sm text-default">
            <li
              v-for="item in experience"
              :key="item.slug"
            >
              {{ t('aiInfo.experienceItem', { position: item.position, company: item.company?.name, date: item.date }) }}
              <ULink :to="localePath(`/experience/${item.slug}`)">{{ t('aiInfo.caseStudy') }}</ULink>
            </li>
          </ul>
        </section>

        <section
          id="projects"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.projects') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5 text-sm text-default">
            <li
              v-for="project in projects"
              :key="project.slug"
            >
              {{ t('aiInfo.projectItem', { title: project.title }) }}
              <ULink :to="localePath(`/projects/${project.slug}`)">{{ t('aiInfo.projectPage') }}</ULink>
              <span aria-hidden="true">·</span>
              <ULink
                :to="project.url"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.externalLink') }}</ULink>
            </li>
          </ul>
        </section>

        <section
          id="writing"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.writing') }}
          </h2>
          <p class="text-sm text-default">
            {{ t('aiInfo.writingText') }}
          </p>
          <ul class="list-disc space-y-1 pl-5 text-sm">
            <li>
              <ULink :to="localePath('/blog')">{{ t('aiInfo.blog') }}</ULink>
            </li>
            <li>
              <ULink
                :to="aranduUrl"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.arandu') }}</ULink>
            </li>
          </ul>
        </section>

        <section
          id="profiles"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.profiles') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5 text-sm">
            <li>
              <ULink
                :to="links.linkedin"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.linkedin') }}</ULink>
            </li>
            <li>
              <ULink
                :to="links.github"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.github') }}</ULink>
            </li>
            <li>
              <ULink
                :to="aranduUrl"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.arandu') }}</ULink>
            </li>
          </ul>
        </section>

        <section
          id="contact"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.contact') }}
          </h2>
          <ul class="list-disc space-y-1 pl-5 text-sm">
            <li>
              <ULink
                :to="links.meeting"
                target="_blank"
                rel="noopener"
              >{{ t('aiInfo.bookCall') }}</ULink>
            </li>
            <li>
              <ULink :to="contactFormUrl">{{ t('aiInfo.contactForm') }}</ULink>
            </li>
          </ul>
        </section>

        <section
          id="sources"
          class="space-y-3"
        >
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('aiInfo.sources') }}
          </h2>
          <p class="text-sm text-default">
            {{ t('aiInfo.sourcesText') }}
          </p>
          <p class="text-sm text-muted">
            {{ t('aiInfo.lastUpdated') }}:
            <time :datetime="PROFILE_UPDATED_AT">{{ PROFILE_UPDATED_AT }}</time>
          </p>
        </section>
      </div>
    </UPageSection>
  </UPage>
</template>
