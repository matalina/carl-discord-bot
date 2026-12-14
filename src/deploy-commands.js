import { REST, Routes } from 'discord.js';
import { loadCommands } from './load-commands.js';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID = '' } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('DISCORD_TOKEN and CLIENT_ID must be set in .env');
  process.exit(1);
}

// GUILD_ID may hold one server id or several, comma-separated. Blank = global.
const guildIds = [...new Set(GUILD_ID.split(',').map((id) => id.trim()).filter(Boolean))];

const body = [...(await loadCommands()).values()].map((c) => c.data.toJSON());
const rest = new REST().setToken(DISCORD_TOKEN);

if (guildIds.length === 0) {
  const result = await rest.put(Routes.applicationCommands(CLIENT_ID), { body });
  console.log(`Registered ${result.length} command(s) globally`);
} else {
  let failed = 0;
  for (const guildId of guildIds) {
    try {
      const result = await rest.put(Routes.applicationGuildCommands(CLIENT_ID, guildId), { body });
      console.log(`Registered ${result.length} command(s) in guild ${guildId}`);
    } catch (err) {
      failed++;
      console.error(`Failed to register in guild ${guildId}: ${err.message}`);
    }
  }
  if (failed) {
    console.error(`${failed} of ${guildIds.length} guild(s) failed. Is the bot invited to them?`);
    process.exitCode = 1;
  }
}
