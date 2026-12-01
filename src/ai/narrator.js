// Turns an /oracle result plus recent chat into a short narrative via the
// local OpenAI-compatible LLM (LM Studio on Ouroboros).

const LLM_BASE_URL = (process.env.LLM_BASE_URL || 'http://localhost:1234/v1').replace(/\/+$/, '');
const LLM_MODEL = process.env.LLM_MODEL || 'google/gemma-4-26b-a4b';
const LLM_TIMEOUT_MS = Number(process.env.LLM_TIMEOUT_MS) || 120_000;
// "none" skips the model's hidden reasoning, which is slow on this box and not needed for 1-3 sentences.
const LLM_REASONING_EFFORT = process.env.LLM_REASONING_EFFORT || 'none';

const ORACLE_LINE = /^DC (\d+) → (\d+) » (.+)$/;

/**
 * Parses a message posted by /oracle (see formatOracle in tag-and-tally/resolution.js):
 *   **Oracle**
 *   <question, optional>
 *   DC 15 → 4 » No, but
 *   <kw1, kw2, kw3, only for "and"/"but" results>
 */
export function parseOracleMessage(content) {
  const lines = (content ?? '').split('\n');
  if (lines[0]?.trim() !== '**Oracle**') return null;
  const idx = lines.findIndex((l) => ORACLE_LINE.test(l.trim()));
  if (idx === -1) return null;
  const [, dc, roll, answer] = lines[idx].trim().match(ORACLE_LINE);
  const question = lines.slice(1, idx).join(' ').trim();
  const keywords = (lines[idx + 1] ?? '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);
  return { question, rollLine: `DC ${dc} → ${roll}`, answer: answer.trim(), keywords };
}

export const POV_OPTIONS = ['first', 'second', 'third'];

const POV_RULES = {
  first:
    'Write in present tense and first person ("I", "we"), from the viewpoint of the character the question is about. Identify that character from any name in the question (or, failing that, the chat).',
  second:
    'Write in present tense and second person ("you"), addressing the character the question is about. Use any names from the question for other characters.',
  third:
    'Write in present tense and third person. Refer to characters by the names used in the question (and the chat), not "you". Use only pronouns the chat has established for a character; otherwise use their name or "they".',
};

export function buildPrompt({ chat, question, rollLine, answer, keywords, pov = 'third' }) {
  const keywordText = keywords.length ? keywords.join(', ') : '(none)';
  const povRule = POV_RULES[pov] ?? POV_RULES.third;
  return `You are the narrator for a tabletop roleplaying game played in a Discord channel. The players ask yes/no questions of an Oracle, which gives an answer and three keywords. Write a short narrative passage that tells what happens.

## Recent chat (for context only)
${chat || '(no recent chat)'}

## Oracle result
Question: ${question || '(no question was written; infer it from the recent chat)'}
Roll: ${rollLine}
Answer: ${answer}
Keywords: ${keywordText}

## How to read the answer
- **Yes**: Things happen exactly as expected. Keywords are optional flavor only.
- **Yes, and**: It happens, and the keywords make the result even better than hoped (an extra benefit, an advantage, a lucky detail).
- **Yes, but**: It happens, but the keywords bring a complication (a cost, a new problem, an unwelcome detail).
- **No**: It doesn't happen. Keywords are optional flavor only.
- **No, and**: It doesn't happen, and the keywords make the situation worse (a new threat, a loss, an escalation).
- **No, but**: It doesn't happen, but the keywords give something useful that moves the story forward (a lead, an opportunity, a silver lining).

## Rules
1. Answer the question first. The reader should know right away whether the answer was yes or no.
2. Use all three keywords for the "and" and "but" results. They can be literal, metaphorical, or loose ("Nobility" could be a noble, a crest, a proud bearing, or an inherited title). Pick whatever fits the scene best.
3. Stay consistent with the chat: the same characters, setting, tone, and established facts. Don't contradict anything the players have already said.
4. Never decide what the player characters think, say, or do. Describe the world and leave the reaction to the players.
5. Keep it to 1–3 sentences. ${povRule}
6. Output only the narrative: no headings, no restating the roll, no explanation of how you used the keywords.`;
}

export async function narrate(prompt) {
  const res = await fetch(`${LLM_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.8,
      max_tokens: 2000,
      reasoning_effort: LLM_REASONING_EFFORT,
    }),
  });
  if (!res.ok) throw new Error(`LLM ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  const text = (json.choices?.[0]?.message?.content ?? '')
    .replace(/<think>[\s\S]*?<\/think>/g, '')
    .trim();
  if (!text) throw new Error('LLM returned an empty response');
  return text;
}
