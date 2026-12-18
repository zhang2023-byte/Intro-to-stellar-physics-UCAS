import test from 'node:test';
import assert from 'node:assert/strict';
import { coolingPoint } from './activities/v3-ch16.mjs';

test('白矮星冷却线：质量越大半径越小、同温度下越暗，斜率 4', () => {
  const light = coolingPoint(0.5, 4.0);
  const heavy = coolingPoint(1.0, 4.0);
  assert.ok(heavy.r < light.r, '质量更大的白矮星半径更小');
  assert.ok(heavy.r > 0 && light.r > 0, '半径应为正');
  assert.ok(Math.abs((light.logL - heavy.logL) - (2 / 3) * Math.log10(2)) < 1e-12, '固定温度下 logL 的差由 R∝M^(-1/3) 决定');
  const slope = (coolingPoint(1, 4.5).logL - coolingPoint(1, 4.0).logL) / 0.5;
  assert.ok(Math.abs(slope - 4) < 1e-12, '冷却线斜率应为 4');
});
