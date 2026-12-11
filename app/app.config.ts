// The link URLs below mirror PROFILE_LINKS in shared/utils/profile.ts (app config is inlined into the server
// bundle, where imports from shared/ do not resolve); tests/profile.test.ts keeps them in sync.
export default defineAppConfig({
  global: {
    picture: {
      dark: '/images/profile/avatar.webp',
      light: '/images/profile/avatar.webp',
      alt: 'My profile picture'
    },
    available: true,
    meetingLink: 'https://cal.com/gabriel-faria07',
    // Topics exposed as `knowsAbout` in the Person JSON-LD: professional focus first, then technologies from experience and projects.
    knowsAbout: [
      'Forward Deployed Engineering',
      'Systems integration',
      'Python',
      'TypeScript',
      'Google Cloud Platform',
      'Terraform',
      'Retrieval-Augmented Generation',
      'Model Context Protocol',
      'Node.js',
      'PostgreSQL',
      'Go',
      'Rust',
      'Axum',
      'FastAPI',
      'Prefect',
      'OpenSearch',
      'Vue',
      'Nuxt',
      'OAuth2'
    ]
  },
  ui: {
    colors: {
      primary: 'blue',
      neutral: 'neutral'
    },
    pageHero: {
      slots: {
        container: 'pt-18 pb-12 sm:pt-24 sm:pb-16 lg:pt-32 lg:pb-20',
        title: 'mx-auto max-w-xl text-pretty text-3xl sm:text-4xl lg:text-5xl',
        description: 'mt-2 text-md mx-auto max-w-2xl text-pretty sm:text-md text-muted'
      }
    }
  },
  footer: {
    colorMode: false,
    links: [
      {
        icon: 'i-simple-icons-linkedin',
        to: 'https://www.linkedin.com/in/faria0703',
        target: '_blank',
        labelKey: 'footer.social.linkedin'
      },
      {
        icon: 'i-simple-icons-github',
        to: 'https://github.com/Gabriel-br07',
        target: '_blank',
        labelKey: 'footer.social.github'
      },
      {
        icon: 'i-lucide-mail',
        to: '#contact',
        labelKey: 'footer.social.email'
      }
    ]
  }
})
