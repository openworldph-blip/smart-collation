import test from 'node:test';
globalThis.Path2D??=class {};
import assert from 'node:assert/strict';
import {encodeBMP} from '../src/bmp.js';
import {receiptFilename,receiptImages} from '../src/receipt-renderer.js';
import seed from '../src/seed.json' with {type:'json'};
import {marketZone} from '../src/model.js';
test('BMP is a genuine uncompressed bottom-up image with padded rows',()=>{
 const b=encodeBMP(1,2,new Uint8ClampedArray([0,0,0,255,255,255,255,255])),v=new DataView(b.buffer);
 assert.equal(String.fromCharCode(...b.slice(0,2)),'BM');assert.equal(v.getUint32(2,true),62);
 assert.equal(v.getUint32(10,true),54);assert.equal(v.getUint16(28,true),24);assert.equal(v.getUint32(30,true),0);
 assert.deepEqual([...b.slice(54)],[255,255,255,0,0,0,0,0]);
 assert.equal(receiptFilename('2026-11-23','bmp'),'23novmarketsum.bmp');
 assert.equal(receiptFilename('2026-11-23','jpg',1),'23novmarketsum-2.jpg');
});

test('gray headers survive BMP encoding while text and QR pixels stay black and white',()=>{
 const rgba=new Uint8ClampedArray([211,211,211,255,0,0,0,255,211,211,211,255]);
 const bytes=encodeBMP(3,1,rgba,{grayBands:[{x:0,y:0,width:2,height:1}]});
 assert.deepEqual([...bytes.slice(54,63)],[211,211,211,0,0,0,255,255,255]);
 const view=new DataView(bytes.buffer);assert.equal(view.getUint16(28,true),24);assert.equal(view.getUint32(30,true),0);
});

function recordingCanvas(pages){
 const original=globalThis.document;
 globalThis.document={createElement:()=>{const canvas={width:0,height:0},record={text:[],rects:[],draws:[],w:0,h:0};const ctx={font:'21px Arial',fillStyle:'black',save(){},restore(){},translate(){},scale(){},transform(){},beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},strokeRect(...args){record.rects.push({args,color:this.strokeStyle,stroke:true});},measureText(t){const size=Number(this.font.match(/(\d+)px/)?.[1]||21);return {width:String(t).length*size*.52};},fillRect(...args){record.rects.push({args,color:this.fillStyle,align:this.textAlign});},fillText(t,x,y){record.text.push({t,x,y,color:this.fillStyle,align:this.textAlign});},drawImage(...args){record.draws.push(args);},getImageData(){record.w=canvas.width;record.h=canvas.height;pages.push(record);return {data:new Uint8ClampedArray(canvas.width*canvas.height*4).fill(255)};}};canvas.getContext=()=>ctx;canvas.toDataURL=()=>JSON.stringify(record);return canvas;}};
 return ()=>{globalThis.document=original;};
}
const linesFor=n=>Array.from({length:n},(_,i)=>({branchId:seed.branches[0].id,itemId:'bmp-'+i,name:'Item'+String(i).padStart(3,'0'),quantity:i===0?'':'2',unit:'',zoneId:marketZone(seed).id,sourceId:seed.sources[0].id}));
test('compact X3 cards retain every item across columns and pages with readable continuation headers',()=>{
 const pages=[],restore=recordingCanvas(pages);try{
 const lines=linesFor(120),before=JSON.stringify(lines),images=receiptImages(seed,lines,'2026-12-07','bmp');assert(images.length>1);
 const all=pages.flatMap(p=>p.text);for(let i=0;i<120;i++)assert.equal(all.filter(c=>c.t==='Item'+String(i).padStart(3,'0')).length,1);
 assert(all.some(c=>c.x===76)&&all.some(c=>c.x===328),'both columns carry items');
 assert(all.some(c=>c.t.includes('(CONT.)')));assert.equal(JSON.stringify(lines),before);
 for(const p of pages){assert.equal(p.w,528);assert.equal(p.h,792);assert(p.text.some(c=>c.t==='MONDAY')&&p.text.some(c=>c.t==='7 DEC'));assert(p.text.every(c=>c.y>=0&&c.y+13<=792));assert(!p.text.some(c=>/2026|If lost|gym QR/.test(c.t)));assert(!p.text.some(c=>/Crux sacra|Non draco|Vade retro|Sunt mala/.test(c.t)));}
 assert(pages.every(p=>p.text.filter(c=>c.t.includes('(CONT.)')).every(c=>c.color==='white')));
 }finally{restore();}
});
test('Notes preserve paragraphs and long unbroken text across cards without affecting JPG or records',()=>{
 const pages=[],restore=recordingCanvas(pages);try{
 const lines=linesFor(15),before=JSON.stringify({seed,lines}),notes='First reminder\r\n\r\nSecond reminder\n'+'Z'.repeat(2000);
 receiptImages(seed,lines,'2026-12-07','bmp',notes);assert(pages.length>1);
 const all=pages.flatMap(p=>p.text),z=all.filter(c=>/^Z+$/.test(c.t)).map(c=>c.t).join('');assert.equal(z,'Z'.repeat(2000));
 assert.equal(all.filter(c=>c.t==='First reminder').length,1);assert.equal(all.filter(c=>c.t==='Second reminder').length,1);
 assert(all.some(c=>c.t.startsWith('NOTES (CONT.)')));assert(all.filter(c=>c.t==='NOTES'||c.t.startsWith('NOTES (CONT.)')).every(c=>c.color==='black'));

 assert.equal(JSON.stringify({seed,lines}),before);
 assert.equal(receiptImages(seed,lines,'2026-12-07','jpg',notes)[0].url,receiptImages(seed,lines,'2026-12-07','jpg')[0].url);
 pages.length=0;assert.equal(receiptImages(seed,[],'2026-12-07','bmp',' \n\t').length,0);
 pages.length=0;receiptImages(seed,[],'2026-12-07','bmp','First reminder\n\nSecond reminder');assert.equal(pages[0].text.find(c=>c.t==='Second reminder').y-pages[0].text.find(c=>c.t==='First reminder').y,56,'blank paragraph remains');
 pages.length=0;receiptImages(seed,[],'2026-12-07','bmp','Notes without orders');assert(pages[0].text.some(c=>c.t==='Notes without orders'));
 }finally{restore();}
});
test('puppies and medal replace the gym QR and appear only in BMP output',()=>{
 const pages=[],restore=recordingCanvas(pages),medal={width:156,height:162},puppies={width:230,height:62};try{
 receiptImages(seed,linesFor(60),'2026-12-07','bmp','',medal,puppies);
 assert(pages.length>1);for(const p of pages)assert.deepEqual(p.draws,[[medal,12,3,170,170],[puppies,245,126,200,200*62/230]]);
 assert(pages.every(p=>!p.text.some(c=>c.t==='09171559550')));
 assert.equal(receiptImages(seed,linesFor(2),'2026-12-07','jpg','',medal,puppies)[0].url,receiptImages(seed,linesFor(2),'2026-12-07','jpg')[0].url);
 }finally{restore();}
});

