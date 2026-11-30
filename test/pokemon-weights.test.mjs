import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const root=process.cwd();
const source=fs.readFileSync(path.join(root,'assets/js/pokemon-weights.js'),'utf8');
function loadWeights(){const sandbox={};vm.runInNewContext(source,sandbox);return sandbox;}

test('Pokédex weight data covers the roster and known regional formes',()=>{
  const data=loadWeights();
  const weights=data.PPL_POKEMON_WEIGHT_KG;
  assert.ok(Object.keys(weights).length>=1075);
  assert.equal(weights[4],8.5); // Charmander
  assert.equal(weights[143],460); // Snorlax
  assert.equal(weights[11017],415.6); // Alolan Exeggutor
  assert.equal(weights[11021],7.5); // Galarian Meowth
  assert.equal(weights[11067],18); // White-Striped Basculin
  assert.equal(weights[11109],223); // Clodsire
});

test('battle-form weight overrides cover modeled forms with different official weights',()=>{
  const forms=loadWeights().PPL_POKEMON_FORM_WEIGHT_KG;
  assert.equal(forms[487].origin,650); // Giratina-Origin
  assert.equal(forms[492].sky,5.2); // Shaymin-Sky
  assert.equal(forms[720].unbound,490); // Hoopa-Unbound
});

test('PPX weight query prefers official species and current battle-form data over the estimate',()=>{
  const sandbox={console,Math};
  vm.createContext(sandbox);
  vm.runInContext(source,sandbox);
  vm.runInContext(fs.readFileSync(path.join(root,'assets/js/ppx.js'),'utf8'),sandbox);
  const query=expr=>vm.runInContext(`PPX.Q.weightKg(${expr})`,sandbox);
  assert.equal(query('{dex:4,baseStats:{hp:1}}'),8.5);
  assert.equal(query('{dex:487,giratinaForm:"origin"}'),650);
  assert.equal(query('{dex:492,shayminForm:"sky"}'),5.2);
  assert.equal(query('{dex:999999,baseStats:{hp:50,def:50,spd:50}}'),25);
});
