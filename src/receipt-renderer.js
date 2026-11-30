import {marketGroups} from './draft-model.js';
import {sorted} from './model.js';
import {wrapText} from './report-renderer.js';
import {bmpDataURL} from './bmp.js';
export function receiptFilename(date,format,page=0){const d=new Date(date+'T12:00:00');return `${d.getDate()}${d.toLocaleDateString('en-US',{month:'short'}).toLowerCase()}marketsum${page?'-'+(page+1):''}.${format}`;}
export function receiptSources(state,lines){const groups=marketGroups(state,lines);return [...sorted(state.sources),{id:'',name:'Unassigned source'}].map(source=>({...source,rows:groups.filter(r=>(r.sourceId||'')===source.id).sort((a,b)=>a.name.localeCompare(b.name))})).filter(s=>s.rows.length);}
export function receiptImages(state,lines,date,format='jpg',notes='',gymQR=null){
 const dt=new Date(date+'T12:00:00'),day=dt.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),label='Del. Date: '+dt.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
 const headers=[{center:true,text:day},{center:true,text:label}];
 const bmp=format==='bmp',W=bmp?528:384,margin=bmp?16:12,step=bmp?30:24,font=bmp?24:18,heading=bmp?25:20,maxHeight=bmp?748:11500;
 const measure=document.createElement('canvas').getContext('2d');const pages=[];let page=[],height=bmp?292:16,source=null,inNotes=false;
 function setFont(ctx,c){ctx.font=c.source||c.center||c.notesHeading?`bold ${heading}px ${bmp?'Trebuchet MS,Arial':'Arial'}`:`${font}px ${bmp?'Trebuchet MS,Arial':'Arial'}`;}
 function textLines(c){setFont(measure,c);return wrapText(measure,c.text??((c.total?c.total+' \u2014 ':'')+c.name),W-margin*2-(bmp&&c.source?28:0));}
 function add(c){page.push(c);height+=c.rule?10:step;}
 function finish(){
  if(!page.length)return;const canvas=document.createElement('canvas');canvas.width=W;canvas.height=bmp?792:height+12;
  const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,W,canvas.height);ctx.fillStyle='black';ctx.textBaseline='top';let y=bmp&&pages.length===0?292:12;
  if(bmp&&pages.length===0)drawDogHeader(ctx,date,gymQR);
  for(const c of page){if(c.rule){ctx.fillRect(margin,y+4,W-margin*2,2);y+=10;continue;}setFont(ctx,c);ctx.textAlign=c.center?'center':'left';ctx.fillText(c.text,c.center?W/2:margin+(bmp&&c.source?28:0),y);if(bmp&&c.source)drawPaw(ctx,margin,y+3,.8);if(c.source)ctx.fillRect(margin,y+heading+1,bmp?W-margin*2:Math.min(W-margin*2,ctx.measureText(c.text).width),1);if(bmp&&c.notesHeading)drawPaw(ctx,W-margin-22,y+3,.8);y+=step;}
  pages.push({name:receiptFilename(date,format,pages.length),url:bmp?bmpDataURL(canvas):canvas.toDataURL('image/jpeg',.98)});page=[];height=16;
 }
 function repeat(c){for(const text of textLines(c))add({...c,text});}
 function nextPage(){finish();headers.forEach(repeat);if(inNotes)repeat({notesHeading:true,text:'ADDITIONAL NOTES (CONT.)'});else if(source)repeat({source:true,text:source.name.toUpperCase()});}
 if(!bmp)headers.forEach(repeat);
 for(const group of receiptSources(state,lines)){
  const title={source:true,text:group.name.toUpperCase()},titleRows=textLines(title);
  if(height+(titleRows.length+1)*step>maxHeight){source=null;nextPage();}
  source=group;titleRows.forEach(text=>add({...title,text}));
  for(const row of group.rows)for(const text of textLines(row)){if(height+step>maxHeight)nextPage();add({text});}
 }
 // Notes are BMP-only and never enter marketGroups or purchasing records.
 if(bmp&&notes.trim()){
  const rows=notes.replace(/\r\n?/g,'\n').split('\n').flatMap(text=>textLines({text}).length?textLines({text}):['']);
  source=null;
  // Keep the divider, heading and first notes line on the same page.
  if(height+10+step*2>maxHeight)nextPage();
  add({rule:true});add({notesHeading:true,text:'ADDITIONAL NOTES'});inNotes=true;
  for(const text of rows){if(height+step>maxHeight)nextPage();add({text});}
 }
 finish();return pages;
}

