class TextIntegrator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  // Render text as thin-stroked letterforms woven into the composition
  drawText(text, cx, cy, fontName, distortion, fusion, visibility, rng) {
    if (!text || text.trim() === '') return;
    const p = this.p;

    const baseSize = Math.min(p.width * 0.55, p.height * 0.18);
    const textSize = baseSize * (0.4 + visibility * 0.6);

    p.push();
    p.textAlign(p.CENTER, p.CENTER);
    p.textSize(textSize);
    p.textFont(fontName || 'serif');

    // Base render: outline mode
    const alpha = Math.floor(visibility * 220);
    p.noFill();
    p.stroke(0, alpha);
    p.strokeWeight(0.8);
    p.text(text, cx, cy);

    // If high distortion, also draw displaced ghost copies
    if (distortion > 0.3) {
      const copies = Math.floor(distortion * 5);
      for (let i = 0; i < copies; i++) {
        const offX = rng.range(-distortion * 18, distortion * 18);
        const offY = rng.range(-distortion * 8, distortion * 8);
        const scaleX = 1 + rng.range(-distortion * 0.3, distortion * 0.3);
        const rot = rng.range(-distortion * 0.18, distortion * 0.18);
        const a = Math.floor((1 - distortion * 0.7) * alpha * 0.4);
        p.stroke(0, a);
        p.strokeWeight(0.4);
        p.push();
        p.translate(cx + offX, cy + offY);
        p.rotate(rot);
        p.scale(scaleX, 1);
        p.text(text, 0, 0);
        p.pop();
      }
    }

    // Fusion: extend decorative thorns from letter positions
    if (fusion > 0.4) {
      const thornCount = Math.floor(fusion * 16);
      p.fill(0); p.noStroke();
      for (let i = 0; i < thornCount; i++) {
        const offset = (rng.next() - 0.5) * textSize * 0.9;
        const thornX  = cx + offset;
        const thornY  = cy + rng.range(-textSize * 0.4, textSize * 0.4);
        const thornLen = rng.range(textSize * 0.06, textSize * 0.22) * fusion;
        const thornAng = rng.range(-Math.PI, Math.PI);
        const perp = thornAng + Math.PI / 2;
        const bw   = thornLen * 0.1;
        const tx = thornX + Math.cos(thornAng) * thornLen;
        const ty = thornY + Math.sin(thornAng) * thornLen;
        p.beginShape();
        p.vertex(thornX + Math.cos(perp) * bw, thornY + Math.sin(perp) * bw);
        p.vertex(tx, ty);
        p.vertex(thornX - Math.cos(perp) * bw, thornY - Math.sin(perp) * bw);
        p.endShape(p.CLOSE);
      }
    }

    p.pop();
  }
}
