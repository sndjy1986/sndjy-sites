import {cpSync,mkdirSync,rmSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
const work=process.argv[2]==='work';
const out=resolve(work?'dist-work':'dist');
rmSync(out,{recursive:true,force:true}); mkdirSync(out,{recursive:true});
if(work){cpSync('work',out,{recursive:true});}
else {
 for(const app of ['shiftreport','dotcamera','distancechecker']){
  execFileSync('npm',['ci'],{cwd:app,stdio:'inherit'});
  execFileSync('npm',['run','build'],{cwd:app,stdio:'inherit'});
  cpSync(app+'/dist',resolve(out,app),{recursive:true});
 }
}
cpSync('shared',resolve(out,'shared'),{recursive:true});
