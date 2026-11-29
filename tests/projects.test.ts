import { describe, expect, it } from 'vitest'
import { filterLocaleProjects, projectSlug, truncateAtWord } from '../app/utils/projects'

describe('projectSlug', () => {
  it.each([
    ['Curupira', 'curupira'],
    ['ETL-B3', 'etl-b3'],
    ['LabTech', 'labtech'],
    ['RAG', 'rag']
  ])('lowercases the stem %s to %s', (stem, slug) => {
    expect(projectSlug(stem)).toBe(slug)
  })

  it('takes the last segment of a localized content stem', () => {
    expect(projectSlug('pt/projects/ETL-B3')).toBe('etl-b3')
    expect(projectSlug('es/projects/RAG')).toBe('rag')
    expect(projectSlug('projects/Curupira')).toBe('curupira')
  })

  it('strips the .yml extension from a file name', () => {
    expect(projectSlug('LabTech.yml')).toBe('labtech')
    expect(projectSlug('pt/ETL-B3.yml')).toBe('etl-b3')
  })

  it('returns an empty string for an empty input', () => {
    expect(projectSlug('')).toBe('')
  })
})

describe('truncateAtWord', () => {
  it('returns short text unchanged (trimmed)', () => {
    expect(truncateAtWord('  Short text.  ', 160)).toBe('Short text.')
  })

  it('returns text of exactly max length unchanged', () => {
    const text = 'a'.repeat(10)
    expect(truncateAtWord(text, 10)).toBe(text)
  })

  it('cuts at the last word boundary before max', () => {
    const result = truncateAtWord('one two three four', 13)
    expect(result).toBe('one two three')
    expect(result.length).toBeLessThanOrEqual(13)
  })

  it('never exceeds max and never ends with a space', () => {
    const text = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt'
    const result = truncateAtWord(text, 40)
    expect(result.length).toBeLessThanOrEqual(40)
    expect(result).toBe('Lorem ipsum dolor sit amet, consectetur')
    expect(result.endsWith(' ')).toBe(false)
  })

  it('hard-cuts a single word longer than max', () => {
    expect(truncateAtWord('abcdefghijklmnop', 5)).toBe('abcde')
  })

  it('keeps the first 160 characters of a long description on a word boundary', () => {
    const text = 'word '.repeat(100).trim()
    const result = truncateAtWord(text, 160)
    expect(result.length).toBeLessThanOrEqual(160)
    expect(result.length).toBeGreaterThan(150)
    expect(text.startsWith(result)).toBe(true)
  })
})

describe('filterLocaleProjects', () => {
  const all = [
    { stem: 'projects/Old', date: '2021-01-01' },
    { stem: 'pt/projects/Other', date: '2030-01-01' },
    { stem: 'projects/New', date: new Date('2024-06-01') },
    { stem: 'projects/Mid', date: '2023-03-15' },
    { stem: 'speaking/Talk', date: '2025-01-01' }
  ]

  it('keeps only the stems under the locale prefix, newest first', () => {
    const result = filterLocaleProjects(all, 'projects')
    expect(result.map(item => item.stem)).toEqual(['projects/New', 'projects/Mid', 'projects/Old'])
  })

  it('filters by the pt prefix and excludes the default-locale stems', () => {
    expect(filterLocaleProjects(all, 'pt/projects').map(item => item.stem)).toEqual(['pt/projects/Other'])
  })

  it('does not mutate the input array', () => {
    const copy = [...all]
    filterLocaleProjects(all, 'projects')
    expect(all).toEqual(copy)
  })

  it('drops items without a stem', () => {
    expect(filterLocaleProjects([{ date: '2024-01-01' }], 'projects')).toEqual([])
  })

  it('returns an empty array when no stem matches', () => {
    expect(filterLocaleProjects(all, 'es/projects')).toEqual([])
  })
})
