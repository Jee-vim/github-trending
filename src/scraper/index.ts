import { lightpanda, type LightpandaFetchOptions } from '@lightpanda/browser'
import type { Repository, ScraperOptions } from './types.js'

const GITHUB_TRENDING_BASE = 'https://github.com/trending'

export function buildUrl(options: ScraperOptions): string {
  const params = new URLSearchParams()
  
  // Handle "any" or empty string as no language filter
  const language = options.language?.toLowerCase()
  const isValidLanguage = language && language !== 'any' && language !== '' && language !== 'all'
  
  if (isValidLanguage) {
    params.set('spoken_language_code', '')
  }
  
  const baseUrl = isValidLanguage 
    ? `${GITHUB_TRENDING_BASE}/${encodeURIComponent(language)}`
    : GITHUB_TRENDING_BASE
  
  return `${baseUrl}?${params.toString()}`
}

export function extractRepositories(html: string): Repository[] {
  const repositories: Repository[] = []
  
  const articleRegex = /<article[^>]*class="[^"]*Box-row[^"]*"[^>]*>([\s\S]*?)<\/article>/gi
  let match
  
  while ((match = articleRegex.exec(html)) !== null) {
    const articleHtml = match[1]
    
    // Title: The link is inside h2, with format: owner / reponame
    // <h2 class="h3 lh-condensed"><a href="/owner/repo">...<span class="text-normal">owner /</span> reponame</a></h2>
    const titleRegex = /<h2[^>]*>[\s\S]*?<a[^>]*href="([^"]+)"[^>]*>[\s\S]*?<span[^>]*class="text-normal"[^>]*>([^<]+)<\/span>[\s]*([^<]+)<\/a>[\s\S]*?<\/h2>/i
    const titleMatch = titleRegex.exec(articleHtml)
    
    if (!titleMatch) continue
    
    const urlPath = titleMatch[1]
    const owner = titleMatch[2].trim().replace(/\s*\/\s*$/, '').trim()
    const repoName = titleMatch[3].trim()
    const fullTitle = `${owner} / ${repoName}`
    
    // Description: <p class="col-9 color-fg-muted my-1 tmp-pr-4">...</p>
    const descRegex = /<p[^>]*class="[^"]*color-fg-muted[^"]*"[^>]*>([\s\S]*?)<\/p>/i
    const descMatch = descRegex.exec(articleHtml)
    
    // Language: <span itemprop="programmingLanguage">Python</span>
    const langRegex = /<span[^>]*itemprop="programmingLanguage"[^>]*>([^<]+)<\/span>/i
    const langMatch = langRegex.exec(articleHtml)
    
    // Stars: <a href=".../stargazers">...aria-label="star"...>6,514</a>
    const starsRegex = /<a[^>]*href="[^"]*\/stargazers"[^>]*>[\s\S]*?aria-label="star"[^>]*>[\s\S]*?<\/svg>[\s]*([\d,]+)/i
    const starsMatch = starsRegex.exec(articleHtml)
    
    // Forks: <a href=".../forks">...aria-label="fork"...>723</a>
    const forksRegex = /<a[^>]*href="[^"]*\/forks"[^>]*>[\s\S]*?aria-label="fork"[^>]*>[\s\S]*?<\/svg>[\s]*([\d,]+)/i
    const forksMatch = forksRegex.exec(articleHtml)
    
    repositories.push({
      title: fullTitle,
      description: descMatch ? descMatch[1].trim() : '',
      url: `https://github.com${urlPath}`,
      image: null,
      language: langMatch ? langMatch[1].trim() : null,
      stars: starsMatch ? starsMatch[1].trim() : '0',
      forks: forksMatch ? forksMatch[1].trim() : '0'
    })
  }
  
  return repositories
}

export async function scrapeTrending(options: ScraperOptions): Promise<Repository[]> {
  const url = buildUrl(options)
  
  const fetchOptions: LightpandaFetchOptions = {
    dump: true,
    disableHostVerification: false
  }
  
  const response = await lightpanda.fetch(url, fetchOptions)
  
  if (!response) {
    throw new Error('Failed to fetch GitHub trending page')
  }
  
  const html = typeof response === 'string' ? response : response.toString('utf-8')
  
  const repositories = extractRepositories(html)
  
  return repositories
}

export { type Repository, type ScraperOptions }
