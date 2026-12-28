import { sceneFrame, scenesScript } from '../v3-scenes.mjs';

export const lessonId='v3-ch18';
const scenes={
  pulseClock:{
    title:'径向脉动 · 密度与节拍',
    prompt:'同样过了 8 天，哪颗星完成的往返更多？先选平均密度，再播放动画，数一数半径曲线上有几个完整周期。',
    sliders:[['day','经过时间',0,8,.01,2.35,'天'],['rho','平均密度（以太阳平均密度的万分之一为单位）',.25,4,.05,1],['q','脉动常数 Q',.03,.05,.001,.04,'天']],
    caption:'固定平衡半径的显示尺寸，虚线为平衡面。位移按单一正弦模式示意，表面振幅取半径的 18%，内部各层同比例伸缩。颜色表示绝热压缩时升温的趋势，不代表实测光谱。'
  },
  workCycle:{
    title:'跟踪一层气体 · 压强与体积',
    prompt:'体积相同时，气体膨胀和收缩时哪一次压强更高？先看一个完整周期，分清实线与虚线，再让压强峰值提前，观察箭头和净功。',
    sliders:[['phase','周期相位',0,1,.002,.18],['lag','额外压强峰值相对最小体积的延迟',-180,180,5,90,'°'],['excess','额外压强振幅',0,12,.5,8,'%']],
    caption:'横轴为相对体积，纵轴为相对压强。实线向右膨胀，虚线向左压缩。体积振幅 12%，可逆压强取 (V/V₀) 的 −5/3 次方，另加一个可调余弦项。左侧气层厚度随体积变化，截面积固定。'
  }
};
export const types=Object.keys(scenes);
export const render=(a,ui)=>sceneFrame(a,ui,scenes);
export function pulseModel(v){
  if(v.rho!==undefined)return v.q*100/Math.sqrt(v.rho);
  const t=2*Math.PI*v.phase,lag=v.lag*Math.PI/180,b=v.excess/100;
  const volume=1-.12*Math.cos(t);
  return {volume,pressure:volume**(-5/3)+b*Math.cos(t-lag),work:Math.PI*.12*b*Math.sin(lag)};
}
export const browserScript=scenesScript(pulseModel,function draw({mountLab,model,panes,sun,heading,sky,path,line,label,dot,arrow,ring,wave,tau,C,U,noise}){
  mountLab('pulseClock',(s,v)=>{
    const [a,b]=panes(s),p=model(v),n=v.day/p,t=tau*n;
    const hot=Math.cos(t),radius=96*(1-.18*hot);
    sky(a);
    sun(a,'variable',175,177,radius,`hsl(${36+8*hot} 100% ${70+7*hot}%)`,`hsl(${12+5*hot} 78% ${47+8*hot}%)`);
    for(let i=1;i<=4;i++)ring(a,175,177,radius*i/5,'#6c2528',1.1);
    ring(a,175,177,96,'#fff',1.6,'5 5');
    for(let i=0;i<8;i++){
      const x=Math.cos(tau*i/8),y=Math.sin(tau*i/8);
      const r=radius+8,dr=20*Math.sin(t);
      if(Math.abs(dr)>8)arrow(a,175+x*r,177+y*r,x*dr,y*dr,C.mint);
    }
    heading(a,0,'示意剖面  /  箭头为速度',`半径 ${(radius/96).toFixed(3)} R₀`);
    const x=d=>410+32*d,y=d=>175+85*Math.cos(tau*d/p);
    for(const k of [0,2,4,6,8]){
      line(b,x(k),64,x(k),283);
      label(b,x(k),305,k);
    }
    for(const k of [-1,0,1]){
      line(b,410,175-85*k,666,175-85*k,'#496169',1,k?'none':'5 5');
      label(b,380,181-85*k,(1+k*.18).toFixed(2),C.muted,15);
    }
    path(b,wave(220,u=>[x(8*u),y(8*u)]),C.muted,2,'4 4');
    path(b,wave(220,u=>[x(v.day*u),y(v.day*u)]),C.mint,3);
    dot(b,x(v.day),y(v.day),6,C.gold);
    heading(b,350,'半径 / 平衡半径','时间（天）');
    return `P = ${p.toFixed(3)} 天。经过 ${v.day.toFixed(2)} 天，恒星走过 ${n.toFixed(2)} 个周期，${Math.abs(Math.sin(t))<1e-6?'正在折返':Math.sin(t)>0?'正在膨胀':'正在收缩'}。`;
  },{key:'day',start:0,rate:.75});

  mountLab('workCycle',(s,v)=>{
    const [a,b]=panes(s),state=model(v),{volume,pressure,work}=state;
    const top=290-185*volume;
    sky(a);
    U.node(a,'rect',{x:62,y:top,width:226,height:290-top,fill:pressure>1?'#642b24':'#193451'});
    for(let i=0;i<105;i++){
      const q=noise(154+i),h=noise(i);
      dot(a,77+194*q+6*Math.sin(tau*(v.phase*3+h)),top+(290-top)*(.06+.88*h)+5*Math.cos(tau*(v.phase*4+q)),2+noise(i+50)*2,pressure>1?C.gold:C.blue);
    }
    for(const x of [61,289])line(a,x,56,x,292,C.muted,4);
    line(a,60,291,290,291,C.muted,4);
    line(a,62,top,288,top,C.mint,8);
    for(const x of [111,175,239])arrow(a,x,top-5,0,-27*pressure,C.gold);
    heading(a,0,'气层对外施力  /  固定截面',`V/V₀ = ${volume.toFixed(3)}    P/P₀ = ${pressure.toFixed(3)}`);
    const pt=u=>{
      const {volume,pressure}=model({...v,phase:u});
      return [534+(volume-1)*940,186-(pressure-1)*312];
    };
    for(const k of [.8,1,1.2]){
      const y=186-(k-1)*312;
      line(b,410,y,663,y);label(b,381,y+6,k,C.muted);
    }
    for(const k of [.88,1,1.12])label(b,534+(k-1)*940,303,k);
    path(b,wave(120,pt),'none',0,'none',work>=0?'#19443f':'#542c33');
    for(const k of [0,.5]){
      const c=k?C.blue:C.gold;
      path(b,wave(75,u=>pt(k+u/2)),c,2.6,k?'6 4':'none');
      const [x,y]=pt(k+.2),[X,Y]=pt(k+.24);
      arrow(b,x,y,X-x,Y-y,c);
    }
    dot(b,...pt(v.phase),6,'white',{stroke:'#111','stroke-width':2});
    heading(b,350,'相对压强  /  白点为当前状态','相对体积 V/V₀');
    const sign=Math.abs(work)<1e-10?0:work;
    return `每个周期的净功 W/(P₀V₀) = ${sign.toFixed(4)}。${sign>0?'这一层给振动补充能量。':sign<0?'这一层使振动损失能量。':'两条曲线重合，净功为零。'}`;
  },{key:'phase',start:0,rate:.12,loop:true});
});
