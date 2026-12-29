import { sceneFrame, scenesScript } from '../v3-scenes.mjs';

export const lessonId='v3-ch19';
const scenes={
  massScale:{
    title:'距离标尺 · 两次称重',
    prompt:'如果重新标定距离，哪种质量会偏得更远？让模数差从负值扫到正值，比较两根标尺越过白线的幅度。',
    sliders:[['mod','距离模数改变量',-.5,.5,.005,.3,'等'],['mass','两种方法的共同起点',4,8,.1,6,'M⊙']],
    caption:'圆盘图比较同一角直径对应的两种半径，虚线是原半径。条形图以原质量为 1，白线表示原值。固定接收通量、有效温度、周期、Q 和组成，演化模型采用局部指数 4.5。'
  },
  beatMixer:{
    title:'双模叠加 · 拍与振幅包络',
    prompt:'让两个波峰同时出发。第一次反相时合成振幅能降到零吗？播放相位指针，再减小短周期分量的振幅。',
    sliders:[['days','经过时间',0,16,.01,4,'天'],['short','短周期',2.4,3.2,.05,3,'天'],['amp','短周期分量的相对振幅',.2,1,.05,1]],
    caption:'两根指针的水平投影分别是两个余弦分量。长周期取 4 天，振幅取 1。白线是两分量之和，虚线是振幅包络。只示意线性叠加，不拟合实测星等。'
  },
  binaryOrbit:{
    title:'双星轨道 · 谱线与质量比',
    prompt:'哪颗星绕质心转得更慢？播放轨道后，单独减小倾角，观察两条谱线移动的范围和速度比。',
    sliders:[['phase','轨道相位',0,1,.002,.12],['ratio','造父变星质量 / 伴星质量',1,4,.05,2],['inc','轨道倾角',5,90,1,65,'°']],
    caption:'轨道图始终正对轨道平面，十字为质心。谱线图按倾角投影，两条吸收线分别以各自静止波长为零点，向右表示远离。圆轨道的相对速度取 90 km/s，已扣除质心运动和脉动，星体大小不按比例。'
  }
};
export const types=Object.keys(scenes);
export const render=(a,ui)=>sceneFrame(a,ui,scenes);

export function massModel(v){
  if(v.mod!==undefined){
    const d=10**(v.mod/5);
    return {d,ev:d**(2/4.5),pulse:d**3};
  }
  if(v.short!==undefined){
    const beat=1/(1/v.short-1/4),t=2*Math.PI*v.days;
    return {beat,signal:Math.cos(t/4)+v.amp*Math.cos(t/v.short),
      envelope:Math.hypot(1+v.amp*Math.cos(t/beat),v.amp*Math.sin(t/beat))};
  }
  const k2=90*Math.sin(v.inc*Math.PI/180)/(1+v.ratio);
  return {k1:k2*v.ratio,k2};
}

