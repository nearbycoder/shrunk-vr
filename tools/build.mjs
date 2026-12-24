import { cpSync, mkdirSync, renameSync, statSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { blood } from './common.mjs';
import './schema.mjs';

mkdirSync('dist',{recursive:true});
if(!process.argv.includes('--web')) {
  blood('build', 'game', '--target','wasm32-unknown-unknown', '--emit','cdylib', ...(process.argv.includes('--debug') ? ['--symbols'] : []), '-o','dist/fresh.wasm');
  renameSync('dist/fresh.wasm','dist/shrunk.wasm');
}
const size = statSync('dist/shrunk.wasm').size;
const site = 'dist/site';
rmSync(site, {recursive:true,force:true});
cpSync('web', site, { recursive:true, filter:p=>!p.endsWith('.DS_Store') });
cpSync('dist/shrunk.wasm',site+'/shrunk.wasm');
cpSync('vendor/blood-xr/host',site+'/bxr', {recursive:true,filter:p=>!p.endsWith('.test.mjs')});
cpSync('vendor/blood-xr/assets/font',site+'/assets/font',{recursive:true});
cpSync('LICENSE',site+'/LICENSE.txt');
cpSync('vendor/blood-xr/LICENSE',site+'/bxr/LICENSE.txt');
writeFileSync(site+'/.nojekyll','');
const assets = readdirSync(site, {recursive:true}).filter(p=>statSync(site+'/'+p).isFile()).sort();
const hash = createHash('sha256');
for(const path of assets) hash.update(path).update(readFileSync(site+'/'+path));
const version = hash.digest('hex').slice(0,16);
if (assets.includes('sw.js')) writeFileSync(site+'/sw.js',readFileSync('web/sw.js','utf8').replace('__VERSION__', version).replace('/*__FILES__*/',JSON.stringify(assets.filter(p=>p!=='sw.js'))));
console.log('Shrunk '+version+'  •  '+Math.round(size/1024)+' KiB Wasm  •  '+assets.length+' files');