function drawPaw(ctx,x,y,scale=1){
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.fillStyle='black';
 ctx.fill(new Path2D('M1 5a2 3 0 1 0 4 0a2 3 0 1 0-4 0M7 2a2 3 0 1 0 4 0a2 3 0 1 0-4 0M13 3a2 3 0 1 0 4 0a2 3 0 1 0-4 0M18 7a2 3 0 1 0 4 0a2 3 0 1 0-4 0M5 15C5 10 9 8 12 8S20 12 19 16Q18 20 12 18Q5 21 5 15Z'));
 ctx.restore();
}
function drawDogHeader(ctx,date,gymQR){
 const d=new Date(date+'T12:00:00');ctx.save();ctx.fillStyle='black';ctx.strokeStyle='black';ctx.lineWidth=2.8;ctx.lineCap='round';ctx.lineJoin='round';ctx.textAlign='left';ctx.textBaseline='alphabetic';
 function text(s,x,y,font){ctx.font=font;ctx.fillText(s,x,y);}
 text(d.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),22,58,'bold 29px Trebuchet MS,Arial');
 text(`${d.getDate()} ${d.toLocaleDateString('en-US',{month:'short'}).toUpperCase()}`,22,95,'bold 40px Trebuchet MS,Arial');
 text(String(d.getFullYear()),22,126,'26px Trebuchet MS,Arial');text('Del. Date',22,163,'18px Trebuchet MS,Arial');text('If lost, call: 09171559550',22,180,'12px Trebuchet MS,Arial');
 ctx.fill(new Path2D('M203 126C186 117 178 138 190 159L204 148ZM237 126C254 117 262 138 250 159L236 148Z'));
 const head=new Path2D('M199 137Q200 119 220 121Q240 119 241 138L239 155Q234 172 220 172Q206 172 201 155Z');ctx.fillStyle='white';ctx.fill(head);ctx.stroke(head);ctx.fillStyle='black';
 ctx.fill(new Path2D('M209.5 143a1.5 2 0 1 0 3 0a1.5 2 0 1 0-3 0M227.5 143a1.5 2 0 1 0 3 0a1.5 2 0 1 0-3 0M216 153Q220 149 224 153L220 157Z'));
 ctx.stroke(new Path2D('M220 157v4m-6-1q6 8 12 0'));ctx.fillRect(22,188,222,1);text('PAWSITIVE PLANS',22,220,'bold 15px Trebuchet MS,Arial');
 ctx.lineWidth=2;ctx.stroke(new Path2D('M27 238C20 229 15 240 23 242C15 248 25 254 29 246L47 246C51 254 61 248 53 242C61 240 56 229 49 238Z'));
 // White quiet zone around the QR is kept free of ornaments.
 ctx.fillStyle='white';ctx.fillRect(274,12,240,240);ctx.fillStyle='black';
 if(gymQR){const ratio=Math.min(212/gymQR.width,212/gymQR.height),w=gymQR.width*ratio,h=gymQR.height*ratio;ctx.imageSmoothingEnabled=false;ctx.drawImage(gymQR,288+(212-w)/2,26+(212-h)/2,w,h);}
 else{ctx.strokeStyle='black';ctx.lineWidth=1;ctx.strokeRect(288,26,212,212);ctx.textAlign='center';text('Choose your gym QR',394,121,'16px Trebuchet MS,Arial');text('in the Admin section',394,147,'16px Trebuchet MS,Arial');}
 ctx.textAlign='center';text('GYM CHECK-IN',394,260,'bold 16px Trebuchet MS,Arial');ctx.fillRect(22,280,484,2);ctx.restore();
}
