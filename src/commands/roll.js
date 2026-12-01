import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { DiceRoll } from '@dice-roller/rpg-dice-roller';

// Shown as suggestions while typing the formula. Any valid notation still works.
// https://dice-roller.github.io/documentation/guide/notation/
export const FORMATS = [
  ['1d20', 'Single d20'],
  ['2d6+3', 'Dice plus a modifier'],
  ['2d20kh1', 'Advantage: keep highest'],
  ['2d20kl1', 'Disadvantage: keep lowest'],
  ['4d6kh3', 'Stat roll: 4d6 keep highest 3'],
  ['4d6dl1', 'Drop lowest 1'],
  ['1d100', 'Percentile'],
  ['1d%', 'Percentile (shorthand)'],
  ['3d6!', 'Exploding: reroll and add on max'],
  ['3d6!!', 'Compounding explode'],
  ['2d6r=1', 'Reroll 1s'],
  ['2d6ro<2', 'Reroll once on 2 or lower'],
  ['5d10>=8', 'Dice pool: count successes of 8+'],
  ['5d10>=8f=1', 'Successes 8+, failures on 1'],
  ['4dF', 'Fate / Fudge dice'],
  ['1d8+1d6+2', 'Mixed dice'],
  ['(1d6+2)*2', 'Maths with brackets'],
  ['4d6sa', 'Sort results ascending'],
  ['2d6min2', 'Minimum 2 per die'],
  ['2d6max5', 'Maximum 5 per die'],
];

export const data = new SlashCommandBuilder()
  .setName('roll')
  .setDescription('Roll any dice notation, e.g. 2d6+3, 4d6kh3, 2d20kh1')
  .addStringOption((o) =>
    o.setName('formula').setDescription('Dice notation (pick a format or type your own)').setRequired(true).setAutocomplete(true),
  );

export async function autocomplete(interaction) {
  const typed = interaction.options.getFocused().trim();
  const q = typed.toLowerCase();
  const matches = FORMATS.filter(([f, label]) => !q || f.toLowerCase().includes(q) || label.toLowerCase().includes(q)).map(
    ([f, label]) => ({ name: `${f} — ${label}`, value: f }),
  );
  // Keep whatever they typed as the first choice so it can be submitted as-is.
  const choices = typed && !FORMATS.some(([f]) => f === typed) ? [{ name: typed, value: typed }, ...matches] : matches;
  await interaction.respond(choices.slice(0, 25));
}

export function rollFormula(formula) {
  const r = new DiceRoll(formula);
  return { notation: r.notation, total: r.total, output: r.output };
}

export async function execute(interaction) {
  const formula = interaction.options.getString('formula', true).trim();
  try {
    const r = rollFormula(formula);
    // output is "<notation>: <breakdown> = <total>"; show just the breakdown.
    const breakdown = r.output.slice(r.output.indexOf(': ') + 2, r.output.lastIndexOf(' = '));
    await interaction.reply(`**Roll** \`${r.notation}\`\n${breakdown} » **${r.total}**`);
  } catch (err) {
    await interaction.reply({
      content: `Couldn't roll \`${formula}\`: ${err instanceof Error ? err.message : 'unknown error'}`,
      flags: MessageFlags.Ephemeral,
    });
  }
}
