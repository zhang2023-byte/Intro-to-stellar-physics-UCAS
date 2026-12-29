import { sceneFrame, scenesScript } from '../v3-scenes.mjs';

export const lessonId='v3-ch20';
const scenes={
  jeansCloud:{
    title:'引力和热压 · 临界质量',
    prompt:'同一团气体加热后，要压得多密才能让引力占上风？选好温度，再逐渐增加密度，观察圆点在哪一侧。',
    sliders:[['density','质量密度比的常用对数',0,5,.01,1.6],['temp','气体温度',10,100,1,20,'K'],['mu','平均粒子质量 μ',1,2.4,.1,1],['cloud','云质量',100,5000,50,1000,'M⊙']],
    caption:'取教材扰动模型的近似值：10 K、μ = 1、参照密度约 1.66×10⁻²⁴ g/cm³ 时为 3000 M⊙。曲线图纵轴为质量的常用对数（太阳单位）。云的大小不按比例，箭头只表示初始合力方向。播放时改变的是密度，不是时间。'
  },
  cloudFragments:{
    title:'从大云到小云 · 碎裂窗口',
    prompt:'冷却能维持得越久，允许坍缩的最小团块会怎样变化？拖动转折位置，播放压缩过程，找出曲线最低点。',
    sliders:[['logrho','密度增幅的常用对数',0,8,.02,4.4],['knee','散热转弱时的对数密度增幅',2,6,.1,5]],
    caption:'曲线图两轴均为常用对数，质量用太阳单位。起始临界质量取 1000 M⊙，虚线前等温，之后取 γ = 5/3 的绝热路径。云团图标出临界质量曾降到 100 和 10 M⊙ 的阶段。图中保留已出现的层次，团块数只作示意。'
  },
  fluxFreezing:{
    title:'磁通冻结 · 沿场和横向压缩',
    prompt:'两种压缩都能提高密度，磁场也都会变强吗？分别改变横向半径和沿场厚度，观察穿过截面的磁力线间距。',
    sliders:[['squeeze','沿场厚度缩短',0,85,.5,52,'%'],['cross','横向半径缩小',0,75,.5,25,'%']],
    caption:'侧视图中磁场朝上，虚线为初始轮廓。沿磁场看去，截面上的点越密，场强越大。固定质量、磁通和磁场方向，假定云始终为均匀椭球。两幅图表示同一束磁通。'
  }
};
export const types=Object.keys(scenes);
export const render=(a,ui)=>sceneFrame(a,ui,scenes);
export function cloudModel(v){
  if(v.temp!==undefined)return 3000*(v.temp/(10*v.mu))**1.5*10**(-v.density/2);
  if(v.knee!==undefined){
    const peak=Math.min(v.logrho,v.knee);
    return {mass:10**(3-peak/2+(v.logrho-peak)/2),peak};
  }
  const r=1-v.cross/100,h=1-v.squeeze/100;
  return {r,h,field:1/r**2,rho:1/(h*r*r)};
}
export const browserScript=scenesScript(cloudModel,function draw({mountLab,model,panes,sky,heading,paint,noise,line,arrow,path,ring,dot,label,wave,tau,C,U}){
  // Layered, seeded gas filaments keep their identity when a slider moves.
  function gas(g,x,y,r,h,seed,fill){
    const group=U.node(g,'g',{transform:`translate(${x} ${y}) scale(${r} ${h})`});
    dot(group,0,0,1,fill);
    for(let i=0;i<9;i++){
      const a=noise(seed+i)*tau,q=.6*noise(seed+i+52);
      dot(group,q*Math.cos(a),q*Math.sin(a),.27+.23*noise(i+1),fill);
    }
    for(let i=0;i<10;i++){
      const a=i*2.4+seed;
      path(group,wave(25,t=>{
        const q=.04+.85*t,b=a+1.3*t+.08*Math.sin(12*t)+.09*noise(seed+i+t);
        return [q*Math.cos(b),q*Math.sin(b)];
      }),i%3?'#ffd59a':'#b7ecff',.009).setAttribute('opacity',.36);
    }
  }
  function mist(g){
    return paint(g,'mist',[[0,'#fff8cd',.95],[.15,'#ffa76d',.85],[.4,'#aa536c',.62],[.65,'#4269ad',.49],[1,'#279fbb',0]]);
  }
  function axes(b,end,min,max){
    const x=t=>400+265*t/end,y=v=>282-222*(v-min)/(max-min);
    for(let i=0;i<=end;i+=end===8?2:1){
      line(b,x(i),60,x(i),282);label(b,x(i),305,i);
    }
    for(let i=min;i<=max;i++){
      line(b,400,y(i),665,y(i));label(b,380,y(i)+5,i);
    }
    heading(b,350,'log₁₀（质量 / M⊙）','log₁₀（密度 / 初始参照密度）');
    return {x,y};
  }
  mountLab('jeansCloud',(s,v)=>{
    const [a,b]=panes(s),crit=model(v),ratio=v.cloud/crit;
    sky(a);
    const radius=110-10*v.density;
    gas(a,175,178,radius,radius,12,mist(a));
    ring(a,175,178,radius,C.blue,1,'3 5');
    const at=Math.abs(ratio-1)<1e-9;
    if(!at)for(let i=0;i<10;i++){
      const c=Math.cos(i*tau/10),d=Math.sin(i*tau/10),r=radius+10,dr=ratio>1?-24:22;
      arrow(a,175+c*r,178+d*r,c*dr,d*dr,ratio>1?C.mint:C.gold);
    }
    heading(a,0,'云的局部示意',at?'临界状态':ratio>1?'引力占优 · 向内':'热压占优 · 向外');
    const {x,y}=axes(b,5,0,5);
    path(b,wave(40,t=>[x(5*t),y(Math.log10(model({...v,density:5*t})))]),C.gold,3);
    const height=y(Math.log10(v.cloud));
    line(b,400,height,665,height,C.mint,2,'6 5');
    dot(b,x(v.density),height,6,'white');
    ring(b,x(v.density),y(Math.log10(crit)),6,C.gold,2);
    return `金线为临界质量 ${crit.toFixed(1)} M⊙。白点为云质量 ${v.cloud} M⊙，${at?'恰好落在线上':ratio>1?'在线上方，满足收缩条件':'在线下方，未达到收缩条件'}。`;
  },{key:'density',start:0,rate:.43});

  mountLab('cloudFragments',(s,v)=>{
    const [a,b]=panes(s),{peak,mass}=model(v),{x,y}=axes(b,8,0,5);
    sky(a);
    const fill=mist(a);
    gas(a,175,170,140,140,17,fill);
    for(let level=1;level<=2;level++){
      if(peak<2*level)continue;
      const scale=Math.min(1,.5+(peak-2*level)*1.8);
      for(let i=0;i<(level===1?5:15);i++){
        const k=i%5,t=k*tau/5+.12*v.logrho,q=75+10*noise(k);
        const angle=Math.floor(i/5)*tau/3+k;
        const d=level===1?0:25;
        const r=scale*(level===1?54:18);
        gas(a,175+q*Math.cos(t)+d*Math.cos(angle),174+q*Math.sin(t)+d*Math.sin(angle),r,r,i+30,fill);
      }
    }
    heading(a,0,'层次示意  /  局部放大',peak>=4?'临界质量曾低至 10 M⊙ 或以下':peak>=2?'临界质量曾低至 100 M⊙ 或以下':'临界质量仍高于 100 M⊙');
    line(b,x(v.knee),47,x(v.knee),282,C.muted,2,'5 5');
    const point=t=>[x(t),y(Math.log10(model({...v,logrho:t}).mass))];
    path(b,[point(0),point(v.knee)],C.mint,3);
    path(b,[point(v.knee),point(8)],C.red,3);
    dot(b,...point(v.logrho),7,C.gold);
    ring(b,...point(v.knee),10,'white',1.5);
    return `${v.logrho<=v.knee?'等温段':'绝热段'}：临界质量 ${mass.toFixed(2)} M⊙。整条路径的最低值为 ${(1000*10**(-v.knee/2)).toFixed(2)} M⊙。`;
  },{key:'logrho',start:0,rate:.6});

  mountLab('fluxFreezing',(s,v)=>{
    const [a,b]=panes(s),{r,h,field,rho}=model(v);
    sky(a);sky(b,350);
    ring(a,175,174,117,C.muted,1.5,'5 4');
    ring(b,525,174,117,C.muted,1.5,'5 4');
    gas(a,175,174,r*117,h*117,4,mist(a));
    U.node(a,'ellipse',{cx:175,cy:174,rx:117*r,ry:117*h,fill:'none',stroke:C.gold,'stroke-width':1.8});
    for(let i=-4;i<=4;i++){
      const X=175+26*i*r;
      line(a,X,50,X,300,C.blue,1.65);
      path(a,[[X-3,60],[X,54],[X+3,60]],C.blue,1.8);
    }
    ring(b,525,174,r*117,C.gold,2.5);
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i*i+j*j<=17)dot(b,525+i*26*r,174+j*26*r,2.5,C.blue);
    heading(a,0,'侧视  /  磁力线向上',`相对密度 ${rho.toFixed(2)}`);
    heading(b,350,'沿场看  /  垂直截面',`相对场强 ${field.toFixed(2)}`);
    return `横截面积剩下 ${(100*r*r).toFixed(2)}%，场强是原来的 ${field.toFixed(2)} 倍。沿场厚度剩下 ${(h*100).toFixed(1)}%，密度为原来的 ${rho.toFixed(2)} 倍。`;
  },{key:'squeeze',start:0,rate:9});
});
