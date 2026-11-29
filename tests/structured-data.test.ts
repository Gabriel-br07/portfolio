import { describe, expect, it } from 'vitest'
import { breadcrumbNode, graph, personId, personNode, webPageNode, websiteId } from '../shared/utils/structured-data'
import { PROFILE_LINKS, SAME_AS } from '../shared/utils/profile'

const siteUrl = 'https://gabrielfaria.dev.br'

const personInput = {
  siteUrl,
  jobTitle: 'Engineer',
  description: 'Bio',
  image: `${siteUrl}/images/me.png`,
  knowsAbout: ['Nuxt', 'Vue']
}

describe('ids', () => {
  it('builds person and website ids without trailing slashes', () => {
    expect(personId(`${siteUrl}/`)).toBe(`${siteUrl}/#person`)
    expect(websiteId(`${siteUrl}/pt//`)).toBe(`${siteUrl}/pt/#website`)
  })
})

describe('personNode', () => {
  it('has no email property', () => {
    expect(personNode({ ...personInput, worksFor: { name: 'Co' } })).not.toHaveProperty('email')
  })

  it('lists the three official profiles in sameAs', () => {
    const node = personNode(personInput)
    expect(node.sameAs).toEqual(SAME_AS)
    expect(node.sameAs).toContain(PROFILE_LINKS.linkedin)
    expect(node.sameAs).toContain(PROFILE_LINKS.github)
    expect(node.sameAs).toContain(PROFILE_LINKS.arandu)
  })

  it('omits worksFor when null or undefined', () => {
    expect(personNode({ ...personInput, worksFor: null })).not.toHaveProperty('worksFor')
    expect(personNode(personInput)).not.toHaveProperty('worksFor')
  })

  it('builds worksFor as an Organization and omits url when undefined', () => {
    expect(personNode({ ...personInput, worksFor: { name: 'Co' } }).worksFor).toEqual({
      '@type': 'Organization',
      'name': 'Co'
    })
    expect(personNode({ ...personInput, worksFor: { name: 'Co', url: 'https://co.test' } }).worksFor).toEqual({
      '@type': 'Organization',
      'name': 'Co',
      'url': 'https://co.test'
    })
  })

  it('uses the trimmed site url as url and the person id', () => {
    const node = personNode({ ...personInput, siteUrl: `${siteUrl}/` })
    expect(node['@id']).toBe(`${siteUrl}/#person`)
    expect(node.url).toBe(siteUrl)
  })
})

describe('webPageNode', () => {
  const base = {
    url: `${siteUrl}/about`,
    name: 'About',
    inLanguage: 'en',
    siteUrl,
    localeHomeUrl: siteUrl
  }

  it('defaults to WebPage with isPartOf and about ids', () => {
    const node = webPageNode(base)
    expect(node['@type']).toBe('WebPage')
    expect(node['@id']).toBe(`${siteUrl}/about#webpage`)
    expect(node.isPartOf).toEqual({ '@id': `${siteUrl}/#website` })
    expect(node.about).toEqual({ '@id': `${siteUrl}/#person` })
    expect(node).not.toHaveProperty('mainEntity')
  })

  it('has no undefined values after a JSON round trip', () => {
    const node = webPageNode({ ...base, description: undefined, image: undefined, dateModified: undefined })
    expect(JSON.parse(JSON.stringify(node))).toEqual(node)
    expect(Object.values(node)).not.toContain(undefined)
  })

  it('defaults mainEntity to the person for ProfilePage', () => {
    const node = webPageNode({ ...base, type: 'ProfilePage' })
    expect(node['@type']).toBe('ProfilePage')
    expect(node.mainEntity).toEqual({ '@id': `${siteUrl}/#person` })
  })

  it('uses an explicit mainEntityId when given', () => {
    const node = webPageNode({ ...base, type: 'ProfilePage', mainEntityId: 'https://x.test/#other' })
    expect(node.mainEntity).toEqual({ '@id': 'https://x.test/#other' })
  })

  it('includes description, primary image and dateModified when given', () => {
    const node = webPageNode({
      ...base,
      description: 'Desc',
      image: { url: `${siteUrl}/og.png`, width: 1200, height: 630 },
      dateModified: '2026-01-01'
    })
    expect(node.description).toBe('Desc')
    expect(node.primaryImageOfPage).toEqual({
      '@type': 'ImageObject',
      'url': `${siteUrl}/og.png`,
      'width': 1200,
      'height': 630
    })
    expect(node.dateModified).toBe('2026-01-01')
  })

  it('trims trailing slashes from the locale home URL used for isPartOf', () => {
    const node = webPageNode({ ...base, localeHomeUrl: `${siteUrl}/pt/` })
    expect(node.isPartOf).toEqual({ '@id': `${siteUrl}/pt/#website` })
  })
})

describe('breadcrumbNode', () => {
  it('numbers items from 1 as ListItem entries', () => {
    expect(breadcrumbNode([
      { name: 'Home', url: siteUrl },
      { name: 'Blog', url: `${siteUrl}/blog` }
    ])).toEqual({
      '@type': 'BreadcrumbList',
      'itemListElement': [
        { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': siteUrl },
        { '@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': `${siteUrl}/blog` }
      ]
    })
  })
})

describe('graph', () => {
  it('wraps nodes in a schema.org @graph', () => {
    const nodes = [{ '@type': 'Thing' }]
    expect(graph(nodes)).toEqual({ '@context': 'https://schema.org', '@graph': [{ '@type': 'Thing' }] })
  })
})
