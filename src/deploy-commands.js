import { REST, Routes } from 'discord.js';
import { loadCommands } from './load-commands.js';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID) {
  console.error('DISCORD_TOKEN and CLIENT_ID must be set in .env');
  process.exit(1);
}

const body = [...(await loadCommands()).values()].map((c) => c.data.toJSON());
const rest = new REST().setToken(DISCORD_TOKEN);
const route = GUILD_ID
  ? Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID)
  : Routes.applicationCommands(CLIENT_ID);

const result = await rest.put(route, { body });
console.log(`Registered ${result.length} command(s) ${GUILD_ID ? `in guild ${GUILD_ID}` : 'globally'}`);
