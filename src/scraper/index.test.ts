import { describe, it, expect, vi, beforeEach } from 'vitest'
import { extractRepositories, buildUrl, scrapeTrending, type ScraperOptions } from './index.js'

vi.mock('@lightpanda/browser', () => ({
  lightpanda: {
    fetch: vi.fn()
  }
}))

describe('extractRepositories', () => {
  it('should extract repositories from valid HTML', () => {
    const html = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/owner/repo1">
            <span class="text-normal">owner /</span> repo1</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 tmp-pr-4">Description 1</p>
        <span><span itemprop="programmingLanguage">JavaScript</span></span>
        <a href="/owner/repo1/stargazers"><svg aria-label="star"></svg>1,234</a>
        <a href="/owner/repo1/forks"><svg aria-label="fork"></svg>567</a>
      </article>
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/owner/repo2">
            <span class="text-normal">owner /</span> repo2</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 tmp-pr-4">Description 2</p>
        <span><span itemprop="programmingLanguage">Python</span></span>
        <a href="/owner/repo2/stargazers"><svg aria-label="star"></svg>5,678</a>
        <a href="/owner/repo2/forks"><svg aria-label="fork"></svg>901</a>
      </article>
    `
    
    const repositories = extractRepositories(html)
    
    expect(repositories).toHaveLength(2)
    expect(repositories[0].title).toBe('owner / repo1')
    expect(repositories[0].description).toBe('Description 1')
    expect(repositories[0].url).toBe('https://github.com/owner/repo1')
    expect(repositories[0].language).toBe('JavaScript')
    expect(repositories[0].stars).toBe('1,234')
    expect(repositories[0].forks).toBe('567')
    
    expect(repositories[1].title).toBe('owner / repo2')
    expect(repositories[1].description).toBe('Description 2')
    expect(repositories[1].language).toBe('Python')
  })

  it('should handle repository without description', () => {
    const html = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/owner/repo1">
            <span class="text-normal">owner /</span> repo1</a>
        </h2>
      </article>
    `
    
    const repositories = extractRepositories(html)
    
    expect(repositories).toHaveLength(1)
    expect(repositories[0].title).toBe('owner / repo1')
    expect(repositories[0].description).toBe('')
  })

  it('should handle repository without language', () => {
    const html = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/owner/repo1">
            <span class="text-normal">owner /</span> repo1</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 tmp-pr-4">Description</p>
        <a href="/owner/repo1/stargazers"><svg aria-label="star"></svg>100</a>
      </article>
    `
    
    const repositories = extractRepositories(html)
    
    expect(repositories).toHaveLength(1)
    expect(repositories[0].language).toBeNull()
  })

  it('should return empty array for empty HTML', () => {
    const html = ''
    const repositories = extractRepositories(html)
    expect(repositories).toHaveLength(0)
  })

  it('should return empty array for HTML without articles', () => {
    const html = '<div>No repositories here</div>'
    const repositories = extractRepositories(html)
    expect(repositories).toHaveLength(0)
  })

  it('should handle multiple articles with various formats', () => {
    const html = `
      <article class="Box-row Box-row--focusable">
        <h2 class="h3 lh-condensed">
          <a href="/test-user/awesome-project">
            <span class="text-normal">test-user /</span> awesome-project</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 tmp-pr-4">An awesome project description</p>
        <span><span itemprop="programmingLanguage">TypeScript</span></span>
        <a href="/test-user/awesome-project/stargazers"><svg aria-label="star"></svg>12,345</a>
        <a href="/test-user/awesome-project/forks"><svg aria-label="fork"></svg>1,234</a>
      </article>
    `
    
    const repositories = extractRepositories(html)
    
    expect(repositories).toHaveLength(1)
    expect(repositories[0].title).toBe('test-user / awesome-project')
    expect(repositories[0].url).toBe('https://github.com/test-user/awesome-project')
    expect(repositories[0].stars).toBe('12,345')
  })

  it('should handle empty stars and forks', () => {
    const html = `
      <article class="Box-row">
        <h2 class="h3 lh-condensed">
          <a href="/owner/repo">
            <span class="text-normal">owner /</span> repo</a>
        </h2>
        <p class="col-9 color-fg-muted my-1 tmp-pr-4">Description</p>
        <a href="/owner/repo/stargazers"><svg aria-label="star"></svg></a>
        <a href="/owner/repo/forks"><svg aria-label="fork"></svg></a>
      </article>
    `
    
    const repositories = extractRepositories(html)
    
    expect(repositories).toHaveLength(1)
    expect(repositories[0].stars).toBe('0')
    expect(repositories[0].forks).toBe('0')
  })
})

describe('buildUrl', () => {
  it('should build base URL without language', () => {
    const options: ScraperOptions = {
      range: 'daily'
    }
    
    const url = buildUrl(options)
    
    expect(url).toContain('github.com/trending')
  })

  it('should build URL with language', () => {
    const options: ScraperOptions = {
      language: 'python',
      range: 'weekly'
    }
    
    const url = buildUrl(options)
    
    expect(url).toContain('github.com/trending/python')
  })

  it('should handle null language', () => {
    const options: ScraperOptions = {
      language: null,
      range: 'daily'
    }
    
    const url = buildUrl(options)
    
    expect(url).toContain('github.com/trending')
    expect(url).not.toContain('undefined')
  })
  
  it('should handle "any" language as no filter', () => {
    const options: ScraperOptions = {
      language: 'any',
      range: 'daily'
    }
    
    const url = buildUrl(options)
    
    expect(url).toContain('github.com/trending')
    expect(url).not.toContain('trending/any')
  })
})

describe('scrapeTrending', () => {
  it('should fetch and parse trending repositories', async () => {
    const { lightpanda } = await import('@lightpanda/browser')
    
    vi.mocked(lightpanda.fetch).mockResolvedValue(`
        <article class="Box-row">
          <h2 class="h3 lh-condensed">
            <a href="/owner/repo">
              <span class="text-normal">owner /</span> repo</a>
          </h2>
          <p class="col-9 color-fg-muted my-1 tmp-pr-4">Description</p>
          <span><span itemprop="programmingLanguage">TypeScript</span></span>
          <a href="/owner/repo/stargazers"><svg aria-label="star"></svg>1,000</a>
          <a href="/owner/repo/forks"><svg aria-label="fork"></svg>100</a>
        </article>
    `)
    
    const repositories = await scrapeTrending({ range: 'daily' })
    
    expect(repositories).toHaveLength(1)
    expect(repositories[0].title).toBe('owner / repo')
    expect(repositories[0].description).toBe('Description')
  })
  
  it('should throw error when response is empty', async () => {
    const { lightpanda } = await import('@lightpanda/browser')
    
    vi.mocked(lightpanda.fetch).mockResolvedValue('')
    
    await expect(scrapeTrending({ range: 'daily' })).rejects.toThrow('Failed to fetch GitHub trending page')
  })
})
