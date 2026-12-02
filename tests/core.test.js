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
check('Hemicycle produces exactly one dot for each seat, with a visible center total',()=>{
 const d=C.defaultData();d.diagram='hemicycle';let m=C.compute(d);
 let svg=C.hemicycleSVG(C.getSegments(d,m,'en'),m.total,'en',d);
 assert.equal((svg.match(/<circle /g)||[]).length,240);
 assert.ok(svg.includes('wb-center-count'));
 assert.ok(C.previewHTML(d,m,'en').includes('wb-structure'));
 assert.ok(C.previewHTML(d,m,'en').includes('wb-seat-legend'));
 d.hemiShowTotal=false;assert.ok(!C.hemicycleSVG(C.getSegments(d,m,'en'),m.total,'en',d).includes('wb-center-count'));
 d.hemiRows=12;assert.equal(C.hemicycleLayout(m.total,12).rows,12);
});
check('Fictional Congress of Lyria: 81 + 513 = 594 individual seat dots',()=>{
 const d=C.sample594Data(),m=C.compute(d),segs=C.getSegments(d,m,'en');
 assert.equal(m.allocated,594);assert.equal(m.total,594);
 assert.deepEqual(Array.from(m.roots,r=>m.totals.get(r.id)),[81,513]);
 assert.equal(segs.reduce((a,x)=>a+x.seats,0),594);
 const svg=C.hemicycleSVG(segs,m.total,'pt',d);
 assert.equal((svg.match(/<circle /g)||[]).length,594);
 const groups=[...svg.matchAll(/data-seats="(\d+)"/g)].map(v=>+v[1]);
 assert.equal(groups.reduce((a,b)=>a+b,0),594);
 assert.equal(groups.length,11);
 assert.ok(svg.includes('data-rows="13"'));
 assert.ok(C.previewHTML(d,m,'pt').includes('81 Senado de Lyria'));
 assert.ok(C.previewHTML(d,m,'pt').includes('513 Câmara Federal de Lyria'));
});
check('Imported old v2 JSON receives safe hemicycle defaults',()=>{
 const old=JSON.parse(fs.readFileSync(path.join(root,'examples','nereida.json')));
 const d=C.normalizeData(old);
 assert.equal(d.hemiRows,0);
 assert.equal(d.hemiSort,'input');
 assert.equal(d.hemiShowLegend,true);
 const newer=C.normalizeData(JSON.parse(fs.readFileSync(path.join(root,'examples','lyria-594.json'))));
 assert.equal(C.compute(newer).total,594);
 assert.equal(newer.hemiRows,13);
});
check('Supports single seats, vacancies, 901-seat and 2000-seat assemblies',()=>{
 for(const total of [1,2,81,594,901,2000]){
  const segs=[{name:'Test',short:'T',color:'#123456',seats:total}];
  const svg=C.hemicycleSVG(segs,total,'en');
  assert.equal((svg.match(/<circle /g)||[]).length,total,'Count '+total);
  const layout=C.hemicycleLayout(total);
  assert.equal(layout.points.length,total);
  assert.ok(layout.radius>0);
 }
 const d=C.defaultData();d.capacity=300;
 const m=C.compute(d);d.diagram='hemicycle';
 const svg=C.hemicycleSVG(C.getSegments(d,m,'en'),m.total,'en',d);
 assert.equal((svg.match(/<circle /g)||[]).length,300);
 assert.ok(svg.includes('data-seats="60"'));
});
check('Large diagram guard is explicit, and mode falls back to the bar',()=>{
 const max=C.MAX_HEMICYCLE_SEATS;
 assert.equal(max,20000);
 assert.equal(C.hemicycleLayout(max+1),null);
 assert.equal(C.hemicycleSVG([{name:'Test',color:'#aa0000',seats:max+1}],max+1,'en'),'');
 const d=C.defaultData();d.capacity=max+1;d.diagram='hemicycle';
 const html=C.previewHTML(d,C.compute(d),'en');
 assert.ok(html.includes('wb-bar'));
 assert.ok(html.includes('20,000'));
});
console.log(`\n${tests} tests passed.`);
