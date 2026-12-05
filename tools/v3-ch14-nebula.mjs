import {labFrame} from './v3-lab-ui.mjs';

// Absolute line-of-sight speed on either side of a thin spherical shell.
export function projectedSpeed(impact, expansion) {
  return expansion * Math.sqrt(1 - impact * impact);
}

export function renderNebula(activity, ui) {
  const controls = ui.range({
    key: 'impact', label: '视线偏离中心的距离 b/R', min: 0, max: 1, step: 0.05, value: 0,
  }) + ui.range({
    key: 'expansion', label: '壳层膨胀速度', min: 30, max: 60, value: 40, unit: 'km/s',
  });
  return labFrame(activity, ui, {
    title: '膨胀星云的谱线分裂',
    prompt: '固定膨胀速度，把视线从星云中心移到边缘。观察同一条发射线的两个分量如何移动，再改变膨胀速度比较它们的间距。',
    controls,
    legend: '左图是沿视线切开的球壳。观察者在左侧，虚线标出当前视线。右图以星云整体的速度为零点，圆点实线标记近侧分量，方点虚线标记远侧分量。',
    caption: '假定壳层很薄、光学薄，各处以相同速率沿半径向外运动。竖线标示多普勒速度，线高没有强度含义。模型忽略谱线展宽和仪器分辨率。',
  });
}

// Embedded inside the chapter's shared labRuntime scope.
export const nebulaScript = `{
  const projectedSpeed = ${projectedSpeed.toString()};
  const middle = {'text-anchor': 'middle'};

  function square(svg, x, y, color) {
    U.node(svg, 'rect', {x: x - 5, y: y - 5, width: 10, height: 10, fill: color});
  }

  function drawShell(svg, impact) {
    const x = 175, y = 176, radius = 99;
    const offset = radius * impact;
    const chord = projectedSpeed(impact, radius);
    const sightY = y - offset;
    text(svg, x, 34, '穿过球壳的视线', middle);
    U.node(svg, 'circle', {cx: x, cy: y, r: radius, fill: 'none', stroke: C.muted, 'stroke-width': 3});
    U.line(svg, 29, sightY, 321, sightY, C.mint, {'stroke-dasharray': '5 5'});
    U.line(svg, 29, sightY, 40, sightY - 6, C.mint);
    U.line(svg, 29, sightY, 40, sightY + 6, C.mint);
    U.line(svg, x, y, x - chord, sightY, C.muted, {'stroke-width': 1});
    U.line(svg, x, y, x, sightY, C.gold, {'stroke-width': 2});
    dot(svg, x, y, 3, C.gold);
    if (impact === 1) {
      dot(svg, x, sightY, 6, C.gold);
    } else {
      dot(svg, x - chord, sightY, 6, C.blue);
      square(svg, x + chord, sightY, C.red);
    }
    text(svg, x, 312, '← 观察者　　b/R = ' + U.fmt(impact, 2), middle);
  }

  function drawVelocities(svg, speed) {
    const x = velocity => 525 + 2 * velocity;
    const top = 119, base = 240;
    text(svg, 525, 34, '同一发射线的速度分量', middle);
    U.line(svg, x(-70), base, x(70), base, C.muted);
    for (const velocity of [-60, -30, 0, 30, 60]) {
      U.line(svg, x(velocity), base, x(velocity), base + 7, C.muted);
      text(svg, x(velocity), base + 29, String(velocity), middle);
    }
    text(svg, 525, 311, '相对系统的视向速度（km/s）', middle);
    if (speed === 0) {
      U.line(svg, x(0), top, x(0), base, C.gold, {'stroke-width': 4, 'data-component': 'merged'});
      dot(svg, x(0), top, 6, C.gold);
      text(svg, 525, 85, '切向运动，分量重合', middle);
      return;
    }
    U.line(svg, x(-speed), top, x(-speed), base, C.blue, {'stroke-width': 4, 'data-component': 'near'});
    dot(svg, x(-speed), top, 6, C.blue);
    U.line(svg, x(speed), top, x(speed), base, C.red, {'stroke-width': 4, 'stroke-dasharray': '7 5', 'data-component': 'far'});
    square(svg, x(speed), top, C.red);
    text(svg, 525, 85, '近侧蓝移　　远侧红移', middle);
  }

  mountLab('v3nebula', (svg, values) => {
    const {impact, expansion} = values;
    const speed = projectedSpeed(impact, expansion);
    const [geometry, spectrum] = panes(svg);
    drawShell(geometry, impact);
    drawVelocities(spectrum, speed);
    if (speed === 0) return '视线与球壳相切，近侧与远侧的速度分量重合于 0 km/s，间距为 0 km/s。';
    return '近侧 −' + U.fmt(speed, 1) + ' km/s，远侧 +' + U.fmt(speed, 1)
      + ' km/s，两分量间距为 ' + U.fmt(2 * speed, 1) + ' km/s。';
  });
}`;
