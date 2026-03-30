import TelegramBot from 'node-telegram-bot-api'
import type { Repository } from '../scraper/types.js'
import type { TelegramConfig } from './types.js'

export class TelegramSender {
  private bot: TelegramBot
  private chatId: string

  constructor(config: TelegramConfig) {
    this.bot = new TelegramBot(config.token, { polling: false })
    this.chatId = config.chatId
  }

  formatRepositoryMessage(repository: Repository): string {
    const parts: string[] = []
    
    parts.push(`<b>${this.escapeHtml(repository.title)}</b>`)
    
    if (repository.description) {
      parts.push(this.escapeHtml(repository.description))
    }
    
    parts.push(`<a href="${this.escapeHtml(repository.url)}">View on GitHub</a>`)
    
    const meta: string[] = []
    if (repository.language) {
      meta.push(`Language: ${this.escapeHtml(repository.language)}`)
    }
    meta.push(`Stars: ${repository.stars}`)
    meta.push(`Forks: ${repository.forks}`)
    parts.push(meta.join(' | '))
    
    return parts.join('\n\n')
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;')
  }

  async sendRepositories(repositories: Repository[]): Promise<void> {
    if (repositories.length === 0) {
      await this.bot.sendMessage(this.chatId, 'No trending repositories found.', {
        parse_mode: 'HTML'
      })
      return
    }

    for (const repo of repositories) {
      const message = this.formatRepositoryMessage(repo)
      
      await this.bot.sendMessage(this.chatId, message, {
        parse_mode: 'HTML',
        disable_web_page_preview: false
      })
    }
  }

  async sendText(text: string): Promise<void> {
    await this.bot.sendMessage(this.chatId, text, {
      parse_mode: 'HTML'
    })
  }
}
