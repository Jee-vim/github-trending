# GitHub Trending Scraper - Specification

## Project Overview

- **Project Name**: GitHub Trending Telegram Bot
- **Type**: CLI Tool
- **Core Functionality**: Scrape GitHub trending repositories using Lightpanda and send them to a Telegram bot with title, description, URL, and optional image
- **Target Users**: Developers who want to stay updated with trending GitHub repositories

## Functionality Specification

### Core Features

1. **GitHub Trending Scraper**
   - Scrape https://github.com/trending using Lightpanda
   - Extract repository information:
     - Title (repository name with owner)
     - Description
     - URL (full URL to the repository)
     - Image (if available - from repository's social preview)
   - Support for different programming languages (optional filter)
   - Support for time range (daily, weekly, monthly)

2. **Telegram Bot Integration**
   - Send formatted messages with:
     - Repository title as bold text
     - Description
     - URL as clickable link
     - Optional image (if available)
   - Support for multiple repositories in one message
   - Configurable Telegram bot token and chat ID

3. **Configuration**
   - Environment variables for configuration:
     - `TELEGRAM_BOT_TOKEN`: Telegram bot token
     - `TELEGRAM_CHAT_ID`: Target chat ID
     - `GITHUB_TRENDING_LANGUAGE`: Filter by language (optional)
     - `GITHUB_TRENDING_RANGE`: Time range (daily, weekly, monthly)

### User Interactions

- CLI command to trigger scrape and send
- Optional arguments for language and time range

### Data Handling

- Fetch HTML from GitHub trending page
- Parse DOM to extract repository data
- Format data for Telegram message (HTML or Markdown)

### Edge Cases

- No trending repositories found
- Repository without description
- Network errors during scraping
- Telegram API errors
- Rate limiting handling

## Technical Architecture

### Dependencies

- `@lightpanda/browser`: Headless browser for scraping
- `node-telegram-bot-api`: Telegram bot SDK
- `dotenv`: Environment variable management

### File Structure

```
src/
  index.ts          - Main entry point
  scraper/
    index.ts        - GitHub trending scraper
    types.ts        - Type definitions
  telegram/
    index.ts        - Telegram bot sender
    types.ts        - Type definitions
  config/
    index.ts        - Configuration management
  utils/
    index.ts        - Utility functions
```

## Acceptance Criteria

1. Successfully scrape GitHub trending page using Lightpanda
2. Extract title, description, URL, and image for each repository
3. Send formatted message to Telegram with repository details
4. Handle errors gracefully with appropriate logging
5. Configuration via environment variables
6. Support command-line arguments for language and time range
7. Unit tests for scraper functionality (80%+ coverage)
