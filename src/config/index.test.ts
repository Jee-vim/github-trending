import { describe, it, expect, vi, beforeEach, afterAll } from 'vitest'
import { getConfig, type AppConfig } from './index.js'

describe('getConfig', () => {
  const originalEnv = process.env
  
  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv }
  })
  
  afterAll(() => {
    process.env = originalEnv
  })
  
  it('should return config with all required values', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    
    const config = getConfig()
    
    expect(config.telegramBotToken).toBe('test-token-123')
    expect(config.telegramChatId).toBe('123456')
  })
  
  it('should use default range when not specified', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    delete process.env.GITHUB_TRENDING_RANGE
    
    const config = getConfig()
    
    expect(config.githubRange).toBe('daily')
  })
  
  it('should use weekly range when specified', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    process.env.GITHUB_TRENDING_RANGE = 'weekly'
    
    const config = getConfig()
    
    expect(config.githubRange).toBe('weekly')
  })
  
  it('should use monthly range when specified', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    process.env.GITHUB_TRENDING_RANGE = 'monthly'
    
    const config = getConfig()
    
    expect(config.githubRange).toBe('monthly')
  })
  
  it('should set language to null when not specified', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    delete process.env.GITHUB_TRENDING_LANGUAGE
    
    const config = getConfig()
    
    expect(config.githubLanguage).toBeNull()
  })
  
  it('should use language when specified', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    process.env.TELEGRAM_CHAT_ID = '123456'
    process.env.GITHUB_TRENDING_LANGUAGE = 'python'
    
    const config = getConfig()
    
    expect(config.githubLanguage).toBe('python')
  })
  
  it('should throw error when TELEGRAM_BOT_TOKEN is missing', () => {
    delete process.env.TELEGRAM_BOT_TOKEN
    process.env.TELEGRAM_CHAT_ID = '123456'
    
    expect(() => getConfig()).toThrow('TELEGRAM_BOT_TOKEN is required')
  })
  
  it('should throw error when TELEGRAM_CHAT_ID is missing', () => {
    process.env.TELEGRAM_BOT_TOKEN = 'test-token-123'
    delete process.env.TELEGRAM_CHAT_ID
    
    expect(() => getConfig()).toThrow('TELEGRAM_CHAT_ID is required')
  })
})
