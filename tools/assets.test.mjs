import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {search} from './assets.mjs';
test('asset selection respects file budgets and geometry constraints',()=>{
 const results=search('fox',{genre:'casual',type:'model','max-triangles':20000,'max-kb':250});
 assert.equal(results[0].id,'casual-models/fox');
 assert.ok(results.every(r=>r.bytes<=250000&&r.triangles<=20000));
 const plain=search('fox',{type:'model','no-draco':true});
 assert.ok(plain.length>0&&plain.every(r=>!r.extensions.includes('KHR_draco_mesh_compression')));
 assert.equal(search('fox',{type:'sound'}).length,0);
});
test('sprite, audio and background search uses technical metadata',()=>{
 assert.ok(search('stag',{type:'sprite',transparent:true}).some(x=>x.id==='fantasy-sprites/frost-stag'));
 assert.ok(search('',{genre:'sci-fi',type:'background','min-width':3840}).length>1);
 const sounds=search('',{type:'sound','max-seconds':1});
 assert.ok(sounds.length>0&&sounds.every(r=>r.seconds<=1));
});
test('published assets are present in the local and web indexes',async()=>{
 const read=async name=>JSON.parse(await readFile(new URL('../assets/'+name,import.meta.url),'utf8'));
 const [index,catalog]=await Promise.all([read('index.json'),read('catalog.json')]);
 assert.equal(index.count,catalog.assets.length);
 assert.deepEqual(index.collections,catalog.collections);
 for(const pack of index.collections){
   const assets=catalog.assets.filter(r=>r.id.startsWith(pack.id+'/'));
   assert.equal(assets.length,pack.count);
   const guide=await readFile(new URL('../assets/packs/'+pack.id+'.md',import.meta.url),'utf8');
   for(const a of assets){
    assert.ok(guide.includes(a.url));
    assert.ok(a.url.startsWith('https://antgames.ai/assets/files/'+a.id+'.'));
    assert.match(a.sha256,/^[a-f0-9]{64}$/);
    assert.equal(a.license,index.licenses[a.licenseId].url);
    assert.equal(a.licenseId,'antgames');
   }
 }
});
