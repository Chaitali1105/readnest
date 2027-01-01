import express from 'express';
import { randomUUID } from 'node:crypto';
import { makeStore } from './store.js';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function createApp(store=makeStore()) {
 const app=express();
 app.disable('x-powered-by');
 app.use(express.json({limit:'16kb'}));
 app.use('/api', (_req,res,next)=>{res.set('Cache-Control','no-store');next();});
 app.get('/api/health',async (_req,res)=>{await store.list(false);res.json({status:'ok'});});
 app.get('/api/books',async(req,res)=>{if(req.query.read!==undefined && !['false','all'].includes(req.query.read))return res.status(400).json({message:'Use read=false or omit the filter.'});res.json(await store.list(req.query.read==='false'));});
 app.post('/api/books',async(req,res)=>{
  const { title, author }=req.body || {};
  if(typeof title!=='string'||!title.trim())return res.status(400).json({message:'Please enter a book title.'});
  if(typeof author!=='string'||!author.trim())return res.status(400).json({message:'Please enter the author’s name.'});
  if(title.trim().length>200||author.trim().length>200)return res.status(400).json({message:'Title and author must be 200 characters or fewer.'});
  const book=await store.add({id:randomUUID(),title:title.trim(),author:author.trim(),read:false,createdAt:new Date().toISOString()});res.status(201).json(book);
 });
 app.patch('/api/books/:id',async(req,res)=>{
  if(!uuid.test(req.params.id))return res.status(404).json({message:'Book not found.'});
  if(typeof req.body?.read!=='boolean')return res.status(400).json({message:'Reading status must be true or false.'});
  const book=await store.update(req.params.id,req.body.read);if(!book)return res.status(404).json({message:'Book not found.'});res.json(book);
 });
 app.delete('/api/books/:id',async(req,res)=>{if(!uuid.test(req.params.id)||!await store.remove(req.params.id))return res.status(404).json({message:'Book not found.'});res.status(204).end();});
 app.use('/api',(_req,res)=>res.status(404).json({message:'API endpoint not found.'}));
 app.use((err,_req,res,_next)=>{if(err.status===400)return res.status(400).json({message:'Invalid request. Please check your input.'});if(err.status===413)return res.status(413).json({message:'Request is too large.'});console.error(err.message);res.status(500).json({message:'Something went wrong on the server. Please try again.'});});
 return app;
}
