import express from 'express';
import { resolve } from 'node:path';
import { createApp } from './app.js';
const app=createApp();
app.use(express.static(resolve('dist')));
app.get('/',(_req,res)=>res.sendFile(resolve('dist/index.html')));
app.listen(process.env.PORT || 3001,()=>console.log('ReadNest server is ready.'));
