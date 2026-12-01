import {labFrame,labRuntime} from '../v3-lab-ui.mjs';
export const lessonId='v3-ch12';
export const types=['v3shoot'];
// RK4 integration of y'' = -y from x0 to x1 in n steps.
export function integ(x0,y0,dy0,x1,n){
 const h=(x1-x0)/n;let y=y0,dy=dy0;
 for(let i=0;i<n;i++){
  const k1y=dy,k1a=-y,k2y=dy+k1a*h/2,k2a=-(y+k1y*h/2),k3y=dy+k2a*h/2,k3a=-(y+k2y*h/2),k4y=dy+k3a*h,k4a=-(y+k3y*h);
  y+=h*(k1y+2*k2y+2*k3y+k4y)/6;dy+=h*(k1a+2*k2a+2*k3a+k4a)/6;
 }
 return {y,dy};
}
// Gaps between the inward and outward solutions at the fitting point x=0.5.
export function matchGaps(s,u){
 const a=integ(0,1,s,.5,100),b=integ(1,.5,u,.5,100);
 return {gapY:a.y-b.y,gapS:a.dy-b.dy};
}
export const SOLUTION={s:-.04789506,u:-.86734871};
export function render(a,ui){const r=ui.range;
 return labFrame(a,ui,{title:'两端打靶：调参数让两条积分曲线在拟合点相接',prompt:'方程 y″+y=0，已知左端 y(0)=1、右端 y(1)=0.5。调整两端各自的初始斜率 s 与 u，看两条曲线何时在 x=0.5 处重合；播放按钮扫描 s，观察 gap 读数怎样过零。',controls:r({key:'s',label:'左端初始斜率 s',min:-.5,max:.5,step:.001,value:.1})+r({key:'u',label:'右端初始斜率 u',min:-1,max:0,step:.001,value:-.5}),legend:'青色实线：从左端积分到拟合点的解；红色虚线：从右端反向积分的解；金色竖带为拟合点 x=0.5；灰色虚线为完整解（s=−0.0479、u=−0.8673），不随滑杆移动。下方读数给出 y 与斜率在拟合点的差值 gapY、gapS，两者同时为零才是完整解。',caption:'演示方程 y″+y=0 的两点边值问题，两端各需一个猜测参数，拟合点处 y 与 y′ 连续给出两个条件，恰好定出 s 与 u——结构与 Schwarzschild 方法相同：C、D 对应这里的 s、u，恒星方程中的 t、p 对应这里的 y。解为 s=−0.0479、u=−0.8673。恒星方程是非线性的，试探修正不会一次到位，但打靶的循环相同。'},true);
}
export const browserScript=`(()=>{${labRuntime}
 const integ=${integ.toString()},matchGaps=${matchGaps.toString()},SOLUTION=${JSON.stringify(SOLUTION)};
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 mountLab('v3shoot',(s,v)=>{
  const sv=clamp(+v.s,-.5,.5),uv=clamp(+v.u,-1,0);
  const [l,r]=panes(s);
  const a1=chart(l,45,55,270,250,0,1,-.6,1.2,[0,.5,1],[-.5,0,.5,1]);
  text(l,180,25,'y(x)：左解（青）与右解（红）');text(l,180,332,'x（拟合点 0.5）',{'text-anchor':'middle'});
  U.line(l,a1.x(.5),55,a1.x(.5),305,C.gold,{'stroke-dasharray':'2 4','stroke-width':2});
  // fixed reference: the complete solution (grey dashed), independent of the sliders
  const solIn=Array.from({length:41},(_,i)=>{const x=.5*i/40;const z=integ(0,1,SOLUTION.s,x,200);return [a1.x(x),a1.y(z.y)];});
  const solOut=Array.from({length:41},(_,i)=>{const x=1-.5*i/40;const z=integ(1,.5,SOLUTION.u,x,200);return [a1.x(x),a1.y(z.y)];});
  U.curve(l,solIn,C.muted,true,{'stroke-width':1.5});U.curve(l,solOut,C.muted,true,{'stroke-width':1.5});
  const inner=Array.from({length:41},(_,i)=>{const x=.5*i/40;const z=integ(0,1,sv,x,200);return [a1.x(x),a1.y(z.y)];});
  const outer=Array.from({length:41},(_,i)=>{const x=1-.5*i/40;const z=integ(1,.5,uv,x,200);return [a1.x(x),a1.y(z.y)];});
  U.curve(l,inner,C.mint,false,{'stroke-width':3});U.curve(l,outer,C.red,true,{'stroke-width':3});
  dot(l,a1.x(.5),a1.y(integ(0,1,sv,.5,200).y),6,C.gold);
  const g=matchGaps(sv,uv);
  const bar=(x,y,val,color,label)=>{const w=100*clamp(val,-1,1);U.line(r,x,y,x+200,y,'#3e5351',{'stroke-width':1});U.line(r,x+100,y-6,x+100,y+6,'#3e5351',{'stroke-width':1});U.node(r,'rect',{x:val>=0?x+100:x+100+w,y:y-7,width:Math.abs(w),height:14,fill:color,opacity:.9});text(r,x,y-16,label,{'text-anchor':'start'});text(r,x+205,y+5,U.fmt(val,4),{'text-anchor':'start'});};
  text(r,405,25,'拟合点处的差值（零才是完整解）');
  bar(405,80,g.gapY,C.mint,'gapY = y左 − y右');
  bar(405,140,g.gapS,C.red,'gapS = 斜率左 − 斜率右');
  const ok=Math.abs(g.gapY)<.005&&Math.abs(g.gapS)<.02;
  text(r,405,200,ok?'两条曲线已相接：解完整。':'两条曲线未相接：继续调整参数。',{'text-anchor':'start'});
  text(r,405,240,'解为 s=−0.0479、u=−0.8673。',{'text-anchor':'start'});
  return 's='+U.fmt(sv,3)+'，u='+U.fmt(uv,3)+'。拟合点差值 gapY='+U.fmt(g.gapY,4)+'，gapS='+U.fmt(g.gapS,4)+'。'+(ok?'两端解在 x=0.5 处衔接，得到完整解。':'两端解尚未衔接：gap 归零才是完整解。');
 },{key:'s',rate:-.02,start:.5});
})();`;
