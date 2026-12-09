import { labFrame, labRuntime } from '../v3-lab-ui.mjs';

export const lessonId = 'v3-ch15';
export const types = ['v3blueloop'];

// 示意模型：金属丰度 Z 与对流超射 Λ 如何移动蓝回绕的支点与蓝端顶点。
// zFactor = log10(Z/0.02) ≤ 0；低金属时 -zFactor > 0。
export function loopGeometry(zMetal, overshoot) {
  const zFactor = Math.log10(zMetal / 0.02);
  const giant = { logT: 3.62, logL: 3.85 + 0.4 * overshoot - 0.2 * zFactor };
  const tip = {
    logT: 4.28 + 0.12 * (-zFactor),
    logL: giant.logL + 0.35 - 0.3 * zFactor + 0.45 * overshoot,
  };
  return { giant, tip };
}

export function render(activity, ui) {
  return labFrame(activity, ui, {
    title: '蓝回绕：金属丰度与混合怎样改写轨迹',
    prompt: '先降低金属丰度，再把对流超射调大，观察回绕的范围和光度怎样变化。然后播放演化：红端到蓝端与蓝端回红端，哪一段走得更慢？',
    controls: ui.range({ key: 'zmetal', label: '重元素丰度 Z', min: 0.001, max: 0.02, step: 0.001, value: 0.02 })
      + ui.range({ key: 'overshoot', label: '对流超射 Λ / 压力标高', min: 0, max: 1, step: 0.05, value: 0 })
      + ui.range({ key: 'progress', label: '演化进程', min: 0, max: 1, step: 0.01, value: 0.3 }),
    legend: '示意赫罗图：左热右冷。左侧灰线是主序，右侧棕线是巨星支，绿色回环是蓝回绕。环的上升段（红→蓝）画得粗，表示演化慢；下降段画得细，表示回得快。金色竖带是造父变星不稳定带。纵轴横轴均为相对标尺，曲线是教学示意，不是恒星模型计算出的轨道。',
    caption: '只保留两个依赖：金属丰度越低，回绕越亮、越向蓝延伸；对流超射越强，巨星支与蓝端顶点越亮。恒星大部分时间停在蓝端顶点附近，回绕寿命通常只有主序寿命的百分之几。',
  });
}

export const browserScript = `(() => {
${labRuntime}
  const loopGeometry = ${loopGeometry.toString()};
  const quad = (p0, pc, p2, t) => {
    const u = 1 - t;
    return [u * u * p0[0] + 2 * u * t * pc[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * pc[1] + t * t * p2[1]];
  };
  mountLab('v3blueloop', (svg, values) => {
    svg.dataset.customBox = '0 0 700 430';
    const plot = chart(svg, 64, 40, 560, 300, 4.7, 3.5, 2, 6, [4.6, 4.4, 4.2, 4.0, 3.8, 3.6], [2, 3, 4, 5, 6]);
    text(svg, 60, 22, 'log L');
    text(svg, 344, 396, 'log T（左热右冷）', { 'text-anchor': 'middle' });

    U.curve(svg, [[plot.x(4.62), plot.y(2.3)], [plot.x(4.34), plot.y(3.1)], [plot.x(4.02), plot.y(4.15)]], C.muted);
    text(svg, plot.x(4.4), plot.y(3.28) + 30, '主序', { fill: C.muted });

    const band = [4.02, 4.18];
    U.node(svg, 'rect', {
      x: plot.x(band[1]), y: plot.y(5.95),
      width: plot.x(band[0]) - plot.x(band[1]), height: plot.y(2.1) - plot.y(5.95),
      fill: C.gold, opacity: 0.14,
    });
    text(svg, plot.x(4.1), plot.y(5.88), '造父变星不稳定带', { 'text-anchor': 'middle', fill: C.gold });

    const geo = loopGeometry(values.zmetal, values.overshoot);
    const g = [plot.x(geo.giant.logT), plot.y(geo.giant.logL)];
    const b = [plot.x(geo.tip.logT), plot.y(geo.tip.logL)];
    const up = [(g[0] + b[0]) / 2 - 26, (g[1] + b[1]) / 2 - 30];
    const down = [(g[0] + b[0]) / 2 + 30, (g[1] + b[1]) / 2 + 16];

    U.curve(svg, [[g[0] + 20, g[1] + 64], [g[0] + 8, g[1] + 28], g], '#c98a5e');
    text(svg, g[0] + 30, g[1] + 62, '巨星支', { fill: '#c98a5e' });

    const pathOf = (pc) => 'M' + g[0] + ' ' + g[1] + ' Q' + pc[0] + ' ' + pc[1] + ' ' + b[0] + ' ' + b[1];
    U.node(svg, 'path', { d: pathOf(up), fill: 'none', stroke: C.mint, 'stroke-width': 7, 'stroke-linecap': 'round' });
    U.node(svg, 'path', { d: pathOf(down), fill: 'none', stroke: C.mint, 'stroke-width': 2, 'stroke-dasharray': '7 5', 'stroke-linecap': 'round' });
    arrow(svg, g[0] - 30, g[1] - 52, (b[0] - g[0]) * 0.3 + 12, (b[1] - g[1]) * 0.3 - 6, C.mint);
    arrow(svg, b[0] + 34, b[1] + 44, (g[0] - b[0]) * 0.3 - 10, (g[1] - b[1]) * 0.3 + 8, C.muted);
    dot(svg, g[0], g[1], 5, '#c98a5e');
    dot(svg, b[0], b[1], 5, C.mint);

    const p = Math.min(Math.max(values.progress, 0), 1);
    let mark, phase;
    if (p < 0.8) {
      const t = p / 0.8;
      mark = quad(g, up, b, t);
      phase = '红→蓝：核心氦燃烧使核心膨胀、氢壳层供能占比下降，包层收缩增温。此段演化慢，占回绕寿命的约五分之四。';
    } else {
      const t = (p - 0.8) / 0.2;
      mark = quad(b, down, g, t);
      phase = '蓝→红：中心碳核收缩升温，包层再度膨胀。此段壳层外推快，穿越迅速。';
    }
    dot(svg, mark[0], mark[1], 9, C.gold, { stroke: '#10191d', 'stroke-width': 2 });

    return 'Z=' + U.fmt(values.zmetal, 3) + '、Λ=' + U.fmt(values.overshoot, 2)
      + '：蓝端顶点 logT≈' + U.fmt(geo.tip.logT, 2) + '、logL≈' + U.fmt(geo.tip.logL, 2)
      + '。' + phase + ' 恒星大部分时间停在蓝端顶点附近；整条回绕通常只占主序寿命的百分之几。';
  }, { key: 'progress', rate: 0.05, loop: true, start: 0 });
})();`;
