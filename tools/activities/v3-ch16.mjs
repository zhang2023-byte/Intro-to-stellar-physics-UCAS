import { labFrame, labRuntime } from '../v3-lab-ui.mjs';

export const lessonId = 'v3-ch16';
export const types = ['v3wd'];

// 示意模型：半径只保留非相对论简并的质量—半径关系（质量越大半径越小），
// 1 M⊙ 取约 6000 km 的量级（第 1 卷由光度估计的白矮星半径量级）；
// 光度按 L = 4πR²σT⁴ 换算。不包含相对论简并修正，也不是冷却模型计算结果。
export function coolingPoint(mass, logTeff) {
  const r = 0.00863 * Math.pow(mass, -1 / 3);
  const logL = 2 * Math.log10(r) + 4 * (logTeff - Math.log10(5772));
  return { r, logL };
}

export function render(activity, ui) {
  return labFrame(activity, ui, {
    title: '白矮星冷却：质量决定半径，温度沿直线下降',
    prompt: '质量更大的白矮星，在相同表面温度下更亮还是更暗？先猜一猜，再拖动“白矮星质量”滑块看冷却线的位置；然后拖动“表面温度”，让点沿同一条线滑动，观察读数怎样变化。',
    controls: ui.range({ key: 'wmass', label: '白矮星质量 M', min: 0.2, max: 1.0, step: 0.05, value: 0.6, unit: 'M⊙' })
      + ui.range({ key: 'logteff', label: '表面温度 log T（T 为有效温度，K）', min: 3.7, max: 5.0, step: 0.05, value: 4.0 }),
    legend: '示意赫罗图：横轴为有效温度的对数（左热右冷），纵轴为 log(L/L⊙)。灰色虚线是其他质量（0.2、0.4、0.6、0.8、1.0 M⊙ 中每 0.2 一条），粗实线是当前质量。线越靠下，同样温度下越暗。',
    caption: '半径按非相对论简并的质量—半径关系缩放（质量越大半径越小，1 M⊙ 取约 6000 km 的量级）；光度按 L=4πR²σT⁴ 换算。这里的 6000 km 是第 1 卷由光度估计的量级，与正文平均化粗估的约 1400 km 用途不同。曲线是教学示意，不是冷却模型计算；未画接近 1.4 M⊙ 时相对论简并的修正。',
  });
}

export const browserScript = `(() => {
${labRuntime}
  const coolingPoint = ${coolingPoint.toString()};
  mountLab('v3wd', (svg, values) => {
    svg.dataset.customBox = '0 0 500 400';
    const plot = chart(svg, 56, 40, 420, 290, 5.1, 3.6, -4.6, 1.6, [5.0, 4.6, 4.2, 3.8], [-4, -3, -2, -1, 0, 1]);
    text(svg, 48, 24, 'log L / L⊙');
    text(svg, 266, 388, 'log T（左热右冷）；冷却方向 →', { 'text-anchor': 'middle' });
    const pathOf = (pts, color, width, dash) => U.node(svg, 'path', {
      d: pts.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ' ' + y.toFixed(2)).join(' '),
      fill: 'none', stroke: color, 'stroke-width': width,
      ...(dash ? { 'stroke-dasharray': dash } : {})
    });
    const lineAt = (m) => [5.0, 4.5, 4.0, 3.7].map((t) => { const p = coolingPoint(m, t); return [plot.x(t), plot.y(p.logL)]; });
    for (const m of [0.2, 0.4, 0.6, 0.8, 1.0]) {
      if (Math.abs(m - values.wmass) < 1e-9) continue;
      pathOf(lineAt(m), '#5d7476', 2, '6 5');
    }
    const { r, logL } = coolingPoint(values.wmass, values.logteff);
    pathOf(lineAt(values.wmass), C.mint, 4.5);
    dot(svg, plot.x(values.logteff), plot.y(logL), 8, C.gold, { stroke: '#10191d', 'stroke-width': 2 });
    const km = r * 6.957e5;
    return 'M=' + U.fmt(values.wmass, 2) + ' M⊙、log T=' + U.fmt(values.logteff, 2)
      + '：R≈' + U.fmt(r, 4) + ' R⊙（约 ' + Math.round(km) + ' km），L≈' + U.scientific(Math.pow(10, logL), 2) + ' L⊙。'
      + '质量越大，粗线越低；沿同一条线向右下移动就是冷却变暗。';
  });
})();`;
