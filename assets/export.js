/* Offline exports: self-contained HTML, MediaWiki text, PNG (Canvas), and JSON. */
(function(){
'use strict';
const C=window.WikiCore,{t}=window.WikiI18n;
const PREVIEW_CSS=`
.wikibox{box-sizing:border-box;width:var(--box-width,22em);min-width:0;max-width:none;color:#000;background:#f8f9fa;border:1px solid #a2a9b1;font:88%/1.5 Arial,Helvetica,sans-serif;box-shadow:none;overflow:hidden}
.wikibox *, .wikibox *:before, .wikibox *:after{box-sizing:border-box}
.wb-head{text-align:center;padding:6px 8px 7px;background:var(--header-color,#a2a9b1);border-bottom:1px solid #a2a9b1;color:var(--header-ink,#fff)}
.wb-fiction{text-transform:uppercase;font:normal 0.68em/1.45 Arial,Helvetica,sans-serif;letter-spacing:.45px;color:inherit;opacity:.95;margin-bottom:3px}
.wb-title{font:bold 1.15em/1.35 Arial,Helvetica,sans-serif;overflow-wrap:anywhere}
.wb-subtitle{font:0.87em/1.4 Arial,Helvetica,sans-serif;margin-top:3px;overflow-wrap:anywhere}
.wb-chart{background:#f8f9fa;padding:8px 8px 9px;border-bottom:1px solid #a2a9b1}
.wb-section-label{text-align:center;font-size:.92em;font-weight:700;margin-bottom:6px}
.wb-bar{height:20px;display:flex;width:100%;border:1px solid #aaa;background:#ccc;overflow:hidden}
.wb-segment{min-width:0;height:100%;flex-shrink:0}
.wb-hemicycle{display:block;margin:9px auto 0;width:100%;height:auto}
.wb-no-data{text-align:center;color:#54595d;margin:6px 0;font-size:.85em}
.wb-table{border-spacing:0;width:100%;border-collapse:collapse;font:inherit;table-layout:fixed}
.wb-table th,.wb-table td{padding:4px 4px;border-bottom:1px solid #a2a9b1;vertical-align:middle;overflow-wrap:anywhere}
.wb-table thead th{background:#a2a9b1;color:#fff;font-weight:bold;text-align:left;border-bottom:1px solid #aaa;font-size:.78em}
.wb-table th:first-child,.wb-table td:first-child{width:49%}
.wb-table th:nth-child(2),.wb-table td:nth-child(2){width:23%}
.wb-table th:nth-child(3),.wb-table td:nth-child(3){width:28%}
.wb-table .wb-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;font-size:.86em}
.wb-name{display:flex;align-items:flex-start;gap:4px;min-width:0}
.wb-swatch{display:inline-block;flex:0 0 9px;height:9px;margin-top:4px;border:1px solid #aaa}
.wb-short{color:#54595d;font-weight:normal}
.wb-mini{width:min(var(--mini-width,100px),100%);max-width:100%;height:8px;background:#f8f9fa;border:1px solid #aaa;margin-top:3px;overflow:hidden}
.wb-mini span{display:block;height:100%;background:#ccc}
.wb-group{background:#eaecf0;font-weight:bold}
.wb-table tfoot{background:#eaecf0;font-weight:bold}
.wb-table tfoot tr:last-child th,.wb-table tfoot tr:last-child td{border-bottom:0}
.wb-table tfoot th{text-align:left}
.wb-caption{font-size:.72em;text-align:center;padding:5px 7px;color:#54595d;border-top:1px solid #a2a9b1;background:#f8f9fa}
.wb-empty{text-align:center;padding:12px!important;color:#54595d}
`;
const injected=document.createElement('style');injected.id='wikibox-export-styles';injected.textContent=PREVIEW_CSS;document.head.appendChild(injected);
function portableHTML(data,model,lang){
 const title=C.esc(data.title||'Parliament');
 return '<!doctype html>\n<html lang="'+C.esc(lang)+'">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>'+title+'</title>\n<style>body{margin:0;background:#fff;padding:16px;display:flex;justify-content:center;font-family:Arial,sans-serif;font-size:14px}'+PREVIEW_CSS+'</style>\n</head>\n<body>\n'+C.previewHTML(data,model,lang)+'\n</body>\n</html>\n';
}
function wikitext(data,model,lang){
 const clean=s=>String(s??'').replace(/[\r\n]+/g,' ').replace(/\|/g,'&#124;').replace(/\[\[/g,'&#91;&#91;').replace(/\]\]/g,'&#93;&#93;').trim();
 const rows=C.getRows(data,model,lang);
 let out='{| class="wikitable" style="width:100%;max-width:680px"\n|+ '+clean(data.title)+' — '+clean(t(lang,'fictionBadge'))+'\n! '+clean(t(lang,'name'))+'\n! '+clean(t(lang,'seats'))+'\n! '+clean(t(lang,'percent'))+'\n';
 for(const r of rows){
  const indent=r.depth?'↳ '.repeat(Math.min(r.depth,8)):'';
  const display=(r.group?"'''":'')+indent+clean(r.name)+(r.short?' ('+clean(r.short)+')':'')+(r.group?"'''":'');
  out+='|-\n| style="border-left:5px solid '+r.color+'" | '+display+'\n| style="text-align:right" | '+C.fmt(r.seats,lang)+'\n| style="text-align:right" | '+C.pct(r.seats,model.total,lang)+'\n';
 }
 if(model.vacant) out+='|-\n| style="border-left:5px solid #c8ccd1" | '+clean(t(lang,'vacant'))+'\n| '+C.fmt(model.vacant,lang)+'\n| '+C.pct(model.vacant,model.total,lang)+'\n';
 out+='|-\n! '+clean(t(lang,'total'))+'\n! '+C.fmt(model.total,lang)+'\n! '+C.pct(model.total,model.total,lang)+'\n|}\n';
 return out;
}
function downloadText(name,content,mime){downloadBlob(name,new Blob([content],{type:mime}));}
function downloadBlob(name,blob){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),6000);
}
const slug=data=>String(data.title||'parliament').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,62)||'fictional-parliament';
function downloadJSON(data,lang){downloadText(slug(data)+'.json',JSON.stringify({...data,language:lang},null,2)+'\n','application/json;charset=utf-8');}
function exportHTML(data,model,lang){downloadText(slug(data)+'.html',portableHTML(data,model,lang),'text/html;charset=utf-8');}
function exportWiki(data,model,lang){downloadText(slug(data)+'.wiki.txt',wikitext(data,model,lang),'text/plain;charset=utf-8');}
async function copyHTML(data,model,lang){
 const html=portableHTML(data,model,lang);
 if(navigator.clipboard&&window.isSecureContext) return navigator.clipboard.writeText(html);
 const textarea=document.createElement('textarea');textarea.value=html;textarea.style.position='fixed';textarea.style.opacity='0';document.body.appendChild(textarea);textarea.select();const success=document.execCommand('copy');textarea.remove();if(!success)throw Error('Clipboard unavailable');
}
function wrap(ctx,str,maxWidth){
 const out=[];String(str).split('\n').forEach(para=>{
  let line='';for(const word of para.split(/\s+/).filter(Boolean)){
   const candidate=line?line+' '+word:word;
   if(line&&ctx.measureText(candidate).width>maxWidth){out.push(line);line=word;}else line=candidate;
  }out.push(line);
 });return out;
}
const rgb='#202122';
/* Pixel-faithful offline render: the SAME HTML/CSS tree used in preview, painted
   into canvas through a self-contained SVG foreignObject (no network, no library).
   The legacy Canvas renderer below remains an automatic fallback for browsers
   that do not support SVG foreignObject as an image source. */
