import { readFile, writeFile, mkdir, copyFile, access } from 'node:fs/promises';
import path from 'node:path';

// R2: native AE operations through MCP. Source conversion/encoding is separate.
// Frame-based rhythm; 18 distinct photographs + one supplied MV excerpt.
const root=path.resolve('.').replaceAll('\\','/');
const stage=process.argv[2] || 'initialize';
const dir='artifacts/ae-photo-r2';
await mkdir(dir,{recursive:true});
const seq=[
 ['night-sky',30,'cut'],['live',15,'snap'],['lab-detail',15,'cut'],
 ['lab-people',30,'cut'],['lab-colors',18,'cut'],['city',36,'push'],
 ['business-walk',30,'cut'],['business-portrait',18,'cut'],
 ['celebration-full',30,'push'],['celebration-candy',15,'cut'],
 ['celebration-close',15,'cut'],['celebration-moment',24,'cut'],
 ['family-sofa',30,'push'],['baby-arms',15,'cut'],['baby-close',15,'cut'],
 ['family-three',18,'cut'],['family-outdoor',18,'cut'],['family-smile',27,'cut'],
 ['sky',21,'push'],['night-sky',12,'snap']
];
let cursor=0;
const shots=seq.map(([name,frames,transition],i)=>{const s={name,frames,transition,i,start:cursor/24,duration:frames/24};cursor+=frames;return s;});
if(cursor!==432)throw new Error(`Wrong duration: ${cursor}`);
const names=[...new Set(shots.map(s=>s.name).filter(n=>n!=='city'))];
const compName=(kind,s)=>`R2_${kind}_${String(s.i+1).padStart(2,'0')}_${s.name}`;
const masterName=kind=>`hero-${kind}-photo-r2`;
const calls=[];
const op=(operation,args)=>({operation,args});
const batch=(label,ops)=>calls.push({name:'ae_do',label,quiet:true,arguments:{operation:'batch.run',args:{ops,stopOnError:true},timeoutMs:180000},timeout:190000});
const property=name=>['ADBE Transform Group',`ADBE ${name}`];
function keys(ops,comp,layer,prop,times,values){
 ops.push(op('keyframe.set_batch',{comp,layer,property:prop,times,values}));
}
function easedKeys(ops,comp,layer,prop,times,values){
 keys(ops,comp,layer,prop,times,values);
 times.forEach((_,i)=>ops.push(op('keyframe.set_easing',{comp,layer,property:prop,keyIndex:i+1,preset:'ease'})));
}
const smooth=t=>1-Math.pow(1-t,3);
if(stage==='initialize'){
 const current=JSON.parse(await readFile('artifacts/ae-revision-inspected/project.json','utf8')).structuredContent.result;
 if(current.dirty || current.items.some(i=>i.name==='04_PHOTO_R2_MASTER'))throw new Error('Inspect current AE state before initializing this revision.');
 await copyFile('assets/card/ae/naoyuki-showreel.aep',`${dir}/naoyuki-showreel-before-revision.aep`);
 const items=new Map(current.items.map(i=>[i.name,i]));
 const ops=[op('folder.create',{name:'04_PHOTO_R2_MASTER'}),op('folder.create',{name:'05_PHOTO_R2_SHOTS'})];
 for(const name of names)if(!items.has(name))ops.push(op('project.import_file',{path:`${root}/assets/card/ae/source/${name}.jpg`,name}));
 for(const kind of ['mobile','desktop']){
  const width=kind==='mobile'?720:1280,height=kind==='mobile'?1280:720;
  for(const s of shots)ops.push(op('comp.create',{name:compName(kind,s),width,height,fps:24,duration:3,bgColor:[.02,.025,.035]}));
  ops.push(op('comp.create',{name:masterName(kind),width,height,fps:24,duration:18,bgColor:[.02,.025,.035]}));
 }
 batch('initialize',ops);
 calls.push({name:'ae_project_info',label:'items',quiet:true});
}else if(stage==='build'){
 const current=JSON.parse(await readFile(`${dir}/initialized/items.json`,'utf8')).structuredContent.result;
 const items=new Map(current.items.map(i=>[i.name,i]));
 for(const name of names)batch(`source-${name}`,[op('item.move_to_folder',{item:items.get(name).id,folder:'01_SOURCE'})]);
 // Focal points are normalized to the source photograph, with extra headroom
 // for the HTML name overlay. Landscape group photos use a feathered foreground.
 const mobileFocus={
  'night-sky':[.5,.5],live:[.52,.5],'lab-detail':[.53,.5],'lab-people':[.51,.5],
  'lab-colors':[.57,.5],city:[.5,.5],'business-portrait':[.61,.5],
  'celebration-full':[.48,.48],'celebration-candy':[.50,.53],
  'celebration-moment':[.42,.5],'family-sofa':[.56,.5],'baby-arms':[.50,.50],
  'baby-close':[.51,.5],'family-three':[.51,.46],'family-outdoor':[.64,.5],sky:[.5,.5]
 };
 const desktopFocus={'baby-arms':[.50,.35],'celebration-candy':[.5,.43],'celebration-full':[.5,.49],'family-three':[.5,.35],'family-outdoor':[.5,.415],'family-smile':[.5,.45]};
 const portraitLayouts={'business-walk':{scale:68,anchor:[745,600],position:[360,510]},'family-smile':{scale:46,anchor:[900,600],position:[360,515]},'celebration-close':{scale:38,anchor:[1000,600],position:[360,510]},'family-three':{scale:52,anchor:[900,900],position:[360,470]}};
 for(const kind of ['mobile','desktop']){
  const mobile=kind==='mobile',w=mobile?720:1280,h=mobile?1280:720,master=masterName(kind);
  const masterOps=[op('item.move_to_folder',{item:master,folder:'04_PHOTO_R2_MASTER'}),op('comp.set_props',{comp:master,props:{motionBlur:true,shutterAngle:150,motionBlurSamplesPerFrame:16,motionBlurAdaptiveSampleLimit:64}})];
  for(const s of shots){
   const comp=compName(kind,s),source=items.get(s.name==='city'?`city-${kind}`:s.name),layer=`REPLACE_PHOTO_${s.name}`;
   const ops=[op('item.move_to_folder',{item:comp,folder:'05_PHOTO_R2_SHOTS'}),op('comp.set_props',{comp,props:{motionBlur:true,shutterAngle:150}})];
   const special=mobile?portraitLayouts[s.name]:null;
   const cover=Math.max(w/source.width,h/source.height)*100;
   if(special){
    ops.push(op('layer.create_footage',{comp,sourceItemId:source.id,name:'BACKGROUND'}));
    ops.push(op('transform.set',{comp,layer:'BACKGROUND',scale:[cover*1.15,cover*1.15],opacity:65}));
    ops.push(op('effect.add',{comp,layer:'BACKGROUND',matchName:'ADBE Gaussian Blur 2',name:'BACKGROUND_SOFT'}));
    ops.push(op('effect.set_property',{comp,layer:'BACKGROUND',effectIndex:1,property:['ADBE Gaussian Blur 2-0001'],value:75}));
    ops.push(op('effect.set_property',{comp,layer:'BACKGROUND',effectIndex:1,property:['ADBE Gaussian Blur 2-0003'],value:1}));
   }
   ops.push(op('layer.create_footage',{comp,sourceItemId:source.id,name:layer}));
   ops.push(op('layer.set_props',{comp,layer,props:{motionBlur:true,audioEnabled:false,quality:'best',samplingQuality:'bicubic'}}));
   const focus=(mobile?mobileFocus:desktopFocus)[s.name]||[.5,.5];
   const anchor=special?special.anchor:[source.width*focus[0],source.height*focus[1]];
   const center=special?special.position:[w/2,h/2];
   const base=special?special.scale:(!mobile&&s.name==='city'?96:cover*1.045);
   ops.push(op('transform.set',{comp,layer,anchorPoint:anchor,position:center,scale:[base,base]}));
   if(special){
    ops.push(op('mask.add',{comp,layer,name:'FEATHER_EDGE'}));
    ops.push(op('mask.set_path',{comp,layer,maskIndex:1,vertices:[[-400,55],[source.width+400,55],[source.width+400,source.height-55],[-400,source.height-55]],closed:true}));
    ops.push(op('mask.set_props',{comp,layer,maskIndex:1,feather:[0,120]}));
   }
   if(s.name!=='city'){
    const loop=s.i===19,first=s.i===0;
    const end=s.duration+.25,landing=Math.min(8/24,s.duration*.4);
    const times=[],scales=[],positions=[];
    const impulse=s.transition==='snap'?.14:(s.transition==='push'?.035:.055);
    const endScale=base*(s.i%3===0?1.035:1);
    const startScale=base*(1+impulse);
    const dx=special?3:Math.min(w*.014,12),dy=special?2:4;
    const dir=s.i%2?1:-1;
    for(let f=0;f<=Math.round(landing*24);f++){
     const t=f/24,p=smooth(Math.min(1,t/landing));
     times.push(t);
     const value=first?base:(startScale+(base-startScale)*p);
     scales.push([value,value,100]);
     positions.push([center[0]+(first?0:dir*dx*(1-p)),center[1]+(first?0:dy*(1-p)),0]);
    }
    times.push(end);
    scales.push([loop?base:endScale,loop?base:endScale,100]);
    positions.push([center[0]+(loop||first?0:-dir*dx*.5),center[1],0]);
    keys(ops,comp,layer,property('Scale'),times,scales);
    keys(ops,comp,layer,property('Position'),times,positions);
    // Keep the last and first night frame identical for a clean loop.
    if(loop){
     keys(ops,comp,layer,property('Scale'),[.375,.5],[[base,base,100],[base,base,100]]);
     keys(ops,comp,layer,property('Position'),[.375,.5],[[...center,0],[...center,0]]);
    }
   }
   batch(`${kind}-shot-${s.i+1}`,ops);
   const shot=`PHOTO_${String(s.i+1).padStart(2,'0')}_${s.name}`;
   const next=shots[s.i+1],overlap=next?.transition==='push'?.25:0;
   masterOps.push(op('layer.create_footage',{comp:master,sourceItemId:items.get(comp).id,name:shot}));
   masterOps.push(op('layer.set_props',{comp:master,layer:shot,props:{startTime:s.start,inPoint:s.start,outPoint:Math.min(18,s.start+s.duration+overlap),audioEnabled:false,motionBlur:true}}));
   masterOps.push(op('transform.set',{comp:master,layer:shot,scale:[100.8,100.8]}));
   // Two photos travel together for 6 frames, then settle into a sharp photograph.
   if(s.transition==='push'){
    const direction=[5,12].includes(s.i)?1:-1;
    const prev=shots[s.i-1],prevLayer=`PHOTO_${String(prev.i+1).padStart(2,'0')}_${prev.name}`;
    const times=[],incoming=[],outgoing=[];
    for(let f=0;f<=6;f++){
     const p=f/6,e=p*p*(3-2*p),t=s.start+f/24;
     times.push(t);incoming.push([w/2+direction*w*(1-e),h/2,0]);outgoing.push([w/2-direction*w*e,h/2,0]);
    }
    keys(masterOps,master,shot,property('Position'),times,incoming);
    keys(masterOps,master,prevLayer,property('Position'),times,outgoing);
   }
   masterOps.push(op('marker.add_comp',{comp:master,time:s.start,comment:`${s.name} | ${s.frames}f | ${s.transition}`}));
  }
  batch(`${kind}-master`,masterOps);
 }
 calls.push({name:'ae_save_project',label:'save',arguments:{path:`${root}/assets/card/ae/naoyuki-showreel.aep`}});
 calls.push({name:'ae_project_info',label:'built-items',quiet:true});
}else if(stage==='render'){
 const queue=JSON.parse(await readFile('artifacts/ae-revision-inspected/queue.json','utf8')).structuredContent.result.numItems;
 const ops=[];
 for(const [i,kind] of ['mobile','desktop'].entries()){
  const tag=process.env.AE_RENDER_TAG || 'final';
  if(!/^[a-z0-9-]+$/i.test(tag))throw new Error('Use a simple version tag.');
  const outputPath=`${root}/${dir}/hero-${kind}-photo-r2-${tag}.mp4`,queueIndex=queue+i+1;
  let exists=false;try{await access(outputPath);exists=true;}catch{}
  if(exists)throw new Error(`Refusing an overwrite dialog. Use a new AE_RENDER_TAG: ${outputPath}`);
  ops.push(op('render.add_to_queue',{comp:masterName(kind),outputPath}));
  ops.push(op('render.set_output',{queueIndex,renderTemplate:'最良設定',outputTemplate:'H.264 - レンダリング設定を一致 - 15 Mbps',outputPath,timeSpanStart:0,timeSpanDuration:18,skipFrames:0,render:true,includeSourceXMP:false}));
  ops.push(op('render.set_om_settings',{queueIndex,settings:{'Output Audio':'Off','Include Project Link':'false'}}));
 }
 batch('queue',ops);
 calls.push({name:'ae_save_project',label:'save-before-render',arguments:{path:`${root}/assets/card/ae/naoyuki-showreel.aep`}});
 calls.push({name:'ae_do',label:'render',arguments:{operation:'render.start',timeoutMs:120000},timeout:130000});
 calls.push({name:'ae_do',label:'render-status',arguments:{operation:'render.status'}});
 calls.push({name:'ae_save_project',label:'save-rendered',arguments:{path:`${root}/assets/card/ae/naoyuki-showreel.aep`}});
}else throw new Error(`Unknown stage: ${stage}`);
await writeFile(`${dir}/${stage}.json`,JSON.stringify(calls,null,2));
await writeFile(`${dir}/timeline.json`,JSON.stringify(shots,null,2));
console.log(JSON.stringify({stage,calls:calls.length,operations:calls.reduce((n,c)=>n+(c.arguments?.args?.ops?.length||0),0),photographs:names.length,frames:cursor}));