export const browserScript=scenesScript(massModel,function draw({mountLab,model,panes,sky,sun,heading,line,path,ring,dot,label,wave,tau,C,U}){
  mountLab('massScale',(s,v)=>{
    const [a,b]=panes(s),{d,ev,pulse}=model(v);
    sky(a);
    sun(a,'scale',175,173,85*d);
    ring(a,175,173,85,'#fff',2,'6 5');
    line(a,175,173,175+85*d,173,'white',2);
    dot(a,175,173,3,'white');
    heading(a,0,'推算的半径  /  虚线为原值',`距离比 ${d.toFixed(3)}    半径比 ${d.toFixed(3)}`);
    const x=r=>377+142*r;
    for(const k of [0,.5,1,1.5,2]){
      line(b,x(k),56,x(k),269,k===1?'white':'#35454d',1.5,'3 3');
      label(b,x(k),293,k);
    }
    for(const [r,y,title,color] of [[ev,129,'演化质量',C.mint],[pulse,231,'脉动质量',C.gold]]){
      U.node(b,'rect',{x:377,y:y-15,width:x(r)-377,height:30,fill:color,rx:3});
      line(b,x(1),y-20,x(1),y+20,'white',3);
      label(b,377,y-31,title,color,17,'start');
      label(b,673,y-31,`${(v.mass*r).toFixed(2)} M⊙`,color,17,'end');
    }
    heading(b,350,'质量比  /  相对各自原值','共同起点  '+v.mass.toFixed(1)+' M⊙');
    return `距离模数改变 ${v.mod.toFixed(3)} 等。演化质量为原来的 ${ev.toFixed(3)} 倍，脉动质量为原来的 ${pulse.toFixed(3)} 倍。`;
  },{key:'mod',start:-.5,rate:.095});

  mountLab('beatMixer',(s,v)=>{
    const [a,b]=panes(s),{beat,envelope}=model(v);
    sky(a);
    for(const [r,p,c,dash] of [[107,4,C.gold,'none'],[107*v.amp,v.short,C.blue,'5 4']]){
      const t=tau*v.days/p,x=175+r*Math.cos(t),y=171-r*Math.sin(t);
      ring(a,175,171,r,c,1,dash);
      line(a,175,171,x,y,c,3,dash);dot(a,x,y,6,c);
      line(a,x,y,x,300,c,1,'3 3');dot(a,x,300,4,c);
    }
    line(a,58,300,292,300);
    heading(a,0,'长周期实线  /  短周期虚线',`相对相位 ${(v.days/beat).toFixed(2)} 周`);
    const x=t=>390+17.5*t;
    for(const k of [0,4,8,12,16]){
      line(b,x(k),50,x(k),283);
      label(b,x(k),305,k);
    }
    const series=wave(270,u=>model({...v,days:u*16}));
    for(const [y,amp,fn,c] of [[76,26,t=>Math.cos(t*tau/4),C.gold],[140,26,t=>v.amp*Math.cos(t*tau/v.short),C.blue],[231,26,(_,i)=>series[i].signal,'white']]){
      line(b,390,y,670,y);
      path(b,wave(270,(u,i)=>[x(16*u),y-amp*fn(16*u,i)]),c,2.2);
    }
    for(const sign of [-1,1])path(b,series.map(({envelope:e},i)=>[x(16*i/270),231+26*sign*e]),C.mint,1.6,'4 4');
    line(b,x(v.days),45,x(v.days),285,C.red,2);
    dot(b,x(v.days),231-26*model(v).signal,5,C.red);
    heading(b,350,'长周期、短周期与合成位移','时间（天）');
    return `拍周期 ${beat.toFixed(2)} 天。此刻包络振幅为 ${envelope.toFixed(2)}，最小可到 ${(1-v.amp).toFixed(2)}。`;
  },{key:'days',start:0,rate:1.1});

  mountLab('binaryOrbit',(s,v)=>{
    const [a,b]=panes(s),t=v.phase*tau,{k1,k2}=model(v);
    sky(a);
    line(a,165,177,185,177,'white');line(a,175,167,175,187,'white');
    for(const [r,key,c,size] of [[150*v.ratio/(1+v.ratio),'blue',C.blue,14],[-150/(1+v.ratio),'gold',C.gold,26]]){
      ring(a,175,177,Math.abs(r),c,1.6,key==='gold'?'6 5':'none');
      sun(a,key,175+r*Math.cos(t),177+r*Math.sin(t),size,c,key==='blue'?'#3685f7':'#ec6223');
    }
    heading(a,0,'伴星（小）与造父变星（大）','观察者在轨道面上的投影 ↑');
    const x=u=>526+1.86*u;
    for(const [k,y,name,c] of [[k1,101,'伴星',C.blue],[-k2,211,'造父变星',C.gold]]){
      const vel=k*Math.cos(t);
      label(b,526,y-25,`${name}   ${vel.toFixed(1)} km/s`,c);
      const grad=U.node(U.node(b,'defs',{}),'linearGradient',{id:name==='伴星'?'specA':'specB'});
      for(const [i,color] of ['#425dd8','#00d0d9','#ffed88','#ff703e'].entries())U.node(grad,'stop',{offset:i/3,'stop-color':color});
      U.node(b,'rect',{x:377,y,width:298,height:30,fill:`url(#${grad.id})`});
      line(b,x(vel),y,x(vel),y+30,'#111a2c',6);
      line(b,526,y-5,526,y+33,'white',1.4,'4 5');
      line(b,x(-k),y+38,x(k),y+38,c,2);
      for(const u of [k,-k])line(b,x(u),y+33,x(u),y+43,c,2);
    }
    for(const k of [-70,0,70]) label(b,x(k),290,k);
    heading(b,350,'吸收线  /  括线为速度范围','视向速度（km/s）');
    return `K₁ = ${k1.toFixed(2)} km/s，K₂ = ${k2.toFixed(2)} km/s。K₁/K₂ = ${(k1/k2).toFixed(2)}，伴星取 2.5 M⊙ 时，造父变星为 ${(2.5*v.ratio).toFixed(2)} M⊙。`;
  },{key:'phase',start:0,rate:.1,loop:true});
});
