/* Optional offline tests: node tests/core.test.js (no dependencies). */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const styleTag={textContent:'',id:''};
const sandbox={window:{},Math,Intl,Number,String,Set,Map,Object,Array,RegExp,Error,document:{createElement:()=>styleTag,head:{appendChild:()=>{}}}};
sandbox.window.document=sandbox.document;
vm.createContext(sandbox);
for(const filename of ['i18n.js','core.js','export.js'])vm.runInContext(fs.readFileSync(path.join(root,'assets',filename),'utf8'),sandbox,{filename});
const {WikiI18n:I,WikiCore:C,WikiExport:E}=sandbox.window;
let tests=0;
function check(message,test){test();tests++;console.log('✓',message);}
check('Five complete translation catalogs and all cross-language keys',()=>{
 const langs=['pt','en','ru','fr','es'];assert.deepEqual(Object.keys(I.messages).sort(),langs.sort());
 const master=Object.keys(I.messages.en).sort();
 for(const lang of langs){assert.deepEqual(Object.keys(I.messages[lang]).sort(),master);for(const k of master)assert.ok(I.messages[lang][k].trim(),lang+':'+k);}
});
check('Default example: 240 total, 130 government, 94 opposition, 16 independent',()=>{
 const data=C.defaultData(),model=C.compute(data);
 assert.equal(model.total,240);assert.equal(model.allocated,240);assert.equal(model.vacant,0);
 data.view='sides';
 const rows=C.getRows(data,model,'en');
 assert.deepEqual(rows.map(r=>r.seats),[130,94,16]);
 assert.ok(C.getRows({...data,view:'hierarchy'},model,'pt').length>model.leaves.length);
});
check('Hierarchies count leaves without double counting ancestors',()=>{
 const d=C.defaultData();d.entities[0].seats=999;
 const m=C.compute(d);assert.equal(m.allocated,240);assert.equal(m.totals.get(d.entities[0].id),130);
 d.capacity=270;const v=C.compute(d);assert.equal(v.vacant,30);assert.equal(C.getSegments(d,v,'en').at(-1).seats,30);
});
check('Capacity warning is generated but never hides seats',()=>{
 const d=C.defaultData();d.capacity=3;const m=C.compute(d);
 assert.equal(m.capacityInvalid,true);assert.equal(m.total,240);assert.equal(m.allocated,240);
});
check('Imported cycles, dangerous HTML, invalid colors and unknown kinds are repaired',()=>{
 const d=C.normalizeData({title:'<script>alert(1)</script>',entities:[{id:'a',name:'<img src=x>',parentId:'b',kind:'coalition',seats:0,color:'red'},{id:'b',name:'test',parentId:'a',kind:'coalition',seats:3,color:'#ff0000'}]});
 assert.equal(d.entities[0].color,'#72777d');assert.ok(d.entities.some(e=>e.parentId===null));
 assert.equal(C.compute(d).allocated,3);
 assert.ok(!C.previewHTML(d,C.compute(d),'ru').includes('<script>'));
 assert.ok(C.previewHTML(d,C.compute(d),'en').includes('&lt;script&gt;'));
});
check('All display modes keep valid percentages and individual seats',()=>{
 const d=C.defaultData();for(const view of ['hierarchy','parties','groups','sides']){
  d.view=view;const m=C.compute(d),html=C.previewHTML(d,m,'fr');
  assert.ok(html.includes('Composition'));assert.ok(html.includes('100,0%'));
  assert.ok(C.getSegments(d,m,'en').reduce((sum,s)=>sum+s.seats,0)===240);
 }
});
check('Fictional Nereida fixture loads and groups correctly',()=>{
 const json=JSON.parse(fs.readFileSync(path.join(root,'examples','nereida.json')));
 const d=C.normalizeData(json),m=C.compute(d);
 assert.equal(m.allocated,180);assert.equal(m.vacant,20);assert.equal(m.total,200);
 assert.equal(m.totals.get('g'),94);
});
check('Portable HTML includes embedded styles and escaped content',()=>{
 const d=C.defaultData(),m=C.compute(d);const html=E.portableHTML(d,m,'es');
 assert.ok(html.startsWith('<!doctype html>'));
 assert.ok(html.includes('lang="es"'));assert.ok(html.includes('.wikibox{'));assert.ok(html.includes('Gobierno')===false); // hierarchy labels do not change names
 assert.ok(html.includes('Escaños'));
});
check('Wikitext produces wiki syntax without scripts',()=>{
 const d=C.defaultData();d.title='Parlamento | Test';
 const wiki=E.wikitext(d,C.compute(d),'pt');
 assert.ok(wiki.startsWith('{| class="wikitable"'));
 assert.ok(wiki.includes('Parlamento &#124; Test'));
 assert.ok(wiki.includes('|}'));
});
check('Hemicycle outputs one dot per seat',()=>{
 const d=C.defaultData();d.diagram='hemicycle';let m=C.compute(d);
 let svg=C.hemicycleSVG(C.getSegments(d,m,'en'),m.total,'en');
 assert.equal((svg.match(/<circle /g)||[]).length,240);
 assert.ok(C.previewHTML(d,m,'en').includes('wb-hemicycle'));
 d.capacity=901;m=C.compute(d);
 assert.equal(C.hemicycleSVG(C.getSegments(d,m,'en'),m.total,'en'),'');
 assert.ok(C.previewHTML(d,m,'en').includes('wb-bar'));
});
console.log(`\n${tests} tests passed.`);
