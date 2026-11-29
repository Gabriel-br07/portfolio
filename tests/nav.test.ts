import { describe, expect, it } from 'vitest'
import { isSectionActive } from '../app/utils/nav'

describe('isSectionActive', () => {
  it('matches the section path exactly', () => {
    expect(isSectionActive('/projects', '/projects')).toBe(true)
  })

  it('matches nested routes under the section', () => {
    expect(isSectionActive('/projects/rag', '/projects')).toBe(true)
    expect(isSectionActive('/experience/oby', '/experience')).toBe(true)
  })

  it('ignores trailing slashes on either side', () => {
    expect(isSectionActive('/projects/', '/projects')).toBe(true)
    expect(isSectionActive('/projects/rag/', '/projects')).toBe(true)
    expect(isSectionActive('/projects', '/projects/')).toBe(true)
  })

  it('does not match sibling paths that only share a prefix', () => {
    expect(isSectionActive('/projects-old', '/projects')).toBe(false)
    expect(isSectionActive('/experienced', '/experience')).toBe(false)
  })

  it('does not match unrelated paths', () => {
    expect(isSectionActive('/', '/projects')).toBe(false)
    expect(isSectionActive('/blog', '/projects')).toBe(false)
  })

  it('handles locale-prefixed paths', () => {
    expect(isSectionActive('/pt/projects/rag', '/pt/projects')).toBe(true)
    expect(isSectionActive('/pt/projects', '/pt/projects')).toBe(true)
    expect(isSectionActive('/pt/projects-old', '/pt/projects')).toBe(false)
    expect(isSectionActive('/pt/projects/rag', '/projects')).toBe(false)
  })
})
