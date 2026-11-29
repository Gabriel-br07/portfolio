function stripTrailingSlashes(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

/**
 * True when `path` is the section itself or a route nested under it.
 * Sibling prefixes (`/projects-old` vs `/projects`) do not match.
 */
export function isSectionActive(path: string, sectionPath: string): boolean {
  const current = stripTrailingSlashes(path)
  const section = stripTrailingSlashes(sectionPath)
  return current === section || current.startsWith(`${section}/`)
}
