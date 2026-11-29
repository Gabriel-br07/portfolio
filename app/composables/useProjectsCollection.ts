export interface ProjectCollectionItem {
  title: string
  description: string
  image: string
  url: string
  tags: string[]
  date: string | Date
  problem?: string
  role?: string
  decisions?: string[]
  outcome?: string
}

/**
 * Locale-filtered projects from Nuxt Content `projects` data collection,
 * sorted by date descending (same logic as the Projects page).
 */
export function useProjectsCollection() {
  const localePath = useLocalePath()
  const { locale } = useI18n()

  return useAsyncData(
    () => `projects-${locale.value}`,
    async () => {
      const all = await queryCollection('projects').all()
      const stemPrefix = localePath('/projects').replace(/^\/+|\/+$/g, '')
      return filterLocaleProjects(all as (ProjectCollectionItem & { stem?: string })[], stemPrefix)
    }
  )
}
