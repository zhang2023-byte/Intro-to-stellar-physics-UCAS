import {labFrame,labRuntime} from '../v3-lab-ui.mjs';
export const lessonId='v3-ch13';
export const types=['v3msmodels'];
// Central values from textbook Tables 13.1/13.2/13.4/13.5/13.6/13.7.
// T in K, P in dyn/cm^2, rho in g/cm^3.
export const MODELS={
 sun:{label:'太阳 1 M☉',zams:{Tc:1.362e7,Pc:1.49e17,rho:80.2,Teff:5610,R:.88,age:'5.4×10⁷ 年'},now:{Tc:1.56e7,Pc:2.29e17,rho:148,Teff:5777,R:1,age:'4.5×10⁹ 年'},core:0,zone:.29,energy:'pp 链（约 T⁴）',conv:'无对流核；有外对流区',ref:'表 13.1、13.2'},
 // A0 演化后 Teff：表 13.7 无 Teff 列（只有中心量、光度与丰度分布），原书未给出，值记 null
 a0:{label:'A0 星 2.5 M☉',zams:{Tc:2.05e7,Pc:1.10e17,rho:39.7,Teff:10800,R:1.97,age:'零龄主序'},now:{Tc:2.50e7,Pc:1.34e17,rho:63.7,Teff:null,R:2.6,age:'2.98×10⁸ 年'},core:.05,zone:0,energy:'中心 CNO，稍外 pp 链并存',conv:'小对流核；无外对流区',ref:'表 13.6、13.7'},
 b0:{label:'B0 星 15 M☉',zams:{Tc:3.04e7,Pc:2.06e16,rho:4.50,Teff:30423,R:5.6,age:'零龄主序'},now:{Tc:3.74e7,Pc:2.51e16,rho:6.51,Teff:27900,R:8.14,age:'8.6×10⁶ 年'},core:.18,zone:0,energy:'CNO 循环（约 T¹⁶）',conv:'大对流核（全混合）；无外对流区',ref:'表 13.4、13.5'}
};
export function modelReadout(key,stage){const m=MODELS[key],d=m[stage];return {Tc:d.Tc,Pc:d.Pc,rho:d.rho,Teff:d.Teff,R:d.R,core:m.core,zone:m.zone};}
export function pressureRatio(key){return MODELS[key].zams.Pc/MODELS.sun.zams.Pc;}
export function render(a,ui){const select=ui.select;
 return labFrame(a,ui,{title:'三类主序星：中心条件与对流结构对照',prompt:'同一套方法算出的三颗星，中心温度高的那颗中心压强也高吗？先在太阳、A0、B0 之间切换，比较中心温度、压强与密度读数，再切到演化后状态看三个量往哪边走；观察结构条上对流核与外对流区的位置。',controls:select({key:'star',label:'恒星',options:[['sun','太阳 1 M☉'],['a0','A0 星 2.5 M☉'],['b0','B0 星 15 M☉']]})+select({key:'stage',label:'演化阶段',options:[['zams','零龄主序'],['now','演化后（年龄见读数）']]}),legend:'左图为半径结构条：从中心（左）到表面（右），橙色为对流核（混合区），蓝色为外对流区；条长与半径的对数成正比，用于跨星比较。右侧读数来自教材模型表，横条按跨星共用的对数刻度定位；灰虚线刻度为太阳零龄主序值（固定参照），便于看出当前星相对太阳的倍数。',caption:'中心温度、压强、密度、有效温度与半径取自教材表 13.1/13.2（太阳）、13.6/13.7（A0）、13.4/13.5（B0）；对流核与外对流区的范围按表边界行与图 13.4 标注为示意宽度。B0 星模型未含质量损失；A0 演化后的有效温度原书未在该表给出（表 13.7 只有中心量、光度与丰度分布），读数与横条留空。'});
}
export const browserScript=`(()=>{${labRuntime}
 const MODELS=${JSON.stringify(MODELS)},modelReadout=${modelReadout.toString()},pressureRatio=${pressureRatio.toString()};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const fmtSci=x=>{const e=Math.floor(Math.log10(x)),m=x/10**e;return U.fmt(m,2)+'×10'+String(e).replace(/-/g,'⁻').replace(/[0-9]/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
 mountLab('v3msmodels',(s,v)=>{
  const key=v.star,stage=v.stage,m=MODELS[key],d=m[stage],z=modelReadout(key,stage);
  const [l,r]=panes(s);
  const W=280,X0=40,fullW=Math.max(30,W*(Math.log10(z.R)+.35)/1.3),xR=X0+fullW;
  text(l,40,22,m.label+'（'+d.age+'）');
  U.line(l,X0,60,X0+300,60,'#3e5351',{'stroke-width':1});
  U.node(l,'rect',{x:X0,y:52,width:Math.max(4,fullW*z.core),height:16,fill:C.red,opacity:.85});
  U.node(l,'rect',{x:X0+Math.max(4,fullW*z.core),y:52,width:Math.max(4,fullW*(1-z.core)),height:16,fill:'#3e5351',opacity:.5});
  if(z.zone>0)U.node(l,'rect',{x:X0+fullW*(1-z.zone),y:52,width:Math.max(4,fullW*z.zone),height:16,fill:C.blue,opacity:.8});
  dot(l,xR,60,5,C.gold);
  text(l,X0,94,'中心',{'text-anchor':'start'});text(l,340,94,'表面',{'text-anchor':'end'});
  text(l,40,120,'橙=对流核（全混合）　蓝=外对流区',{'text-anchor':'start'});
  text(l,40,150,'产能：'+m.energy,{'text-anchor':'start'});
  text(l,40,176,'对流：'+m.conv,{'text-anchor':'start'});
  const rows=[['中心温度 Tc',z.Tc,'K',[7.1,7.6]],['气压 Pc',z.Pc,'dyn/cm²',[16.3,17.4]],['密度 ρc',z.rho,'g/cm³',[1.3,2.2]],['有效温度 Teff',z.Teff,'K',[3.7,4.6]],['半径 R',z.R,'R☉',[-.1,.95]]];
  const sunZ=[MODELS.sun.zams.Tc,MODELS.sun.zams.Pc,MODELS.sun.zams.rho,MODELS.sun.zams.Teff,MODELS.sun.zams.R];
  text(r,405,25,'中心与表面读数（灰虚线=太阳零龄值）');
  rows.forEach(([lab,val,unit,[lo,hi]],i)=>{
   const y=56+i*50;
   if(val==null){text(r,405,y-16,lab+' = 原书未给出',{'text-anchor':'start','fill':C.muted});return;}
   const q=Math.log10(val),frac=clamp((q-lo)/(hi-lo),0,1);
   U.line(r,405,y,640,y,'#3e5351',{'stroke-width':1});
   U.node(r,'rect',{x:405,y:y-7,width:235*frac,height:14,fill:C.mint,opacity:.9});
   const fs=clamp((Math.log10(sunZ[i])-lo)/(hi-lo),0,1),xr=405+235*fs;
   U.line(r,xr,y-9,xr,y+9,C.muted,{'stroke-dasharray':'3 2','stroke-width':1.5});
   text(r,405,y-16,lab+' = '+(i===4?U.fmt(val,2):fmtSci(val))+' '+unit,{'text-anchor':'start'});
  });
  text(r,405,285,'B0 中心压强 = 太阳零龄值 × '+U.fmt(pressureRatio('b0'),2)+'。',{'text-anchor':'start'});
  text(r,405,324,'资料：'+m.ref+'。',{'text-anchor':'start'});
  return m.label+'，'+d.age+'。中心温度 '+fmtSci(z.Tc)+' K，气压 '+fmtSci(z.Pc)+' dyn/cm²，密度 '+U.fmt(z.rho,1)+' g/cm³'+((key==='a0'&&stage==='now')?'':'，Teff='+Math.round(z.Teff)+' K')+'，R='+U.fmt(z.R,2)+' R☉。'+m.conv+'。数据出处 '+m.ref+'。';
 });
})();`;
