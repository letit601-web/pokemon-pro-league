import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.cwd();
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scriptPaths=[...html.matchAll(/<script\s+src="\.\/([^"]+)"\s*>\s*<\/script>/gi)].map(m=>m[1]);
if(scriptPaths.length<6)throw new Error('Expected modular app scripts to be referenced from index.html');
for(const rel of scriptPaths){
  const file=path.join(root,rel.split('?')[0]);
  if(!fs.existsSync(file))throw new Error('Missing script asset: '+rel);
  const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'});
  if(result.status!==0)throw new Error('Syntax check failed for '+rel+':\n'+(result.stderr||result.stdout));
}
for(const rel of ['assets/css/app.css','assets/icons/apple-touch-icon.png'])if(!fs.existsSync(path.join(root,rel)))throw new Error('Missing asset: '+rel);
console.log('Syntax checked '+scriptPaths.length+' browser scripts and confirmed local style/icon assets.');
const tests=spawnSync(process.execPath,['--test'],{stdio:'inherit'});
if(tests.status!==0)process.exit(tests.status??1);
