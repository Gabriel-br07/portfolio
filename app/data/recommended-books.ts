export interface RecommendedBook {
  id: string
  title: string
  author: string
  coverSrc: string
  buyUrl: string
  status?: BookStatus
}

/** read: finished; reading: in progress; next: queued after the current one. */
export type BookStatus = 'read' | 'reading' | 'next'

/** Mock data — add entries here to extend the grid. Cover files live in `public/books/`. */
export const recommendedBooks: RecommendedBook[] = [
  {
    id: 'agile-cdc',
    title: 'Agile — Desenvolvimento de Software com Entregas Frequentes',
    author: 'André Faria Gomes',
    coverSrc: '/books/agile-casa-do-codigo.jpg',
    buyUrl: 'https://www.amazon.com.br/s?k=Agile+Desenvolvimento+de+Software+Casa+do+Código'
  },
  {
    id: 'software-craftsman',
    title: 'The Software Craftsman: Professionalism, Pragmatism, Pride',
    author: 'Sandro Mancuso',
    coverSrc: '/books/software-craftsman.jpg',
    buyUrl: 'https://www.amazon.com.br/s?k=The+Software+Craftsman+Sandro+Mancuso'
  },
  {
    id: 'clean-architecture-pt',
    title: 'Clean Architecture — A Craftsman’s Guide to Software Structure and Design',
    author: 'Robert C. Martin',
    coverSrc: '/books/arquitetura-limpa.jpg',
    buyUrl: 'https://www.amazon.com.br/s?k=Arquitetura+Limpa+Robert+C+Martin'
  },
  {
    id: 'refactoring',
    title: 'Refatoração — Aperfeiçoando o Design de Códigos Existentes',
    author: 'Martin Fowler',
    coverSrc: '/books/refatoracao.jpg',
    buyUrl: 'https://www.amazon.com.br/s?k=Refatoracao+Martin+Fowler',
    status: 'reading'
  },
  {
    id: 'python-classic-cs-problems',
    title: 'Problemas Clássicos de Ciência da Computação com Python',
    author: 'David Kopec',
    coverSrc: '/books/problemas-classicos-python.jpg',
    buyUrl: 'https://www.amazon.com.br/s?k=Problemas+Classicos+de+Ciencia+da+Computacao+com+Python',
    status: 'next'
  }
]
