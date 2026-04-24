// Reference style: thin stroke-only needle spikes, no filled wedges
class SpikeGenerator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  // Single needle spike — stroke only, with very slight taper outline
  drawNeedle(x, y, angle, len, sw = 0.6, curve = 0) {
    const p = this.p;
    const perp = angle + Math.PI / 2;
    const bw = Math.max(len * 0.025, 0.6);
    const tx = x + Math.cos(angle) * len;
    const ty = y + Math.sin(angle) * len;

    // Bezier control for gentle curve
    const cpx = x + Math.cos(angle) * len * 0.55 + Math.cos(perp) * curve * len * 0.3;
    const cpy = y + Math.sin(angle) * len * 0.55 + Math.sin(perp) * curve * len * 0.3;

    p.push();
    p.noFill();
    p.stroke(0);
    p.strokeWeight(sw);

    // Spike as two converging lines (open outline)
    p.beginShape();
    p.vertex(x + Math.cos(perp) * bw, y + Math.sin(perp) * bw);
    p.quadraticVertex(cpx + Math.cos(perp) * bw * 0.3,
                      cpy + Math.sin(perp) * bw * 0.3, tx, ty);
    p.endShape();
    p.beginShape();
    p.vertex(x - Math.cos(perp) * bw, y - Math.sin(perp) * bw);
    p.quadraticVertex(cpx - Math.cos(perp) * bw * 0.3,
                      cpy - Math.sin(perp) * bw * 0.3, tx, ty);
    p.endShape();

    p.pop();
  }

  // Forked needle — Y fork at base, like reference junction spikes
  drawForkedNeedle(x, y, angle, len, sw = 0.55) {
    const p = this.p;
    const tx = x + Math.cos(angle) * len;
    const ty = y + Math.sin(angle) * len;
    const forkLen = len * 0.28;
    const forkA = 0.38;

    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(sw);
    p.line(x, y, tx, ty);
    // Fork arms at base
    p.line(tx, ty,
           tx + Math.cos(angle + Math.PI + forkA) * forkLen,
           ty + Math.sin(angle + Math.PI + forkA) * forkLen);
    p.line(tx, ty,
           tx + Math.cos(angle + Math.PI - forkA) * forkLen,
           ty + Math.sin(angle + Math.PI - forkA) * forkLen);
    p.pop();
  }

  // Small thorn pair — two tiny opposing needles from a spine point
  drawThornPair(x, y, perpAngle, len) {
    this.drawNeedle(x, y,  perpAngle, len, 0.45);
    this.drawNeedle(x, y, -perpAngle + Math.PI, len, 0.45);
  }

  // Full spike cluster at a branch point — reference-matched
  drawCluster(bp, spine, scale = 1) {
    const { x, y } = bp;
    const { complexity, density, symmetry } = this.params;
    const rng = this.rng;

    const maxLen = Math.min(spine.height * 0.20, spine.cx * 0.88) * scale;
    const minLen = maxLen * 0.15;

    const sides = symmetry > 0.42 ? [-1, 1] : [rng.bool() ? -1 : 1];

    for (const side of sides) {
      const baseAngle = side * Math.PI * 0.5;

      // Primary spike — longest, slight curve
      const pLen  = rng.range(maxLen * 0.60, maxLen);
      const pCurv = rng.range(-0.18, 0.18);
      this.drawNeedle(x, y, baseAngle + rng.range(-0.06, 0.06), pLen, 0.7, pCurv);

      // 1–2 secondary needles in tight fan
      const secCount = 1 + Math.floor(density * 2.5);
      for (let i = 0; i < secCount; i++) {
        const fanA  = side * rng.range(0.12, 0.42);
        const sLen  = rng.range(minLen * 1.2, maxLen * 0.72);
        const sCurv = rng.range(-0.12, 0.12);
        this.drawNeedle(x, y, baseAngle + fanA, sLen, 0.55, sCurv);
      }

      // Forked needle for complexity
      if (complexity > 0.4 && rng.bool(0.55)) {
        const fA = baseAngle + side * rng.range(0.06, 0.28);
        this.drawForkedNeedle(x, y, fA, maxLen * rng.range(0.35, 0.68));
      }

      // Small lateral thorns offset along y — signature reference detail
      const thornCount = 2 + Math.floor(complexity * 5);
      for (let i = 0; i < thornCount; i++) {
        const offY  = rng.range(-maxLen * 0.22, maxLen * 0.22);
        const tLen  = rng.range(minLen * 0.35, minLen * 0.9);
        const tAng  = baseAngle + side * rng.range(-0.15, 0.55);
        this.drawNeedle(x, y + offY, tAng, tLen, 0.45);
      }
    }
  }

  // Row of small thorns along a line segment (spine detail)
  drawThornRow(x, y1, y2, side, spacing, rng) {
    const p = this.p;
    const count = Math.max(2, Math.floor(Math.abs(y2 - y1) / spacing));
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.45);
    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const sy = y1 + t * (y2 - y1);
      const tLen = rng.range(4, 10);
      const tAng = side * Math.PI * 0.5 + rng.range(-0.25, 0.25);
      p.line(x, sy, x + Math.cos(tAng) * tLen, sy + Math.sin(tAng) * tLen);
    }
    p.pop();
  }
}
