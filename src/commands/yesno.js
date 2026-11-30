import { SlashCommandBuilder } from 'discord.js';
import { yesNo, formatYesNo } from '../tag-and-tally/resolution.js';

export const data = new SlashCommandBuilder()
  .setName('yesno')
  .setDescription('Tag & Tally Prime yes/no: 1d6, even is Yes')
  .addStringOption((o) => o.setName('question').setDescription('What are you asking?'));

export async function execute(interaction) {
  const question = interaction.options.getString('question')?.trim() ?? '';
  await interaction.reply(formatYesNo(yesNo(), question));
}
