import test from 'node:test';
import assert from 'node:assert/strict';
import seed from '../src/seed.json' with {type:'json'};
import {renderReports} from '../src/report-renderer.js';
import {marketZone} from '../src/model.js';
test('long reports paginate, repeat date headers, and retain every item line',()=>{
 const original=globalThis.document;
 globalThis.document={createElement:()=>{
  const texts=[];
  const ctx={fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},save(){},restore(){},translate(){},rotate(){},measureText:s=>({width:String(s).length*17}),fillText:(s,x,y)=>texts.push({text:s,x,y})};
  return {getContext:()=>ctx,toDataURL:()=>JSON.stringify(texts)};
 }};
 try{
  const lines=Array.from({length:210},(_,i)=>({branchId:seed.branches[0].id,itemId:'test-'+i,name:`Item ${i}`,shortName:`Item ${i}`,quantity:'2',unit:'',zoneId:marketZone(seed).id,sourceId:seed.sources[0].id}));
  const result=renderReports(seed,lines,'2026-11-09');
  for(const type of ['general','market']){
   assert(result[type].length>1);
   const pages=result[type].map(p=>JSON.parse(p.url));
   for(const texts of pages){assert(texts.some(t=>t.text.includes('MONDAY, NOVEMBER 9, 2026')));assert(texts.every(t=>t.y<=3400));assert(!texts.some(t=>t.text.includes('OPENWORLD')||t.text==='GENERAL MAP'||t.text==='MARKET SUMMARY'));}
   if(type==='market')assert(!pages.flat().some(t=>t.text==='UNIT'),'Market Summary must not include a unit column');
   const entries=pages.flat().filter(t=>type==='general'?t.text.startsWith('•Item '):/^Item \d+$/.test(t.text));
   assert.equal(entries.length,210);assert.equal(new Set(entries.map(t=>t.text)).size,210);
  }
 }finally{globalThis.document=original;}
});

test('six branches share one landscape General Map while Market Summary remains portrait',()=>{
 const original=globalThis.document,canvases=[];
 globalThis.document={createElement:()=>{
  const texts=[],canvas={width:0,height:0};
  const ctx={fillRect(){},strokeRect(){},beginPath(){},moveTo(){},lineTo(){},stroke(){},save(){},restore(){},translate(){},rotate(){},measureText:s=>({width:String(s).length*17}),fillText:(text,x,y)=>texts.push({text,x,y})};
  canvas.getContext=()=>ctx;canvas.toDataURL=()=>JSON.stringify({width:canvas.width,height:canvas.height,texts});canvases.push(canvas);return canvas;
 }};
 try{
  const state={...seed,branches:[...seed.branches,{id:'new-branch',name:'New Branch',active:true,order:99}]};
  const lines=state.branches.map((b,i)=>({branchId:b.id,itemId:'test-'+i,name:'Item'+i,quantity:'2',unit:'',zoneId:marketZone(seed).id,sourceId:seed.sources[0].id}));
  const result=renderReports(state,lines,'2026-12-17');assert.equal(result.general.length,1);
  const page=JSON.parse(result.general[0].url);assert.equal(page.width,3508);assert.equal(page.height,2480);
  for(const branch of state.branches)assert(page.texts.some(t=>t.text===branch.name.toUpperCase()));
  for(let i=0;i<lines.length;i++)assert(page.texts.some(t=>t.text==='•Item'+i+' 2'));
  assert(page.texts.every(t=>t.x>=0&&t.x<3508&&t.y>=0&&t.y<2480));
  for(const image of result.market){const p=JSON.parse(image.url);assert.equal(p.width,2480);assert.equal(p.height,3508);}
 }finally{globalThis.document=original;}
});
