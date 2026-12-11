/** Social links from the app config, with `labelKey` resolved to an `aria-label` in the current language. */
export function useSocialLinks() {
  const { footer } = useAppConfig()
  const { t } = useI18n()

  return computed(() => (footer?.links ?? []).map(({ labelKey, ...link }) => ({
    ...link,
    'aria-label': t(labelKey)
  })))
}