test('decimal quantities remain intact and right aligned while blank totals stay blank',()=>{
 const pages=[],restore=recordingCanvas(pages);try{
 const lines=linesFor(5);['0.5','1.5','12','1000.5',''].forEach((q,i)=>lines[i].quantity=q);
 receiptImages(seed,lines,'2026-12-08','bmp');const labels=pages.flatMap(p=>p.text);
 const qty=labels.filter(t=>t.align==='right');assert.deepEqual(qty.map(t=>t.t),['0.5','1.5','12','1000.5']);
 assert.equal(new Set(qty.map(t=>t.x)).size,1);
 const items=labels.filter(t=>/^Item/.test(t.t));assert(items.every(item=>item.x>qty[0].x));assert.equal(items.length,5);
 }finally{restore();}
});

test('full-width Notes start below both source columns and the divider stops above them',()=>{
 const pages=[],restore=recordingCanvas(pages);try{
 const lines=linesFor(6);lines.slice(4).forEach(l=>l.sourceId=seed.sources[1].id);
 receiptImages(seed,lines,'2026-12-08','bmp','Full width reminder\nSecond line');assert.equal(pages.length,1);
 const p=pages[0],heading=p.text.find(t=>t.t==='NOTES'),body=p.text.find(t=>t.t==='Full width reminder');assert(heading&&body);
 const items=p.text.filter(t=>/^Item/.test(t.t));assert(items.every(t=>t.y+26<heading.y));assert.equal(body.x,20);
 assert(p.rects.some(r=>r.args[0]===20&&r.args[1]===heading.y-6&&r.args[2]===488&&r.color==='black'));
 const divider=p.rects.find(r=>r.args[0]===264&&r.args[2]===1);assert(divider);assert(divider.args[1]+divider.args[3]<heading.y);

 }finally{restore();}
});

test('full day and smaller date are centered without a phone number',()=>{
 const pages=[],restore=recordingCanvas(pages);try{
 receiptImages(seed,linesFor(1),'2026-12-31','bmp');
 assert(pages[0].text.some(t=>t.t==='THURSDAY'&&t.align==='center'));
 assert(pages[0].text.some(t=>t.t==='31 DEC'&&t.align==='center'&&t.y===79));
 assert(!pages[0].text.some(t=>t.t==='09171559550'));
 }finally{restore();}
});

