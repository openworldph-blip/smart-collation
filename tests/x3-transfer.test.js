import test from 'node:test';
import assert from 'node:assert/strict';
import {shareBMPToX3} from '../src/x3-transfer.js';
test('X3 handoff preserves every BMP byte and uses one fixed reader filename',async()=>{
 const bytes=new Uint8Array([66,77,0,255,211,10,13,128]);
 const blob=new Blob([bytes],{type:'image/bmp'});let shared;
 const result=await shareBMPToX3(blob,{canShare:({files})=>files.length===1&&files[0].name==='sleep.bmp',share:async payload=>{shared=payload;}});
 assert.equal(shared.files.length,1);assert.equal(shared.files[0].name,'sleep.bmp');assert.equal(shared.files[0].type,'image/bmp');
 assert.deepEqual(new Uint8Array(await shared.files[0].arrayBuffer()),bytes);
 assert.deepEqual(result,{status:'handed-off'});assert.equal(result.verified,undefined);
});
test('cancelled, rejected, unsupported and non-BMP handoffs never report completion',async()=>{
 const bmp=new Blob(['BM'],{type:'image/bmp'});let sent=0;
 await assert.rejects(shareBMPToX3(bmp,{canShare:()=>false,share:async()=>sent++}),/cannot share/);
 await assert.rejects(shareBMPToX3(new Blob(['jpg'],{type:'image/jpeg'}),{canShare:()=>true,share:async()=>sent++}),/one BMP page/);
 await assert.rejects(shareBMPToX3(bmp,{canShare:()=>true,share:async()=>{throw new DOMException('Cancelled','AbortError');}}),e=>e.name==='AbortError');
 await assert.rejects(shareBMPToX3(bmp,{canShare:()=>true,share:async()=>{throw Error('Sharing failed');}}),/Sharing failed/);
 assert.equal(sent,0);
});
