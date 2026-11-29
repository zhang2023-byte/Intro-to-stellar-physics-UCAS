import {labFrame,labRuntime} from '../v3-lab-ui.mjs';
export const lessonId='v3-ch11';
export const types=['v3hayashi','v3contract'];
// log kappa0 at Z=Zsun. Calibrated so that eq.(11.5) passes through the
// digitized E=45.48 curve of textbook Fig.11.3 at log L=0.5, log Teff=3.668
// (300-dpi scan + circle detection, see work records; the earlier eyeball
// value 3.63 was ~0.04 dex hot).
export const KAPPA0_SUN=(.5-.272+9.17*(3.70-3.668)-2.27*Math.log10(45.48/40))/.699-15.58;
export const E_STEPS=[[45.48,'45.48：完全对流'],[45.11,'45.11：小辐射核'],[42.62,'42.62：辐射核扩大'],[39.66,'39.66：辐射核更大'],[32.22,'32.22：大部分为辐射区']];
// Contraction stages for the Fig.11.3 interactive: E decreases as the star
// contracts; the last three steps walk the horizontal run to the ZAMS.
export const E_TRACK_STEPS=[[45.48,'45.48：完全对流，沿 Hayashi 线下降'],[45.11,'45.11：出现小辐射核'],[42.62,'42.62：辐射核扩大'],[39.66,'39.66：辐射核继续长大'],[32.22,'32.22：辐射核占优，轨迹转弯向热端'],[20,'20：氢开始燃烧'],[10,'10：水平收缩，光度微升趋近主序'],[5,'5：到达主序（零龄主序）']];
export function hayashi(M,Z,E,logTeff){return .272-1.835*Math.log10(M)+9.17*(logTeff-3.70)+2.27*Math.log10(E/40)+.699*(KAPPA0_SUN+15.58+Math.log10(Z));}
export function hayashiTeff(M,Z,E,logL){return 3.70+(logL-.272+1.835*Math.log10(M)-2.27*Math.log10(E/40)-.699*(KAPPA0_SUN+15.58+Math.log10(Z)))/9.17;}
// Schematic radiative-core depth fraction per E step (teaching illustration only).
export function coreFrac(E){return {5:.68,'10':.62,'20':.55,'32.22':.45,'39.66':.30,42.62:.18,45.11:.06,45.48:0}[String(E)]??0;}
// Pressure–temperature profile integrated from the surface inward, after
// textbook Figs. 11.5–11.7: outer radiative-equilibrium layer (gradient
// steepens with kappa, i.e. with Z), adiabatic convective interior (grad 0.4),
// optional radiative-equilibrium core (flatter gradient) for small E.
// Depths in log Pg are schematic; the surface anchor log Teff is from eq.(11.5).
export function profileSegments(M,Z,E,logTeff,LOGPGC=11.0){
 const LOGPG0=2.5,LOGPG1=5.0; // surface, conv-zone top (schematic dex; centre depth passed in)
 const coreDex=coreFrac(E)*6,LOGPGJ=LOGPGC-coreDex;
 const gradCore=.15,gradAd=.4,gradOuter=.18+.22*Math.cbrt(Z);
 const segs=[[LOGPG0,LOGPG1,gradOuter,'outer'],[LOGPG1,LOGPGJ,gradAd,'ad']];
 if(coreDex>0)segs.push([LOGPGJ,LOGPGC,gradCore,'core']);
 let t=logTeff;const knots=[{x:LOGPG0,t}];
 for(const [a,b,g,tag] of segs){t+=g*(b-a);knots.push({x:b,t,g:tag});}
 return {logTc:knots[knots.length-1].t,knots,grads:[gradOuter,gradAd,gradCore],logTeff,LOGPG0,LOGPG1,LOGPGJ,LOGPGC};
}
// Contraction-track profile (Fig. 11.3 demo): as the star contracts the
// pressure column deepens, so the centre heats up. Central temperature follows
// a virial estimate T_c = 1.362e7 K x 0.71 x M / R: the constant anchors the
// track's own ZAMS endpoint (log Teff 3.787, log L -0.198, R~0.71 Rsun) to the
// zero-age solar central temperature of Table 13.1 (1.362e7 K). logL is the
// track point (the circle), NOT the Hayashi line of eq.(11.5) -- past the
// turn the star has left the Hayashi strip.
export function trackCentralTemp(M,Z,E,logTeff,logL){
 const logR=.5*logL-2*(logTeff-3.762);
 const RZAMS=10**(.5*-.198-2*(3.787-3.762)); // 0.709 Rsun, the track's own ZAMS endpoint
 return 1.362e7*RZAMS*M/10**logR;
}
export function trackProfile(M,Z,E,logTeff,logL){
 const logTc=Math.log10(trackCentralTemp(M,Z,E,logTeff,logL)),coreDex=coreFrac(E)*6,gradOuter=.18+.22*Math.cbrt(Z);
 const LOGPGC=5+coreDex+(logTc-logTeff-gradOuter*2.5-.15*coreDex)/.4;
 return profileSegments(M,Z,E,logTeff,LOGPGC);
}
// ---- Textbook Fig. 11.3, digitized from a 300-dpi scan (work records) ----
// Anchors are measured (upper-segment slopes, intersection circles, track);
// curves are smooth paths through the anchors. Coordinates [log Teff, log L].
// Interior constant-E curves (dashed). E<=20 hook coolward at low L, where the
// radiative core detaches them from the Hayashi strip, as in the original.
export const DASHED=[
 {E:45.48,pts:[[3.6523,.95],[3.6711,.42],[3.6786,.18],[3.6828,.05],[3.6860,0],[3.6950,-.25],[3.7038,-.5]]},
 {E:45.11,pts:[[3.6410,.95],[3.6600,.45],[3.6728,.16],[3.6790,0],[3.6890,-.25],[3.6990,-.5]]},
 {E:42.62,pts:[[3.6505,.95],[3.6739,.5],[3.6855,.3],[3.6870,.12],[3.6770,.02],[3.6690,-.02],[3.6652,-.04],[3.6630,-.15],[3.6680,-.30],[3.6880,-.5]]},
 {E:39.66,pts:[[3.6565,.95],[3.6790,.5],[3.6900,.25],[3.6910,.10],[3.6830,0],[3.6720,-.07],[3.6640,-.118],[3.6620,-.20],[3.6700,-.35],[3.6910,-.5]]},
 {E:32.22,pts:[[3.6624,.95],[3.6841,.5],[3.6960,.25],[3.6985,.12],[3.6920,0],[3.6830,-.10],[3.6754,-.196],[3.6730,-.28],[3.6800,-.40],[3.6940,-.5]]},
 {E:20,pts:[[3.6792,.95],[3.6908,.7],[3.7007,.5],[3.7150,.2],[3.7100,0],[3.7040,-.204],[3.7060,-.32],[3.7150,-.5]]},
 {E:10,pts:[[3.6927,.95],[3.7091,.7],[3.7232,.5],[3.7349,.3],[3.7521,0],[3.7646,-.198],[3.7834,-.5]]},
 {E:5,pts:[[3.7049,.95],[3.7377,.5],[3.7742,0],[3.7887,-.198],[3.8000,-.353]]}
];
// Atmospheric constant-E curves (dotted): each passes through its circle anchor
// [E, log Teff, log L] with tilt dlog L/dlog Teff = +0.6 (measured).
export const DOTTED=[[45.48,3.6705,.42],[45.11,3.6728,.16],[42.62,3.6652,-.04],[39.66,3.664,-.118],[32.22,3.6754,-.196],[20,3.704,-.204],[10,3.7646,-.198],[5,3.787,-.198]];
// Intersection circles: dashed-E x dotted-E, all on the track. E=10's circle
// sits between 20 and 5 on the horizontal run (labelled 10,20 in the book).
export const CIRCLES={45.48:[3.6705,.42],45.11:[3.6728,.16],42.62:[3.6652,-.04],39.66:[3.664,-.118],32.22:[3.6754,-.196],20:[3.704,-.204],10:[3.7646,-.198],5:[3.787,-.198]};
// Contraction track: hugs the wholly-convective strip through the circles,
// turns at E=32.22, runs hotward (nearly constant log L) to the ZAMS.
export const TRACK=[[3.6545,.95],[3.6705,.42],[3.6728,.16],[3.6652,-.04],[3.6640,-.118],[3.6754,-.196],[3.7040,-.204],[3.7646,-.198],[3.7870,-.198]];
export function render(a,ui){const r=ui.range;
 if(a.type==='v3contract')return labFrame(a,ui,{title:'图 11.3：一颗 1 M☉ 恒星怎样沿等 E 线收缩到主序',prompt:'拖动滑杆逐级调小 E（恒星收缩、熵下降），看当前恒星位置怎样沿圆圈一步步下降：完全对流时贴着 Hayashi 线走，辐射核长大后轨迹转弯，向热端水平移动，直到氢点火到达主序。',controls:r({key:'Ei',label:'收缩阶段（0 完全对流 → 7 主序）',min:0,max:E_TRACK_STEPS.length-1,step:1,value:0}),legend:'左图：1 M☉、Z☉ 恒星的压强—温度剖面，表面按右图当前圆圈的状态锚定（随阶段逐级下降），E 减小时辐射核向内延伸，中心压强柱随收缩加深；中心温度按维里标度 T_c∝M/R 估计，常数按零龄太阳（表 13.1，1.36×10⁷ K）锚定轨迹终点。右图为教材图 11.3 的构造（Hayashi、Hoshi、Sugimoto 1962），图窗与原图一致（log Teff 3.8→3.6，左热右冷）：灰色长虚线为内部结构的等 E 线（顶部标注 E=5、10、20、32.22、42.62、45.48/45.11，E 越小越热；E≤20 的线在低光度处向冷端弯回，对应辐射核脱离 Hayashi 带）；灰色点线为大气边界条件的等 E 线（右端标注，E=45.48 到 5，微向右下倾）；空心圈为同一 E 的内部线与大气线的交点，即该 E 下恒星的实际位置；深灰粗线为收缩演化轨迹——沿 Hayashi 线下降（完全对流段），E=32.22 圈处转弯，近水平向热端移动，逐级穿过 E=20、10、5 的圆圈，到氢点火到达主序；青色为当前 E 的内部等 E 线，金色为当前的大气等 E 线与圆圈。',caption:'曲线按原图 300 dpi 扫描数字化重描：等 E 线上段斜率、交点圆圈位置与轨迹为实测锚点，段间过渡为平滑插值；E=10 的圆圈按原图轨迹位置内插（原图书作「10,20」合并标注）。左图 log Pg 深度为示意值（同上一交互）。质量与金属丰度对 Hayashi 线位置的影响见上一交互（图 11.4 构造）；本图固定 1 M☉、Z☉，与原图一致。'},{key:'Ei',rate:1.2,start:0,loop:false});
 return labFrame(a,ui,{title:'Hayashi 线：质量、金属丰度与辐射核怎样移动最冷线',prompt:'完全对流的恒星还能更冷吗？先加大金属丰度，看温度剖面与 Hayashi 线往哪边移动；再增大质量，或换小一点的 E 让内部出现辐射核，比较表面温度读数。',controls:r({key:'Ei',label:'绝热常数 E（0 完全对流 → 4 辐射核大）',min:0,max:E_STEPS.length-1,step:1,value:0})+r({key:'logM',label:'质量 log(M/M☉)',min:-.5,max:1.3,step:.01,value:0})+r({key:'logZ',label:'金属丰度 log(Z/Z☉)',min:-1,max:.7,step:.01,value:0}),legend:'左图：恒星的压强—温度剖面，仿教材图 11.5–11.7 的画法——横轴 log Pg 向左增大（左边是恒星内部，右边是表面），纵轴 log T；最外层是辐射平衡段，斜率随 κ（金属丰度）变陡，其内是绝热对流段（∇ad=0.4）；E 减小时中心出现更平的辐射平衡段（虚线标边界）。灰色虚线为参考剖面（1 M☉、Z☉、完全对流），不随滑杆移动。右图为 Hayashi 线图（仿教材图 11.4）：Hayashi 线由式 (11.5) 实算，横轴 log Teff 向左增大（左热右冷）；浅灰虚线为参照线族（M=4、0.5 M☉ 的 Hayashi 线）与主序位置；青色虚线为参考线（1 M☉、Z=Z☉、完全对流），金色实线为当前参数的线，圆点为当前线与 log L=0.5 的交点。单颗恒星的收缩轨迹与等 E 线构造见下一交互（图 11.3）。',caption:'右侧曲线按教材式 (11.5) 计算，式中的 log κ₀ 参考值按图 11.3 中 E=45.48 线在 log L=0.5、log Teff=3.668 处校准（按原图数字化实测，早期目测值 3.63 偏热约 0.04 dex）；κ₀ 取为正比于 Z。参照线族与主序位置仿教材图 11.4（Hayashi、Hoshi、Sugimoto 1962）。左侧剖面仿教材图 11.5（Z 变化改变外段陡度）、图 11.6（质量改变整体高度）、图 11.7（辐射核使中心段变平）三种情形：绝热段斜率取 0.4，外段斜率随 Z 变化，表面温度取式 (11.5) 实算（固定 log L=0.5），中心温度由剖面沿梯度积分得到；log Pg 的绝对深度（表面 2.5、对流区上边界 5.0、中心 11.0）为示意值。式 (11.5) 是完全对流近似的解析式，描述不同质量的 Hayashi 线迹点；图 11.3 中单颗恒星的等熵线与轨迹由数值模型给出，两者倾角不同、不能混画，见下一交互的说明。'},true);
}
export const browserScript=`(()=>{${labRuntime}
 const hayashi=${hayashi.toString()},hayashiTeff=${hayashiTeff.toString()},coreFrac=${coreFrac.toString()},profileSegments=${profileSegments.toString()},trackCentralTemp=${trackCentralTemp.toString()},trackProfile=${trackProfile.toString()},KAPPA0_SUN=${KAPPA0_SUN};
 const DASHED=${JSON.stringify(DASHED)},DOTTED=${JSON.stringify(DOTTED)},CIRCLES=${JSON.stringify(CIRCLES)},TRACK=${JSON.stringify(TRACK)},E_TRACK_STEPS=${JSON.stringify(E_TRACK_STEPS)},E_STEPS=${JSON.stringify(E_STEPS)};
 const M=v=>10**v,Z=v=>10**v,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 // Catmull-Rom sampling through anchors, in data space
 const smooth=(pts,n)=>{n=n||12;const out=[];
  for(let i=0;i<pts.length-1;i++){
   const p0=pts[Math.max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[Math.min(pts.length-1,i+2)];
   for(let j=0;j<n;j++){const t=j/n,t2=t*t,t3=t2*t;
    out.push([.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
              .5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)]);}}
  out.push(pts[pts.length-1]);return out;};
 // split a polyline into visible runs inside the window, mapped to px
 const clip=(pts,win,map)=>{const runs=[];let cur=[];
  for(const p of pts){
   if(p[0]>=win[0]&&p[0]<=win[1]&&p[1]>=win[2]&&p[1]<=win[3]){cur.push(map(p));}
   else if(cur.length){if(cur.length>1)runs.push(cur);cur=[];}}
  if(cur.length>1)runs.push(cur);return runs;};
 const drawRuns=(s,runs,color,dash,w)=>{for(const run of runs)U.curve(s,run,color,dash,{'stroke-width':w});};
 // shared left pane: pressure–temperature profile, textbook Figs. 11.5–11.7
 function paintProfile(l,Mx,Zx,E,xt0,prof0){
  const xt=xt0??hayashiTeff(Mx,Zx,E,.5),teff=10**xt,prof=prof0||profileSegments(Mx,Zx,E,xt);
  const X0=60,X1=330,Y0=64,Y1=318;
  const fx=x=>X0+(X1-X0)*(prof.LOGPGC-x)/(prof.LOGPGC-prof.LOGPG0);
  const fy=t=>Y0+(Y1-Y0)*clamp((7.6-t)/4.3,0,1);
  U.line(l,X0,Y1+8,X1+14,Y1+8,'#3e5351',{'stroke-width':1});
  arrow(l,X0,Y1+6,0,-240,C.muted);
  text(l,X0-34,Y0+4,'log T',{'text-anchor':'middle'});
  text(l,(X0+X1)/2,Y1+30,'log Pg（向左增大）',{'text-anchor':'middle'});
  text(l,X0-4,Y1+30,'中心',{'text-anchor':'middle'});text(l,X1,Y1+30,'表面',{'text-anchor':'middle'});
  arrow(l,X1-8,Y1+22,-46,0,C.muted);
  const refProf=profileSegments(1,1,45.48,hayashiTeff(1,1,45.48,.5));
  U.curve(l,refProf.knots.map(k=>[fx(k.x),fy(k.t)]),C.muted,true,{'stroke-width':1.5});
  const segStyle={outer:[C.blue,false],ad:[C.mint,false],core:[C.gold,true]};
  const segLabel={outer:'辐射平衡 ∇rad',ad:'绝热 ∇ad=0.4',core:'辐射核（更平）'};
  let prev=null;
  for(const k of prof.knots){
   if(prev){
    const col=segStyle[k.g]??[C.blue,false];
    U.curve(l,[[fx(prev.x),fy(prev.t)],[fx(k.x),fy(k.t)]],col[0],col[1],{'stroke-width':3});
   }
   prev=k;
  }
  for(const k of prof.knots){
   if(!k.g)continue;
   const a=prof.knots[prof.knots.indexOf(k)-1];
   let x1=fx(a.x),y1=fy(a.t),x2=fx(k.x),y2=fy(k.t);
   let dx=x2-x1,dy=y2-y1;const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;
   let nx=dy,ny=-dx;if(ny>0){nx=-nx;ny=-ny;}// normal pointing up
   const off=k.g==='core'?-18:16;// core label below its segment
   if(k.g==='outer')text(l,(x1+x2)/2+12,(y1+y2)/2,segLabel[k.g],{'text-anchor':'start','style':'font-size:10px','fill':'#5a6b68'});// steep segment: label to its right
   else text(l,(x1+x2)/2+nx*off,(y1+y2)/2+ny*off,segLabel[k.g],{'text-anchor':'middle','style':'font-size:10px','fill':'#5a6b68'});
  }
  U.line(l,fx(prof.LOGPG1),Y0,fx(prof.LOGPG1),Y1+8,C.muted,{'stroke-dasharray':'3 4','stroke-width':1});
  text(l,fx(prof.LOGPG1)+6,Y0+16,'log Pg1',{'text-anchor':'start'});
  if(coreFrac(E)>0){
   U.line(l,fx(prof.LOGPGJ),Y0,fx(prof.LOGPGJ),Y1+8,C.gold,{'stroke-dasharray':'5 4','stroke-width':1});
   text(l,fx(prof.LOGPGJ)+6,Y0+34,'辐射核边界',{'text-anchor':'start','fill':C.gold});
  }
  dot(l,fx(prof.LOGPGC),fy(prof.logTc),5,C.gold);
  dot(l,fx(prof.LOGPG0),fy(prof.logTeff),5,C.gold);
  text(l,fx(prof.LOGPGC)+10,fy(prof.logTc)-2,'Tc',{'text-anchor':'start'});
  text(l,fx(prof.LOGPG0)-8,fy(prof.logTeff)+4,'Teff ≈ '+Math.round(teff)+' K',{'text-anchor':'end'});
  return {xt,teff};
 }
 // ---- interaction 1: eq.(11.5) Hayashi lines (textbook Fig. 11.4) ----
 mountLab('v3hayashi',(s,v)=>{
  const logM=+v.logM,logZ=+v.logZ,Ei=clamp(Math.round(+v.Ei)||0,0,E_STEPS.length-1),[E,desc]=E_STEPS[Ei],Mx=M(logM),Zx=Z(logZ);
  const [l,r]=panes(s);
  const {xt,teff}=paintProfile(l,Mx,Zx,E);
  const a2=chart(r,405,55,265,250,3.80,3.55,-.5,1.0,[3.8,3.7,3.6],[-.5,0,.5,1]);
  text(r,405,25,'log L / L☉');text(r,535,330+18,'log Teff（向左更热）',{'text-anchor':'middle'});
  const curve=(M2,Z2,E2,color,dash,w)=>{
   const c=hayashi(M2,Z2,E2,0);
   const xLo=Math.max(3.55,(-.5-c)/9.17),xHi=Math.min(3.80,(1.0-c)/9.17);
   if(xHi<=xLo)return;
   U.curve(r,Array.from({length:81},(_,i)=>{const x=xLo+(xHi-xLo)*i/80;return [a2.x(x),a2.y(hayashi(M2,Z2,E2,x))];}),color,dash,{'stroke-width':w??(dash?2:3)});
  };
  curve(4,1,45.48,C.muted,true,1);curve(0.5,1,45.48,C.muted,true,1);
  text(r,a2.x(3.757),a2.y(.6),'M=4',{'text-anchor':'start','style':'font-size:10px','fill':'#5a6b68'});
  text(r,a2.x(3.591),a2.y(.72),'M=0.5',{'text-anchor':'start','style':'font-size:10px','fill':'#5a6b68'});
  const msX0=3.76-.5/5;
  U.curve(r,Array.from({length:41},(_,i)=>{const x=msX0+(3.80-msX0)*i/40;return [a2.x(x),a2.y(5*(x-3.76))];}),C.muted,true,{'stroke-width':1.5});
  text(r,a2.x(3.782),a2.y(.13),'主序',{'text-anchor':'start','style':'font-size:10px','fill':'#5a6b68'});
  curve(1,1,45.48,C.blue,true);curve(Mx,Zx,E,C.mint,false);
  dot(r,a2.x(xt),a2.y(.5),7,C.gold);U.line(r,a2.x(3.80),a2.y(.5),a2.x(3.55),a2.y(.5),C.gold,{'stroke-dasharray':'2 4','stroke-width':1});
  return 'M='+U.fmt(Mx,2)+' M☉，Z/Z☉='+U.fmt(Zx,2)+'，E='+E+'（'+desc.split('：')[1]+'）。固定 log L=0.5 时 Teff≈'+Math.round(teff)+' K（log Teff='+U.fmt(xt,3)+'）。金属丰度增大，最外辐射段变陡，同一光度的星更冷；质量增大或出现辐射核，星更热。';
 },{key:'logM',rate:.15,start:-.5,loop:true});
 // ---- interaction 2: textbook Fig. 11.3 construction (digitized) ----
 mountLab('v3contract',(s,v)=>{
  const Ei=clamp(Math.round(+v.Ei)||0,0,E_TRACK_STEPS.length-1);
  const [E,desc]=E_TRACK_STEPS[Ei];
  const [l,r]=panes(s);
  const c=CIRCLES[String(E)];
  const prof2=trackProfile(1,1,E,c[0],c[1]);
  const {teff}=paintProfile(l,1,1,E,c[0],prof2);
  const a2=chart(r,375,55,265,250,3.80,3.60,-.5,1.05,[3.8,3.7,3.6],[-.5,0,.5,1]);
  text(r,375,25,'log L / L☉');text(r,507,330+18,'log Teff',{'text-anchor':'middle'});
  const win=[3.60,3.80,-.5,1.05];
  const map=p=>[a2.x(p[0]),a2.y(p[1])];
  const REF='#3e5351',REFLB='#5a6b68';
  // dotted atmospheric constant-E curves, L = L0 + .6*(Teff-T0), right-end labels
  const DLB={45.48:['E=45.48',.418],45.11:['45.11',.163],42.62:['42.62',-.035],39.66:['39.66',-.140],32.22:['32.22',-.205],20:['',0],10:['',0],5:['5',-.426]};
  for(const [E2,T0,L0] of DOTTED){
   const y0=L0+.6*(3.80-T0),y1=L0+.6*(3.605-T0);
   U.line(r,a2.x(3.80),a2.y(y0),a2.x(3.605),a2.y(y1),E2===E?C.gold:REF,{'stroke-dasharray':'1.5 3','stroke-width':E2===E?1.5:1});
   const lb=DLB[String(E2)];
   if(lb&&lb[0])text(r,a2.x(3.607),a2.y(lb[1]),lb[0],{'text-anchor':'start','style':'font-size:9px','fill':E2===E?C.gold:REFLB});
  }
  // dashed interior constant-E curves, current one highlighted
  for(const cv of DASHED){
   const cur=cv.E===E;
   drawRuns(r,clip(smooth(cv.pts),win,map),cur?C.mint:REF,cur?false:true,cur?3:1.5);
  }
  const TOP={45.48:['45.48 / 45.11',3.6480,1.16,'m'],45.11:['',0,0,''],42.62:['42.62',3.6535,1.05,'s'],39.66:['',0,0,''],32.22:['32.22',3.6629,.98,'s'],20:['20',3.6832,.98,'s'],10:['10',3.6927,.98,'m'],5:['E=5',3.7039,1.05,'m']};
  for(const cv of DASHED){const t=TOP[String(cv.E)];if(t&&t[0]){
   const cur=cv.E===E;
   text(r,a2.x(t[1]),a2.y(t[2]),t[0],{'text-anchor':t[3]==='s'?'start':t[3]==='e'?'end':'middle','style':'font-size:9px','fill':cur?C.gold:REFLB});
  }}
  // contraction track through the circles
  U.curve(r,smooth(TRACK,16).map(map),'#93a8a5',false,{'stroke-width':3,'stroke-linejoin':'round','stroke-linecap':'round'});
  // intersection circles; the current one filled gold
  for(const k in CIRCLES){
   const c=CIRCLES[k],cur=parseFloat(k)===E;
   if(cur)dot(r,a2.x(c[0]),a2.y(c[1]),6,C.gold);
   else dot(r,a2.x(c[0]),a2.y(c[1]),4.5,'none',{stroke:REF,'stroke-width':1.5});
  }
  // annotation: hydrogen ignition (track turn), cf. original figure
  text(r,a2.x(3.7170),a2.y(-.335),'氢开始燃烧',{'text-anchor':'start','style':'font-size:9px','fill':REFLB});
  U.line(r,a2.x(3.7155),a2.y(-.315),a2.x(3.7065),a2.y(-.215),REFLB,{'stroke-width':1});
  return '当前阶段：'+desc+'。恒星位置 log Teff='+U.fmt(c[0],3)+'、log L='+U.fmt(c[1],2)+'（Teff≈'+Math.round(10**c[0])+' K），左图剖面即按此状态锚定，Teff≈'+Math.round(teff)+' K，中心温度 '+U.scientific(10**prof2.logTc)+' K（维里标度估计，随收缩上升）。完全对流阶段恒星沿 Hayashi 线下降；辐射核长大后内部等 E 线脱开 Hayashi 带，轨迹在 E=32.22 处转弯，近水平向热端移动，氢点火后到达主序。';
 },{key:'Ei',rate:1.2,start:0,loop:false});
})();`;
