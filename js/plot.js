import { stats2D, eigen2, niceStep } from './stats.js';

function toCanvas(x, y, cx, cy, scale, W, H) {
  return [W / 2 + (x - cx) * scale, H / 2 - (y - cy) * scale];
}

export function drawPlot(canvas, statsEl, sampleData, options) {
  const ctx = canvas.getContext('2d');
  const { xPts, yPts, N, sigX, sigY } = sampleData;
  const { style, showPairs } = options;

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const W = rect.width;
  const H = rect.height;

  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.scale(dpr, dpr);

  const stX = stats2D(xPts, N);
  const stY = stats2D(yPts, N);

  let xmin = Infinity;
  let xmax = -Infinity;
  let ymin = Infinity;
  let ymax = -Infinity;
  for (let i = 0; i < N; i++) {
    xmin = Math.min(xmin, xPts[i * 2], yPts[i * 2]);
    xmax = Math.max(xmax, xPts[i * 2], yPts[i * 2]);
    ymin = Math.min(ymin, xPts[i * 2 + 1], yPts[i * 2 + 1]);
    ymax = Math.max(ymax, xPts[i * 2 + 1], yPts[i * 2 + 1]);
  }

  const margin = 0.12;
  const xSpan = xmax - xmin || 1;
  const ySpan = ymax - ymin || 1;
  xmin -= xSpan * margin;
  xmax += xSpan * margin;
  ymin -= ySpan * margin;
  ymax += ySpan * margin;

  const scaleX = W / (xmax - xmin);
  const scaleY = H / (ymax - ymin);
  const scale = Math.min(scaleX, scaleY);
  const cx = (xmin + xmax) / 2;
  const cy = (ymin + ymax) / 2;

  const toC = (x, y) => toCanvas(x, y, cx, cy, scale, W, H);

  ctx.fillStyle = '#090b14';
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = '#1a1d2e';
  ctx.lineWidth = 1;

  const xTick = niceStep((xmax - xmin) / 6);
  const yTick = niceStep((ymax - ymin) / 6);

  ctx.beginPath();
  for (let v = Math.ceil(xmin / xTick) * xTick; v <= xmax; v += xTick) {
    const [px] = toC(v, 0);
    ctx.moveTo(px, 0);
    ctx.lineTo(px, H);
  }
  for (let v = Math.ceil(ymin / yTick) * yTick; v <= ymax; v += yTick) {
    const [, py] = toC(0, v);
    ctx.moveTo(0, py);
    ctx.lineTo(W, py);
  }
  ctx.stroke();

  ctx.strokeStyle = '#2d3148';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const [x0, y0] = toC(0, 0);
  ctx.moveTo(x0, 0);
  ctx.lineTo(x0, H);
  ctx.moveTo(0, y0);
  ctx.lineTo(W, y0);
  ctx.stroke();

  ctx.fillStyle = '#374151';
  ctx.font = '10px Courier New';
  ctx.textAlign = 'center';
  for (let v = Math.ceil(xmin / xTick) * xTick; v <= xmax; v += xTick) {
    if (Math.abs(v) < xTick * 0.01) continue;
    const [px] = toC(v, 0);
    ctx.fillText(v.toFixed(1), px, Math.min(H - 4, y0 + 14));
  }
  ctx.textAlign = 'right';
  for (let v = Math.ceil(ymin / yTick) * yTick; v <= ymax; v += yTick) {
    if (Math.abs(v) < yTick * 0.01) continue;
    const [, py] = toC(0, v);
    ctx.fillText(v.toFixed(1), Math.max(28, x0 - 5), py + 3);
  }

  const dotR = Math.max(1.5, Math.min(4, 200 / Math.sqrt(N)));
  const alpha = Math.max(0.05, Math.min(0.75, 100 / N));

  if (showPairs) {
    const nLines = Math.min(50, N);
    ctx.strokeStyle = 'rgba(200,200,200,0.35)';
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.beginPath();
    for (let i = 0; i < nLines; i++) {
      const [ax, ay] = toC(xPts[i * 2], xPts[i * 2 + 1]);
      const [bx, by] = toC(yPts[i * 2], yPts[i * 2 + 1]);
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
    }
    ctx.stroke();
  }

  ctx.fillStyle = `rgba(248,113,113,${alpha})`;
  for (let i = 0; i < N; i++) {
    const [px, py] = toC(xPts[i * 2], xPts[i * 2 + 1]);
    ctx.beginPath();
    ctx.arc(px, py, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = `rgba(96,165,250,${alpha})`;
  for (let i = 0; i < N; i++) {
    const [px, py] = toC(yPts[i * 2], yPts[i * 2 + 1]);
    ctx.beginPath();
    ctx.arc(px, py, dotR, 0, Math.PI * 2);
    ctx.fill();
  }

  const drawCloudEllipses = (st, color) => {
    const { m0, m1, c00, c11, c01 } = st;
    const { l1, l2, ex, ey } = eigen2(c00, c11, c01);
    const [cmx, cmy] = toC(m0, m1);
    const angle = Math.atan2(ey, ex);

    [{ s: 1, lw: 1.5, op: 0.7 }, { s: 2, lw: 1, op: 0.3 }].forEach(({ s, lw, op }) => {
      const a = s * Math.sqrt(Math.max(0, l1)) * scale;
      const b = s * Math.sqrt(Math.max(0, l2)) * scale;
      ctx.save();
      ctx.translate(cmx, cmy);
      ctx.rotate(-angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, Math.max(a, 0.5), Math.max(b, 0.5), 0, 0, Math.PI * 2);
      ctx.strokeStyle = color.replace(')', `,${op})`).replace('rgb', 'rgba');
      ctx.lineWidth = lw;
      ctx.setLineDash(style === 'ellipse' ? [] : [4, 4]);
      ctx.stroke();
      ctx.restore();
    });

    ctx.strokeStyle = color.replace(')', ',0.9)').replace('rgb', 'rgba');
    ctx.lineWidth = 1.5;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(cmx - 7, cmy);
    ctx.lineTo(cmx + 7, cmy);
    ctx.moveTo(cmx, cmy - 7);
    ctx.lineTo(cmx, cmy + 7);
    ctx.stroke();
  };

  drawCloudEllipses(stX, 'rgb(248,113,113)');
  drawCloudEllipses(stY, 'rgb(96,165,250)');

  const drawArrow = (dir, color) => {
    const len = Math.sqrt(dir[0] ** 2 + dir[1] ** 2) || 1;
    const nx = dir[0] / len;
    const ny = dir[1] / len;
    const reach = (Math.min(W, H) * 0.38) / scale;
    const [x1, y1] = toC(nx * reach, ny * reach);
    const [x2, y2] = toC(-nx * reach, -ny * reach);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x1, y1);
    ctx.stroke();
    ctx.restore();
  };

  drawArrow(sigX, 'rgba(248,113,113,1)');
  drawArrow(sigY, 'rgba(96,165,250,1)');

  const fmt2 = (a, b) => `(${a.toFixed(2)}, ${b.toFixed(2)})`;
  statsEl.textContent = `N=${N}  |  x̄=${fmt2(stX.m0, stX.m1)}  ȳ=${fmt2(stY.m0, stY.m1)}`;
}
