import { makeCheckCommand } from '../dcc/check.js';

export const { data, execute } = makeCheckCommand('task', 'Non-combat check: 1d20 + skill + stat vs a target');
