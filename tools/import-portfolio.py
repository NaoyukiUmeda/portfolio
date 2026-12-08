from pathlib import Path
import re,json
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text(encoding='utf-8')
ids=list(dict.fromkeys(re.findall(r'data-video="([^"]+)"',html)))
titles=['Wedding Profile Movie','Band Music Video','Band Music Video','Things in Life','Things in Life','Things in Life','Portfolio Movie']
projects=[{'id':'video-'+str(i+1),'kind':'video','title':titles[i] if i<len(titles) else 'Movie','youtubeId':v,'cover':'https://img.youtube.com/vi/'+v+'/hqdefault.jpg','role':'Director / Editor' if i==0 else None,'publication':'published-existing'} for i,v in enumerate(ids)]
for category,title in [('genkai','水炊き玄海'),('chronoswiss','Chronoswiss'),('kodomo','こどもしゃしんびより'),('portrait','Portrait')]:
    for path in sorted((root/'images/photo').glob(category+'-*.jpg')):
        projects.append({'id':path.stem,'kind':'photo','title':title,'cover':'/'+path.relative_to(root).as_posix(),'role':None,'publication':'published-existing'})
for slug,title in [('kodomoshashinbiyori','こどもしゃしんびより'),('ms-calico','Ms. CALICO')]:
    projects.append({'id':slug,'kind':'web','title':title,'cover':'/images/web/'+slug+'.jpg','role':'Design / Coding','publication':'published-existing'})
(root/'content/portfolio.json').write_text(json.dumps(projects,ensure_ascii=False,indent=2),encoding='utf-8')
print('Imported',len(ids),'videos;',len([p for p in projects if p['kind']=='photo']),'photos;',len([p for p in projects if p['kind']=='web']),'web works')
