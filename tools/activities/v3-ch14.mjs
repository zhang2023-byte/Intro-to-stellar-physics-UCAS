import { labFrame, labRuntime } from '../v3-lab-ui.mjs';
import { renderNebula, nebulaScript } from '../v3-ch14-nebula.mjs';

export const lessonId = 'v3-ch14';
export const types = ['v3degeneracy', 'v3nebula'];

// Each limit uses its own reference pressure at densityRatio = 1.
export function pressureRatios(densityRatio) {
  return {
    nonrelativistic: densityRatio ** (5 / 3),
    ultrarelativistic: densityRatio ** (4 / 3),
  };
}

export function render(activity, ui) {
  if (activity.type === 'v3nebula') return renderNebula(activity, ui);
  return labFrame(activity, ui, {
    title: '压缩简并电子气',
    prompt: '把密度调到参考值的 8 倍。两种极限下，电子简并压强各增至原来的多少倍？',
    controls: ui.range({key: 'densityRatio', label: '密度比 ρ/ρ₀', min: 1, max: 8, step: 0.25, value: 2}),
    legend: '实线与圆点表示非相对论极限，虚线与方框表示极端相对论极限。两条曲线都以各自参考密度 ρ₀ 处的电子压强 P₀ 归一化。',
    caption: '每克物质的电子数固定，电子完全简并。费米动量远小于电子质量与光速的乘积时用实线，远大于这一乘积时用虚线。在固定密度下略微升温，只要热运动能量仍远小于费米动能，电子简并压强就近似不变。',
  });
}

export const browserScript = `(() => {
${labRuntime}
  const pressureRatios = ${pressureRatios.toString()};
  mountLab('v3degeneracy', (svg, values) => {
    svg.dataset.customBox = '0 0 400 300';
    const plot = chart(svg, 46, 36, 324, 195, 1, 8, 0, 32, [1, 2, 4, 6, 8], [0, 8, 16, 24, 32]);
    text(svg, 46, 20, '压强比 P/P₀');
    text(svg, 208, 284, '密度比 ρ/ρ₀', {'text-anchor': 'middle'});

    const density = values.densityRatio;
    const ratios = pressureRatios(density);
    const currentX = plot.x(density);
    U.line(svg, currentX, plot.y(0), currentX, plot.y(ratios.nonrelativistic), C.muted, {'stroke-dasharray': '2 4'});
    const nonrelativistic = [], ultrarelativistic = [];
    for (let i = 0; i <= 70; i++) {
      const x = 1 + i / 10;
      const point = pressureRatios(x);
      nonrelativistic.push([plot.x(x), plot.y(point.nonrelativistic)]);
      ultrarelativistic.push([plot.x(x), plot.y(point.ultrarelativistic)]);
    }
    U.curve(svg, nonrelativistic, C.mint);
    U.curve(svg, ultrarelativistic, C.gold, true);
    dot(svg, currentX, plot.y(ratios.nonrelativistic), 4, C.mint);
    U.node(svg, 'rect', {
      x: currentX - 6, y: plot.y(ratios.ultrarelativistic) - 6,
      width: 12, height: 12, fill: 'none', stroke: C.gold, 'stroke-width': 2,
    });
    return '密度为参考值的 ' + U.fmt(density, 2) + ' 倍。电子压强在非相对论极限下为参考压强的 '
      + U.fmt(ratios.nonrelativistic, 2) + ' 倍，在极端相对论极限下为相应参考压强的 '
      + U.fmt(ratios.ultrarelativistic, 2) + ' 倍。';
  });
  ${nebulaScript}
})();`;
