import type { ExperienceItem } from '~/types/experience'
import type { ProjectCollectionItem } from '~/composables/useProjectsCollection'

/** Project plus its route slug (the YAML file name, lowercased), used for `/projects/<slug>`. */
export interface ProfileProject extends ProjectCollectionItem {
  slug: string
}

export interface ProfileData {
  experience: ExperienceItem[]
  projects: ProfileProject[]
}

/**
 * Locale-filtered facts shared by the résumé, the AI profile page and the JSON-LD.
 * Returns the async state (awaitable for SSR) plus the static profile values.
 * Read the statics from the returned object, not from the awaited value.
 */
export function useProfile() {
  const { locale } = useI18n()
  const localePath = useLocalePath()
  const { global } = useAppConfig()

  const state = useAsyncData<ProfileData>(
    () => `profile-${locale.value}`,
    async () => {
      const [home, all] = await Promise.all([
        queryCollection('index').where('stem', '=', indexCollectionStem(localePath('/'))).first(),
        queryCollection('projects').all()
      ])

      const stemPrefix = localePath('/projects').replace(/^\/+|\/+$/g, '')
      const projects = filterLocaleProjects(all as (ProjectCollectionItem & { stem?: string })[], stemPrefix)
        .map((item): ProfileProject => {
          const stem = (item as { stem?: string }).stem ?? ''
          return { ...(item as ProjectCollectionItem), slug: (stem.split('/').pop() ?? '').toLowerCase() }
        })

      return {
        experience: (home?.experience.items ?? []) as ExperienceItem[],
        projects
      }
    }
  )

  return Object.assign(state, {
    name: PERSON_NAME,
    links: PROFILE_LINKS,
    knowsAbout: [...global.knowsAbout]
  })
}
