# GitHub Trending CLI

CLI tool to scrape GitHub trending repositories and send notifications to Telegram.

## Installation

```bash
pnpm install
```

## Configuration

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Configure the following variables in `.env`:

| Variable | Description |
|----------|-------------|
| `TELEGRAM_BOT_TOKEN` | Your Telegram bot token |
| `TELEGRAM_CHAT_ID` | Target chat ID |
| `GITHUB_TRENDING_LANGUAGE` | Filter by language (optional) |
| `GITHUB_TRENDING_RANGE` | Time range: daily, weekly, monthly (default: daily) |

## Usage

```bash
# Run with daily trending
pnpm start

# Or run with dev mode
pnpm dev
```

## Development

```bash
# Build
pnpm build

# Run tests
pnpm test

# Run tests with coverage
pnpm test:coverage
```

## Project Structure

```
src/
  index.ts          - Main entry point
  scraper/          - GitHub trending scraper
  telegram/         - Telegram bot integration
  config/           - Configuration management
  utils/            - Utility functions
```
