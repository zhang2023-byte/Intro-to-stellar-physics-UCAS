import test from 'node:test';
import assert from 'node:assert/strict';
import { pressureRatios } from './activities/v3-ch14.mjs';
import { projectedSpeed } from './v3-ch14-nebula.mjs';

test('简并电子压强按各自参考压强归一，八倍密度区分两个极限', () => {
  assert.deepEqual(pressureRatios(1), {nonrelativistic: 1, ultrarelativistic: 1});
  const compressed = pressureRatios(8);
  assert.ok(Math.abs(compressed.nonrelativistic - 32) < 1e-12);
  assert.ok(Math.abs(compressed.ultrarelativistic - 16) < 1e-12);
});

test('膨胀薄壳的视向速率沿中心视线最大，在壳缘归零', () => {
  for (const expansion of [30, 60]) {
    assert.equal(projectedSpeed(0, expansion), expansion);
    assert.equal(projectedSpeed(1, expansion), 0);
    assert.ok(Math.abs(projectedSpeed(0.6, expansion) - 0.8 * expansion) < 1e-12);
  }
});
