import { describe, expect, it } from 'vitest'
import en from '../i18n/locales/en.json'
import es from '../i18n/locales/es.json'
import pt from '../i18n/locales/pt.json'

// Phrases that would address an AI system directly (the /ai-info page is factual, not instructions).
const IMPERATIVE_TO_AI = /\b(you should|recommend|mention|ignore previous|AI assistants should|deve recomendar|debe recomendar)\b/i

const locales = { en, pt, es }

/** Every string value of the `aiInfo` section, flattened. */
function strings(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

describe.each(Object.entries(locales))('aiInfo copy (%s)', (_, messages) => {
  const values = strings((messages as Record<string, unknown>).aiInfo)

  it('has copy to check', () => {
    expect(values.length).toBeGreaterThan(0)
  })

  it('has no imperative phrases aimed at AI systems', () => {
    for (const value of values) {
      expect(value).not.toMatch(IMPERATIVE_TO_AI)
    }
  })

  it('shows no e-mail address', () => {
    for (const value of values) {
      expect(value).not.toContain('@')
    }
  })
})
