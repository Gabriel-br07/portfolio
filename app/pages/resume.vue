<script setup lang="ts">
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { siteUrl, pageUrl, localeHomeUrl } = useJsonLdUrls()

const profile = useProfile()
const { name, links, knowsAbout } = profile
await profile
const experience = computed(() => profile.data.value?.experience ?? [])
const projects = computed(() => profile.data.value?.projects ?? [])

const subtitle = computed(() => `${name} · ${t('seo.jobTitle')}`)
const linkItems = computed(() => [
  { label: t('footer.linkedin'), to: links.linkedin },
  { label: t('resume.github'), to: links.github },
  { label: t('resume.arandu'), to: aranduAuthorUrl(locale.value) },
  { label: t('footer.bookCall'), to: links.meeting }
])

// Public PDF, offered only once the file is published (flag set in runtimeConfig.public).
const resumePdf = (useRuntimeConfig().public as { resumePdf?: boolean }).resumePdf

// Short project blurb: first sentence of the description.
const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0] ?? text

usePageSeo(() => ({
  title: t('resume.title'),
  description: t('resume.description')
}))

usePageJsonLd('resume-jsonld', () => [
  webPageNode({
    type: 'WebPage',
    url: pageUrl.value,
    name: t('resume.title'),
    description: t('resume.description'),
    inLanguage: locale.value,
    siteUrl,
    localeHomeUrl: localeHomeUrl.value
  })
])
</script>

<template>
  <UPage>
    <UPageHero
      :title="t('resume.title')"
      :description="subtitle"
      :ui="{ title: '!mx-0 text-left', description: '!mx-0 text-left' }"
    />

    <UPageSection :ui="{ container: '!pt-0' }">
      <div class="max-w-prose space-y-12 print:space-y-8">
        <UButton
          v-if="resumePdf"
          class="print:hidden"
          to="/resume/gabriel-faria-resume.pdf"
          external
          icon="i-lucide-download"
          :label="t('resume.downloadPdf')"
          color="neutral"
          variant="subtle"
        />

        <section class="space-y-3">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('resume.summary') }}
          </h2>
          <p class="leading-relaxed text-default">
            {{ t('seo.personDescription') }}
          </p>
        </section>

        <section class="space-y-8">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('resume.experience') }}
          </h2>
          <article
            v-for="item in experience"
            :key="item.slug"
            class="space-y-2"
          >
            <h3 class="font-semibold text-highlighted">
              {{ item.position }}
              <ULink
                v-if="item.company?.url"
                :to="item.company.url"
                target="_blank"
                rel="noopener"
              >{{ item.company.name }}</ULink>
              <template v-else>
                {{ item.company?.name }}
              </template>
            </h3>
            <p class="text-sm text-muted">
              {{ item.date }}
            </p>
            <ul class="list-disc space-y-1 pl-5 text-sm text-default">
              <li
                v-for="highlight in item.highlights"
                :key="highlight"
              >
                {{ highlight }}
              </li>
            </ul>
          </article>
        </section>

        <section class="space-y-8">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('resume.projects') }}
          </h2>
          <article
            v-for="project in projects"
            :key="project.slug"
            class="space-y-2"
          >
            <h3 class="font-semibold text-highlighted">
              {{ project.title }}
            </h3>
            <p class="text-sm text-default">
              {{ firstSentence(project.description) }}
            </p>
            <TechTagList
              :tags="project.tags"
              :show-icons="false"
            />
            <ULink
              :to="localePath(`/projects/${project.slug}`)"
              class="text-sm print:hidden"
            >
              {{ t('resume.projectDetails') }}
            </ULink>
          </article>
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('resume.skills') }}
          </h2>
          <TechTagList
            :tags="knowsAbout"
            :show-icons="false"
          />
        </section>

        <section class="space-y-3">
          <h2 class="text-lg font-semibold text-highlighted">
            {{ t('resume.links') }}
          </h2>
          <ul class="space-y-1 text-sm">
            <li
              v-for="item in linkItems"
              :key="item.to"
            >
              <ULink
                :to="item.to"
                target="_blank"
                rel="noopener"
              >{{ item.label }}</ULink>
            </li>
          </ul>
        </section>
      </div>
    </UPageSection>
  </UPage>
</template>
