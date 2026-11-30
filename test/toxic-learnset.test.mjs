import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const source=fs.readFileSync(path.join(process.cwd(),'assets/js/app.js'),'utf8');

test('Poison-type Toxic compatibility survives broad learnset thinning, including Alolan Muk aliasing',()=>{
  assert.match(source,/if\(ty\.some\(t=>TOXIC_TM_TYPES\.has\(t\)\)&&!L\.tm\.includes\("맹독"\)\)L\.tm\.push\("맹독"\)/);
  assert.match(source,/if\(ty\.includes\("독"\)&&!L\.lv\.some\(x=>x\[0\]==="맹독"\)\)L\.lv\.push\(\["맹독",30\]\)/);
  assert.match(source,/O\.lv\.has\(n\)\|\|O\.tm\.has\(n\)\|\|sg\.includes\(n\)\|\|\(\+o\.id===748&&n==="맹독"\)\|\|\(n==="맹독"&&\(o\.type\|\|\[\]\)\.includes\("독"\)\)/);
  assert.match(source,/11015:88,11016:89/);
});
