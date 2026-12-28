import { sceneFrame, scenesScript } from '../v3-scenes.mjs';

export const lessonId='v3-ch17';
const scenes={
  clusterClock:{
    title:'同龄星团 · 主序的末端',
    prompt:'尘埃增多也会让转折点变红。怎样分辨它和年龄的影响？先播放年龄变化，再单独改变色余，比较下方的主序和空心圆。',
    sliders:[['age','星团年龄',60,130,.2,80,'亿年'],['red','色余 E(B−V)',0,.25,.01,.06,'等']],
    caption:'星场和色星等图取自同一组模拟样本，图中亮星在上。转折质量按寿命幂律计算，星数、星等和分支形状只作示意。纵轴已扣除视距离模数，因此改变色余只平移横坐标。'
  },
  shockClock:{
    title:'从核心到表面 · 两种信号',
    prompt:'如果恒星的包层更厚，哪一个信号会推迟？调好厚度和速度，再播放坍缩后的过程，观察冲击波何时越过虚线。',
    sliders:[['hours','坍缩后时间',0,6,.01,1.45,'小时'],['depth','包层厚度',4000,12000,100,9000,'万 km'],['speed','冲击波平均速度',6000,18000,500,10000,'km/s']],
    caption:'剖面按包层厚度归一化。取冲击波形成时间 30 秒，中微子逸出记为零时刻，忽略两种信号到地球的共同路程和表面光程差。爆发纹理只表示到达表面，不表示实测光度。'
  }
};
export const types=Object.keys(scenes);
export const render=(a,ui)=>sceneFrame(a,ui,scenes);

export function clusterModel({age,hours,depth,speed}){
  if(age!==undefined) return (100/age)**.4;
  const travel=depth*1e4/speed;
  return {arrival:(travel+30)/3600, progress:Math.max(0,(hours*3600-30)/travel)};
}

export const browserScript=scenesScript(clusterModel,function draw({mountLab,panes,model,sky,heading,paint,sun,noise,path,dot,ring,label,line,wave,tau,C}){
  mountLab('clusterClock',(s,v)=>{
    const [a,b]=panes(s),m=model(v);
    sky(a);
    const bend=.55+(.99-m)*.86, top=4+5*(1-m);
    const xy=(color,mag)=>[388+158*(color+v.red),56+29*mag];
    const main=mag=>[bend+.172*(mag-top),mag];
    const giant=t=>[bend+.48*(1-Math.exp(-5*t))+.24*t,top-(top-.24)*t*t];
    const turn=xy(...main(top));
    for(let i=0;i<650;i++){
      const q=146*Math.pow(noise(i),1.62),th=i*2.39996;
      const evolved=i%14===0;
      const sample=noise(1100+i);
      // Keep faint members fixed while the bright end of the main sequence retreats.
      const [color,mag]=evolved?giant(sample):main(sample<.3?top+sample/.3*(4.8-top):4.8+4.5*(sample-.3));
      const c=color+v.red>.97?'#ffb46c':color+v.red>.72?'#fff2bd':'#a3d8ff';
      const r=(8.6-mag)*.21+.28;
      const x=175+q*Math.cos(th),y=176+.9*q*Math.sin(th);
      if(r>1.48) {
        line(a,x-4*r,y,x+4*r,y,c,.7);
        line(a,x,y-4*r,x,y+4*r,c,.7);
      }
      dot(a,x,y,r,c,{opacity:.83});
      if(i<320){
        const [X,Y]=xy(color+.065*(noise(2000+i)-.5),mag+.22*(noise(3000+i)-.5));
        dot(b,X,Y,r+.85,c,{opacity:.48});
      }
    }
    for(const k of [0,2,4,6,8]){
      const y=xy(0,k)[1];
      line(b,385,y,686,y,'#37515d');label(b,370,y+5,k);
    }
    for(const c of [.4,.8,1.2,1.6])label(b,388+c*158,314,c,C.muted,15);
    path(b,[xy(...main(7.95)),...wave(50,t=>xy(...giant(t)))],C.mint,1.6);
    ring(b,...turn,10,C.gold,2.5);
    heading(a,0,'球状星团  /  同龄快照',v.age.toFixed(1)+' 亿年');
    heading(b,350,'V 星等  /  已减视距离模数','B−V     蓝 → 红');
    return `转折质量约 ${m.toFixed(3)} M⊙。空心圆处的 B−V 为 ${(bend+v.red).toFixed(2)}，扣除红化后为 ${bend.toFixed(2)}。`;
  },{key:'age',start:60,rate:5});

  mountLab('shockClock',(s,v)=>{
    const [a,b]=panes(s),{progress:f,arrival:h}=model(v);
    sky(a);
    const burst=f>=1;
    const glow=paint(a,'shell',[[0,'#343463'],[.55,'#703148'],[.98,'#ed8042'],[1,'#ffc877']]);
    dot(a,175,177,117,glow);
    for(let k=0;k<45;k++){
      path(a,wave(90,t=>{
        const r=22+2*k+2.8*Math.sin(t*44+k*.39)+noise(k+t)*2;
        return [175+r*Math.cos(t*tau),177+r*Math.sin(t*tau)];
      }),k%2?'#fdc66b':'#381a40',.55).setAttribute('opacity',.48);
    }
    if(burst)for(let i=0;i<115;i++){
      const t=tau*i/115, r=121+noise(i)*22;
      line(a,175+106*Math.cos(t),177+106*Math.sin(t),175+r*Math.cos(t),177+r*Math.sin(t),i%2?C.gold:'#fff',1+noise(i)*2);
    }
    ring(a,175,177,119,'white',1.8,'5 5');
    if(f>0){
      const r=Math.min(f,1)*117;
      dot(a,175,177,r,paint(a,'front',[[0,'#221844'],[.85,'#354d94'],[1,'#95faff']]));
      ring(a,175,177,r,'#fff',2);
    }
    sun(a,'core',175,177,8,'#cdfcff','#61b9eb');
    heading(a,0,'蓝白环 · 冲击波前沿',burst?'冲击波到达表面':f>0?`已穿过 ${(f*100).toFixed(1)}% 的包层`:'冲击波尚未形成');
    const X=t=>378+47*t;
    for(let i=0;i<=6;i++){
      line(b,X(i),98,X(i),151,'#344754');
      line(b,X(i),204,X(i),273,'#344754');
      label(b,X(i),296,i,C.muted);
    }
    for(const [y,x,title,c] of [[133,0,'中微子逸出',C.blue],[239,h,'光学增亮',C.gold]]){
      label(b,383,y-50,title,c,17,'start');
      line(b,X(v.hours),y-38,X(v.hours),y+17,'white',2,'5 3');
      line(b,378,y,660,y);
      path(b,wave(160,t=>[X(t*6),y-32*Math.exp(-(((6*t-x)/.08)**2))]),c,2.5,x<=v.hours?'none':'4 4');
      dot(b,X(x),y-32,5,x<=v.hours?c:'#10191d',{stroke:c});
    }
    heading(b,350,'事件时序  /  白线为当前时刻','坍缩后时间（小时）');
    return `穿越时间 ${(h*3600-30).toFixed(0)} 秒，加上 30 秒，光学信号约晚 ${h.toFixed(3)} 小时。${burst?'两种信号都已发出。':'此时只有中微子先行。'}`;
  },{key:'hours',start:0,rate:.48});
});
