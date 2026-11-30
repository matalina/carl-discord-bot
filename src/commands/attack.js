import { makeCheckCommand } from '../dcc/check.js';

export const { data, execute } = makeCheckCommand('attack', 'Attack: 1d20 + skill + stat vs a target');
