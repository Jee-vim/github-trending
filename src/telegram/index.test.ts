import { describe, it, expect, vi, beforeEach } from 'vitest'
import { TelegramSender } from './index.js'

const mockSendMessage = vi.fn().mockResolvedValue(true)

vi.mock('node-telegram-bot-api', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      sendMessage: mockSendMessage,
      sendPhoto: vi.fn().mockResolvedValue(true)
    }))
  }
})

describe('TelegramSender', () => {
  let sender: TelegramSender
  
  beforeEach(() => {
    vi.clearAllMocks()
    sender = new TelegramSender({
      token: 'test-token',
      chatId: '123456'
    })
  })

  describe('formatRepositoryMessage', () => {
    it('should format repository with all fields', () => {
      const repository = {
        title: 'owner/repo',
        description: 'A great project',
        url: 'https://github.com/owner/repo',
        image: null,
        language: 'TypeScript',
        stars: '1,234',
        forks: '567'
      }
      
      const message = sender.formatRepositoryMessage(repository)
      
      expect(message).toContain('<b>owner/repo</b>')
      expect(message).toContain('A great project')
      expect(message).toContain('https://github.com/owner/repo')
      expect(message).toContain('TypeScript')
      expect(message).toContain('1,234')
      expect(message).toContain('567')
    })

    it('should handle repository without description', () => {
      const repository = {
        title: 'owner/repo',
        description: '',
        url: 'https://github.com/owner/repo',
        image: null,
        language: null,
        stars: '100',
        forks: '50'
      }
      
      const message = sender.formatRepositoryMessage(repository)
      
      expect(message).toContain('<b>owner/repo</b>')
    })

    it('should handle repository without language', () => {
      const repository = {
        title: 'owner/repo',
        description: 'Description',
        url: 'https://github.com/owner/repo',
        image: null,
        language: null,
        stars: '100',
        forks: '50'
      }
      
      const message = sender.formatRepositoryMessage(repository)
      
      expect(message).not.toContain('Language:')
    })

    it('should escape HTML in content', () => {
      const repository = {
        title: '<script>alert(1)</script>',
        description: 'Description with <br> tags',
        url: 'https://github.com/owner/repo',
        image: null,
        language: 'JavaScript',
        stars: '100',
        forks: '50'
      }
      
      const message = sender.formatRepositoryMessage(repository)
      
      expect(message).not.toContain('<script>')
      expect(message).toContain('&lt;script&gt;')
    })
  })

  describe('sendRepositories', () => {
    it('should send message for empty repositories', async () => {
      await sender.sendRepositories([])
      
      expect(mockSendMessage).toHaveBeenCalledWith(
        '123456',
        'No trending repositories found.',
        { parse_mode: 'HTML' }
      )
    })
  })
})
