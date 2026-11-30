// Dungeon Crawler Carl checks: 1d20 (+ adv/dis) + skill + stat vs a target number,
// read against the Degrees of Success & Failure table
// (Dropbox: Notebook/Writing/Dungeon Crawler Carl/_notes/Degrees of Success.md).
import { SlashCommandBuilder } from 'discord.js';

const TIERS = {
  crit: 'Natural 20 (Critical Hit)',
  amazing: 'Amazing Success',
  success: 'Standard Success',
  near: 'Near Miss',
  fail: 'Standard Fail',
  major: 'Major Fail',
  critFail: 'Natural 1 (Critical Fail)',
};

const OUTCOMES = {
  attack: {
    crit: 'Double your base damage dice, then add your stat modifier and other bonuses',
    amazing: 'Extra damage equal to F',
    success: 'It works, no bonus',
    near: 'GM calls a near miss, inviting other players to use an Intervene Action',
    fail: 'You miss',
    major: 'Bad miss: drop an item, have to reload, or take the Take Down debuff',
    critFail: 'Terrible miss: hit an ally, break your weapon, or take the Stunned debuff',
  },
  evade: {
    crit: 'Advantage on your next Attack Action against that foe',
    amazing: 'Advantage on your next Attack Action against that foe',
    success: 'It works, no bonus',
    // No Near Miss for Evade: missing by 1–2 is a Standard Fail.
    fail: "You're hit",
    major: "You're hit and take extra damage equal to F; gain a Minor Injury after combat",
    critFail: 'You take double damage; gain a Major Injury after combat',
  },
  task: {
    crit: 'Best possible outcome',
    amazing:
      'Done fast, quietly, cleanly or without a trace; finishing a long task early buys extra time before the level collapses',
    success: 'It works, no bonus',
    near: 'Fail, or succeed with a complication',
    fail: 'Fail, or succeed with a consequence',
    major: 'Fail and lose time or materials, or wreck your tools',
    critFail: 'Worst possible outcome',
  },
};

const d20 = () => Math.floor(Math.random() * 20) + 1;
const signed = (n) => (n < 0 ? `- ${-n}` : `+ ${n}`);

/** Which row of the table a roll lands on. Naturals on the kept die win over the margin. */
export function tierFor(kind, natural, margin) {
  if (natural === 20) return 'crit';
  if (natural === 1) return 'critFail';
  if (margin >= 10) return 'amazing';
  if (margin >= 0) return 'success';
  if (margin >= -2) return OUTCOMES[kind].near ? 'near' : 'fail';
  if (margin >= -9) return 'fail';
  return 'major';
}

export function rollCheck({ kind, target, skill = 0, stat = 0, mode = null }) {
  const dice = mode ? [d20(), d20()] : [d20()];
  const kept = mode === 'a' ? Math.max(...dice) : mode === 'd' ? Math.min(...dice) : dice[0];
  const total = kept + skill + stat;
  const margin = total - target;
  const tier = tierFor(kind, kept, margin);
  return { kind, dice, kept, skill, stat, mode, target, total, margin, tier };
}

export function formatCheck(c, { name = '', skillLabel = 'skill', statLabel = 'stat' } = {}) {
  const label = c.kind[0].toUpperCase() + c.kind.slice(1);
  let text = name ? `**${label}: ${name}**` : `**${label}**`;
  if (c.mode) text += c.mode === 'a' ? ' (Advantage)' : ' (Disadvantage)';

  let math = c.mode ? `[${c.dice.join(', ')}] ${c.mode === 'a' ? 'kh' : 'kl'} ${c.kept} (2d20)` : `${c.kept} (1d20)`;
  if (c.skill) math += ` ${signed(c.skill)} ${skillLabel}`;
  if (c.stat) math += ` ${signed(c.stat)} ${statLabel}`;
  text += `\n${math} = **${c.total}** vs ${c.target}`;

  const by =
    c.tier === 'crit' || c.tier === 'critFail' ? '' : c.margin >= 0 ? ` (beat by ${c.margin})` : ` (missed by ${-c.margin})`;
  return `${text}\n**${TIERS[c.tier]}**${by} » ${OUTCOMES[c.kind][c.tier]}`;
}

/**
 * Builds the /task, /attack or /evade slash command.
 * skillLabel / statLabel rename the two bonus options (evade uses buff / dex).
 */
export function makeCheckCommand(
  kind,
  description,
  { withName = true, skillLabel = 'skill', statLabel = 'stat' } = {},
) {
  const data = new SlashCommandBuilder()
    .setName(kind)
    .setDescription(description)
    .addIntegerOption((o) => o.setName('target').setDescription('Target number to beat').setRequired(true));
  if (withName) data.addStringOption((o) => o.setName('name').setDescription('Skill name, e.g. Lockpicking'));
  data
    .addIntegerOption((o) => o.setName(skillLabel).setDescription(`${skillLabel[0].toUpperCase()}${skillLabel.slice(1)} bonus (default 0)`))
    .addIntegerOption((o) => o.setName(statLabel).setDescription(`${statLabel[0].toUpperCase()}${statLabel.slice(1)} bonus (default 0)`))
    .addStringOption((o) =>
      o
        .setName('ad')
        .setDescription('Advantage (2d20 keep highest) or disadvantage (2d20 keep lowest)')
        .addChoices({ name: 'Advantage', value: 'a' }, { name: 'Disadvantage', value: 'd' }),
    );

  async function execute(interaction) {
    const opt = interaction.options;
    const c = rollCheck({
      kind,
      target: opt.getInteger('target', true),
      skill: opt.getInteger(skillLabel) ?? 0,
      stat: opt.getInteger(statLabel) ?? 0,
      mode: opt.getString('ad'),
    });
    const name = withName ? (opt.getString('name')?.trim() ?? '') : '';
    await interaction.reply(formatCheck(c, { name, skillLabel, statLabel }));
  }

  return { data, execute };
}
