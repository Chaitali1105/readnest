import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createApp } from '../server/app.js';
import { fileStore } from '../server/store.js';

test('API lifecycle, server validation, filters and persistence', async t=>{
 const dir=await mkdtemp(join(tmpdir(),'readnest-'));
 const path=join(dir,'books.json');
 let server;
 async function start(){server=createApp(fileStore(path)).listen(0);await new Promise(resolve=>server.once('listening',resolve));return 'http://127.0.0.1:'+server.address().port+'/api';}
 let url=await start();
 t.after(async()=>{await new Promise(resolve=>server.close(resolve));await rm(dir,{recursive:true,force:true});});
 const call=(route,method='GET',body)=>fetch(url+route,{method,headers:{'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)})});
 assert.equal((await call('/health')).status,200);
 assert.deepEqual(await (await call('/books')).json(),[]);
 for(const title of ['', '  ', null, 123]){
   const res=await call('/books','POST',{title,author:'Author'});assert.equal(res.status,400);assert.equal((await res.json()).message,'Please enter a book title.');
 }
 assert.equal((await call('/books','POST',{title:'Book',author:' '})).status,400);
 assert.equal((await call('/books','POST',{title:'x'.repeat(201),author:'A'})).status,400);
 const res=await call('/books','POST',{title:'  A good book  ',author:'  An author  '});assert.equal(res.status,201);
 const book=await res.json();assert.equal(book.title,'A good book');assert.equal(book.author,'An author');assert.equal(book.read,false);
 const second=await (await call('/books','POST',{title:'Another book',author:'Another author'})).json();
 assert.equal((await call('/books/'+book.id,'PATCH',{read:'true'})).status,400);
 assert.equal((await (await call('/books/'+book.id,'PATCH',{read:true})).json()).read,true);
 assert.deepEqual((await (await call('/books?read=false')).json()).map(b=>b.id),[second.id]);
 await new Promise(resolve=>server.close(resolve));url=await start();
 assert.equal((await (await call('/books')).json()).length,2);
 assert.equal((await (await call('/books/'+book.id,'PATCH',{read:false})).json()).read,false);
 assert.equal((await call('/books/'+book.id,'DELETE')).status,204);
 assert.equal((await call('/books/'+book.id,'DELETE')).status,404);
 assert.equal((await call('/books/invalid','PATCH',{read:true})).status,404);
 assert.equal((await (await call('/books')).json()).length,1);
});
