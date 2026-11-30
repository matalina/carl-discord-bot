import { makeCheckCommand } from '../dcc/check.js';

export const { data, execute } = makeCheckCommand('evade', 'Evade: 1d20 + buff + dex vs a target', {
  withName: false,
  skillLabel: 'buff',
  statLabel: 'dex',
});
