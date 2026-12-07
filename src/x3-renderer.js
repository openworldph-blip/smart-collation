import {bmpDataURL} from './bmp.js';
import {wrapText} from './report-renderer.js';

const PRAYERS=[
 ['Crux sacra sit mihi lux.','May the Holy Cross be my light.'],
 ['Non draco sit mihi dux.','May the dragon never be my guide.'],
 ['Vade retro Satana; numquam suade mihi vana.','Begone, Satan; never tempt me with your vanities.'],
 ['Sunt mala quae libas; ipse venena bibas.','What you offer is evil; drink the poison yourself.']
];
const FONT='Trebuchet MS,Arial', W=236, STEP=26;
function font(c,size,bold=false){c.font=`${bold?'bold ':''}${size}px ${FONT}`;}
function wrapped(c,text,width,size,bold=false){font(c,size,bold);return wrapText(c,String(text),width);}
function text(c,t,x,y,size,bold=false){font(c,size,bold);c.fillText(t,x,y);}
function paw(c,x,y){c.save();c.translate(x,y);c.fillStyle='white';c.fill(new Path2D('M1 5a2 3 0 1 0 4 0a2 3 0 1 0-4 0M7 2a2 3 0 1 0 4 0a2 3 0 1 0-4 0M13 3a2 3 0 1 0 4 0a2 3 0 1 0-4 0M18 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M5 15C5 10 9 8 12 8S20 12 19 16Q18 20 12 18Q5 21 5 15Z'));c.restore();}

export function x3Images(groups,date,notes,medal,puppies,filename){
 const measure=document.createElement('canvas').getContext('2d');
 const prayers=PRAYERS.map(([latin,english])=>({latin:wrapped(measure,latin,232,11,true),english:wrapped(measure,english,232,11)}));
 const prayerHeight=p=>p.latin.length*13+3+p.english.length*13;
 const topHeight=Math.max(...prayers.slice(0,2).map(prayerHeight));
 const footerHeight=10+topHeight+12+Math.max(...prayers.slice(2).map(prayerHeight));
 const bottom=792-16-footerHeight-16,pages=[];
 let canvas,ctx,ys;
 function newPage(){canvas=document.createElement('canvas');canvas.width=528;canvas.height=792;ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,528,792);ctx.fillStyle='black';ctx.textAlign='left';ctx.textBaseline='top';
  const d=new Date(date+'T12:00:00'),day=d.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),short=`${d.getDate()} ${d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}`;
  const label=`${day}  /  ${short}`;let size=27;while(size>20){font(ctx,size,true);if(ctx.measureText(label).width<=318)break;size--;}
  text(ctx,label,20,13,size,true);text(ctx,'09171559550',20,53,23,true);
  if(puppies){ctx.imageSmoothingEnabled=true;ctx.drawImage(puppies,20,89,276,276*62/230);}
  if(medal){ctx.imageSmoothingEnabled=false;ctx.drawImage(medal,352,7,156,162);}
  ctx.fillRect(20,177,488,2);ys=[193,193];
 }
 function finish(){
  const y=Math.max(...ys)-16+16;ctx.fillStyle='black';ctx.fillRect(20,y,488,1);
  prayers.forEach((p,i)=>{const x=i%2?272:20;let yy=y+10+(i>1?topHeight+12:0);for(const t of p.latin){text(ctx,t,x,yy,11,true);yy+=13;}yy+=3;for(const t of p.english){text(ctx,t,x,yy,11);yy+=13;}});
  pages.push({name:filename(date,'bmp',pages.length),url:bmpDataURL(canvas)});
 }
 const blocks=groups.map(g=>({title:g.name.toUpperCase(),rows:g.rows.map(r=>({qty:String(r.total||''),name:r.name}))}));
 if(notes.trim())blocks.push({title:'NOTES',notes:true,rows:notes.replace(/\r\n?/g,'\n').split('\n').map(name=>({qty:'',name}))});
 if(!blocks.length)return [];
 newPage();
 for(const block of blocks){
  font(measure,21,true);
  const qtyWidth=block.notes?0:Math.min(92,Math.max(48,...block.rows.map(r=>Math.ceil(measure.measureText(r.qty).width)+2)));
  const itemOffset=qtyWidth+31;
  let pending=block.rows.map(r=>({qty:block.notes?[]:wrapped(measure,r.qty,qtyWidth,21,true),name:wrapped(measure,r.name,block.notes?212:W-itemOffset-12,21)}));
  pending=pending.map(r=>({...r,name:r.name.length?r.name:['']}));
  let continued=false;
  while(pending.length){
   let col=ys[0]<=ys[1]?0:1, y=ys[col];
   const heading=wrapped(measure,block.title+(continued?' (CONT.)':''),W-44,18,true),headHeight=Math.max(31,heading.length*22+10);
   if(y+headHeight+11+STEP+9+9>bottom){finish();newPage();col=0;y=ys[0];}
   const x=col?272:20,chosen=[];let used=headHeight+11;
   while(pending.length){
    const row=pending[0],count=Math.max(row.qty.length,row.name.length,1),height=count*STEP+9;
    if(y+used+height+9<=bottom){chosen.push(row);used+=height;pending.shift();continue;}
    if(chosen.length)break;
    const take=Math.floor((bottom-y-used-18)/STEP);
    if(take<1)throw Error('BMP page has no room for a readable row.');
    chosen.push({qty:row.qty.slice(0,take),name:row.name.slice(0,take)});used+=take*STEP+9;
    row.qty=row.qty.slice(take);row.name=row.name.slice(take);break;
   }
   const h=used+9;ctx.fillStyle='black';ctx.strokeStyle='black';ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,W-1,h-1);ctx.fillRect(x,y,W,headHeight);ctx.fillStyle='white';
   heading.forEach((t,i)=>text(ctx,t,x+10,y+5+i*22,18,true));paw(ctx,x+W-28,y+9);
   ctx.fillStyle='black';let yy=y+headHeight+11;
   for(const row of chosen){const count=Math.max(row.qty.length,row.name.length,1);if(!block.notes){ctx.fillRect(x+qtyWidth+19,yy+2,1,count*STEP-4);ctx.textAlign='right';row.qty.forEach((t,i)=>text(ctx,t,x+12+qtyWidth,yy+i*STEP,21,true));ctx.textAlign='left';}row.name.forEach((t,i)=>text(ctx,t,x+(block.notes?12:itemOffset),yy+i*STEP,21));yy+=count*STEP+9;}
   ys[col]=y+h+16;continued=true;
  }
 }
 finish();return pages;
}
