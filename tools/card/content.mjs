import { readFile } from 'node:fs/promises';
const root = new URL('../../', import.meta.url);
export async function loadContent({mode='preview',baseUrl=null}={}) {
  const content=JSON.parse(await readFile(new URL('content/card.json',root),'utf8'));
  content.projects=JSON.parse(await readFile(new URL('content/portfolio.json',root),'utf8'));
  return {...content,mode,baseUrl};
}
export function validateContent(content,{mode='preview'}={}) {
  const errors=[],warnings=[];
  for(const [key,value] of Object.entries(content.contacts)) {
    if(value!==null) {
      try { const u=new URL(value); if(u.protocol!=='https:') errors.push(key+': HTTPS URLが必要'); }
      catch { errors.push(key+': URLが不正'); }
    }
  }
  if(!content.contacts.lineUrl) (mode==='production'?errors:warnings).push('LINE URLは準備中');
  if(mode==='production') {
    if(!content.baseUrl?.startsWith('https://')) errors.push('公開ホストが必要');
    if(content.services.some(s=>s.publication==='demo')) errors.push('仮素材・説明が残っています');
  }
  return {errors,warnings};
}
