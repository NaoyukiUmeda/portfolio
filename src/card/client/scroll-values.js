export const clamp=(value,min=0,max=1)=>Math.min(max,Math.max(min,value));
export const range=(value,start,end)=>clamp((value-start)/(end-start));

// 画面への入り始めから抜け終わりまでを0〜1にします。
export function sceneProgress(rect,viewport) {
  return clamp((viewport-rect.top)/Math.max(1,viewport+rect.height));
}

// sticky領域の移動距離から、ヘッダーの高さを差し引きます。
export function introProgress(rect,viewport,headerHeight) {
  return clamp((headerHeight-rect.top)/Math.max(1,rect.height-(viewport-headerHeight)));
}
