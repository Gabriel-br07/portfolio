/**
 * URL slug of a project: the last path segment of its content stem (`projects/ETL-B3`) or file name (`ETL-B3.yml`),
 * without `.yml`, lowercased. Shared by the case-study route, the prerender list in nuxt.config and the tests.
 */
export function projectSlug(stemOrFileName: string): string {
  const last = stemOrFileName.split('/').pop() ?? ''
  return last.replace(/\.yml$/, '').toLowerCase()
}

/**
 * Projects of one locale: keeps the items whose content stem sits under `${stemPrefix}/` (e.g. `pt/projects`)
 * and sorts them newest first. Returns a new array; `all` is not mutated.
 */
export function filterLocaleProjects<T extends { stem?: string, date: string | Date }>(all: T[], stemPrefix: string): T[] {
  return all
    .filter(item => (item.stem ?? '').startsWith(`${stemPrefix}/`))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

/**
 * Shortens `text` to at most `max` characters, cut at the last word boundary (no mid-word cut).
 * Text that already fits is returned trimmed and unchanged.
 */
export function truncateAtWord(text: string, max: number): string {
  const clean = text.trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max + 1)
  const lastSpace = cut.lastIndexOf(' ')
  return lastSpace > 0 ? cut.slice(0, lastSpace).trimEnd() : clean.slice(0, max)
}
