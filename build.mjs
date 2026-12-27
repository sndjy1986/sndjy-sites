import {cpSync,mkdirSync,rmSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
const out=resolve('dist');
rmSync(out,{recursive:true,force:true});mkdirSync(out,{recursive:true});
cpSync('work',out,{recursive:true});
for(const app of ['shiftreport','dotcamera','distancechecker']){
 execFileSync('npm',['ci'],{cwd:app,stdio:'inherit'});
 execFileSync('npm',['run','build'],{cwd:app,stdio:'inherit'});
 cpSync(app+'/dist',resolve(out,app),{recursive:true});
}
cpSync('shared',resolve(out,'shared'),{recursive:true});
 // Restore absolute shared asset URLs after Vite's base-path rewriting.
 const {readFileSync,writeFileSync}=await import('node:fs');
 for(const app of ['shiftreport','dotcamera','distancechecker']){
  const file=resolve(out,app,'index.html');
  let html=readFileSync(file,'utf8');
  html=html.replaceAll('/'+app+'/shared/','/shared/');
  html=html.replace(/<link[^>]*href="\/shared\/theme\.css(?:\?[^"]*)?"[^>]*>/g,'').replace(/<script[^>]*src="\/shared\/(?:theme|fireworks|snow|holidays)\.js(?:\?[^"]*)?"[^>]*><\/script>/g,'');
  html=html.replace('</head>','<link rel="stylesheet" href="/shared/theme.css?v=14"><script defer src="/shared/theme.js?v=14"></script><script defer src="/shared/fireworks.js?v=14"></script><script defer src="/shared/snow.js?v=14"></script><script defer src="/shared/holidays.js?v=14"></script></head>');
  writeFileSync(file,html);
 }

