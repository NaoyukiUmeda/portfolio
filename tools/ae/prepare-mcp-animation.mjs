import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
const root = path.resolve('.').replaceAll('\\','/');
const items = new Map(JSON.parse(await readFile('artifacts/ae-initialized/items.json','utf8')).structuredContent.result.items.map(i=>[i.name,i]));
const names=['night-sky','live','city','business-walk','lab-colors','family-smile','sky'];
const starts=[0,2.5,5,7.5,10,12.5,15];
const calls=[];
const op=(operation,args)=>({operation,args});
const transform=name=>['ADBE Transform Group',name];
function keys(ops,comp,layer,property,times,values,ease=true){
  ops.push(op('keyframe.set_batch',{comp,layer,property,times,values}));
  if(ease) times.forEach((_,i)=>ops.push(op('keyframe.set_easing',{comp,layer,property,keyIndex:i+1,preset:'ease'})));
}
for(const kind of ['mobile','desktop']){
  const mobile=kind==='mobile',w=mobile?720:1280,h=mobile?1280:720,master=`hero-${kind}-ae`,ops=[];
  for(const [i,name] of names.entries()){
    const comp=`${kind}-${name}`,layer=`REPLACE_FOOTAGE_${name}`,footage=items.get(name==='city'?`city-${kind}`:name);
    let begin=Math.max(w/footage.width,h/footage.height)*107.5,end=begin*0.972;
    let from=[w/2-w*.008,h/2+h*.008,0],to=[w/2+w*.008,h/2-h*.008,0];
    if(i%2) [from,to]=[to,from];
    if(mobile&&name==='business-walk'){begin=70;end=68;from=[360,520,0];to=[360,515,0];}
    if(mobile&&name==='family-smile'){begin=47;end=46;from=[360,515,0];to=[360,510,0];}
    if(!mobile&&name==='family-smile'){begin=73;end=71.5;from=[640,360,0];to=[640,360,0];}
    if(name!=='city'){
      keys(ops,comp,layer,transform('ADBE Scale'),[0,.125,3.125],[[begin,begin,100],[begin,begin,100],[end,end,100]]);
      keys(ops,comp,layer,transform('ADBE Position'),[0,.125,3.125],[from,from,to]);
    }
    if(mobile&&['family-smile','business-walk'].includes(name)) {
      ops.push(op('effect.set_property',{comp,layer:'SOFT_BACKGROUND',effectIndex:1,property:['ADBE Gaussian Blur 2-0001'],value:65}));
      ops.push(op('mask.add',{comp,layer,name:'SOFT_PHOTO_EDGE'}));
      ops.push(op('mask.set_path',{comp,layer,maskIndex:1,vertices:[[-400,70],[2200,70],[2200,1130],[-400,1130]]}));
      ops.push(op('mask.set_props',{comp,layer,maskIndex:1,feather:[0,155]}));
    }
    if(i>0){
      const shot=`SHOT_${i+1}_${name}`,t=starts[i];
      keys(ops,master,shot,['ADBE Effect Parade','FOCUS_IN','ADBE Gaussian Blur 2-0001'],[t,t+10/24],[10,0]);
      keys(ops,master,shot,['ADBE Effect Parade','SOFT_REVEAL','ADBE Linear Wipe-0001'],[t,t+13/24],[100,0]);
      ops.push(op('effect.set_property',{comp:master,layer:shot,effectIndex:2,property:['ADBE Linear Wipe-0003'],value:90}));
      ops.push(op('effect.set_property',{comp:master,layer:shot,effectIndex:1,property:['ADBE Gaussian Blur 2-0003'],value:1}));
    }
  }
  ops.push(op('layer.create_footage',{comp:master,sourceItemId:items.get('night-sky').id,name:'LOOP_RETURN'}));
  ops.push(op('layer.set_props',{comp:master,layer:'LOOP_RETURN',props:{inPoint:17.375,outPoint:18,audioEnabled:false}}));
  const nightScale=Math.max(w/1536,h/1025)*107.5;
  ops.push(op('transform.set',{comp:master,layer:'LOOP_RETURN',scale:[nightScale,nightScale],position:[w/2-w*.008,h/2+h*.008]}));
  keys(ops,master,'LOOP_RETURN',transform('ADBE Opacity'),[17.375,17.875],[0,100]);
  ops.push(op('layer.create_solid',{comp:master,name:'BLUE_LIGHT_TRACE',color:[.14,.36,1],width:2,height:h}));
  ops.push(op('layer.set_props',{comp:master,layer:'BLUE_LIGHT_TRACE',props:{motionBlur:true,blendingMode:'add'}}));
  const traceTimes=[],tracePos=[],traceAlpha=[];
  for(const start of starts.slice(1)){traceTimes.push(start-.125,start+.625);tracePos.push([-12,h/2,0],[w+12,h/2,0]);traceAlpha.push(0,0);}
  keys(ops,master,'BLUE_LIGHT_TRACE',transform('ADBE Position'),traceTimes,tracePos);
  const opacityTimes=[0],opacityValues=[0];
  for(const start of starts.slice(1)){opacityTimes.push(start-.125,start+.2083,start+.625);opacityValues.push(0,16,0);}
  opacityTimes.push(18);opacityValues.push(0);
  keys(ops,master,'BLUE_LIGHT_TRACE',transform('ADBE Opacity'),opacityTimes,opacityValues);
  ops.push(op('layer.create_solid',{comp:master,name:'EDITORIAL_TONE',color:[.025,.04,.07]}));
  ops.push(op('transform.set',{comp:master,layer:'EDITORIAL_TONE',opacity:7}));
  ops.push(op('render.add_to_queue',{comp:master,outputPath:`${root}/artifacts/ae-render/hero-${kind}-ae.mov`}));
  const queueIndex=mobile?1:2;
  ops.push(op('render.set_output',{queueIndex,renderTemplate:'最良設定',outputTemplate:'H.264 - レンダリング設定を一致 - 15 Mbps',outputPath:`${root}/artifacts/ae-render/hero-${kind}-ae.mp4`,timeSpanStart:0,timeSpanDuration:18,skipFrames:0,render:true,includeSourceXMP:false}));
  ops.push(op('render.set_om_settings',{queueIndex,settings:{'Output Audio':'Off','Include Project Link':'false'}}));
  calls.push({name:'ae_do',label:`${kind}-animation`,quiet:true,arguments:{operation:'batch.run',args:{ops,stopOnError:true},timeoutMs:120000},timeout:130000});
}
calls.push({name:'ae_do',label:'templates',arguments:{operation:'render.list_templates'}});
calls.push({name:'ae_do',label:'settings',quiet:true,arguments:{operation:'render.get_settings',args:{queueIndex:1,format:'all'}}});
calls.push({name:'ae_save_project',label:'save-animation',arguments:{path:`${root}/assets/card/ae/naoyuki-showreel.aep`}});
await mkdir('artifacts/ae-render',{recursive:true});
await writeFile('artifacts/ae-animation.json',JSON.stringify(calls,null,2));
console.log('Native animation requests prepared.');
