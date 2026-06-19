/** Mean vector and 2×2 covariance for a flat N×2 array */
export function stats2D(pts, N) {
  let m0 = 0;
  let m1 = 0;
  for (let i = 0; i < N; i++) {
    m0 += pts[i * 2];
    m1 += pts[i * 2 + 1];
  }
  m0 /= N;
  m1 /= N;

  let c00 = 0;
  let c11 = 0;
  let c01 = 0;
  for (let i = 0; i < N; i++) {
    const d0 = pts[i * 2] - m0;
    const d1 = pts[i * 2 + 1] - m1;
    c00 += d0 * d0;
    c11 += d1 * d1;
    c01 += d0 * d1;
  }
  return { m0, m1, c00: c00 / N, c11: c11 / N, c01: c01 / N };
}

/** Covariance matrix eigen decomposition (2×2) */
export function eigen2(cxx, cyy, cxy) {
  const trace = cxx + cyy;
  const det = cxx * cyy - cxy * cxy;
  const disc = Math.sqrt(Math.max(0, (trace / 2) ** 2 - det));
  const l1 = trace / 2 + disc;
  const l2 = trace / 2 - disc;

  let ex;
  let ey;
  if (Math.abs(cxy) > 1e-9) {
    ex = l1 - cyy;
    ey = cxy;
  } else {
    ex = 1;
    ey = 0;
  }
  const len = Math.sqrt(ex * ex + ey * ey);
  return { l1, l2, ex: ex / len, ey: ey / len };
}

export function niceStep(rough) {
  const exp = 10 ** Math.floor(Math.log10(rough));
  const frac = rough / exp;
  if (frac < 1.5) return exp;
  if (frac < 3.5) return 2 * exp;
  if (frac < 7.5) return 5 * exp;
  return 10 * exp;
}
