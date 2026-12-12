import test from 'node:test';
import assert from 'node:assert/strict';
import { loopGeometry } from './activities/v3-ch15.mjs';

test('蓝回绕示意几何：低金属更亮更蓝，超射只抬光度', () => {
  const solar = loopGeometry(0.02, 0);
  const poor = loopGeometry(0.002, 0);
  assert.ok(poor.tip.logL > solar.tip.logL, '金属贫时蓝端顶点应更亮');
  assert.ok(poor.tip.logT > solar.tip.logT, '金属贫时蓝端顶点应更向蓝');
  assert.equal(poor.giant.logT, solar.giant.logT, '巨星支支点温度不变');

  const mixed = loopGeometry(0.02, 1);
  assert.ok(mixed.giant.logL > solar.giant.logL, '超射增强应抬高巨星支');
  assert.ok(mixed.tip.logL > solar.tip.logL, '超射增强应抬高蓝端顶点');
  assert.equal(mixed.tip.logT, solar.tip.logT, '蓝端顶点的温度不随超射移动');

  const boost = mixed.tip.logL - mixed.giant.logL - (solar.tip.logL - solar.giant.logL);
  assert.ok(Math.abs(boost - 0.45) < 1e-12, '超射对环高的额外贡献为 0.45');
});
