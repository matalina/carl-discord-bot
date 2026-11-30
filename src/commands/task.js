import { SlashCommandBuilder } from 'discord.js';

const d20 = () => Math.floor(Math.random() * 20) + 1;
const signed = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);

/** 1d20 + skill + stat. mode 'a' = 2d20 keep highest, 'd' = 2d20 keep lowest. */
export function rollTask({ skill = 0, stat = 0, mode = null } = {}) {
  const dice = mode ? [d20(), d20()] : [d20()];
  const kept = mode === 'a' ? Math.max(...dice) : mode === 'd' ? Math.min(...dice) : dice[0];
  return { dice, kept, skill, stat, mode, total: kept + skill + stat };
}

export function formatTask(t, question, name = '') {
  let text = name ? `**Task: ${name}**` : '**Task**';
  if (t.mode) text += t.mode === 'a' ? ' (Advantage)' : ' (Disadvantage)';
  if (question) text += `\n${question}`;
  const die = t.mode ? `[${t.dice.join(', ')}] ${t.mode === 'a' ? 'kh' : 'kl'} ${t.kept}` : `${t.kept}`;
  let math = `${die} (${t.mode ? '2d20' : '1d20'})`;
  if (t.skill) math += ` ${signed(t.skill)} skill`;
  if (t.stat) math += ` ${signed(t.stat)} stat`;
  return `${text}\n${math} » **${t.total}**`;
}

export const data = new SlashCommandBuilder()
  .setName('task')
  .setDescription('Roll 1d20 + skill + stat, optionally with advantage or disadvantage')
  .addStringOption((o) => o.setName('name').setDescription('Skill name, e.g. Lockpicking'))
  .addIntegerOption((o) => o.setName('skill').setDescription('Skill bonus (default 0)'))
  .addIntegerOption((o) => o.setName('stat').setDescription('Stat bonus (default 0)'))
  .addStringOption((o) =>
    o
      .setName('ad')
      .setDescription('Advantage (2d20 keep highest) or disadvantage (2d20 keep lowest)')
      .addChoices({ name: 'Advantage', value: 'a' }, { name: 'Disadvantage', value: 'd' }),
  )
  .addStringOption((o) => o.setName('question').setDescription('What are you attempting?'));

export async function execute(interaction) {
  const t = rollTask({
    skill: interaction.options.getInteger('skill') ?? 0,
    stat: interaction.options.getInteger('stat') ?? 0,
    mode: interaction.options.getString('ad'),
  });
  await interaction.reply(
    formatTask(
      t,
      interaction.options.getString('question')?.trim() ?? '',
      interaction.options.getString('name')?.trim() ?? '',
    ),
  );
}
