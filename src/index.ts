import { getConfig } from './config/index.js'
import { scrapeTrending } from './scraper/index.js'
import { TelegramSender } from './telegram/index.js'
import { isAlreadySent, markMultipleAsSent } from './utils/storage.js'

async function main() {
  try {
    const config = getConfig()
    
    console.log('[INFO] Starting GitHub trending scraper...')
    console.log(`[INFO] Language: ${config.githubLanguage || 'all'}`)
    console.log(`[INFO] Range: ${config.githubRange}`)
    
    const repositories = await scrapeTrending({
      language: config.githubLanguage,
      range: config.githubRange
    })
    
    const newRepos = repositories.filter(repo => !isAlreadySent(repo.url))
    
    if (newRepos.length === 0) {
      console.log('[INFO] No new repositories to send')
      return
    }
    
    console.log(`[INFO] Found ${repositories.length} repos, ${newRepos.length} new`)
    
    const telegram = new TelegramSender({
      token: config.telegramBotToken,
      chatId: config.telegramChatId
    })
    
    await telegram.sendText(`<b>GitHub Trending (${config.githubRange})</b>`)
    await telegram.sendRepositories(newRepos)
    
    markMultipleAsSent(newRepos.map(r => r.url))
  } catch (error) {
    console.error('[ERROR]', error instanceof Error ? error.message : error)
    process.exit(1)
  }
}

main()
