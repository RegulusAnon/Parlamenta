/* Pure data and visualization engine. Browser globals let index.html run under file://. */
(function(){
'use strict';
const {t,intl}=window.WikiI18n;
const KINDS=['party','federation','coalition','bloc','independentType'];
const GROUP_KINDS=new Set(['federation','coalition','bloc']);
const SIDES=['inherit','government','opposition','independents','other'];
const SIDE_COLORS={government:'#3c6592',opposition:'#b44949',independents:'#808b96',other:'#9475a5'};
let seq=0;
const makeId=()=> 'e'+(++seq)+'-'+Math.random().toString(36).slice(2,8);
const safeText=(text,max=200)=>String(text??'').replace(/[\u0000-\u001f\u007f]/g,' ').slice(0,max);
const safeColor=c=> /^#[0-9a-f]{6}$/i.test(String(c))?String(c).toLowerCase():'#72777d';
const intSeats=v=>Number.isFinite(Number(v))?Math.min(10000000,Math.max(0,Math.trunc(Number(v)))):0;
function defaultData(){
 const e=(name,short,color,seats,kind,parentId=null,side='inherit')=>({id:makeId(),name,short,color,seats,kind,parentId,side});
 const gov=e('Pacto de Aurora','PA','#406b97',0,'bloc',null,'government');
 const coal=e('Coalizão do Horizonte','CH','#527aab',0,'coalition',gov.id);
 const fed=e('Federação Solar','FS','#3c80a9',0,'federation',coal.id);
 const solar=e('União Solar','US','#346b9b',58,'party',fed.id);
 const reform=e('Partido da Reforma','PR','#59a3bd',42,'party',fed.id);
 const green=e('Aliança Verde','AV','#47936a',30,'party',coal.id);
 const opp=e('Frente de Renovação','FR','#b45858',0,'bloc',null,'opposition');
 const civil=e('Frente Civil','FC','#b34b51',55,'party',opp.id);
 const popular=e('Liga Popular','LP','#d17f52',39,'party',opp.id);
 const indie=e('Bancada Livre','BL','#929ca8',16,'independentType',null,'independents');
 return {schemaVersion:1,title:'Assembleia da Federação de Aurora',subtitle:'VIII Legislatura · 2034 — universo fictício',capacity:240,view:'hierarchy',diagram:'bar',boxWidth:22,headerColor:'#a2a9b1',barWidth:100,miniBars:true,entities:[gov,coal,fed,solar,reform,green,opp,civil,popular,indie]};
}
function normalizeData(raw){
 if(!raw || typeof raw!=='object' || !Array.isArray(raw.entities)) throw Error('Invalid document');
 if(raw.entities.length>10000) throw Error('Too many entities');
 const seen=new Set();
 const entities=raw.entities.map(item=>{
  const a=item && typeof item==='object'?item:{};
  let id=safeText(a.id,70);
  if(!id||seen.has(id)){id=makeId();}
  seen.add(id);
  return {id,name:safeText(a.name,180),short:safeText(a.short,35),color:safeColor(a.color),seats:intSeats(a.seats),kind:KINDS.includes(a.kind)?a.kind:'party',parentId:typeof a.parentId==='string'?safeText(a.parentId,70):null,side:SIDES.includes(a.side)?a.side:'inherit'};
 });
 const byId=new Map(entities.map(e=>[e.id,e]));
 for(const item of entities){
  if(!byId.has(item.parentId)||item.parentId===item.id || !GROUP_KINDS.has(byId.get(item.parentId)?.kind)) item.parentId=null;
 }
 // Repair imported loops deterministically. The editor itself prevents cycles.
 for(const e of entities){
  const walked=new Set([e.id]); let p=e.parentId;
  while(p){ if(walked.has(p)){e.parentId=null;break;} walked.add(p);p=byId.get(p)?.parentId||null; }
 }
 return {
  schemaVersion:1,title:safeText(raw.title,180)||'Parliament',subtitle:safeText(raw.subtitle,220),
  capacity:raw.capacity===null||raw.capacity===''||raw.capacity===undefined?null:intSeats(raw.capacity),
  view:['hierarchy','parties','groups','sides'].includes(raw.view)?raw.view:'hierarchy',
  diagram:['bar','hemicycle','both'].includes(raw.diagram)?raw.diagram:'bar',
  boxWidth:Number.isFinite(Number(raw.boxWidth))?Math.min(60,Math.max(18,Number(raw.boxWidth))):22,
  headerColor:safeColor(raw.headerColor||'#a2a9b1'),
  barWidth:Number.isFinite(Number(raw.barWidth))?Math.min(300,Math.max(40,Math.trunc(Number(raw.barWidth)))):100,
  miniBars:raw.miniBars!==false,entities
 };
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,lang)=>new Intl.NumberFormat(intl[lang]||'en-US').format(v);
const pct=(v,den,lang)=>new Intl.NumberFormat(intl[lang]||'en-US',{minimumFractionDigits:1,maximumFractionDigits:1}).format(den?100*v/den:0)+'%';
function compute(data){
 const byId=new Map(data.entities.map(e=>[e.id,e]));
 const children=new Map(data.entities.map(e=>[e.id,[]]));
 const roots=[];
 for(const e of data.entities){if(e.parentId&&children.has(e.parentId))children.get(e.parentId).push(e);else roots.push(e);}
 const totals=new Map(), effectiveSides=new Map(), leaves=[];
 function visit(e,side){
  const effective=e.side!=='inherit'?e.side:side;
  effectiveSides.set(e.id,effective);
  const kids=children.get(e.id)||[];
  let sum;
  if(kids.length){sum=0;for(const c of kids)sum+=visit(c,effective);}else {sum=intSeats(e.seats);leaves.push(e);}
  totals.set(e.id,sum);return sum;
 }
 let allocated=0;for(const root of roots)allocated+=visit(root,'independents');
 const supplied=data.capacity;
 const total=supplied===null?allocated:Math.max(allocated,intSeats(supplied));
 const vacant=Math.max(0,total-allocated);
 const capacityInvalid=supplied!==null&&intSeats(supplied)<allocated;
 return {byId,children,roots,totals,effectiveSides,leaves,allocated,total,vacant,capacityInvalid};
}
function getRows(data,model,lang){
 const {totals,children,roots,leaves,effectiveSides}=model;
 if(data.view==='parties') return leaves.map(e=>({name:e.name,short:e.short,seats:totals.get(e.id),color:e.color,depth:0,id:e.id,group:false,side:effectiveSides.get(e.id)}));
 if(data.view==='groups') return roots.map(e=>({name:e.name,short:e.short,seats:totals.get(e.id),color:e.color,depth:0,id:e.id,group:(children.get(e.id)||[]).length>0,side:effectiveSides.get(e.id)}));
 if(data.view==='sides'){
  const sums={government:0,opposition:0,independents:0,other:0};
  for(const e of leaves)sums[effectiveSides.get(e.id)]+=totals.get(e.id);
  return Object.keys(sums).filter(side=>sums[side]>0).map(side=>({name:t(lang,side),short:'',seats:sums[side],color:SIDE_COLORS[side],depth:0,id:side,group:false,side}));
 }
 const rows=[];
 function walk(e,depth){rows.push({name:e.name,short:e.short,seats:totals.get(e.id),color:e.color,depth,id:e.id,group:(children.get(e.id)||[]).length>0,side:effectiveSides.get(e.id)});for(const c of children.get(e.id)||[])walk(c,depth+1);}
 roots.forEach(e=>walk(e,0));return rows;
}
function getSegments(data,model,lang){
 let viewRows;
 if(data.view==='groups'||data.view==='sides')viewRows=getRows(data,model,lang);
 else viewRows=model.leaves.map(e=>({name:e.name,short:e.short,seats:model.totals.get(e.id),color:e.color,id:e.id}));
 const seg=viewRows.filter(r=>r.seats>0).map(r=>({name:r.name,short:r.short,color:r.color,seats:r.seats,id:r.id}));
 if(model.vacant) seg.push({name:t(lang,'vacant'),short:'',seats:model.vacant,color:'#c8ccd1',id:'vacant'});
 return seg;
}
function hemicycleSVG(segments,total,lang){
 if(!total||total>900)return '';
 const rings=Math.max(4,Math.min(17,Math.round(Math.sqrt(total)/2.25)));
 const inside=61,outside=238;
 const radii=Array.from({length:rings},(_,i)=>inside+(outside-inside)*(i/(rings-1)));
 const weights=radii.map(r=>r);
 const weightsTotal=weights.reduce((a,b)=>a+b,0);
 const exact=weights.map(w=>total*w/weightsTotal);
 const counts=exact.map(Math.floor);
 for(let i=counts.reduce((a,b)=>a+b,0);i<total;i++){
  const best=exact.map((v,j)=>({j,left:v-counts[j]})).sort((a,b)=>b.left-a.left||a.j-b.j)[0].j;
  counts[best]++;
 }
 const loc=[];
 for(let j=0;j<radii.length;j++){
  const count=counts[j];
  for(let i=0;i<count;i++){
   const theta=Math.PI*(i+.5)/count;
   loc.push({theta,r:radii[j],x:280+radii[j]*Math.cos(theta),y:258-radii[j]*Math.sin(theta)});
  }
 }
 loc.sort((a,b)=>b.theta-a.theta||b.r-a.r);
 const radius=Math.max(2,Math.min(5.1,(outside-inside)/(rings-1)*.34,Math.PI*inside/(Math.max(1,total/rings))*.45));
 const colors=[];for(const s of segments){for(let i=0;i<s.seats;i++)colors.push(s);}
 const dots=loc.map((point,i)=>{
  const seg=colors[i]||segments[segments.length-1];
  return `<circle cx="${point.x.toFixed(2)}" cy="${point.y.toFixed(2)}" r="${radius.toFixed(2)}" fill="${seg.color}"><title>${esc(seg.name)} · ${esc(t(lang,'seatSingular'))}</title></circle>`;
 }).join('');
 return `<svg class="wb-hemicycle" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 280" role="img" aria-label="${esc(t(lang,'diagramHemicycle'))}">${dots}<line x1="25" y1="259" x2="535" y2="259" stroke="#c8ccd1" stroke-width="1"/></svg>`;
}
function headerInk(c){const rgb=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722>0.37?'#000000':'#ffffff';}
function previewHTML(data,model,lang){
 const rows=getRows(data,model,lang), segments=getSegments(data,model,lang);
 const header=safeColor(data.headerColor||'#a2a9b1');
 const settings=`--box-width:${Math.min(60,Math.max(18,Number(data.boxWidth)||22))}em;--header-color:${header};--header-ink:${headerInk(header)};--mini-width:${Math.min(300,Math.max(40,Number(data.barWidth)||100))}px`;
 const bar=model.total?`<div class="wb-bar" role="img" aria-label="${esc(t(lang,'diagramBar'))}">${segments.map(s=>`<div class="wb-segment" style="width:${(s.seats/model.total*100).toFixed(7)}%;background:${s.color}" title="${esc(s.name)}: ${fmt(s.seats,lang)} (${pct(s.seats,model.total,lang)})"></div>`).join('')}</div>`:`<p class="wb-no-data">${esc(t(lang,'noData'))}</p>`;
 const showBar=data.diagram!=='hemicycle'||model.total>900;
 const showHemicycle=(data.diagram==='hemicycle'||data.diagram==='both')&&model.total>0&&model.total<=900;
 const svg=showHemicycle?hemicycleSVG(segments,model.total,lang):'';
 let tbl='';
 for(const r of rows){
  const miniature=data.miniBars!==false?`<div class="wb-mini" role="img" aria-label="${esc(t(lang,'diagramBar'))}: ${esc(r.name)}"><span style="width:${model.total?(r.seats/model.total*100).toFixed(7):0}%;background:${r.color}"></span></div>`:'';
  tbl+=`<tr${r.group?' class="wb-group"':''}><td><div class="wb-name" style="padding-inline-start:${Math.min(r.depth,20)*13}px"><span class="wb-swatch" style="background:${r.color}"></span><span>${esc(r.name)}${r.short?` <span class="wb-short">(${esc(r.short)})</span>`:''}${miniature}</span></div></td><td class="wb-num">${fmt(r.seats,lang)}</td><td class="wb-num">${pct(r.seats,model.total,lang)}</td></tr>`;
 }
 if(model.vacant)tbl+=`<tr><td><div class="wb-name"><span class="wb-swatch" style="background:#c8ccd1"></span>${esc(t(lang,'vacant'))}</div></td><td class="wb-num">${fmt(model.vacant,lang)}</td><td class="wb-num">${pct(model.vacant,model.total,lang)}</td></tr>`;
 if(!rows.length&&!model.vacant)tbl=`<tr><td colspan="3" class="wb-empty">${esc(t(lang,'noEntities'))}</td></tr>`;
 const totals=[['allocated',model.allocated],...(model.vacant?[['vacant',model.vacant]]:[]),['total',model.total]];
 return `<article class="wikibox" lang="${esc(lang)}" style="${settings}"><div class="wb-head"><div class="wb-fiction">${esc(t(lang,'fictionBadge'))}</div><div class="wb-title">${esc(data.title||t(lang,'composition'))}</div>${data.subtitle?`<div class="wb-subtitle">${esc(data.subtitle)}</div>`:''}</div><div class="wb-chart"><div class="wb-section-label">${esc(t(lang,'actual'))}</div>${showBar?bar:''}${svg}${model.total>900&&(data.diagram==='hemicycle'||data.diagram==='both')?`<p class="wb-no-data">${esc(t(lang,'tooManyForHemicycle'))}</p>`:''}</div><table class="wb-table"><thead><tr><th>${esc(t(lang,'name'))}</th><th>${esc(t(lang,'seats'))}</th><th>${esc(t(lang,'percent'))}</th></tr></thead><tbody>${tbl}</tbody><tfoot>${totals.map(([name,value])=>`<tr><th>${esc(t(lang,name))}</th><td class="wb-num">${fmt(value,lang)}</td><td class="wb-num">${pct(value,model.total,lang)}</td></tr>`).join('')}</tfoot></table><div class="wb-caption">${esc(t(lang,'previewCaption'))}</div></article>`;
}
window.WikiCore=Object.freeze({makeId,defaultData,normalizeData,safeColor,intSeats,esc,fmt,pct,compute,getRows,getSegments,hemicycleSVG,previewHTML,KINDS,GROUP_KINDS,SIDES,SIDE_COLORS});
})();
