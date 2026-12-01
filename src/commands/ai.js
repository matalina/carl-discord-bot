import { SlashCommandBuilder, MessageFlags } from 'discord.js';
import { parseOracleMessage, buildPrompt, narrate, POV_OPTIONS } from '../ai/narrator.js';

const HISTORY = 10;

export const data = new SlashCommandBuilder()
  .setName('ai')
  .setDescription('Narrate the latest /oracle result using the last 10 messages as context')
  .addStringOption((o) =>
    o
      .setName('pov')
      .setDescription('Point of view (default third person)')
      .addChoices(...POV_OPTIONS.map((p) => ({ name: `${p} person`, value: p }))),
  );

const authorName = (m) => m.member?.displayName ?? m.author.globalName ?? m.author.username;

export async function execute(interaction) {
  const channel = interaction.channel ?? (await interaction.client.channels.fetch(interaction.channelId));
  if (!channel?.messages) {
    await interaction.reply({ content: "I can't read messages in this channel.", flags: MessageFlags.Ephemeral });
    return;
  }

  // Newest first from Discord; flip to chronological.
  const messages = [...(await channel.messages.fetch({ limit: HISTORY })).values()].reverse();

  // Most recent /oracle result posted by this bot.
  let oracleMsg = null;
  let oracle = null;
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].author.id !== interaction.client.user.id) continue;
    const parsed = parseOracleMessage(messages[i].content);
    if (parsed) {
      oracleMsg = messages[i];
      oracle = parsed;
      break;
    }
  }
  if (!oracle) {
    await interaction.reply({
      content: `No /oracle result in the last ${HISTORY} messages. Roll /oracle first, then /ai.`,
      flags: MessageFlags.Ephemeral,
    });
    return;
  }

  await interaction.deferReply();

  const chat = messages
    .filter((m) => m.id !== oracleMsg.id && m.content?.trim())
    .map((m) => `${authorName(m)}: ${m.content.trim()}`)
    .join('\n');

  let text;
  try {
    const pov = interaction.options.getString('pov') ?? 'third';
    text = await narrate(buildPrompt({ chat, ...oracle, pov }));
  } catch (err) {
    console.error('[ai] LLM request failed', err);
    await interaction.editReply("The narrator couldn't be reached (local LLM error). Try again in a moment.");
    return;
  }
  await interaction.editReply(text.length > 2000 ? `${text.slice(0, 1997)}...` : text);
}
