import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {encodeBMP} from '../src/bmp.js';
const source=fs.readFileSync(new URL('../reader-tools/sleep-image/plugin.js',import.meta.url),'utf8');
const context={module:{exports:{}},Blob,FormData,Uint8Array,DataView,Date,Math,Error};
vm.runInNewContext(source,context);
const {inspectBMP,replaceSleep}=context.module.exports;
const bmp=()=>{const bytes=encodeBMP(528,792,new Uint8ClampedArray(528*792*4));return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);};
test('reader replacement preserves selected BMP bytes and verifies downloaded root sleep.bmp',async()=>{
 const buffer=bmp(),calls=[];
 const result=await replaceSleep(buffer,async(url,options)=>{
  calls.push(url);
  if(calls.length===1){assert.equal(options.method,'POST');const file=options.body.get('file');assert.equal(file.name,'sleep.bmp');assert.deepEqual(new Uint8Array(await file.arrayBuffer()),new Uint8Array(buffer));return {ok:true};}
  assert.match(url,/^\/download\?path=%2Fsleep.bmp&verify=/);assert.equal(options.cache,'no-store');return {ok:true,arrayBuffer:async()=>buffer};
 });
 assert.equal(result.verified,true);assert.equal(calls.length,2);assert.equal(calls[0],'/upload?path=%2F&overwrite=1');assert.ok(calls.every(url=>!url.includes('delete')));
});
test('reader replacement rejects wrong BMPs before networking and never verifies mismatches or errors',async()=>{
 let calls=0;await assert.rejects(replaceSleep(new ArrayBuffer(20),async()=>{calls++;}),/original/);assert.equal(calls,0);
 const buffer=bmp(),bad=buffer.slice(0);new Uint8Array(bad)[100]^=255;
 await assert.rejects(replaceSleep(buffer,async(url)=>{assert.ok(!url.includes('delete'));return url.startsWith('/upload')?{ok:true}:{ok:true,arrayBuffer:async()=>bad};}),/did not match/);
 await assert.rejects(replaceSleep(buffer,async()=>({ok:false,status:400})),/Upload rejected/);
 await assert.rejects(replaceSleep(buffer,async()=>{throw Error('offline');}),/offline/);
 const malformed=buffer.slice(0);new DataView(malformed).setInt32(18,384,true);assert.throws(()=>inspectBMP(malformed),/original/);
});
