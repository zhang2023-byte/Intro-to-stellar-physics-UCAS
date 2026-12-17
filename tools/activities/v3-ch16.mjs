import { labFrame, labRuntime } from '../v3-lab-ui.mjs';

export const lessonId = 'v3-ch16';
export const types = ['v3wd'];

// 示意模型：静力平衡给尺度的标度，再用 L=4πR²σT⁴ 算光度。
// 半径只保留非相对论简并的 R∝M^(-1/3)，1 M⊙ 取约 6000 km 的量级；
// 不包含相对论简并修正，也不是冷却模型计算结果。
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
      + ui.range({ key: 'logteff', label: '表面温度 log T_eff（T_eff 以 K 计）', min: 3.7, max: 5.0, step: 0.05, value: 4.0 }),
    legend: '示意赫罗图：横轴 log T_eff，左热右冷；纵轴 log(L/L⊙)。每条细线对应一个质量（0.2、0.4、0.6、0.8、1.0 M⊙），粗线是当前质量。线越靠下，同样温度下越暗。',
    caption: '半径按非相对论简并的 R∝M^(−1/3) 缩放，1 M⊙ 取约 6000 km 的量级；光度按 L=4πR²σT⁴ 换算。曲线是教学示意，不是冷却模型计算；未画接近 1.4 M⊙ 时相对论简并的修正。',
  });
}

export const browserScript = `(() => {
${labRuntime}
  const coolingPoint = ${coolingPoint.toString()};
  mountLab('v3wd', (svg, values) => {
    svg.dataset.customBox = '0 0 700 400';
    const plot = chart(svg, 70, 40, 550, 290, 5.1, 3.6, -4.6, 1.6, [5.0, 4.6, 4.2, 3.8], [-4, -3, -2, -1, 0, 1]);
    text(svg, 62, 24, 'log L / L⊙');
    text(svg, 345, 388, 'log T_eff（左热右冷）；冷却方向 →', { 'text-anchor': 'middle' });
    for (const m of [0.2, 0.4, 0.6, 0.8, 1.0]) {
      const pts = [5.0, 4.5, 4.0, 3.7].map((t) => { const p = coolingPoint(m, t); return [plot.x(t), plot.y(p.logL)]; });
      U.curve(svg, pts, '#3e5351');
    }
    const { r, logL } = coolingPoint(values.wmass, values.logteff);
    const pts = [5.0, 4.5, 4.0, 3.7].map((t) => { const p = coolingPoint(values.wmass, t); return [plot.x(t), plot.y(p.logL)]; });
    U.curve(svg, pts, C.mint);
    dot(svg, plot.x(values.logteff), plot.y(logL), 8, C.gold, { stroke: '#10191d', 'stroke-width': 2 });
    const km = r * 6.957e5;
    return 'M=' + U.fmt(values.wmass, 2) + ' M⊙、log T_eff=' + U.fmt(values.logteff, 2)
      + '：R≈' + U.fmt(r, 4) + ' R⊙（约 ' + Math.round(km) + ' km），L≈' + U.scientific(Math.pow(10, logL), 2) + ' L⊙。'
      + '质量越大，冷却线越低；沿同一条线向右下移动就是冷却变暗。';
  });
})();`;
