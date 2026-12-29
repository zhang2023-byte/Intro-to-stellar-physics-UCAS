import { labFrame, labRuntime } from './v3-lab-ui.mjs';

// Each scene has two 350 x 360 panels. The course runtime stacks them on phones.
export function sceneFrame(a, ui, scenes) {
  const { title, prompt, caption, sliders } = scenes[a.type];
  const controls = sliders.map(([key, label, min, max, step, value, unit]) =>
    ui.range({key, label, min, max, step, value, unit})).join('');
  return labFrame(a, ui, {title, prompt, caption, controls}, true);
}

export function scenesScript(model, draw) {
  return `(() => {
    ${labRuntime.trim()}
    const model = ${model.toString()};
    (${draw.toString()})({...(${instruments.toString()})(U, C, text, dot), model, mountLab, panes, U, C, dot, arrow});
  })();`;
}

function instruments(U, C, text, dot) {
  const tau = 2 * Math.PI;
  const wave = (n, fn) => Array.from({length:n+1}, (_,i) => fn(i/n, i));
  const noise = i => {
    const v = Math.sin(i*134.57+31.17)*7943.37;
    return v-Math.floor(v);
  };
  const label = (g,x,y,value,color='#f3f7f5',size=17,anchor='middle') =>
    text(g,x,y,value,{'text-anchor':anchor,style:`font:500 ${size}px system-ui;fill:${color}`});
  const line = (g,x,y,X,Y,color='#47616a',width=1,dash='none') =>
    U.line(g,x,y,X,Y,color,{'stroke-width':width,'stroke-dasharray':dash});
  const path = (g,points,color,width=2,dash='none',fill='none') =>
    U.node(g,'path',{d:points.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`).join(' '),
      fill,stroke:color,'stroke-width':width,'stroke-linejoin':'round','stroke-dasharray':dash});
  const ring = (g,x,y,r,c,width=1,dash='none') =>
    dot(g,x,y,r,'none',{stroke:c,'stroke-width':width,'stroke-dasharray':dash});
  function paint(g,key,stops) {
    const id=g.ownerSVGElement.closest('.activity').id+'-'+key;
    const grad=U.node(U.node(g,'defs',{}),'radialGradient',{id});
    for (const [at,c,opacity=1] of stops) U.node(grad,'stop',{offset:at,'stop-color':c,'stop-opacity':opacity});
    return `url(#${id})`;
  }
  function sky(g,x=0) {
    U.node(g,'rect',{x:x+2,y:3,width:346,height:350,rx:6,fill:'#08121e'});
    for(let i=1;i<=86;i++) dot(g,x+9+noise(i)*330,10+noise(-i)*332,.3+noise(i+450)**5,
      i%3?'#c7ebff':'#ffdc9a',{opacity:.12+.55*noise(i+12)});
  }
  function sun(g,key,x,y,r,tint='#ff9741',edge='#c63922') {
    dot(g,x,y,1.26*r,paint(g,key+'a',[[0,tint,.7],[.78,tint,.33],[1,tint,0]]));
    dot(g,x,y,r,paint(g,key,[[0,'#fffad5'],[.52,tint],[.94,edge],[1,tint]]));
    // Irregular bright and dark filaments follow the projected stellar limb.
    for(const [k,c] of [[0,'#fff9ce'],[1,'#3d1227']]){
      const d=wave(280,i=>{
        const a=tau*i*107.32, q=r*.96*Math.sqrt(noise(331*i+71*k));
        return `M${(x+q*Math.cos(a)).toFixed(1)},${(y+q*Math.sin(a)).toFixed(1)}l${(-Math.sin(a)*r*.036).toFixed(1)},${(Math.cos(a)*r*.036).toFixed(1)}`;
      }).join('');
      U.node(g,'path',{d,stroke:c,opacity:.24,'stroke-width':Math.max(.8,r*.014),'stroke-linecap':'round'});
    }
  }
  function heading(g,x,title,sub){
    label(g,x+175,29,title,C.mint,18);
    label(g,x+175,337,sub,C.gold);
  }
  return {tau, wave, noise, label, line, path, ring, paint, sky, sun, heading};
}
