import { generateSamples } from './samples.js';
import { drawPlot } from './plot.js';

export const DEFAULTS = {
  lx: 1,
  ly: 1,
  bx: 0.5,
  by: 0.5,
  btx: 0.5,
  bty: 0.5,
  dx: 0.2,
  dy: 0.2,
};

const SLIDERS = [
  ['sl-lx', 'val-lx', 'lx'],
  ['sl-ly', 'val-ly', 'ly'],
  ['sl-bx', 'val-bx', 'bx'],
  ['sl-by', 'val-by', 'by'],
  ['sl-btx', 'val-btx', 'btx'],
  ['sl-bty', 'val-bty', 'bty'],
  ['sl-dx', 'val-dx', 'dx'],
  ['sl-dy', 'val-dy', 'dy'],
];

let seed = Math.floor(Math.random() * 1e9);
let params = { ...DEFAULTS };

const canvas = document.getElementById('plot');
const statsEl = document.getElementById('stats');
const ctrlN = document.getElementById('ctrl-n');
const ctrlStyle = document.getElementById('ctrl-style');
const chkPairs = document.getElementById('chk-pairs');

function getSampleCount() {
  return Math.max(10, parseInt(ctrlN.value, 10) || 500);
}

function getPlotOptions() {
  return {
    style: ctrlStyle.value,
    showPairs: chkPairs.checked,
  };
}

function draw() {
  const N = getSampleCount();
  const sampleData = generateSamples(params, seed, N);
  drawPlot(canvas, statsEl, sampleData, getPlotOptions());
}

SLIDERS.forEach(([slId, valId, key]) => {
  const sl = document.getElementById(slId);
  const vl = document.getElementById(valId);
  sl.addEventListener('input', () => {
    params[key] = parseFloat(sl.value);
    vl.textContent = params[key].toFixed(2);
    draw();
  });
});

document.getElementById('btn-reseed').addEventListener('click', () => {
  seed = Math.floor(Math.random() * 1e9);
  draw();
});

document.getElementById('btn-reset').addEventListener('click', () => {
  params = { ...DEFAULTS };
  SLIDERS.forEach(([slId, valId, key]) => {
    document.getElementById(slId).value = DEFAULTS[key];
    document.getElementById(valId).textContent = DEFAULTS[key].toFixed(2);
  });
  draw();
});

ctrlN.addEventListener('change', draw);
ctrlStyle.addEventListener('change', draw);
chkPairs.addEventListener('change', draw);

let rafPending = false;
const ro = new ResizeObserver(() => {
  if (rafPending) return;
  rafPending = true;
  requestAnimationFrame(() => {
    rafPending = false;
    draw();
  });
});
ro.observe(document.getElementById('canvas-wrap'));

draw();
