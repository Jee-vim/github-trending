export interface TelegramMessage {
  chatId: string
  text: string
  parseMode?: 'HTML' | 'Markdown'
  photo?: string
}

export interface TelegramConfig {
  token: string
  chatId: string
}
