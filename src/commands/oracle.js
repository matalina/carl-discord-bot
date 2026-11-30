import { SlashCommandBuilder } from 'discord.js';
import { LIKELIHOOD_OPTIONS, oracle, formatOracle } from '../tag-and-tally/resolution.js';

export const data = new SlashCommandBuilder()
  .setName('oracle')
  .setDescription('Tag & Tally Prime oracle: d20 vs DC 15, with likelihood')
  .addStringOption((o) => o.setName('question').setDescription('What are you asking the oracle?'))
  .addIntegerOption((o) =>
    o
      .setName('likelihood')
      .setDescription('Default 50/50')
      .addChoices(...LIKELIHOOD_OPTIONS.map((l) => ({ name: l.label, value: l.mod }))),
  );

export async function execute(interaction) {
  const question = interaction.options.getString('question')?.trim() ?? '';
  const mod = interaction.options.getInteger('likelihood') ?? 0;
  await interaction.reply(formatOracle(oracle(mod), question));
}
