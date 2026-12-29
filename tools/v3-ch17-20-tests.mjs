import test from 'node:test';
import assert from 'node:assert/strict';
import { clusterModel } from './activities/v3-ch17.mjs';
import { pulseModel } from './activities/v3-ch18.mjs';
import { massModel } from './activities/v3-ch19.mjs';
import { cloudModel } from './activities/v3-ch20.mjs';

const near=(value,target,tolerance=1e-9)=>assert.ok(Math.abs(value-target)<tolerance,`${value} vs ${target}`);

test('转折质量反解主序寿命；冲击波在形成前不传播',()=>{
  for(const age of [60,100,130]) near(100*clusterModel({age})**-2.5,age);
  const shell={depth:9000,speed:10000};
  near(clusterModel({...shell,hours:0}).progress,0);
  near(clusterModel({...shell,hours:9030/3600}).progress,1);
  near(clusterModel({...shell,hours:0}).arrival*3600,9030);
});

test('周期随平均密度的平方根反比变化；闭合回路数值积分与净功公式一致',()=>{
  near(pulseModel({rho:1,q:.04}),4);
  near(pulseModel({rho:4,q:.04}),2);
  for(const lag of [-180,-90,0,30,90,180]){
    const at=phase=>pulseModel({phase,lag,excess:8});
    let last=at(0),area=0;
    for(let i=1;i<=2048;i++){
      const next=at(i/2048);
      area+=(last.pressure+next.pressure)/2*(next.volume-last.volume);
      last=next;
    }
    near(area,last.work,1e-7);
  }
});

test('距离模数对两种质量的影响；拍频包络和双线轨道投影',()=>{
  const {d,ev,pulse}=massModel({mod:.3});
  assert.deepEqual([d,ev,pulse].map(x=>x.toFixed(3)),['1.148','1.063','1.514']);
  near(d**2,ev**4.5);
  near(pulse,1.51356,1e-5);
  near(massModel({short:3,amp:1,days:6}).envelope,0);
  near(massModel({short:3,amp:.7,days:12}).signal,1.7);
  for(const inc of [5,30,90]){
    const {k1,k2}=massModel({ratio:2,inc});
    near(k1/k2,2);
    near(k1+k2,90*Math.sin(inc*Math.PI/180));
  }
});

test('Jeans 质量、散热转折和冻结磁通分别遵守各自的缩放关系',()=>{
  near(cloudModel({mu:1,density:2,temp:10}),300);
  near(cloudModel({mu:2,density:2,temp:20}),300);
  for(const [logrho,m] of [[2,100],[4,10],[6,100]]) near(cloudModel({logrho,knee:4}).mass,m);
  for(const squeeze of [0,50,85]){
    const {r,h,field,rho}=cloudModel({cross:50,squeeze});
    near(field,4);
    near(rho*r*r*h,1);
  }
});
