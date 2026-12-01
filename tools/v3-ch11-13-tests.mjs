import test from 'node:test';
import assert from 'node:assert/strict';
import {hayashi,hayashiTeff,coreFrac,profileSegments,trackCentralTemp,trackProfile,DASHED,DOTTED,CIRCLES,TRACK,E_TRACK_STEPS} from './activities/v3-ch11.mjs';
import {integ,matchGaps,SOLUTION} from './activities/v3-ch12.mjs';
import {MODELS,pressureRatio,modelReadout} from './activities/v3-ch13.mjs';
const near=(a,b,tol=1e-9)=>assert.ok(Math.abs(a-b)<tol*Math.max(1,Math.abs(b)),`${a} != ${b}`);
const nearV=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol,`${a} != ${b}`);

test('式(11.5)按图11.3校准，斜率与换算一致',()=>{
 near(hayashi(1,1,45.48,3.668),.5,1e-9);
 // 斜率 9.17：log Teff 增加 1/9.17，log L 增加 1
 near(hayashi(1,1,45.48,3.668+1/9.17)-hayashi(1,1,45.48,3.668),1,1e-6);
 // 质量项：固定 log L，Δlog M=1 → Δlog Teff=1.835/9.17
 const dt=hayashiTeff(10,1,45.48,.5)-hayashiTeff(1,1,45.48,.5);
 near(dt,1.835/9.17,1e-6);
 // 金属丰度项：Δlog κ0=Δlog Z，Δlog Teff=-0.076Δlog Z
 const dz=hayashiTeff(1,100,45.48,.5)-hayashiTeff(1,1,45.48,.5);
 near(dz,-2*.699/9.17,1e-6);
 // E 项：2.27 log(E/40)
 near(hayashi(1,1,32.22,3.7)-hayashi(1,1,45.48,3.7),2.27*Math.log10(32.22/45.48),1e-9);
});

test('辐射核深度随 E 单调，剖面按梯度积分、温度向外递减',()=>{
 const Es=[45.48,45.11,42.62,39.66,32.22];
 for(let i=1;i<Es.length;i++)assert.ok(coreFrac(Es[i])>coreFrac(Es[i-1]));
 for(const E of Es){
  const p=profileSegments(1,1,E,3.56);
  near(p.LOGPGC-p.LOGPG0,8.5,1e-9); // 总深度跨度恒定（示意值）
  near(p.knots[0].t,3.56,1e-9); // 表面锚定式 (11.5) 的 log Teff
  near(p.knots[p.knots.length-1].t,p.logTc,1e-9);
  assert.ok(p.grads[2]<p.grads[1]&&p.grads[1]===.4); // 核段平于绝热段
  for(let i=1;i<p.knots.length;i++)assert.ok(p.knots[i].t>p.knots[i-1].t); // 向内单调升温
 }
 // 外段梯度随 Z 单调增大（κ 越大越陡，图 11.5 的分叉）
 assert.ok(profileSegments(1,100,45.48,3.56).grads[0]>profileSegments(1,1,45.48,3.56).grads[0]);
 // 辐射核使剖面变平：同一表面锚点下中心温度更低（图 11.7）
 assert.ok(profileSegments(1,1,32.22,3.56).logTc<profileSegments(1,1,45.48,3.56).logTc);
});

test('图11.3 收缩轨迹：中心温度维里标度单调上升，终点对齐表13.1',()=>{
 let prev=0;
 for(const [E] of E_TRACK_STEPS){
  const c=CIRCLES[String(E)],prof=trackProfile(1,1,E,c[0],c[1]),tc=10**prof.logTc;
  assert.ok(tc>prev,`中心温度不单调 @E=${E}: ${tc}`);
  prev=tc;
 }
 const start=trackProfile(1,1,45.48,CIRCLES['45.48'][0],CIRCLES['45.48'][1]);
 assert.ok(3e6<10**start.logTc&&10**start.logTc<5e6,`早期中心温度 ${10**start.logTc}`);
 const end=trackProfile(1,1,5,CIRCLES['5'][0],CIRCLES['5'][1]);
 near(10**end.logTc,1.362e7,1e-9); // 表 13.1 零龄太阳
});

