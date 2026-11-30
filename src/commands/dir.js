import { SlashCommandBuilder } from 'discord.js';

// d8, clockwise from north.
const DIRECTIONS = [
  ['N', 'North'],
  ['NE', 'Northeast'],
  ['E', 'East'],
  ['SE', 'Southeast'],
  ['S', 'South'],
  ['SW', 'Southwest'],
  ['W', 'West'],
  ['NW', 'Northwest'],
];

export function rollDirection() {
  const roll = Math.floor(Math.random() * 8) + 1;
  const [abbr, name] = DIRECTIONS[roll - 1];
  return { roll, abbr, name };
}

export const data = new SlashCommandBuilder()
  .setName('dir')
  .setDescription('Roll a direction: 1d8, 1 = N, clockwise')
  .addStringOption((o) => o.setName('question').setDescription('What is the direction for?'));

export async function execute(interaction) {
  const question = interaction.options.getString('question')?.trim() ?? '';
  const d = rollDirection();
  let text = '**Direction**';
  if (question) text += `\n${question}`;
  await interaction.reply(`${text}\nRoll: ${d.roll} (1d8) » ${d.name} (${d.abbr})`);
}
