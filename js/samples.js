import { mulberry32, normalGen } from './rng.js';

/**
 * Fixed (★): s^★, s_x^★, s_y^★ are 2D Gaussians drawn once.
 * Per-sample (μ): g^μ, u_x^μ, u_y^μ are scalars; ξ_x^μ, ξ_y^μ are 2D Gaussians.
 * Signal directions (s^★ + β̃_x s_x^★) and (s^★ + β̃_y s_y^★) are fixed 2D vectors.
 */
export function generateSamples(params, seed, N) {
  const { lx, ly, bx, by, btx, bty, dx, dy } = params;

  const rng = mulberry32(seed);
  const norm = normalGen(rng);

  const ss0 = norm.next().value;
  const ss1 = norm.next().value;
  const ssx0 = norm.next().value;
  const ssx1 = norm.next().value;
  const ssy0 = norm.next().value;
  const ssy1 = norm.next().value;

  const sigX0 = ss0 + btx * ssx0;
  const sigX1 = ss1 + btx * ssx1;
  const sigY0 = ss0 + bty * ssy0;
  const sigY1 = ss1 + bty * ssy1;

  const xPts = new Float64Array(N * 2);
  const yPts = new Float64Array(N * 2);

  for (let mu = 0; mu < N; mu++) {
    const g = norm.next().value;
    const ux = norm.next().value;
    const uy = norm.next().value;
    const xi_x0 = norm.next().value;
    const xi_x1 = norm.next().value;
    const xi_y0 = norm.next().value;
    const xi_y1 = norm.next().value;

    const ampX = g + bx * ux;
    const ampY = g + by * uy;

    xPts[mu * 2] = lx * ampX * sigX0 + dx * xi_x0;
    xPts[mu * 2 + 1] = lx * ampX * sigX1 + dx * xi_x1;
    yPts[mu * 2] = ly * ampY * sigY0 + dy * xi_y0;
    yPts[mu * 2 + 1] = ly * ampY * sigY1 + dy * xi_y1;
  }

  return {
    xPts,
    yPts,
    N,
    sigX: [sigX0, sigX1],
    sigY: [sigY0, sigY1],
  };
}
