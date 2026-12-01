import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=process.cwd();
const ids=["kanto","johto","hoenn","sinnoh","unova","kalos","alola","galar","paldea"];
const helperSource=fs.readFileSync(path.join(root,'assets/js/security-helpers.js'),'utf8');
function loadHelpers(){const sandbox={window:{pwned:false}};vm.runInNewContext(helperSource,sandbox);return {helpers:sandbox.window.PPL,sandbox}}

test('save validation accepts current league shape and rejects injected or duplicate club IDs',()=>{
  const {helpers}=loadHelpers();
  const valid={schemaVersion:18,clubs:ids.map(id=>({id,players:[]})),completed:[]};
  assert.equal(helpers.isValidSaveShape(valid),true);
  const injected=structuredClone(valid);injected.clubs[0].id="');window.pwned=true;//";
  assert.equal(helpers.isValidSaveShape(injected),false);
  const duplicate=structuredClone(valid);duplicate.clubs[0].id=duplicate.clubs[1].id;
  assert.equal(helpers.isValidSaveShape(duplicate),false);
});

test('inline-handler string arguments round-trip without executing markup or code',()=>{
  const {helpers}=loadHelpers();
  const samples=["');window.pwned=true;//",'a"&quot;><script>window.pwned=true</script>','line\nbreak\u2028unicode','\\backslash'];
  for(const value of samples){
    const attributeValue=helpers.jsStringArg(value);
    const jsLiteral=attributeValue.replaceAll('&quot;','"');
    const sandbox={window:{pwned:false}};
    assert.equal(vm.runInNewContext('('+jsLiteral+')',sandbox),value);
    assert.equal(sandbox.window.pwned,false);
  }
});

test('every dynamic inline handler uses the safe string encoder',()=>{
  const source=fs.readFileSync(path.join(root,'assets/js/app.js'),'utf8');
  const handlers=[...source.matchAll(/onclick="([^"]*)"/g)].map(m=>m[1]).filter(s=>s.includes('$'+'{'));
  assert.ok(handlers.length>0);
  for(const handler of handlers)assert.match(handler,/window\.PPL\.jsStringArg\(/);
});

test('HTML loads separated local assets and contains no inline scripts',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  /* 캐시 무효화용 ?v= 쿼리는 허용하되, 경로는 로컬 상대 경로여야 한다. */
  assert.match(html,/<link rel="stylesheet" href="\.\/assets\/css\/app\.css(?:\?v=[\d.]+)?">/);
  const scripts=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.ok(scripts.length>=6);
  for(const [,attrs,body] of scripts){assert.match(attrs,/\bsrc="\.\//);assert.equal(body.trim(),'');}
  assert.doesNotMatch(html,/data:image\/webp;base64,/);
});

test('all extracted sprite files are valid WebP assets',()=>{
  const dir=path.join(root,'assets/sprites');
  const names=fs.readdirSync(dir).filter(n=>n.endsWith('.webp'));
  assert.ok(names.length>=1000);
  for(const name of names){
    assert.match(name,/^\d+\.webp$/);
    const b=fs.readFileSync(path.join(dir,name));
    assert.equal(b.toString('ascii',0,4),'RIFF');
    assert.equal(b.toString('ascii',8,12),'WEBP');
  }
});
