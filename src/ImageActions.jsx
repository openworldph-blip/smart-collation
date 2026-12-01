import React,{useMemo,useState,useEffect} from 'react';
import {shareBMPToX3,X3_HANDOFF_MESSAGE} from './x3-transfer.js';

export default function ImageActions({image,name=image.name,label='Save JPG',x3Transfer=false}){
 const [message,setMessage]=useState('');
 const [sending,setSending]=useState(false);
 const blob=useMemo(()=>{const [header,data]=image.url.split(',');return new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:header.match(/:(.*?);/)[1]});},[image.url]);
 const url=useMemo(()=>URL.createObjectURL(blob),[blob]);
 useEffect(()=>()=>URL.revokeObjectURL(url),[url]);
 async function share(){try{const file=new File([blob],name,{type:blob.type});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});setMessage('');}else{setMessage('Open the image, then touch and hold it to save or share.');}}catch(e){if(e.name!=='AbortError')setMessage('Sharing is unavailable here. Open the image to save or share it.');}}
 async function sendX3(){setSending(true);setMessage('Choose Update X3 in the iPhone share sheet.');try{await shareBMPToX3(blob);setMessage(X3_HANDOFF_MESSAGE);}catch(e){setMessage(e.name==='AbortError'?'Sharing cancelled. No X3 update was verified here.':e.message);}finally{setSending(false);}}
 return <div className="receipt-actions"><a className="button secondary" href={url} download={name}>{label}</a>{x3Transfer&&<button className="button" onClick={sendX3} disabled={sending}>{sending?'Opening share...':'Send to X3'}</button>}<button className="button secondary" onClick={share}>Share image</button><a className="button secondary" href={url} target="_blank" rel="noopener">Open image</a>{message&&<span role="status">{message}</span>}</div>;
}
