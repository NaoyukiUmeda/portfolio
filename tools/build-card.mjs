import { readFile, writeFile, mkdir, cp, access } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent, validateContent } from './card/content.mjs';
import { renderCard } from './card/render.mjs';
export async function buildCard({mode='preview',baseUrl=null,outDir='dist'}={}) {
  const root=resolve(fileURLToPath(new URL('../',import.meta.url)));
  const out=resolve(root,outDir);
  if(!out.startsWith(root+'/') && !out.startsWith(root+'\\')) throw Error('出力先はプロジェクト内に限定');
  const content=await loadContent({mode,baseUrl});
  const validation=validateContent(content,{mode});
  if(validation.errors.length) throw Error(validation.errors.join('\n'));
  await mkdir(resolve(out,'card/assets'),{recursive:true});
  for(const name of ['index.html','css','js','images']) await cp(resolve(root,name),resolve(out,name),{recursive:true});
  const aeSources=resolve(root,'assets/card/ae');
  await cp(resolve(root,'assets/card'),resolve(out,'card/assets'),{recursive:true,filter:source=>source!==aeSources&&!source.startsWith(aeSources+sep)});
  const styles=await Promise.all(['tokens','card','motion','completion','intro','owner'].map(n=>readFile(resolve(root,'src/card/styles/'+n+'.css'),'utf8')));
  await writeFile(resolve(out,'card/assets/card.css'),styles.join('\n'));
  await cp(resolve(root,'src/card/client'),resolve(out,'card/assets'),{recursive:true});
  await writeFile(resolve(out,'card/index.html'),renderCard(content));
  await writeFile(resolve(out,'_headers'),'/card/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
  console.log('Built /card/ — '+validation.warnings.join('; '));
  return {outDir:out,files:['card/index.html','card/assets/card.css']};
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const mode=process.argv.find(a=>a.startsWith('--mode='))?.split('=')[1]||'preview';
  const baseUrl=process.argv.find(a=>a.startsWith('--base-url='))?.slice(11)||null;
  await buildCard({mode,baseUrl});
}
