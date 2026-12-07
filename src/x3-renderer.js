import {bmpDataURL} from './bmp.js';
import {wrapText} from './report-renderer.js';

const FONT='Trebuchet MS,Arial', W=236, STEP=26;
function font(c,size,bold=false){c.font=`${bold?'bold ':''}${size}px ${FONT}`;}
function wrapped(c,text,width,size,bold=false){font(c,size,bold);return wrapText(c,String(text),width);}
function text(c,t,x,y,size,bold=false){font(c,size,bold);c.fillText(t,x,y);}
export function x3Images(groups,date,notes,medal,puppies,filename){
 const measure=document.createElement('canvas').getContext('2d');
 const bottom=776,pages=[];
 let canvas,ctx,ys,listBottom;
 function newPage(){canvas=document.createElement('canvas');canvas.width=528;canvas.height=792;ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,528,792);ctx.fillStyle='black';ctx.textAlign='left';ctx.textBaseline='top';
  const d=new Date(date+'T12:00:00'),day=d.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),short=`${d.getDate()} ${d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}`;
  ctx.textAlign='center';text(ctx,day,345,12,18,true);text(ctx,short,345,38,32,true);text(ctx,'09171559550',345,79,14);ctx.textAlign='left';
  if(medal){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(medal,20,14,140,146);}
  if(puppies){ctx.imageSmoothingEnabled=true;ctx.drawImage(puppies,245,104,200,200*62/230);}
  ctx.fillRect(20,176,488,1);ys=[192,192];listBottom=192;

 }
 function finish(){
  if(listBottom>192){ctx.fillStyle='black';ctx.fillRect(264,192,1,listBottom-192);}
  pages.push({name:filename(date,'bmp',pages.length),url:bmpDataURL(canvas)});
 }
 const blocks=groups.map(g=>({title:g.name.toUpperCase(),rows:g.rows.map(r=>({qty:String(r.total||''),name:r.name}))}));
 if(!blocks.length&&!notes.trim())return [];
 newPage();
 for(const block of blocks){
  font(measure,21,true);
  const qtyWidth=Math.min(92,Math.max(48,...block.rows.map(r=>Math.ceil(measure.measureText(r.qty).width)+2)));
  const itemOffset=qtyWidth+31;
  let pending=block.rows.map(r=>({qty:wrapped(measure,r.qty,qtyWidth,21,true),name:wrapped(measure,r.name,W-itemOffset-12,21)}));
  pending=pending.map(r=>({...r,name:r.name.length?r.name:['']}));
  let continued=false;
  while(pending.length){
   let col=ys[0]<=ys[1]?0:1, y=ys[col];
   const heading=wrapped(measure,block.title+(continued?' (CONT.)':''),W-20,17,true),headHeight=Math.max(29,heading.length*21+8);
   if(y+headHeight+13+STEP+9+9>bottom){finish();newPage();col=0;y=ys[0];}
   const x=col?272:20,chosen=[];let used=headHeight+13;
   while(pending.length){
    const row=pending[0],count=Math.max(row.qty.length,row.name.length,1),height=count*STEP+8;
    if(y+used+height+9<=bottom){chosen.push(row);used+=height;pending.shift();continue;}
    if(chosen.length)break;
    const take=Math.floor((bottom-y-used-18)/STEP);
    if(take<1)throw Error('BMP page has no room for a readable row.');
    chosen.push({qty:row.qty.slice(0,take),name:row.name.slice(0,take)});used+=take*STEP+8;
    row.qty=row.qty.slice(take);row.name=row.name.slice(take);break;
   }
   const h=used+2;ctx.fillStyle='black';ctx.fillRect(x,y,W,headHeight);ctx.fillStyle='white';
   heading.forEach((t,i)=>text(ctx,t,x+10,y+6+i*21,17,true));
   ctx.fillStyle='black';let yy=y+headHeight+13;
   for(const row of chosen){const count=Math.max(row.qty.length,row.name.length,1);ctx.textAlign='right';row.qty.forEach((t,i)=>text(ctx,t,x+12+qtyWidth,yy+i*STEP,21,true));ctx.textAlign='left';row.name.forEach((t,i)=>text(ctx,t,x+itemOffset,yy+i*STEP,21));yy+=count*STEP+8;}
   ys[col]=y+h+16;listBottom=Math.max(listBottom,y+h);continued=true;
  }
 }
 if(notes.trim()){
  const lines=notes.replace(/\r\n?/g,'\n').split('\n').flatMap(line=>{const wrappedLines=wrapped(measure,line,488,21);return wrappedLines.length?wrappedLines:[''];});
  let y=Math.max(...ys),continued=false;
  while(lines.length){
   if(y+42+30>bottom){finish();newPage();y=192;}
   ctx.fillStyle='black';ctx.fillRect(20,y,488,29);ctx.fillStyle='white';text(ctx,continued?'NOTES (CONT.)':'NOTES',30,y+6,17,true);ctx.fillStyle='black';y+=42;
   while(lines.length&&y+30<=bottom){text(ctx,lines.shift(),20,y,21);y+=30;}
   continued=true;
   if(lines.length){finish();newPage();y=192;}
  }
 }
 finish();return pages;
}