test('打靶：RK4 对照解析解，两端匹配 gap 双零',()=>{
 // y=cos x + B sin x，y(1)=0.5 → B=(0.5-cos1)/sin1
 const B=(.5-Math.cos(1))/Math.sin(1);
 const num=integ(0,1,B,1,400);
 near(num.y,.5,1e-8);
 near(num.dy,-Math.sin(1)+B*Math.cos(1),1e-8);
 // 理论解的初始斜率就是 B
 near(SOLUTION.s,B,1e-6);
 // 两端各用理论参数，拟合点两个 gap 同时为零
 const g=matchGaps(SOLUTION.s,SOLUTION.u);
 near(g.gapY,0,1e-7);near(g.gapS,0,1e-6);
 // 方程线性：拟合点响应满足 f(s+δ)+f(s−δ)=2f(s)
 const gp=matchGaps(SOLUTION.s+.05,SOLUTION.u).gapY,gm=matchGaps(SOLUTION.s-.05,SOLUTION.u).gapY;
 near(gp+gm,2*g.gapY,1e-6);
 assert.ok(Math.abs(gp-g.gapY)>1e-4);
});

test('主序模型表值与教材一致，演化后中心量单调上升',()=>{
 // 表 13.1/13.2 太阳、13.6/13.7 A0、13.4/13.5 B0
 near(MODELS.sun.zams.Tc,1.362e7);near(MODELS.sun.now.Tc,1.56e7);
 near(MODELS.sun.zams.Pc,1.49e17);near(MODELS.sun.now.Pc,2.29e17);
 near(MODELS.a0.zams.rho,39.7);near(MODELS.b0.zams.rho,4.50);
 near(MODELS.b0.now.R,8.14);near(MODELS.a0.now.R,2.6);
 for(const key of ['sun','a0','b0']){
  for(const f of ['Tc','Pc','rho'])assert.ok(MODELS[key].now[f]>MODELS[key].zams[f]);
 }
 // B0 中心压强低于太阳零龄（温度高压强低的反例）
 assert.ok(MODELS.b0.zams.Pc<MODELS.sun.zams.Pc);
 near(pressureRatio('b0'),2.06e16/1.49e17,1e-12);
 // 三星读数映射与原表一致
 near(modelReadout('sun','zams').Tc,1.362e7);
 near(modelReadout('b0','now').Pc,2.51e16);
});

test('图11.3数字锚点自洽：交点同时在虚线、点线与轨迹上',()=>{
 const Es=E_TRACK_STEPS.map(s=>s[0]);
 for(let i=1;i<Es.length;i++)assert.ok(Es[i]<Es[i-1]);
 // 下降段（前6阶）光度单调递减；水平段（后3阶）近水平
 for(let i=1;i<=5;i++)assert.ok(CIRCLES[String(Es[i])][1]<CIRCLES[String(Es[i-1])][1]);
 for(let i=6;i<Es.length;i++)assert.ok(Math.abs(CIRCLES[String(Es[i])][1]-CIRCLES[String(Es[i-1])][1])<0.012);
 // 每个 E 的圆圈落在自己的虚线锚点链上（数字化即过点，容差覆盖平滑）
 for(const cv of DASHED){
  const [T,L]=CIRCLES[String(cv.E)];
  const dmin=Math.min(...cv.pts.map(p=>Math.hypot(p[0]-T,(p[1]-L)*6)));
  assert.ok(dmin<0.012,`E=${cv.E} 圆圈偏离虚线 ${dmin.toFixed(4)}`);
 }
 // 点线（斜率 +0.6）过对应圆圈
 for(const [E,T0,L0] of DOTTED){
  const [T,L]=CIRCLES[String(E)];
  nearV(L0+.6*(T-T0),L,0.006);
 }
 // 轨迹穿过全部圆圈；末端近水平向热端
 for(const k in CIRCLES){
  const c=CIRCLES[k];
  const dmin=Math.min(...TRACK.map(p=>Math.hypot(p[0]-c[0],(p[1]-c[1])*6)));
  assert.ok(dmin<0.01,`圆圈 E=${k} 偏离轨迹 ${dmin.toFixed(4)}`);
 }
 const [tA,lA]=TRACK[TRACK.length-3],[tB]=TRACK[TRACK.length-2],[tC,lC]=TRACK[TRACK.length-1];
 assert.ok(tA<tB&&tB<tC&&Math.abs(lC-lA)<0.02);
});
