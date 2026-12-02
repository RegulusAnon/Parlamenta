/* Accessible vanilla JS editor: no dependencies, bundler, backend, or runtime APIs. */
(function(){
'use strict';
const C=window.WikiCore,E=window.WikiExport,I=window.WikiI18n;
const $=id=>document.getElementById(id);
const storageKey='parlamenta:fictional-wikibox:v1',langKey='parlamenta:lang:v1';
const readStorage=key=>{try{return localStorage.getItem(key);}catch{return null;}};
const setStorage=(key,value)=>{try{localStorage.setItem(key,value);return true;}catch{return false;}};
let lang=I.languages.includes(readStorage(langKey))?readStorage(langKey):'pt';
let data;
try{const raw=readStorage(storageKey);data=raw?C.normalizeData(JSON.parse(raw)):C.defaultData();}
catch{data=C.defaultData();}
const collapsed=new Set();
let toastTimer;
const t=(key,vars)=>I.t(lang,key,vars);
function notify(message){
 const toast=$('toast');toast.textContent=message;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),3600);
}
function persist(){if(!setStorage(storageKey,JSON.stringify(data)))notify(t('storageWarning'));}
const text=s=>C.esc(s);
function opts(options,current){return options.map(([val,label])=>`<option value="${text(val)}"${val===current?' selected':''}>${text(label)}</option>`).join('');}
function staticTranslation(){
 document.title=t('appHeading')+' — Parlamenta';
 document.documentElement.lang={pt:'pt-BR',en:'en',ru:'ru',fr:'fr',es:'es'}[lang];
 $('language').value=lang;
 document.querySelectorAll('[data-i18n]').forEach(el=>el.textContent=t(el.dataset.i18n));
 document.querySelectorAll('[data-i18n-title]').forEach(el=>el.title=t(el.dataset.i18nTitle));
 document.querySelectorAll('[data-i18n-aria]').forEach(el=>el.setAttribute('aria-label',t(el.dataset.i18nAria)));
 document.querySelectorAll('[data-i18n-placeholder]').forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
}
function bindGeneral(){
 $('legislature-title').value=data.title;
 $('subtitle').value=data.subtitle;
 $('capacity').value=data.capacity===null?'':String(data.capacity);
 $('view').value=data.view;$('diagram').value=data.diagram;
}
function descendants(nodeId){
 const ids=new Set();let changed=true;
 while(changed){changed=false;for(const e of data.entities){if(e.parentId&&(e.parentId===nodeId||ids.has(e.parentId))&&!ids.has(e.id)){ids.add(e.id);changed=true;}}}
 return ids;
}
function parentOptions(item){
 const forbidden=descendants(item.id);forbidden.add(item.id);
 return [[ '', t('root') ],...data.entities.filter(e=>C.GROUP_KINDS.has(e.kind)&&!forbidden.has(e.id)).map(e=>[e.id,`${e.short?e.short+' · ':''}${e.name||t('newGroup')}`])];
}
function buildCard(item,model,depth){
 const children=model.children.get(item.id)||[];
 const count=children.length,hasChildren=count>0;
 const seats=hasChildren?model.totals.get(item.id):item.seats;
 const invalid=/^#[0-9a-f]{6}$/i.test(item.color)?item.color:'#72777d';
 const kindOpts=C.KINDS.map(k=>[k,t(k)]);
 const sideOpts=C.SIDES.map(k=>[k,t(k)]);
 const actions=`<div class="card-tiny-actions"><button type="button" class="icon-button" data-action="up" data-id="${text(item.id)}" title="${text(t('moveUp'))}" aria-label="${text(t('moveUp'))}">↑</button><button type="button" class="icon-button" data-action="down" data-id="${text(item.id)}" title="${text(t('moveDown'))}" aria-label="${text(t('moveDown'))}">↓</button>${count?`<button type="button" class="icon-button" data-action="collapse" data-id="${text(item.id)}" title="${text(t(collapsed.has(item.id)?'expand':'collapse'))}" aria-label="${text(t(collapsed.has(item.id)?'expand':'collapse'))}">${collapsed.has(item.id)?'▸':'▾'}</button>`:''}<button type="button" class="icon-button danger" data-action="delete" data-id="${text(item.id)}" title="${text(t('remove'))}" aria-label="${text(t('remove'))}">×</button></div>`;
 return `<div class="entity-card${hasChildren?' parent':''}" style="--depth:${Math.min(depth,10)};--swatch:${invalid}" data-node-id="${text(item.id)}"><div class="entity-card-header"><div style="min-width:0"><div class="entity-name">${text(item.short||item.name||t('newParty'))}</div><div class="entity-details">${text(t(item.kind))} · ${C.fmt(seats,lang)} ${text(t('seats'))}</div></div>${actions}</div><div class="entity-fields">
 <div class="mini-field wide"><label>${text(t('name'))}<input data-field="name" data-id="${text(item.id)}" maxlength="180" type="text" value="${text(item.name)}"></label></div>
 <div class="mini-field"><label>${text(t('abbreviation'))}<input data-field="short" data-id="${text(item.id)}" maxlength="35" type="text" value="${text(item.short)}"></label></div>
 <div class="mini-field"><label>${text(hasChildren?t('groupTotal'):t('seats'))}<input data-field="seats" data-id="${text(item.id)}" type="number" min="0" max="10000000" step="1" inputmode="numeric" value="${seats}"${hasChildren?' disabled':''} title="${text(hasChildren?t('computedSeats'):t('directSeats'))}"></label></div>
 <div class="mini-field"><label>${text(t('color'))}<div class="color-line"><input type="color" data-field="color" data-id="${text(item.id)}" value="${invalid}" aria-label="${text(t('color'))}"><input class="hex-input" data-field="colorHex" data-id="${text(item.id)}" maxlength="7" value="${invalid}" aria-label="HEX"></div></label></div>
 <div class="mini-field"><label>${text(t('type'))}<select data-field="kind" data-id="${text(item.id)}">${opts(kindOpts,item.kind)}</select></label></div>
 <div class="mini-field"><label>${text(t('affiliation'))}<select data-field="side" data-id="${text(item.id)}">${opts(sideOpts,item.side)}</select></label></div>
 <div class="mini-field"><label>${text(t('parent'))}<select data-field="parentId" data-id="${text(item.id)}">${opts(parentOptions(item),item.parentId||'')}</select></label></div>
 </div><div class="entity-foot"><span class="seat-hint">${hasChildren?`${count} ${text(count===1?t('child'):t('children'))} · ${text(t('computedSeats'))}`:text(t('directSeats'))}</span>${C.GROUP_KINDS.has(item.kind)?`<button type="button" class="tiny-link" data-action="add-child" data-id="${text(item.id)}" title="${text(t('addChild'))}">+ ${text(t('addChild'))}</button>`:''}</div></div>`;
}
function renderEditor(){
 const model=C.compute(data),mount=$('entity-tree');
 const markup=[];
 function walk(item,depth){markup.push(buildCard(item,model,depth));if(!collapsed.has(item.id))for(const child of model.children.get(item.id)||[])walk(child,depth+1);}
 model.roots.forEach(e=>walk(e,0));
 mount.innerHTML=markup.join('')||`<div class="empty-tree">${text(t('noEntities'))}</div>`;
 $('entity-count').textContent=C.fmt(data.entities.length,lang);
}
function renderPreview(){
 const model=C.compute(data);
 $('preview-mount').innerHTML=C.previewHTML(data,model,lang);
 const messages=[];
 if(model.capacityInvalid)messages.push(`<span>${text(t('invalidCapacity',{capacity:C.fmt(data.capacity,lang),allocated:C.fmt(model.allocated,lang)}))}</span>`);
 if(model.total>C.MAX_HEMICYCLE_SEATS&&data.diagram!=='bar')messages.push(`<span>${text(t('tooManyForHemicycle'))}</span>`);
 if(!messages.length)messages.push(`<span class="ok">${text(t('allocated'))}: ${C.fmt(model.allocated,lang)} · ${text(t('total'))}: ${C.fmt(model.total,lang)}${model.vacant?' · '+text(t('vacant'))+': '+C.fmt(model.vacant,lang):''}</span>`);
 $('validation').innerHTML=messages.join('');
 $('entity-count').textContent=C.fmt(data.entities.length,lang);
}
function bindAppearance(){
 $('box-width').value=data.boxWidth??22;
 $('bar-width').value=data.barWidth??100;
 $('header-color').value=C.safeColor(data.headerColor||'#a2a9b1');
 $('header-hex').value=C.safeColor(data.headerColor||'#a2a9b1');
 $('mini-bars').checked=data.miniBars!==false;
 $('hemi-rows').value=data.hemiRows??0;
 $('hemi-dot-size').value=data.hemiDotSize??0;
 $('hemi-sort').value=data.hemiSort||'input';
 $('hemi-show-total').checked=data.hemiShowTotal!==false;
 $('hemi-show-breakdown').checked=data.hemiShowBreakdown!==false;
 $('hemi-show-legend').checked=data.hemiShowLegend!==false;
 $('hemicycle-settings').hidden=data.diagram==='bar';
}
function renderAll(){staticTranslation();bindGeneral();bindAppearance();renderEditor();renderPreview();}
function changed(rebuild=false){persist();if(rebuild)renderEditor();renderPreview();}
function addEntity(kind='party',parentId=null){
 const isGroup=C.GROUP_KINDS.has(kind);
 const item={id:C.makeId(),name:t(isGroup?'newGroup':'newParty'),short:'',color:isGroup?'#6b7f9a':'#6287ad',seats:0,kind,parentId,side:parentId?'inherit':'independents'};
 if(parentId){const p=data.entities.find(e=>e.id===parentId);if(p){p.seats=0;collapsed.delete(p.id);}}
 data.entities.push(item);changed(true);
 const el=Array.from(document.querySelectorAll('.entity-card')).find(node=>node.dataset.nodeId===item.id);
 el?.querySelector('[data-field="name"]')?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest',behavior:'smooth'});
}
function removeEntity(id){
 const item=data.entities.find(e=>e.id===id);if(!item)return;
 if(!confirm(t('removeConfirm',{name:item.name})))return;
 const kill=descendants(id);kill.add(id);
 data.entities=data.entities.filter(e=>!kill.has(e.id));for(const del of kill)collapsed.delete(del);
 changed(true);
}
function move(id,direction){
 const item=data.entities.find(e=>e.id===id);if(!item)return;
 const siblings=data.entities.filter(e=>e.parentId===item.parentId);
 const index=siblings.findIndex(e=>e.id===id),other=siblings[index+direction];if(!other)return;
 const a=data.entities.indexOf(item),b=data.entities.indexOf(other);
 [data.entities[a],data.entities[b]]=[data.entities[b],data.entities[a]];changed(true);
}
function editEntity(field,id,value,eventType){
 const item=data.entities.find(e=>e.id===id);if(!item)return;
 let rebuild=false;
 if(field==='name'||field==='short') item[field]=value.slice(0,field==='short'?35:180);
 else if(field==='seats')item.seats=C.intSeats(value);
 else if(field==='color'||field==='colorHex'){
  if(/^#[0-9a-f]{6}$/i.test(value)){
   item.color=C.safeColor(value);
   const card=Array.from(document.querySelectorAll('.entity-card')).find(node=>node.dataset.nodeId===id);
   card?.style.setProperty('--swatch',item.color);
   if(field==='color')card?.querySelector('[data-field="colorHex"]')?.setAttribute('value',item.color);
   const pair=card?.querySelector(`[data-field="${field==='color'?'colorHex':'color'}"]`);
   if(pair)pair.value=item.color;
  }else if(eventType==='change'){
   notify(t('invalidColor'));rebuild=true;
  }else return;
 }else if(field==='side')item.side=C.SIDES.includes(value)?value:'inherit';
 else if(field==='parentId'){
  const illegal=descendants(id);illegal.add(id);
  const parent=data.entities.find(e=>e.id===value);
  if(parent&&C.GROUP_KINDS.has(parent.kind)&&!illegal.has(parent.id)){
   item.parentId=parent.id;parent.seats=0;collapsed.delete(parent.id);
  }else item.parentId=null;
  rebuild=true;
 }else if(field==='kind'){
  if(!C.KINDS.includes(value))return;
  if(!C.GROUP_KINDS.has(value)) for(const child of data.entities.filter(e=>e.parentId===id))child.parentId=item.parentId;
  item.kind=value;rebuild=true;
 }
 if(eventType==='change'&&['name','short','seats'].includes(field))rebuild=true;
 changed(rebuild);
}
$('entity-tree').addEventListener('input',e=>{
 const el=e.target.closest('[data-field]');if(!el||['kind','side','parentId'].includes(el.dataset.field))return;
 editEntity(el.dataset.field,el.dataset.id,el.value,'input');
});
$('entity-tree').addEventListener('change',e=>{
 const el=e.target.closest('[data-field]');if(!el)return;
 editEntity(el.dataset.field,el.dataset.id,el.value,'change');
});
$('entity-tree').addEventListener('click',e=>{
 const btn=e.target.closest('button[data-action]');if(!btn)return;
 const {id,action}=btn.dataset;
 if(action==='delete')removeEntity(id);
 else if(action==='up')move(id,-1);
 else if(action==='down')move(id,1);
 else if(action==='add-child')addEntity('party',id);
 else if(action==='collapse'){if(collapsed.has(id))collapsed.delete(id);else collapsed.add(id);renderEditor();}
});
$('add-party').addEventListener('click',()=>addEntity('party'));
$('add-group').addEventListener('click',()=>addEntity('coalition'));
$('language').addEventListener('change',e=>{if(!I.languages.includes(e.target.value))return;lang=e.target.value;setStorage(langKey,lang);renderAll();});
for(const [dom,key] of [['legislature-title','title'],['subtitle','subtitle']]){
 $(dom).addEventListener('input',e=>{data[key]=e.target.value;changed();});
}
$('capacity').addEventListener('input',e=>{data.capacity=e.target.value===''?null:C.intSeats(e.target.value);changed();});
$('view').addEventListener('change',e=>{data.view=e.target.value;changed();});
$('diagram').addEventListener('change',e=>{data.diagram=e.target.value;$('hemicycle-settings').hidden=data.diagram==='bar';changed();});
for(const [id,prop,min,max] of [['box-width','boxWidth',18,60],['bar-width','barWidth',40,300]]){
 $(id).addEventListener('input',e=>{const n=Number(e.target.value);if(!Number.isFinite(n)||n<min||n>max)return;data[prop]=n;changed();});
 $(id).addEventListener('change',()=>{bindAppearance();changed();});
}
for(const id of ['header-color','header-hex']){
 $(id).addEventListener('input',e=>{if(!/^#[0-9a-f]{6}$/i.test(e.target.value))return;data.headerColor=e.target.value.toLowerCase();$('header-color').value=data.headerColor;$('header-hex').value=data.headerColor;changed();});
 $(id).addEventListener('change',()=>{bindAppearance();changed();});
}
$('mini-bars').addEventListener('change',e=>{data.miniBars=e.target.checked;changed();});
for(const [control,property,max] of [['hemi-rows','hemiRows',30],['hemi-dot-size','hemiDotSize',7]]){
 $(control).addEventListener('input',e=>{const value=Number(e.target.value);if(!Number.isFinite(value)||value<0||value>max)return;data[property]=control==='hemi-rows'?Math.trunc(value):value;changed();});
 $(control).addEventListener('change',()=>{bindAppearance();changed();});
}
$('hemi-sort').addEventListener('change',e=>{data.hemiSort=e.target.value==='size'?'size':'input';changed();});
for(const [id,prop] of [['hemi-show-total','hemiShowTotal'],['hemi-show-breakdown','hemiShowBreakdown'],['hemi-show-legend','hemiShowLegend']]){
 $(id).addEventListener('change',e=>{data[prop]=e.target.checked;changed();});
}
$('sample-594').addEventListener('click',()=>{if(!confirm(t('load594Confirm')))return;data=C.sample594Data();collapsed.clear();persist();renderAll();});
$('restore-theme').addEventListener('click',()=>{data.headerColor='#a2a9b1';data.boxWidth=22;data.barWidth=100;data.miniBars=true;bindAppearance();changed();});
$('reset-demo').addEventListener('click',()=>{
 if(!confirm(t('resetConfirm')))return;
 data=C.defaultData();collapsed.clear();renderAll();persist();
});
$('save-json').addEventListener('click',()=>{try{E.downloadJSON(data,lang);notify(t('saveSuccess'));}catch(err){notify(t('exportFailed',{message:err.message}));}});
$('load-json').addEventListener('click',()=>$('json-input').click());
$('json-input').addEventListener('change',async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return;
 if(file.size>5*1024*1024){notify(t('fileTooBig'));return;}
 try{
  const raw=JSON.parse(await file.text());const next=C.normalizeData(raw);
  data=next;if(I.languages.includes(raw.language)){lang=raw.language;setStorage(langKey,lang);}
  collapsed.clear();persist();renderAll();notify(t('importSuccess'));
 }catch{notify(t('importError'));}
});
async function handleExport(task,success){try{await task();notify(t(success));}catch(err){notify(t('exportFailed',{message:err.message}));}}
$('export-png').addEventListener('click',()=>handleExport(()=>E.exportPNG(data,C.compute(data),lang),'pngSuccess'));
$('export-hemi-png').addEventListener('click',()=>handleExport(()=>E.exportHemicyclePNG(data,C.compute(data),lang),'pngSuccess'));
$('export-html').addEventListener('click',()=>handleExport(()=>E.exportHTML(data,C.compute(data),lang),'htmlSuccess'));
$('export-wikitext').addEventListener('click',()=>handleExport(()=>E.exportWiki(data,C.compute(data),lang),'wikiSuccess'));
$('copy-html').addEventListener('click',()=>handleExport(()=>E.copyHTML(data,C.compute(data),lang),'copySuccess'));
renderAll();
})();
