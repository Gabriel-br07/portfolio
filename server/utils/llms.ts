import en from '../../i18n/locales/en.json'
import { PERSON_NAME, PROFILE_LINKS } from '../../shared/utils/profile'

export interface LlmsProject {
  /** Case-study page slug (`/projects/<slug>`), when the project has one. */
  slug?: string
  title: string
  description: string
  url: string
  tags: string[]
}

export interface LlmsExperience {
  slug?: string
  position: string
  date: string
  company: { name: string, url?: string }
}

export interface LlmsCase {
  slug: string
  title: string
  position: string
  date: string
  company: { name: string, url?: string }
  summary: string
  highlights: string[]
  stack: string[]
  themes: { title: string, paragraphs: string[] }[]
}

/** Long detail of a case study (`experiences` collection). `stem` tells the locale: `experience/oby`, `pt/experience/oby`. */
export interface LlmsCaseDetail {
  stem?: string
  slug: string
  title: string
  themes: LlmsCase['themes']
}

/** Short item of the home timeline (`index.experience.items`). */
export type LlmsHomeItem = Omit<LlmsCase, 'slug' | 'title' | 'themes'> & { slug?: string }

/** Only the default-locale (English) content lives under `experience/`; pt/es have a locale prefix. */
export const isEnglishStem = (stem?: string) => !!stem && stem.startsWith('experience/')

/**
 * Case studies in the order of the home timeline: each item that has a slug and an English detail with themes.
 * Anything else (item without slug, detail missing, pt/es detail, detail without stem) is left out.
 */
export function pickCases(details: readonly LlmsCaseDetail[], items: readonly LlmsHomeItem[]): LlmsCase[] {
  const english = details.filter(detail => isEnglishStem(detail.stem) && Array.isArray(detail.themes))
  return items.flatMap((item): LlmsCase[] => {
    const slug = item.slug
    const detail = slug ? english.find(d => d.slug === slug) : undefined
    if (!slug || !detail) return []
    return [{
      slug,
      title: detail.title,
      position: item.position,
      date: item.date,
      company: item.company,
      summary: item.summary,
      highlights: item.highlights,
      stack: item.stack,
      themes: detail.themes
    }]
  })
}

export interface LlmsInput {
  siteUrl: string
  projects: LlmsProject[]
  experience: LlmsExperience[]
  meetingUrl: string
  linkedinUrl: string
  githubUrl: string
}

const HEADER = [
  `# ${PERSON_NAME}`,
  '',
  `> ${en.seo.personDescription}`,
  '',
  'Available in English (default), Portuguese (/pt) and Spanish (/es).',
  ''
]

const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0] ?? text

/** Plain Markdown summary of the site for LLM crawlers (served at `/llms.txt`). */
export function buildLlmsTxt(input: LlmsInput): string {
  const { siteUrl } = input

  return [
    ...HEADER,
    '## Pages',
    '',
    `- [Home](${siteUrl}/): introduction, work experience and technologies`,
    `- [About](${siteUrl}/about): background and interests`,
    `- [Profile facts](${siteUrl}/ai-info): identity, focus areas, experience, projects and official links on one page`,
    `- [Experience](${siteUrl}/experience): work history with a case study per role`,
    `- [Projects](${siteUrl}/projects): selected projects with stack and links, each with a case study`,
    `- [Resume](${siteUrl}/resume): experience, projects and skills`,
    `- [Books](${siteUrl}/books): recommended software engineering books`,
    `- [Blog](${siteUrl}/blog): articles on software engineering, cloud and Vue, published on Arandu`,
    `- [Full content](${siteUrl}/llms-full.txt): full text of each work experience case study`,
    `- [Portuguese version](${siteUrl}/pt)`,
    `- [Spanish version](${siteUrl}/es)`,
    '',
    '## Projects',
    '',
    ...input.projects.map((project) => {
      const stack = project.tags.length ? ` Stack: ${project.tags.join(', ')}.` : ''
      const caseStudy = project.slug ? ` ([case study](${siteUrl}/projects/${project.slug}))` : ''
      return `- [${project.title}](${project.url}): ${firstSentence(project.description)}${stack}${caseStudy}`
    }),
    '',
    '## Experience',
    '',
    ...input.experience.map((item) => {
      const company = item.company.url ? `[${item.company.name}](${item.company.url})` : item.company.name
      const details = item.slug
        ? ` ([details](${siteUrl}/experience/${item.slug}), [pt](${siteUrl}/pt/experience/${item.slug}), [es](${siteUrl}/es/experience/${item.slug}))`
        : ''
      return `- ${item.position} ${company}, ${item.date}${details}`
    }),
    '',
    '## Contact',
    '',
    `- [Book a call](${input.meetingUrl})`,
    `- [LinkedIn](${input.linkedinUrl})`,
    '',
    '## Profiles',
    '',
    `- [LinkedIn](${input.linkedinUrl})`,
    `- [GitHub](${input.githubUrl})`,
    `- [Arandu (articles)](${PROFILE_LINKS.arandu})`,
    ''
  ].join('\n')
}

/** Full text of every case study (served at `/llms-full.txt`), for LLMs that want the content without crawling. */
export function buildLlmsFullTxt(input: { siteUrl: string, cases: LlmsCase[] }): string {
  const { siteUrl } = input

  return [
    ...HEADER,
    '## Work experience case studies',
    '',
    ...input.cases.flatMap((item) => {
      const company = item.company.url ? `[${item.company.name}](${item.company.url})` : item.company.name
      return [
        `### ${item.title}`,
        '',
        `${item.position} ${company}, ${item.date}`,
        `URL: ${siteUrl}/experience/${item.slug}`,
        ...(item.stack.length ? [`Stack: ${item.stack.join(', ')}.`] : []),
        '',
        item.summary,
        '',
        ...item.highlights.map(highlight => `- ${highlight}`),
        ...(item.highlights.length ? [''] : []),
        ...item.themes.flatMap(theme => [`#### ${theme.title}`, '', ...theme.paragraphs.flatMap(p => [p, ''])])
      ]
    })
  ].join('\n')
}
