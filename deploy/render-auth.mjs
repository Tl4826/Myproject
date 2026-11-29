// Portable Node HTTP adapter for the existing authenticated API handlers.
import http from 'node:http';
import email from '../api/email-auth.js';
import social from '../api/social-auth.js';
import diary from '../api/diary.js';

const routes = new Map([['/api/email-auth',email],['/api/social-auth',social],['/api/diary',diary]]);
const port = Number(process.env.PORT || 8080);
const maxBytes = 64 * 1024;
const json = (res,status,data) => {
  if (res.writableEnded) return;
  res.statusCode=status;
  res.setHeader('Content-Type','application/json; charset=utf-8');
  res.setHeader('Cache-Control','private, no-store');
  res.end(JSON.stringify(data));
};
const server=http.createServer(async (req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  try {
    const url=new URL(req.url,'http://localhost');
    if (url.pathname==='/health' && req.method==='GET') return json(res,200,{ok:true,databaseConfigured:Boolean(process.env.DATABASE_URL)});
    const handler=routes.get(url.pathname);
    if (!handler) return json(res,404,{error:'Not found'});
    // Ignore caller-provided forwarded host; use the service's canonical hostname.
    const host=process.env.RENDER_EXTERNAL_HOSTNAME || req.headers.host;
    if (!host) return json(res,400,{error:'Invalid host'});
    const origin=req.headers.origin;
    if (origin && origin !== 'https://'+host && !(host.startsWith('localhost:') && origin==='http://'+host)) return json(res,403,{error:'Origin not allowed'});
    const headers={...req.headers,host,'x-forwarded-host':host};
    let body={};
    if (['POST','PATCH'].includes(req.method)) {
      if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) return json(res,415,{error:'JSON required'});
      let size=0;const chunks=[];
      for await(const chunk of req){size+=chunk.length;if(size>maxBytes){json(res,413,{error:'Request too large'});return;}chunks.push(chunk);}
      body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (!body || typeof body!=='object' || Array.isArray(body)) return json(res,400,{error:'Invalid JSON'});
    }
    res.status=function(code){this.statusCode=code;return this;};
    res.json=function(payload){return json(this,this.statusCode,payload);};
    await handler({method:req.method,headers,body,query:Object.fromEntries(url.searchParams)},res);
    if(!res.writableEnded)json(res,500,{error:'Incomplete response'});
  } catch(err) {json(res,err instanceof SyntaxError?400:503,{error:'Request unavailable'});}
});
server.requestTimeout=15000;
server.listen(port,'0.0.0.0');
