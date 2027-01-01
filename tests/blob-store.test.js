import {test} from 'node:test';
import assert from 'node:assert/strict';
import {BlobPreconditionFailedError} from '@vercel/blob';
import {blobStore} from '../server/store.js';
test('warm Blob writes skip fresh reads, conflict retries preserve both additions',async()=>{
 let books=[{id:'original',title:'Existing',read:false}],version=1,reads=0,writes=0;
 const adapter={
  async readBlob(){reads++;return {stream:JSON.stringify(books),blob:{etag:String(version)}};},
  async writeBlob(_path,body,options){
   writes++;
   if(options.ifMatch!==String(version))throw new BlobPreconditionFailedError();
   books=JSON.parse(body);version++;return {etag:String(version)};
  }
 };
 const first=blobStore(adapter),second=blobStore(adapter);
 await first.list(false);await second.list(false);
 await first.add({id:'first',title:'First',read:false});
 assert.equal(reads,2,'warm mutation skips extra read');
 await second.add({id:'second',title:'Second',read:false});
 assert.equal(reads,3,'conflict forces fresh snapshot');
 assert.equal(writes,3);
 assert.deepEqual((await first.list(false)).map(b=>b.id),['second','first','original']);
 await first.update('original',true);
 assert.deepEqual((await second.list(true)).map(b=>b.id),['second','first']);
});
