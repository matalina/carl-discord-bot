import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Check the bot is alive');

export async function execute(interaction) {
  const sent = await interaction.reply({ content: 'Pong…', withResponse: true });
  const rtt = sent.resource.message.createdTimestamp - interaction.createdTimestamp;
  await interaction.editReply(`Pong — round trip ${rtt} ms, gateway ${interaction.client.ws.ping} ms`);
}
