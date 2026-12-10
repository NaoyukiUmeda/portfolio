import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

// Generate native MCP operations using the IDs returned by the live AE project.
// No eval.run, direct JSX launch, expressions, or UI automation is used.
const root = path.resolve('.').replaceAll('\\', '/');
const snapshot = JSON.parse(await readFile('artifacts/ae-initialized/items.json', 'utf8')).structuredContent.result;
const items = new Map(snapshot.items.map(i => [i.name, i]));
const sequence = ['night-sky', 'live', 'city', 'business-walk', 'lab-colors', 'family-smile', 'sky'];
const starts = [0, 2.5, 5, 7.5, 10, 12.5, 15];
const calls = [];
const batch = (label, ops) => calls.push({ name: 'ae_do', label, quiet: true, arguments: { operation: 'batch.run', args: { ops, stopOnError: true }, timeoutMs: 90000 }, timeout: 100000 });
const op = (operation, args) => ({ operation, args });

for (const kind of ['mobile', 'desktop']) {
  const mobile = kind === 'mobile';
  const width = mobile ? 720 : 1280, height = mobile ? 1280 : 720;
  const master = `hero-${kind}-ae`;
  const ops = [op('item.move_to_folder', { item: master, folder: '03_MASTER' }), op('comp.set_props', { comp: master, props: { motionBlur: true, shutterAngle: 180, bgColor: [0.025,0.04,0.065] } })];
  for (const [index, name] of sequence.entries()) {
    const shot = `${kind}-${name}`;
    const footage = items.get(name === 'city' ? `city-${kind}` : name);
    const layer = `REPLACE_FOOTAGE_${name}`;
    ops.push(op('item.move_to_folder', { item: footage.id, folder: '01_SOURCE' }));
    ops.push(op('item.move_to_folder', { item: shot, folder: '02_SHOTS' }));
    ops.push(op('comp.set_props', { comp: shot, props: { motionBlur: true, shutterAngle: 180 } }));
    if (mobile && ['family-smile','business-walk'].includes(name)) {
      ops.push(op('layer.create_footage', { comp: shot, sourceItemId: footage.id, name: 'SOFT_BACKGROUND' }));
      ops.push(op('transform.set', { comp: shot, layer: 'SOFT_BACKGROUND', scale: [112,112], position: [width/2,height/2], opacity: 70 }));
      ops.push(op('effect.add', { comp: shot, layer: 'SOFT_BACKGROUND', matchName: 'ADBE Gaussian Blur 2', name: 'BACKGROUND_BLUR' }));
    }
    ops.push(op('layer.create_footage', { comp: shot, sourceItemId: footage.id, name: layer }));
    ops.push(op('layer.set_props', { comp: shot, layer, props: { motionBlur: true, audioEnabled: false, quality: 'best', samplingQuality: 'bicubic' } }));
    const cover = Math.max(width/footage.width, height/footage.height)*100;
    let scale = cover*1.075, anchorPoint = [footage.width/2,footage.height/2], position = [width/2,height/2];
    if (mobile && name === 'business-walk') { scale = 70; anchorPoint = [745,600]; position = [360,520]; }
    if (mobile && name === 'family-smile') { scale = 47; anchorPoint = [900,600]; position = [360,515]; }
    if (!mobile && name === 'city') scale = 96; // Fill the active image, removing baked-in letterbox bars.
    if (!mobile && name === 'family-smile') { scale = 73; anchorPoint = [900,535]; }
    ops.push(op('transform.set', { comp: shot, layer, scale: [scale,scale], anchorPoint, position }));
    ops.push(op('layer.create_footage', { comp: master, sourceItemId: items.get(shot).id, name: `SHOT_${index+1}_${name}` }));
    ops.push(op('layer.set_props', { comp: master, layer: `SHOT_${index+1}_${name}`, props: { startTime: starts[index], inPoint: starts[index], outPoint: Math.min(18,starts[index]+3.125), audioEnabled: false } }));
    if (index > 0) {
      ops.push(op('effect.add', { comp: master, layer: `SHOT_${index+1}_${name}`, matchName: 'ADBE Gaussian Blur 2', name: 'FOCUS_IN' }));
      ops.push(op('effect.add', { comp: master, layer: `SHOT_${index+1}_${name}`, matchName: 'ADBE Linear Wipe', name: 'SOFT_REVEAL' }));
    }
    ops.push(op('marker.add_comp', { comp: master, time: starts[index], comment: `${name} / ${name === 'city' ? 'owner video excerpt' : 'owner photograph'}` }));
  }
  batch(`${kind}-structure`, ops);
}
calls.push({ name: 'ae_layer_info', label: 'effect-properties', quiet: true, arguments: { compNameOrId: 'hero-mobile-ae', layerIndex: 1 } });
calls.push({ name: 'ae_layer_info', label: 'family-properties', quiet: true, arguments: { compNameOrId: 'mobile-family-smile', layerIndex: 'all' } });
calls.push({ name: 'ae_save_project', label: 'save-structure', arguments: { path: `${root}/assets/card/ae/naoyuki-showreel.aep` } });
await writeFile('artifacts/ae-structure.json', JSON.stringify(calls, null, 2));
console.log(`Prepared ${calls.length} MCP calls with ${calls.slice(0,2).reduce((n,c)=>n+c.arguments.args.ops.length,0)} native operations.`);
