// The link URLs below mirror PROFILE_LINKS in shared/utils/profile.ts (app config is inlined into the server
// bundle, where imports from shared/ do not resolve); tests/profile.test.ts keeps them in sync.
export default defineAppConfig({
  global: {
    picture: {
      dark: '/images/profile/avatar.webp',
      light: '/images/profile/avatar.webp',
      alt: 'My profile picture'
    },
    email: 'bielfaria2003@gmail.com',
    available: true,
    meetingLink: 'https://cal.com/gabriel-faria07',
    // Topics exposed as `knowsAbout` in the Person JSON-LD (technologies used in the projects).
    knowsAbout: [
      'Backend development',
      'TypeScript',
      'Node.js',
      'Go',
      'Google Cloud Platform',
      'Rust',
      'Axum',
      'Python',
      'FastAPI',
      'Prefect',
      'PostgreSQL',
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
        'icon': 'i-simple-icons-linkedin',
        'to': 'https://www.linkedin.com/in/faria0703',
        'target': '_blank',
        'aria-label': 'Gabriel Faria on LinkedIn'
      },
      {
        'icon': 'i-simple-icons-github',
        'to': 'https://github.com/Gabriel-br07',
        'target': '_blank',
        'aria-label': 'Gabriel Faria on GitHub'
      },
      {
        'icon': 'i-lucide-mail',
        'to': '#contact',
        'aria-label': 'Email Gabriel Faria'
      }
    ]
  }
})
