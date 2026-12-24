import * as schema from '../web/schema.js';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
let code = '/// Generated from web/schema.js by tools/schema.mjs.\nnamespace shrunk\n\n';
for (const [group, entries] of Object.entries(schema)) {
  if(typeof entries!=='object') continue;
  const native = ['Control','Out','Layout','Recipe'].includes(group)?'u64':'u32';
  for (const [name,value] of Object.entries(entries)) code += 'const '+group.toUpperCase()+'_'+name.replace(/[A-Z]/g,c=>'_'+c).toUpperCase()+': '+native+' = '+value+'\n';
  code+='\n';
}
code=code.trimEnd()+'\n';
const file=fileURLToPath(new URL('../game/keys.blood',import.meta.url));
if(!existsSync(file)||readFileSync(file,'utf8')!==code) writeFileSync(file,code);
import './state.mjs';
