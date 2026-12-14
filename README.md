# carl-discord-bot

discord.js v14 bot, runs on Ouroboros as a systemd **user** service.

## Setup
1. `cp .env.example .env` and fill in `DISCORD_TOKEN` and `CLIENT_ID` (plus `GUILD_ID`, one or more comma-separated server ids, for instant per-server registration).
2. `npm run deploy` registers the slash commands. Rerun it whenever a command's definition changes.
3. `systemctl --user enable --now carl-discord-bot`

## Day to day
- Logs: `journalctl --user -u carl-discord-bot -f`
- Restart after code changes: `systemctl --user restart carl-discord-bot`
- New command: add `src/commands/<name>.js` exporting `data` and `execute`, then `npm run deploy`.

## Dev bot
A second Discord application (its own token and client id) for testing without touching live Carl.
1. Create the app in the developer portal and invite it to your test server(s).
2. `cp .env.example .env.dev` and fill in the dev bot's `DISCORD_TOKEN`, `CLIENT_ID` and `GUILD_ID`.
3. `npm run deploy:dev`, then `npm run dev` (restarts on file changes).

Never put the live token in `.env.dev`: two processes on one token both answer every command.

## /ai narrator
`/ai` finds the most recent `/oracle` result in the last 10 channel messages, sends it plus the rest of those messages as context to the local LLM (LM Studio, `LLM_BASE_URL`, default `http://localhost:1234/v1`), and posts a 1-3 sentence narration. Optional `pov`: first, second or third person (default third); names in the oracle question are used for the characters. The prompt lives in `src/ai/narrator.js`. The model must be loaded in LM Studio; the bot needs the Message Content intent (enabled in the developer portal) to read player messages.
