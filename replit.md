# System Manager — Discord Bot

A feature-rich, professional Discord bot built with Discord.js v14, styled after ProBot and Vetox.io.

## Stack
- **Runtime:** Node.js 20
- **Framework:** Discord.js v14
- **Database:** MongoDB (Mongoose)
- **Canvas:** @napi-rs/canvas (rank cards)
- **Web Server:** Express (keepalive)

## Project Structure

```
index.js              — Main entry point
commands/
  admin/              — Moderation commands (ban, kick, mute, warn, etc.)
  general/            — Info commands (help, ping, serverinfo, userinfo, avatar, botinfo)
  economy/            — Economy system (balance, daily, transfer)
  levels/             — Level system (rank, leaderboard)
  tickets/            — Ticket system (panel, close, add, remove)
events/
  ready.js            — Bot ready event + activity rotation
  interactionCreate.js — Slash command + button handler
  guildMemberAdd.js   — Welcome messages + auto role
  messageCreate.js    — XP system + anti-link + anti-spam
models/
  User.js             — User XP, economy, levels
  Guild.js            — Server settings
  Warning.js          — Warning records
  Ticket.js           — Ticket records
utils/
  embed.js            — Centralized embed builder
  canvas.js           — Rank card / profile card image generator
  permissions.js      — Permission check helper
```

## Environment Variables
- `DISCORD_TOKEN` — Bot token (Discord Developer Portal)
- `MONGO_URI` — MongoDB connection string (mongodb:// or mongodb+srv://)
- `PORT` — Web server port (default: 3000)

## Commands (24 total)

### Moderation
`/ban` `/kick` `/mute` `/unmute` `/warn` `/warnings` `/clearwarns` `/purge` `/lock` `/unlock` `/slowmode` `/role`

### Tickets
`/ticket panel` `/ticket close` `/ticket add` `/ticket remove`

### Economy
`/balance` `/daily` `/transfer`

### Levels
`/rank` `/leaderboard`

### General
`/help` `/ping` `/serverinfo` `/userinfo` `/avatar` `/botinfo`

## Features
- Beautiful rank cards with @napi-rs/canvas (gradient background, avatar glow, animated-style XP bar)
- Interactive help menu with dropdown categories
- Ticket system with custom color/image panel configuration
- Anti-spam and anti-link protection
- Auto-role and welcome messages
- Economy with transfer fees and daily streak bonuses
- Warning system with severity colors
- All commands in English with detailed embeds
