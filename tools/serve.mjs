import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
const mime = {'.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.html':'text/html','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.webm':'video/webm','.woff2':'font/woff2','.txt':'text/plain'};
export async function serve(port = 0, host = '127.0.0.1', directory='dist/site'){
  const root = resolve(directory);
  const server = createServer(async (req,res)=>{
    try {
      const url = new URL(req.url,'http://local/');
      let path = decodeURIComponent(url.pathname);
      if(path.endsWith('/')) path+='index.html';
      const file=resolve(root,'.'+path);
      if(!file.startsWith(root+sep)) throw Error();
      let body=await readFile(file);
      const headers={'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store','Accept-Ranges':'bytes'};
      const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range||'');
      if(range){
        const start=Number(range[1]), end=Math.min(Number(range[2]||body.length-1),body.length-1);
        if(start>end){res.writeHead(416);res.end();return;}
        headers['Content-Range']=`bytes ${start}-${end}/${body.length}`;
        body=body.subarray(start,end+1);
      }
      headers['Content-Length']=body.length;
      res.writeHead(range?206:200,headers);
      res.end(req.method==='HEAD'?null:body);
    }catch{res.writeHead(404);res.end('Missing file');}
  });
  await new Promise((r,j)=>server.on('error',j).listen(port,host,r));
  return {server,url:`http://${host}:${server.address().port}/`};
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  console.log((await serve(Number(process.env.PORT||8080))).url);
}
