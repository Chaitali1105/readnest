import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { get, put, BlobPreconditionFailedError } from '@vercel/blob';

export function fileStore(path = process.env.DATA_FILE || resolve('data/books.json')) {
  let queue = Promise.resolve();
  async function read() {
    try { return JSON.parse(await readFile(path, 'utf8')); }
    catch (error) { if (error.code === 'ENOENT') return []; throw error; }
  }
  function change(fn) {
    const operation = queue.then(async () => {
      const books = await read();
      const result = fn(books);
      await mkdir(dirname(path), {recursive:true});
      const temp = `${path}.${randomUUID()}.tmp`;
      await writeFile(temp, JSON.stringify(books, null, 2));
      await rename(temp, path);
      return result;
    });
    queue = operation.catch(() => {});
    return operation;
  }
  return {
    async list(unread) { await queue; return (await read()).filter(b => !unread || !b.read); },
    add(book) { return change(books => { books.unshift(book); return book; }); },
    update(id, read) { return change(books => { const b=books.find(b=>b.id===id); if(!b)return null; b.read=read; return b; }); },
    remove(id) { return change(books => {const i=books.findIndex(b=>b.id===id); if(i<0)return false; books.splice(i,1); return true;}); }
  };
}

export function postgresStore(connectionString) {
  const pool = new pg.Pool({connectionString, max: 3, connectionTimeoutMillis: 10000, idleTimeoutMillis: 10000});
  let initialization;
  function ready() {
    if (!initialization) initialization = pool.query(`CREATE TABLE IF NOT EXISTS books (id UUID PRIMARY KEY, title VARCHAR(200) NOT NULL CHECK (length(trim(title)) > 0), author VARCHAR(200) NOT NULL, read BOOLEAN NOT NULL DEFAULT false, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`).catch(error=>{initialization=undefined;throw error;});
    return initialization;
  }
  const columns='id, title, author, read, created_at AS "createdAt"';
  return {
    async list(unread) { await ready(); return (await pool.query(`SELECT ${columns} FROM books WHERE ($1::boolean = false OR read = false) ORDER BY created_at DESC, id DESC`,[unread])).rows; },
    async add(b) { await ready(); return (await pool.query(`INSERT INTO books(id,title,author,read,created_at) VALUES($1,$2,$3,$4,$5) RETURNING ${columns}`,[b.id,b.title,b.author,b.read,b.createdAt])).rows[0]; },
    async update(id, read) { await ready(); return (await pool.query(`UPDATE books SET read=$2 WHERE id=$1 RETURNING ${columns}`,[id,read])).rows[0] || null; },
    async remove(id) { await ready(); return (await pool.query('DELETE FROM books WHERE id=$1',[id])).rowCount>0; }
  };
}
// Private cloud JSON file; conditional writes prevent lost updates across functions.
export function blobStore({readBlob=get,writeBlob=put}={}) {
  const path = 'reading-list.json';
  // A warm instance can skip one round trip when it already has a recent snapshot.
  // GET still reads fresh data; every cached write is guarded by its ETag.
  let recent;
  async function snapshot() {
    const result = await readBlob(path, {access:'private',useCache:false});
    const value = result ? {books:await new Response(result.stream).json(),etag:result.blob.etag} : {books:[],etag:null};
    recent={...value,at:Date.now()};
    return value;
  }
  async function change(fn) {
    for (let i=0;i<5;i++) {
      const base=i===0&&recent?.etag&&Date.now()-recent.at<30000?recent:await snapshot();
      const {etag}=base;
      // Never mutate the cached array or its book objects before a successful write.
      const books=base.books.map(b=>({...b}));
      const result=fn(books);
      try {
        const saved=await writeBlob(path,JSON.stringify(books),{access:'private',contentType:'application/json',addRandomSuffix:false,allowOverwrite:!!etag,...(etag?{ifMatch:etag}:{})});
        recent={books,etag:saved.etag,at:Date.now()};
        return result;
      } catch(error) {
        recent=undefined;
        // First-write collision or an ETag conflict: retry from current storage.
        if (!(error instanceof BlobPreconditionFailedError) && (etag || !/already exists/i.test(error.message))) throw error;
      }
    }
    throw new Error('Concurrent update; please retry.');
  }
  return {
    async list(unread) {return (await snapshot()).books.filter(b=>!unread||!b.read);},
    add(book) {return change(books=>{books.unshift(book);return book;});},
    update(id,read) {return change(books=>{const b=books.find(b=>b.id===id);if(!b)return null;b.read=read;return b;});},
    remove(id) {return change(books=>{const i=books.findIndex(b=>b.id===id);if(i<0)return false;books.splice(i,1);return true;});}
  };
}
export function makeStore() {
  if(process.env.DATABASE_URL) return postgresStore(process.env.DATABASE_URL);
  if(process.env.BLOB_READ_WRITE_TOKEN) return blobStore();
  if(process.env.VERCEL) throw new Error('Persistent storage must be configured on Vercel.');
  return fileStore();
}
