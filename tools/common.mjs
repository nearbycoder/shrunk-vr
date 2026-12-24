import { execFileSync } from 'node:child_process';
import { homedir } from 'node:os';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const toolEnv = () => ({ ...process.env, PATH: [resolve('.work/blood'), '/opt/homebrew/opt/lld/bin', homedir()+'/.blood/bin', process.env.PATH].join(':'), NO_COLOR:'1' });
export function blood(...args) {
  try { execFileSync('blood', args, { env:toolEnv(), stdio: 'inherit' }); }
  catch (error) {
    if (error.code === 'ENOENT') console.error('Run npm run setup first.');
    process.exit(error.status || 1);
  }
}
