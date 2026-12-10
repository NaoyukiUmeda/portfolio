import {writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('.').replaceAll('\\','/');
const names=['night-sky','live','city','business-walk','lab-colors','family-smile','sky'];
const ops=[];
const add=(operation,args)=>ops.push({operation,args});
add('project.set_settings',{bitsPerChannel:16,workingSpace:''});
for(const name of ['01_SOURCE','02_SHOTS','03_MASTER']) add('folder.create',{name});
for(const name of names.filter(n=>n!=='city')) add('project.import_file',{path:`${root}/assets/card/ae/source/${name}.jpg`,name});
for(const kind of ['mobile','desktop']) add('project.import_file',{path:`${root}/assets/card/ae/source/video/city-${kind}.mp4`,name:`city-${kind}`});
for(const kind of ['mobile','desktop']){
  const width=kind==='mobile'?720:1280,height=kind==='mobile'?1280:720;
  for(const name of [...names.map(n=>`${kind}-${n}`),`hero-${kind}-ae`]) add('comp.create',{name,width,height,fps:24,duration:18});
}
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/ae-initialize.json',JSON.stringify([
  {name:'ae_project_info',label:'preflight',requireEmptyProject:true},
  {name:'ae_do',label:'initialize',quiet:true,arguments:{operation:'batch.run',args:{ops,stopOnError:true}}},
  {name:'ae_project_info',label:'items',quiet:true},
  {name:'ae_do',label:'effects',quiet:true,arguments:{operation:'project.list_effects'}}
],null,2));
console.log('Prepared initialization; mcp-request checks that the existing AE project is empty before making changes.');
