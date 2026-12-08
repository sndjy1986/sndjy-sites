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
