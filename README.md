# carl-discord-bot

discord.js v14 bot, runs on Ouroboros as a systemd **user** service.

## Setup
1. `cp .env.example .env` and fill in `DISCORD_TOKEN` and `CLIENT_ID` (plus `GUILD_ID` while developing).
2. `npm run deploy` registers the slash commands. Rerun it whenever a command's definition changes.
3. `systemctl --user enable --now carl-discord-bot`

## Day to day
- Logs: `journalctl --user -u carl-discord-bot -f`
- Restart after code changes: `systemctl --user restart carl-discord-bot`
- New command: add `src/commands/<name>.js` exporting `data` and `execute`, then `npm run deploy`.
