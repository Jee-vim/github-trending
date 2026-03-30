export interface Repository {
  title: string
  description: string
  url: string
  image: string | null
  language: string | null
  stars: string
  forks: string
}

export interface ScraperOptions {
  language?: string | null
  range: 'daily' | 'weekly' | 'monthly'
}
