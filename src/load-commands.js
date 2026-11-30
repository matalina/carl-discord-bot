import { readdir } from 'node:fs/promises';

const dir = new URL('./commands/', import.meta.url);

export async function loadCommands() {
  const commands = new Map();
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.js')) continue;
    const mod = await import(new URL(file, dir));
    if (!mod.data || !mod.execute) {
      console.warn(`[commands] ${file} is missing data or execute, skipped`);
      continue;
    }
    commands.set(mod.data.name, mod);
  }
  return commands;
}
