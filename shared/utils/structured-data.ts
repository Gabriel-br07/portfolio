import { PERSON_NAME, SAME_AS } from './profile'

/** Removes trailing slashes so ids and URLs have one canonical form. */
const trim = (url: string): string => url.replace(/\/+$/, '')

export const personId = (siteUrl: string): string => `${trim(siteUrl)}/#person`

export const websiteId = (localeHomeUrl: string): string => `${trim(localeHomeUrl)}/#website`

export interface PersonNodeInput {
  siteUrl: string
  jobTitle: string
  description: string
  image: string
  knowsAbout: readonly string[]
  worksFor?: { name: string, url?: string } | null
}

export function personNode(i: PersonNodeInput): Record<string, unknown> {
  const node: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId(i.siteUrl),
    'name': PERSON_NAME,
    'jobTitle': i.jobTitle,
    'description': i.description,
    'url': trim(i.siteUrl),
    'image': i.image,
    'knowsAbout': i.knowsAbout,
    'sameAs': [...SAME_AS]
  }
  if (i.worksFor) {
    node.worksFor = {
      '@type': 'Organization',
      'name': i.worksFor.name,
      ...(i.worksFor.url === undefined ? {} : { url: i.worksFor.url })
    }
  }
  return node
}

export type WebPageType = 'WebPage' | 'ProfilePage' | 'CollectionPage' | 'AboutPage'

export interface WebPageNodeInput {
  type?: WebPageType
  url: string
  name: string
  description?: string
  inLanguage: string
  siteUrl: string
  localeHomeUrl: string
  mainEntityId?: string
  image?: { url: string, width: number, height: number }
  dateModified?: string
}

export function webPageNode(i: WebPageNodeInput): Record<string, unknown> {
  const type = i.type ?? 'WebPage'
  const node: Record<string, unknown> = {
    '@type': type,
    '@id': `${i.url}#webpage`,
    'url': i.url,
    'name': i.name,
    'inLanguage': i.inLanguage,
    'isPartOf': { '@id': websiteId(i.localeHomeUrl) },
    'about': { '@id': personId(i.siteUrl) }
  }
  if (i.description !== undefined) {
    node.description = i.description
  }
  const mainEntityId = i.mainEntityId ?? (type === 'ProfilePage' ? personId(i.siteUrl) : undefined)
  if (mainEntityId !== undefined) {
    node.mainEntity = { '@id': mainEntityId }
  }
  if (i.image) {
    node.primaryImageOfPage = {
      '@type': 'ImageObject',
      'url': i.image.url,
      'width': i.image.width,
      'height': i.image.height
    }
  }
  if (i.dateModified !== undefined) {
    node.dateModified = i.dateModified
  }
  return node
}

export function breadcrumbNode(items: readonly { name: string, url: string }[]): Record<string, unknown> {
  return {
    '@type': 'BreadcrumbList',
    'itemListElement': items.map((item, index) => ({
      '@type': 'ListItem',
      'position': index + 1,
      'name': item.name,
      'item': item.url
    }))
  }
}

export function graph(nodes: readonly Record<string, unknown>[]): { '@context': 'https://schema.org', '@graph': Record<string, unknown>[] } {
  return {
    '@context': 'https://schema.org',
    '@graph': [...nodes]
  }
}
