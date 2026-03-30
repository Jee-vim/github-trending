import { describe, it, expect } from 'vitest'
import { sleep, truncate } from './index.js'

describe('sleep', () => {
  it('should resolve after specified milliseconds', async () => {
    const start = Date.now()
    await sleep(100)
    const elapsed = Date.now() - start
    
    expect(elapsed).toBeGreaterThanOrEqual(90)
    expect(elapsed).toBeLessThan(200)
  })
})

describe('truncate', () => {
  it('should return original string if shorter than maxLength', () => {
    const result = truncate('hello', 10)
    expect(result).toBe('hello')
  })
  
  it('should truncate string and add ellipsis if longer than maxLength', () => {
    const result = truncate('hello world', 8)
    expect(result).toBe('hello...')
  })
  
  it('should handle exact length strings', () => {
    const result = truncate('hello', 5)
    expect(result).toBe('hello')
  })
  
  it('should handle empty strings', () => {
    const result = truncate('', 10)
    expect(result).toBe('')
  })
  
  it('should handle maxLength of 3', () => {
    const result = truncate('hello world', 3)
    expect(result).toBe('...')
  })
})
