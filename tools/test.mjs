// The rules of the game, replayed against the built Wasm. Run a build first.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root=fileURLToPath(new URL('..',import.meta.url));
if(!existsSync(root+'dist/shrunk.wasm')){
  console.error('Nothing to test yet. Run npm run build.');process.exit(1);
}
const files=readdirSync(root+'tests/unit').filter(f=>f.endsWith('.test.mjs')).map(f=>'tests/unit/'+f);
const {status}=spawnSync(process.execPath,['--test',...process.argv.slice(2),...files],{cwd:root,stdio:'inherit'});
process.exit(status??1);
