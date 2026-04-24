// Reference-matched micro details
// Key signature: ✦ elongated 4-point sparkle cross, drips, dot clusters
class MicroDetailGenerator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  // ✦ Elongated 4-point sparkle — exact reference signature detail
  // Reference uses these HEAVILY — very elongated, almost needle-like
  sparkle(cx, cy, r, arms = 4) {
    const p = this.p;
    p.push();

    for (let i = 0; i < arms; i++) {
      const angle = (i / arms) * Math.PI;
      // Alternate major / minor axis: main axis is r, minor is r*0.08
      const majorR = i % 2 === 0 ? r : r * 0.55;
      const minorW = majorR * 0.055;
      const perp   = angle + Math.PI / 2;

      // Draw as thin diamond outline
      p.noFill(); p.stroke(0); p.strokeWeight(0.5);
      const ax1 = cx + Math.cos(angle) * majorR;
      const ay1 = cy + Math.sin(angle) * majorR;
      const ax2 = cx - Math.cos(angle) * majorR;
      const ay2 = cy - Math.sin(angle) * majorR;

      p.beginShape();
      p.vertex(cx + Math.cos(perp) * minorW, cy + Math.sin(perp) * minorW);
      p.vertex(ax1, ay1);
      p.vertex(cx - Math.cos(perp) * minorW, cy - Math.sin(perp) * minorW);
      p.vertex(ax2, ay2);
      p.endShape(p.CLOSE);
    }

    // Center dot
    p.fill(0); p.noStroke();
    p.ellipse(cx, cy, 2, 2);
    p.pop();
  }

  // Dot cluster
  dotCluster(cx, cy, count, spread, rng) {
    const p = this.p;
    p.push(); p.fill(0); p.noStroke();
    for (let i = 0; i < count; i++) {
      const a = rng.range(0, Math.PI * 2);
      const d = rng.range(0, spread);
      const r = rng.range(0.8, 2.2);
      p.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 2, r * 2);
    }
    p.pop();
  }

  // Drip / hanging teardrop — reference has these hanging from elements
  drip(cx, topY, len, rng) {
    const p = this.p;
    const bulbR = len * rng.range(0.1, 0.16);
    const dropY = topY + len;
    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(0.48);
    p.line(cx, topY, cx, dropY - bulbR);
    p.noStroke(); p.fill(0);
    p.ellipse(cx, dropY, bulbR * 2, bulbR * 2.5);
    p.pop();
  }

  // Thin straight line — reference uses many floating accent lines
  accentLine(x1, y1, x2, y2, sw = 0.45) {
    const p = this.p;
    p.push(); p.stroke(0); p.strokeWeight(sw); p.noFill();
    p.line(x1, y1, x2, y2);
    p.pop();
  }

  // Small ink mark — tiny angular mark, signature detail of reference
  inkMark(cx, cy, len, angle) {
    const p = this.p;
    const perp = angle + Math.PI / 2;
    const bw = len * 0.1;
    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(0.5);
    p.line(cx + Math.cos(perp) * bw, cy + Math.sin(perp) * bw,
           cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    p.line(cx - Math.cos(perp) * bw, cy - Math.sin(perp) * bw,
           cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
    p.pop();
  }

  // Scatter all micro details throughout composition
  scatter(spine, rng) {
    const { density, complexity } = this.params;
    const { cx, topY, bottomY, height } = spine;
    const p = this.p;

    // ✦ Sparkle stars — reference uses MANY of these
    const numSparkles = Math.floor(density * 22 + complexity * 12);
    for (let i = 0; i < numSparkles; i++) {
      const x = cx + rng.range(-spine.cx * 0.78, spine.cx * 0.78);
      const y = rng.range(topY + height * 0.03, bottomY - height * 0.03);
      const r = rng.range(5, 15);
      this.sparkle(x, y, r, 4);
    }

    // Drips hanging from branch points
    const numDrips = Math.floor(density * 10 + 2);
    for (let i = 0; i < numDrips; i++) {
      const x = cx + rng.range(-spine.cx * 0.55, spine.cx * 0.55);
      const y = rng.range(topY + height * 0.12, bottomY - height * 0.08);
      const len = rng.range(height * 0.018, height * 0.048);
      this.drip(x, y, len, rng);
    }

    // Dot clusters near branch points
    for (const bp of spine.branchPoints) {
      if (rng.bool(0.5)) {
        const side   = rng.bool() ? -1 : 1;
        const offset = rng.range(22, 65);
        this.dotCluster(bp.x + side * offset, bp.y, rng.int(3, 8), rng.range(5, 12), rng);
      }
    }

    // Floating accent lines — thin lines scattered in negative space
    const numLines = Math.floor(complexity * 14);
    for (let i = 0; i < numLines; i++) {
      const x  = cx + rng.range(-spine.cx * 0.85, spine.cx * 0.85);
      const y  = rng.range(topY + height * 0.05, bottomY - height * 0.05);
      const len = rng.range(8, 25);
      const ang = rng.range(-Math.PI, Math.PI);
      this.inkMark(x, y, len, ang);
    }
  }
}
