export const PERSON_NAME = 'Gabriel Faria'

export const PROFILE_LINKS = {
  linkedin: 'https://www.linkedin.com/in/faria0703',
  github: 'https://github.com/Gabriel-br07',
  arandu: 'https://dwcorp.com.br/arandu/en/autor/gabriel-faria',
  meeting: 'https://cal.com/gabriel-faria07'
} as const

/** Human-maintained date of the factual profile (`/ai-info`), used as `dateModified`. Bump it when the facts change. */
export const PROFILE_UPDATED_AT = '2026-11-27'

/** Official profiles of the same person, for Person.sameAs (verifiable, all link to or are linked from this site). */
export const SAME_AS: readonly string[] = [PROFILE_LINKS.linkedin, PROFILE_LINKS.github, PROFILE_LINKS.arandu]

export interface EmployerItem {
  date: string
  company: { name: string, url?: string } & Record<string, unknown>
}

const OPEN_PERIOD = /\b(present|atual|presente|actualidad)\b/i

/** The role whose period is still open ("Present"/"Atual"/"Presente"/"Actualidad", case-insensitive, in the `date` string), or null. */
export function currentEmployer(items: readonly EmployerItem[]): { name: string, url?: string } | null {
  const open = items.find(item => OPEN_PERIOD.test(item.date))
  if (!open) {
    return null
  }
  const { name, url } = open.company
  return url === undefined ? { name } : { name, url }
}
