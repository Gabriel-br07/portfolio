import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { currentEmployer, PERSON_NAME, PROFILE_LINKS, SAME_AS } from '../shared/utils/profile'

describe('profile constants', () => {
  it('exposes the public name', () => {
    expect(PERSON_NAME).toBe('Gabriel Faria')
  })

  it('keeps the three sameAs profiles as the first entries of the links', () => {
    expect(SAME_AS).toEqual([PROFILE_LINKS.linkedin, PROFILE_LINKS.github, PROFILE_LINKS.arandu])
  })
})

describe('currentEmployer', () => {
  const company = { name: 'DW Corp', url: 'https://dwcorp.com.br' }
  const past = { date: 'Jan 2020 — Dec 2022', company: { name: 'Old Co' } }

  it('returns the role with an English open period', () => {
    expect(currentEmployer([past, { date: 'Jul 2026 − Present', company }])).toEqual(company)
  })

  it('returns the role with a Portuguese open period', () => {
    expect(currentEmployer([{ date: 'Jul 2026 — Atual', company }])).toEqual(company)
  })

  it('returns the role with a Spanish open period, case-insensitively', () => {
    expect(currentEmployer([{ date: 'jul 2026 - Actualidad', company }])).toEqual(company)
  })

  it('returns only name and url, dropping extra content fields', () => {
    const rich = { name: 'DW Corp', url: 'https://dwcorp.com.br', logo: '/logo.svg', color: '#000', colorDark: '#fff' }
    const result = currentEmployer([{ date: 'Jul 2026 — Present', company: rich }])
    expect(Object.keys(result ?? {}).sort()).toEqual(['name', 'url'])
  })

  it('omits url when the employer has none', () => {
    const result = currentEmployer([{ date: 'Jul 2026 — Present', company: { name: 'DW Corp', logo: '/logo.svg' } }])
    expect(Object.keys(result ?? {}).sort()).toEqual(['name'])
  })

  it('returns null when no period is open', () => {
    expect(currentEmployer([past])).toBeNull()
    expect(currentEmployer([])).toBeNull()
  })
})

describe('app.config links', () => {
  it('mirror PROFILE_LINKS', () => {
    const source = readFileSync(join(process.cwd(), 'app/app.config.ts'), 'utf8')
    for (const url of [PROFILE_LINKS.meeting, PROFILE_LINKS.linkedin, PROFILE_LINKS.github]) {
      expect(source).toContain(`'${url}'`)
    }
  })
})
