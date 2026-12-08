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
  ctx.fillStyle='white';ctx.strokeStyle='black';ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(191,19);ctx.lineTo(497,10);ctx.lineTo(508,23);ctx.lineTo(499,78);ctx.lineTo(192,87);ctx.lineTo(182,74);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(197,24);ctx.lineTo(493,16);ctx.lineTo(501,27);ctx.lineTo(493,72);ctx.lineTo(198,81);ctx.lineTo(189,70);ctx.closePath();ctx.stroke();
  ctx.fillStyle='black';ctx.textAlign='center';const banner=`${['SUN','MON','TUES','WED','THURS','FRI','SAT'][d.getDay()]} · ${short}`;
  let bannerSize=39;ctx.font=`${bannerSize}px "Lilita One",Arial`;while(ctx.measureText(banner).width>280&&bannerSize>26){bannerSize--;ctx.font=`${bannerSize}px "Lilita One",Arial`;}ctx.save();ctx.translate(345,28);ctx.transform(1,-.025,-.10,1,0,0);ctx.fillText(banner,0,0);ctx.restore();ctx.textAlign='left';
  function sparkle(x,y,r){ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+3,y-3);ctx.lineTo(x+r,y);ctx.lineTo(x+3,y+3);ctx.lineTo(x,y+r);ctx.lineTo(x-3,y+3);ctx.lineTo(x-r,y);ctx.lineTo(x-3,y-3);ctx.closePath();ctx.fill();}
  sparkle(204,114,9);sparkle(480,114,8);sparkle(465,100,4);ctx.lineWidth=1;
  for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(223+i*5,109);ctx.lineTo(230+i*5,101);ctx.stroke();}
  ctx.textAlign='center';text(ctx,'09171559550',345,99,12);ctx.textAlign='left';ctx.fillRect(282,106,17,1);ctx.fillRect(391,106,17,1);
  if(medal){ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(medal,12,3,170,170);}
  if(puppies){ctx.imageSmoothingEnabled=true;ctx.drawImage(puppies,245,126,200,200*62/230);}
  for(const [x,w] of [[20,242],[299,24],[365,28],[432,76]])ctx.fillRect(x,176,w,1);ys=[192,192];listBottom=192;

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
