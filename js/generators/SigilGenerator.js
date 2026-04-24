class SigilGenerator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  // Star polygon: n points, skip k (e.g. n=5,k=2 → pentagram)
  starPolygon(cx, cy, r, n, k, innerScale = 0.38) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.6);
    p.beginShape();
    for (let i = 0; i < n * 2; i++) {
      const ang = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
      const rr  = i % 2 === 0 ? r : r * innerScale;
      p.vertex(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
    }
    p.endShape(p.CLOSE);
    p.pop();
  }

  // Connect every kth vertex on a circle (star by connection, not filling)
  connectPolygon(cx, cy, r, n, k) {
    const p = this.p;
    const verts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      verts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.55);
    for (let i = 0; i < n; i++) {
      const j = (i + k) % n;
      p.line(verts[i][0], verts[i][1], verts[j][0], verts[j][1]);
    }
    // dot vertices
    p.fill(0); p.noStroke();
    for (const v of verts) p.ellipse(v[0], v[1], 2.5, 2.5);
    p.pop();
  }

  // Inscribed sacred geometry: circles + polygon
  sacredGeometry(cx, cy, r, divisions, rng) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.55);

    // Outer & inner rings
    p.ellipse(cx, cy, r * 2, r * 2);
    p.ellipse(cx, cy, r * 1.38 * 2, r * 1.38 * 2);
    p.ellipse(cx, cy, r * 0.55 * 2, r * 0.55 * 2);

    // Petal circles (flower of life style)
    if (divisions >= 6) {
      const pr = r * 0.62;
      for (let i = 0; i < divisions; i++) {
        const a = (i / divisions) * Math.PI * 2;
        p.ellipse(cx + Math.cos(a) * pr, cy + Math.sin(a) * pr, pr * 2, pr * 2);
      }
    }

    // Inscribed polygon
    p.strokeWeight(0.6);
    p.beginShape();
    for (let i = 0; i < divisions; i++) {
      const a = (i / divisions) * Math.PI * 2 - Math.PI / 2;
      p.vertex(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    p.endShape(p.CLOSE);

    p.pop();
  }

  // Flowing sigil arms (curved rune-like lines)
  flowArms(cx, cy, r, arms, rng) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.55);

    for (let i = 0; i < arms; i++) {
      const a0 = (i / arms) * Math.PI * 2;
      const a1 = a0 + rng.range(0.6, 1.4) * Math.PI;

      const sx = cx + Math.cos(a0) * r * 0.2;
      const sy = cy + Math.sin(a0) * r * 0.2;
      const ex = cx + Math.cos(a1) * r;
      const ey = cy + Math.sin(a1) * r;

      const cpx = cx + Math.cos(a0 + Math.PI / 3) * r * rng.range(0.5, 0.9);
      const cpy = cy + Math.sin(a0 + Math.PI / 3) * r * rng.range(0.5, 0.9);

      p.beginShape();
      p.vertex(sx, sy);
      p.quadraticVertex(cpx, cpy, ex, ey);
      p.endShape();
    }

    p.fill(0); p.noStroke();
    p.ellipse(cx, cy, 4, 4);
    p.pop();
  }

  // Full composite sigil centered at (cx, cy)
  drawSigil(cx, cy, r, rng, style) {
    const p = this.p;
    const { complexity } = this.params;

    if (style === 'Cathedral' || style === 'Sacred Tribal') {
      this.sacredGeometry(cx, cy, r, 6, rng);
      this.starPolygon(cx, cy, r * 0.88, 6, 2, 0.5);
      this.connectPolygon(cx, cy, r * 0.62, 6, 2);

    } else if (style === 'Cyber Sigil') {
      this.sacredGeometry(cx, cy, r, 8, rng);
      this.starPolygon(cx, cy, r * 0.9, 8, 3, 0.42);
      this.connectPolygon(cx, cy, r * 0.65, 7, 3);
      this.flowArms(cx, cy, r * 0.45, 4 + Math.floor(complexity * 4), rng);

    } else if (style === 'Thorn Relic') {
      this.connectPolygon(cx, cy, r, 7, 3);
      this.starPolygon(cx, cy, r * 0.78, 7, 2, 0.35);
      this.flowArms(cx, cy, r * 0.5, 5, rng);

    } else if (style === 'Biomech Gothic') {
      this.sacredGeometry(cx, cy, r, 5, rng);
      this.starPolygon(cx, cy, r * 0.85, 5, 2, 0.38);
      this.connectPolygon(cx, cy, r * 0.55, 5, 2);
      this.flowArms(cx, cy, r * 0.42, 3 + Math.floor(complexity * 5), rng);

    } else {
      // Default / mix
      const n = rng.choose([5, 6, 7, 8]);
      const k = rng.choose([2, 3]);
      this.sacredGeometry(cx, cy, r, n, rng);
      this.starPolygon(cx, cy, r * 0.88, n, k, 0.42);
      this.connectPolygon(cx, cy, r * 0.6, n, k);
      if (complexity > 0.5) this.flowArms(cx, cy, r * 0.4, n, rng);
    }
  }
}
