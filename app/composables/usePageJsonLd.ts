import type { ComputedRef } from 'vue'

/** Emits one `application/ld+json` script with a `@graph` for the current page. */
export function usePageJsonLd(key: string, nodes: () => Record<string, unknown>[]): void {
  useHead(() => ({
    script: [{
      key,
      type: 'application/ld+json',
      innerHTML: serializeJsonLd(graph(nodes()))
    }]
  }))
}

/** URLs shared by page-level JSON-LD: absolute page URL (no trailing slash, same form as the canonical) and the locale home URL (same form as app.vue `localeHomeUrl`). */
export function useJsonLdUrls(): { siteUrl: string, pageUrl: ComputedRef<string>, localeHomeUrl: ComputedRef<string> } {
  const { public: { siteUrl } } = useRuntimeConfig()
  const route = useRoute()
  const localePath = useLocalePath()
  return {
    siteUrl,
    pageUrl: computed(() => `${siteUrl}${route.path.replace(/\/+$/, '')}`),
    localeHomeUrl: computed(() => `${siteUrl}${localePath('/')}`.replace(/\/+$/, ''))
  }
}
