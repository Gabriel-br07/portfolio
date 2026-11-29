import type { MaybeRefOrGetter } from 'vue'
import type { ProjectCollectionItem } from '~/composables/useProjectsCollection'
import { filterLocaleProjects, projectSlug } from '~/utils/projects'

/**
 * One project of the current locale, found by its slug (`projectSlug(stem)`). Null when the locale has no such project.
 * Same locale filter as `useProjectsCollection` (stem prefix of the localized Projects page).
 */
export function useProjectCase(slug: MaybeRefOrGetter<string>) {
  const { locale } = useI18n()
  const localePath = useLocalePath()

  return useAsyncData<ProjectCollectionItem | null>(
    () => `project-${toValue(slug)}-${locale.value}`,
    async () => {
      const current = toValue(slug)
      const stemPrefix = localePath('/projects').replace(/^\/+|\/+$/g, '')
      const all = await queryCollection('projects').all()
      const match = filterLocaleProjects(all as (ProjectCollectionItem & { stem?: string })[], stemPrefix)
        .find(item => projectSlug(item.stem ?? '') === current)
      return (match as ProjectCollectionItem | undefined) ?? null
    }
  )
}
