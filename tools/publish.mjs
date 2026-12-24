// Builds the site and puts it on GitHub Pages, as one commit on the gh-pages
// branch. Your checkout and its index are left alone.
import { execFileSync } from 'node:child_process';
import { rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { root } from './common.mjs';

const index=resolve(root,'dist/pages.index'), site=resolve(root,'dist/site');
const git=(args,env={})=>execFileSync('git',args,{cwd:root,env:{...process.env,...env},encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim();
const stop=why=>{console.error(why);process.exit(1);};

if(git(['status','--porcelain'])) stop('Commit your changes first, so the live site matches a commit.');
const source=git(['rev-parse','HEAD']);
const upstream=git(['ls-remote','origin','refs/heads/main']).split('\t')[0];
if(source!==upstream) stop('Push main first. The live site should match what is on GitHub.');

execFileSync(process.execPath,['tools/build.mjs'],{cwd:root,stdio:'inherit'});
rmSync(index,{force:true});
const env={GIT_INDEX_FILE:index};
git(['--work-tree',site,'add','--all','--force','.'],env);
const tree=git(['write-tree'],env);
rmSync(index,{force:true});

const live=git(['ls-remote','origin','refs/heads/gh-pages']).split('\t')[0];
if(live){
  git(['fetch','--quiet','origin','gh-pages']);
  if(git(['rev-parse',live+'^{tree}'])===tree){console.log('Already live.');process.exit(0);}
}
const commit=git(['commit-tree',tree,...(live?['-p',live]:[]),'-m','Publish '+source.slice(0,12)]);
git(['push','--quiet','origin',commit+':refs/heads/gh-pages']);
console.log('Published '+source.slice(0,12)+'. GitHub takes a minute or two to serve it.');
