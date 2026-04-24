// Reference-matched ornament generator
// Primary visual grammar: vertebra nodes, baroque scrollwork, gothic arches
class OrnamentGenerator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  // ── VERTEBRA NODE ──────────────────────────────────────────────────────────
  // Core module from reference: bilateral kidney/lobe forms with inner ribbing
  vertebra(cx, cy, w, h, rng) {
    const p = this.p;
    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(0.65);

    // Outer bilateral lobes
    for (const side of [-1, 1]) {
      const hw = (w / 2) * side;
      p.beginShape();
      p.vertex(cx, cy - h * 0.46);
      p.bezierVertex(cx + hw * 0.42, cy - h * 0.54,
                     cx + hw,        cy - h * 0.22,
                     cx + hw,        cy);
      p.bezierVertex(cx + hw,        cy + h * 0.22,
                     cx + hw * 0.42, cy + h * 0.54,
                     cx,             cy + h * 0.46);
      p.endShape();
    }

    // Inner rib lines — signature detail from reference
    const ribs = 3 + rng.int(0, 3);
    p.strokeWeight(0.45);
    for (let i = 0; i < ribs; i++) {
      const t  = (i + 1) / (ribs + 1);
      const rx = cx + (t - 0.5) * w * 0.72;
      const ry = h * 0.38 * Math.sqrt(1 - Math.pow((t - 0.5) * 2, 2));
      p.line(rx, cy - ry, rx, cy + ry);
    }

    // Horizontal mid-line connectors
    const hspan = w * 0.38;
    p.line(cx - hspan, cy, cx + hspan, cy);
    p.strokeWeight(0.4);
    p.line(cx - hspan * 0.7, cy - h * 0.24, cx + hspan * 0.7, cy - h * 0.24);
    p.line(cx - hspan * 0.7, cy + h * 0.24, cx + hspan * 0.7, cy + h * 0.24);

    // Center accent
    p.fill(0); p.noStroke();
    p.ellipse(cx, cy, 2.8, 2.8);

    p.pop();
  }

  // Rounded bulb node (image 4 style — more organic, skull-like)
  bulbNode(cx, cy, r, rng) {
    const p = this.p;
    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(0.65);

    // Outer rounded bilateral form
    for (const side of [-1, 1]) {
      p.beginShape();
      p.vertex(cx, cy - r);
      p.bezierVertex(cx + side * r * 0.55, cy - r * 0.9,
                     cx + side * r,        cy - r * 0.35,
                     cx + side * r * 0.9,  cy);
      p.bezierVertex(cx + side * r,        cy + r * 0.35,
                     cx + side * r * 0.55, cy + r * 0.9,
                     cx,                   cy + r);
      p.endShape();
    }

    // Concentric inner rings
    p.strokeWeight(0.45);
    p.ellipse(cx, cy, r * 1.1, r * 0.65);
    p.ellipse(cx, cy, r * 0.6,  r * 0.35);
    p.fill(0); p.noStroke();
    p.ellipse(cx, cy, 3, 3);

    p.pop();
  }

  // ── SCROLLWORK ─────────────────────────────────────────────────────────────
  // Baroque S-scroll with curl end — exact reference signature
  scrollS(cx, cy, r, clockwise) {
    const p = this.p;
    const d = clockwise ? 1 : -1;
    p.push();
    p.translate(cx, cy);
    p.noFill(); p.stroke(0); p.strokeWeight(0.55);

    p.beginShape();
    p.vertex(0, r * 0.5);
    p.bezierVertex(d * r * 0.55, r * 0.35,
                   d * r * 0.9,  -r * 0.1,
                   d * r * 0.55, -r * 0.55);
    p.bezierVertex(d * r * 0.2,  -r * 0.9,
                  -d * r * 0.2,  -r * 0.8,
                  -d * r * 0.1,  -r * 0.45);
    p.endShape();
    // Curl terminal
    p.ellipse(-d * r * 0.07, -r * 0.4, r * 0.18, r * 0.18);
    // Entry curl
    p.ellipse(0, r * 0.55, r * 0.12, r * 0.12);

    p.pop();
  }

  // C-scroll — single arc curl
  scrollC(cx, cy, r, clockwise) {
    const p = this.p;
    const d = clockwise ? 1 : -1;
    p.push();
    p.translate(cx, cy);
    p.noFill(); p.stroke(0); p.strokeWeight(0.55);

    p.beginShape();
    p.vertex(0, r);
    p.bezierVertex(d * r * 1.1, r * 0.7,
                   d * r * 1.3, -r * 0.2,
                   d * r * 0.7, -r * 0.9);
    p.endShape();
    p.ellipse(d * r * 0.62, -r * 0.88, r * 0.15, r * 0.15);

    p.pop();
  }

  // Leaf/teardrop accent
  leaf(cx, cy, len, angle, rng) {
    const p = this.p;
    const perp = angle + Math.PI / 2;
    const bw = len * 0.28;
    p.push();
    p.noFill(); p.stroke(0); p.strokeWeight(0.55);
    p.beginShape();
    p.vertex(cx, cy);
    p.bezierVertex(cx + Math.cos(perp) * bw,        cy + Math.sin(perp) * bw,
                   cx + Math.cos(angle) * len * 0.7, cy + Math.sin(angle) * len * 0.7,
                   cx + Math.cos(angle) * len,       cy + Math.sin(angle) * len);
    p.bezierVertex(cx - Math.cos(perp) * bw * 0.5,   cy - Math.sin(perp) * bw * 0.5,
                   cx + Math.cos(angle) * len * 0.4, cy + Math.sin(angle) * len * 0.4,
                   cx, cy);
    p.endShape();
    // Mid vein
    p.strokeWeight(0.35);
    p.line(cx, cy,
           cx + Math.cos(angle) * len * 0.8,
           cy + Math.sin(angle) * len * 0.8);
    p.pop();
  }

  // ── GOTHIC ARCH ────────────────────────────────────────────────────────────
  arch(cx, bottomY, w, h) {
    const p = this.p;
    const hw = w / 2, tipY = bottomY - h;
    p.beginShape();
    p.vertex(cx - hw, bottomY);
    p.bezierVertex(cx - hw, bottomY - h * 0.52, cx - hw * 0.25, tipY + h * 0.08, cx, tipY);
    p.bezierVertex(cx + hw * 0.25, tipY + h * 0.08, cx + hw, bottomY - h * 0.52, cx + hw, bottomY);
    p.endShape();
  }

  nestedArches(cx, bottomY, w, h, count) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0);
    for (let i = 0; i < count; i++) {
      const t = i / count;
      p.strokeWeight(0.55 + (1 - t) * 0.3);
      this.arch(cx, bottomY - t * h * 0.07, w * (1 - t * 0.2), h * (1 - t * 0.22));
    }
    p.pop();
  }

  // ── MEDALLION ──────────────────────────────────────────────────────────────
  medallion(cx, cy, r, spokes, rings) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.55);
    for (let ring = 0; ring <= rings; ring++) {
      const rr = r * (0.3 + (ring / rings) * 0.7);
      p.ellipse(cx, cy, rr * 2, rr * 2);
    }
    for (let s = 0; s < spokes; s++) {
      const a = (s / spokes) * Math.PI * 2 - Math.PI / 2;
      p.line(cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * r * 0.3,
             cx + Math.cos(a) * r,        cy + Math.sin(a) * r);
    }
    p.pop();
  }

  // ── CRESCENT ───────────────────────────────────────────────────────────────
  crescent(cx, cy, r, rotation) {
    const p = this.p;
    p.push(); p.translate(cx, cy); p.rotate(rotation);
    p.noFill(); p.stroke(0); p.strokeWeight(0.6);
    p.arc(0, 0, r * 2, r * 2, -Math.PI * 0.72, Math.PI * 0.72);
    p.arc(r * 0.4, 0, r * 1.5, r * 1.5, -Math.PI * 0.72, Math.PI * 0.72);
    p.pop();
  }

  // ── BEAD CHAIN ─────────────────────────────────────────────────────────────
  // Reference: curved arc of beads, NOT straight line
  beadArc(cx, cy, r, startAngle, endAngle, count, beadR) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.45);
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const a = startAngle + t * (endAngle - startAngle);
      const bx = cx + Math.cos(a) * r;
      const by = cy + Math.sin(a) * r;
      if (i > 0) {
        const prevA = startAngle + (i - 1) / count * (endAngle - startAngle);
        p.line(cx + Math.cos(prevA) * r, cy + Math.sin(prevA) * r, bx, by);
      }
      p.ellipse(bx, by, beadR * 2, beadR * 2);
    }
    p.pop();
  }

  // ── CROSSBAR ───────────────────────────────────────────────────────────────
  crossbar(cx, cy, halfW, thickness, rng) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.6);
    p.line(cx - halfW, cy, cx + halfW, cy);
    // Notches
    const notches = 2 + rng.int(0, 3);
    p.strokeWeight(0.45);
    for (let i = 1; i < notches; i++) {
      const nx = cx - halfW + (i / notches) * halfW * 2;
      p.line(nx, cy - thickness, nx, cy + thickness);
    }
    // End spike tips (stroke only)
    for (const side of [-1, 1]) {
      const ex = cx + side * halfW;
      const tl = halfW * rng.range(0.14, 0.28);
      p.strokeWeight(0.6);
      p.line(ex, cy - thickness * 0.4, ex + side * tl, cy);
      p.line(ex, cy + thickness * 0.4, ex + side * tl, cy);
    }
    p.pop();
  }

  // ── GOTHIC WINDOW ──────────────────────────────────────────────────────────
  gothicWindow(cx, bottomY, w, h, rng) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.55);
    this.arch(cx, bottomY, w, h);
    p.line(cx, bottomY, cx, bottomY - h * 0.72);
    p.line(cx - w * 0.38, bottomY - h * 0.42, cx + w * 0.38, bottomY - h * 0.42);
    const trR = w * 0.15;
    p.ellipse(cx, bottomY - h * 0.84, trR * 2, trR * 2);
    p.pop();
  }

  // ── COMPASS STAR BASE ──────────────────────────────────────────────────────
  // Reference: elongated star at bottom terminus
  compassStar(cx, cy, r) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.6);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const len = i % 2 === 0 ? r : r * 0.55;
      p.line(cx, cy, cx + Math.cos(a) * len, cy + Math.sin(a) * len);
    }
    // Diamond outline
    p.beginShape();
    p.vertex(cx, cy - r);
    p.vertex(cx + r * 0.55, cy);
    p.vertex(cx, cy + r);
    p.vertex(cx - r * 0.55, cy);
    p.endShape(p.CLOSE);
    p.pop();
  }

  // ── DIAMOND ────────────────────────────────────────────────────────────────
  diamond(cx, cy, hw, hh) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.6);
    p.beginShape();
    p.vertex(cx, cy - hh);
    p.vertex(cx + hw, cy);
    p.vertex(cx, cy + hh);
    p.vertex(cx - hw, cy);
    p.endShape(p.CLOSE);
    p.pop();
  }

  // ── CROWN ──────────────────────────────────────────────────────────────────
  crown(cx, cy, r, points, rng) {
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.65);
    p.ellipse(cx, cy, r * 2, r * 2);
    p.ellipse(cx, cy, r * 0.55 * 2, r * 0.55 * 2);
    for (let i = 0; i < points; i++) {
      const a   = (i / points) * Math.PI * 2 - Math.PI / 2;
      const tl  = rng.range(0.3, 0.55) * r;
      const ox  = cx + Math.cos(a) * r;
      const oy  = cy + Math.sin(a) * r;
      const tx  = cx + Math.cos(a) * (r + tl);
      const ty  = cy + Math.sin(a) * (r + tl);
      const perp = a + Math.PI / 2;
      const bw  = r * 0.08;
      // Stroke-only spike tip
      p.line(ox + Math.cos(perp) * bw, oy + Math.sin(perp) * bw, tx, ty);
      p.line(ox - Math.cos(perp) * bw, oy - Math.sin(perp) * bw, tx, ty);
    }
    p.pop();
  }
}
