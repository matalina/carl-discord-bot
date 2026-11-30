// Ported from tag-and-tally-prime/packages/shared-ui/src/resolution/runResolution.ts
// (oracle + yes/no only). Keep in step with that file if the rules change.
import { readFileSync } from 'node:fs';

const keywords = JSON.parse(readFileSync(new URL('./keywords.json', import.meta.url), 'utf8')).list;

export const LIKELIHOOD_OPTIONS = [
  { label: 'More Likely', mod: -3 },
  { label: '50/50', mod: 0 },
  { label: 'Less Likely', mod: 3 },
];

const roll = (sides) => Math.floor(Math.random() * sides) + 1;

function randomKeywords(n = 3) {
  const pool = [...keywords];
  const picked = [];
  for (let i = 0; i < n && pool.length; i++) picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return picked;
}

/** Oracle: d20 vs DC 15 (level 5) + likelihood mod. */
export function oracle(likelihoodMod = 0) {
  const dc = 15 + likelihoodMod;
  const r = roll(20);
  let result;
  if (r === 1) result = 'No, and';
  else if (r <= dc - 6) result = 'No, but';
  else if (r <= dc - 1) result = 'Yes, but';
  else if (r <= dc + 4) result = 'Yes';
  else result = 'Yes, and';
  const keywordLine = /and|but/.test(result) ? randomKeywords().join(', ') : '';
  return { dc, roll: r, result, keywordLine };
}

/** Yes/No: 1d6, even = Yes. */
export function yesNo() {
  const r = roll(6);
  return { roll: r, result: r % 2 === 0 ? 'Yes' : 'No' };
}

export function formatOracle(o, question) {
  let text = '**Oracle**';
  if (question) text += `\n${question}`;
  text += `\nDC ${o.dc} → ${o.roll} » ${o.result}`;
  if (o.keywordLine) text += `\n${o.keywordLine}`;
  return text;
}

export function formatYesNo(y, question) {
  let text = '**Yes/No**';
  if (question) text += `\n${question}`;
  return `${text}\nRoll: ${y.roll} (1d6) » ${y.result}`;
}
