import { config } from 'dotenv'

config()

export interface AppConfig {
  telegramBotToken: string
  telegramChatId: string
  githubLanguage: string | null
  githubRange: 'daily' | 'weekly' | 'monthly'
}

export function getConfig(): AppConfig {
  const telegramBotToken = process.env.TELEGRAM_BOT_TOKEN
  const telegramChatId = process.env.TELEGRAM_CHAT_ID
  const githubLanguage = process.env.GITHUB_TRENDING_LANGUAGE || null
  const githubRange = (process.env.GITHUB_TRENDING_RANGE as 'daily' | 'weekly' | 'monthly') || 'daily'

  if (!telegramBotToken) {
    throw new Error('TELEGRAM_BOT_TOKEN is required')
  }

  if (!telegramChatId) {
    throw new Error('TELEGRAM_CHAT_ID is required')
  }

  return {
    telegramBotToken,
    telegramChatId,
    githubLanguage,
    githubRange
  }
}