async function exactPNG(data,model,lang){
 const shell=document.createElement('div');
 shell.style.cssText='position:fixed;top:0;left:-10000px;width:max-content;font-size:14px;visibility:hidden;pointer-events:none';
 shell.innerHTML=C.previewHTML(data,model,lang);document.body.appendChild(shell);
 let node=shell.querySelector('.wikibox');
 try{
  const rect=node.getBoundingClientRect(),w=Math.ceil(rect.width),h=Math.ceil(rect.height);
  if(w<80||h<30||h>10000)throw Error('Document exceeds PNG raster size');
  const dpi=3; // 3x scale: sharp text/lines on high DPI displays
  const canvas=document.createElement('canvas');canvas.width=w*dpi;canvas.height=h*dpi;
  const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
  let clone=node.cloneNode(true);clone.setAttribute('xmlns','http://www.w3.org/1999/xhtml');
  // All CSS is embedded in SVG, so GitHub Pages and file:// work equally well.
  const css=PREVIEW_CSS.replace(/<\/style/gi,'<\\/style');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><foreignObject x="0" y="0" width="'+w+'" height="'+h+'"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:14px;line-height:1.5;width:'+w+'px"><style>'+css+'</style>'+clone.outerHTML+'</div></foreignObject></svg>';
  const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  try{
   const img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('SVG image rendering unavailable'));img.src=url;});
   ctx.drawImage(img,0,0,canvas.width,canvas.height);
  }finally{ /* data: URI does not need revocation */ }
  const result=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Canvas encoding failed')),'image/png'));
  if(result.size<1000)throw Error('PNG render unexpectedly empty');
  return result;
 }finally{shell.remove();}
}
async function exportPNG(data,model,lang){
 try{const png=await exactPNG(data,model,lang);downloadBlob(slug(data)+'.png',png);return;}
 catch(error){console.warn('Exact PNG unavailable, using native Canvas fallback:',error);}
 return legacyPNG(data,model,lang);
}
async function legacyPNG(data,model,lang){
 const rows=C.getRows(data,model,lang), segs=C.getSegments(data,model,lang);
 if(rows.length>400) throw Error('PNG: too many rows (400 maximum). Use HTML export.');
 const W=720,scale=2,margin=24,tableX=margin,tableW=W-2*margin;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 if(!ctx)throw Error('Canvas not supported');
 ctx.font='13px Arial';
 const lines=rows.map(r=>wrap(ctx,`${r.name}${r.short?' ('+r.short+')':''}`,410-Math.min(r.depth,12)*12));
 const rowH=lines.map(ls=>Math.max(31,ls.length*17+13));
 const titleLines=(ctx.font='bold 23px Georgia',wrap(ctx,data.title,625));
 ctx.font='13px Arial';const subtitleLines=data.subtitle?wrap(ctx,data.subtitle,620):[];
 const headerH=50+titleLines.length*29+subtitleLines.length*19+18;
 const hasHemi=(data.diagram==='hemicycle'||data.diagram==='both')&&model.total>0&&model.total<=900;
 const hasBar=data.diagram!=='hemicycle'||model.total>900;
 const diagramH=32+(hasBar?40:0)+(hasHemi?245:0)+(model.total>900&&data.diagram!=='bar'?32:0);
 const chartY=headerH,tableY=chartY+diagramH;
 const tableHeadH=39,footRows=model.vacant?3:2,tableFootH=footRows*35;
 const dataH=rowH.reduce((a,b)=>a+b,0)+(model.vacant?34:0)||35;
 const totalH=tableY+tableHeadH+dataH+tableFootH+48;
 if(totalH>16000)throw Error('PNG exceeds browser canvas height. Use HTML export.');
 canvas.width=W*scale;canvas.height=totalH*scale;ctx.scale(scale,scale);
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
 const line=(x1,y1,x2,y2,color='#c8ccd1')=>{ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
 const txt=(str,x,y,font='13px Arial',color=rgb,align='left')=>{ctx.fillStyle=color;ctx.font=font;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(str),x,y);};
 rect(0,0,W,totalH,'#f8f9fa');rect(0,0,W,headerH,'#eaecf0');
 ctx.font='bold 23px Georgia';let ty=36;
 txt(t(lang,'fictionBadge').toUpperCase(),W/2,ty,'bold 10px Arial','#54595d','center');ty+=29;
 for(const s of titleLines){txt(s,W/2,ty,'bold 23px Georgia',rgb,'center');ty+=29;}
 for(const s of subtitleLines){txt(s,W/2,ty,'12px Arial','#54595d','center');ty+=19;}
 line(0,headerH,W,headerH,'#a2a9b1');rect(0,chartY,W,diagramH,'#fff');
 txt(t(lang,'actual'),W/2,chartY+19,'bold 13px Arial',rgb,'center');
 let y=chartY+33;
 if(hasBar){
  rect(margin,y,tableW,29,'#eaecf0');let off=0;
  for(const s of segs){const w=model.total?tableW*s.seats/model.total:0;rect(margin+off,y,w,29,s.color);off+=w;}
  ctx.strokeStyle='#a2a9b1';ctx.strokeRect(margin+.5,y+.5,tableW-1,28);y+=40;
 }
 if(hasHemi){
  const svg=C.hemicycleSVG(segs,model.total,lang);
  const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
  const dots=doc.querySelectorAll('circle');
  const xbase=(W-560)/2, ybase=y-15;
  for(const dot of dots){ctx.fillStyle=dot.getAttribute('fill')||'#777';ctx.beginPath();ctx.arc(xbase+Number(dot.getAttribute('cx')),ybase+Number(dot.getAttribute('cy'))*.78,Math.max(1.6,Number(dot.getAttribute('r'))),0,Math.PI*2);ctx.fill();}
  y+=245;
 }
 if(model.total>900&&data.diagram!=='bar')txt(t(lang,'tooManyForHemicycle'),W/2,y+11,'11px Arial','#54595d','center');
 line(0,tableY,W,tableY,'#a2a9b1');rect(0,tableY,W,tableHeadH,'#eaecf0');
 txt(t(lang,'name'),margin+12,tableY+20,'bold 13px Arial');txt(t(lang,'seats'),W-139,tableY+20,'bold 13px Arial',rgb,'right');txt(t(lang,'percent'),W-margin-12,tableY+20,'bold 13px Arial',rgb,'right');
 line(0,tableY+tableHeadH,W,tableY+tableHeadH,'#a2a9b1');
 let cy=tableY+tableHeadH;
 for(let j=0;j<rows.length;j++){
  const r=rows[j],h=rowH[j];if(r.group)rect(0,cy,W,h,'#eaecf0');
  rect(margin+12+Math.min(r.depth,12)*12,cy+10,12,12,r.color);
  const xx=margin+31+Math.min(r.depth,12)*12;
  lines[j].forEach((s,k)=>txt(s,xx,cy+16+k*17,r.group?'bold 12px Arial':'12px Arial'));
  txt(C.fmt(r.seats,lang),W-139,cy+h/2,'12px Arial',rgb,'right');
  txt(C.pct(r.seats,model.total,lang),W-margin-12,cy+h/2,'12px Arial',rgb,'right');
  cy+=h;line(0,cy,W,cy);
 }
 if(model.vacant){rect(margin+12,cy+11,12,12,'#c8ccd1');txt(t(lang,'vacant'),margin+31,cy+17);txt(C.fmt(model.vacant,lang),W-139,cy+17,'12px Arial',rgb,'right');txt(C.pct(model.vacant,model.total,lang),W-margin-12,cy+17,'12px Arial',rgb,'right');cy+=34;line(0,cy,W,cy);}
 if(rows.length===0&&!model.vacant){txt(t(lang,'noEntities'),W/2,cy+17,'12px Arial','#54595d','center');cy+=35;line(0,cy,W,cy);}
 const totals=[['allocated',model.allocated],...(model.vacant?[['vacant',model.vacant]]:[]),['total',model.total]];
 for(const [label,n] of totals){rect(0,cy,W,35,'#eaecf0');txt(t(lang,label),margin+12,cy+18,'bold 12px Arial');txt(C.fmt(n,lang),W-139,cy+18,'bold 12px Arial',rgb,'right');txt(C.pct(n,model.total,lang),W-margin-12,cy+18,'bold 12px Arial',rgb,'right');cy+=35;line(0,cy,W,cy);}
 txt(t(lang,'previewCaption'),W/2,cy+24,'11px Arial','#54595d','center');
 ctx.strokeStyle='#a2a9b1';ctx.strokeRect(.5,.5,W-1,totalH-1);
 const blob=await new Promise((resolve,reject)=>canvas.toBlob(result=>result?resolve(result):reject(Error('Canvas PNG encoding failed')),'image/png'));
 downloadBlob(slug(data)+'.png',blob);
}
window.WikiExport=Object.freeze({PREVIEW_CSS,portableHTML,wikitext,downloadText,downloadJSON,exportHTML,exportWiki,copyHTML,exportPNG});
})();
