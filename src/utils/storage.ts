import { readFileSync, writeFileSync, existsSync, statSync } from 'fs'
import { join } from 'path'

interface SentRepo {
  url: string
  sentAt: string
}

interface StorageData {
  repositories: SentRepo[]
}

const STORAGE_FILE = join(process.cwd(), '.sent-repos.json')
const MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

function readStorage(): StorageData {
  if (!existsSync(STORAGE_FILE)) {
    return { repositories: [] }
  }
  
  try {
    // Check if file is older than 1 month
    const stats = statSync(STORAGE_FILE)
    const fileAge = Date.now() - stats.mtimeMs
    
    if (fileAge > MAX_AGE_MS) {
      writeStorage({ repositories: [] })
      return { repositories: [] }
    }
    
    const data = readFileSync(STORAGE_FILE, 'utf-8')
    const parsed = JSON.parse(data)
    
    // Clean entries older than 30 days
    const cutoff = new Date(Date.now() - MAX_AGE_MS).toISOString()
    const filtered = parsed.repositories.filter(
      (repo: SentRepo) => repo.sentAt > cutoff
    )
    
    if (filtered.length !== parsed.repositories.length) {
      writeStorage({ repositories: filtered })
    }
    
    return { repositories: filtered }
  } catch {
    return { repositories: [] }
  }
}

function writeStorage(data: StorageData): void {
  writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2))
}

export function isAlreadySent(url: string): boolean {
  const storage = readStorage()
  return storage.repositories.some(repo => repo.url === url)
}

export function markAsSent(url: string): void {
  const storage = readStorage()
  storage.repositories.push({
    url,
    sentAt: new Date().toISOString()
  })
  writeStorage(storage)
}

export function markMultipleAsSent(urls: string[]): void {
  const storage = readStorage()
  const newRepos = urls.map(url => ({
    url,
    sentAt: new Date().toISOString()
  }))
  storage.repositories.push(...newRepos)
  writeStorage(storage)
}
