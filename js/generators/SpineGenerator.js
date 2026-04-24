// Reference style: extended thin spine lines running beyond composition body
// Horizontal crossbars at regular intervals with thorn details
class SpineGenerator {
  constructor(p, rng, params) {
    this.p = p; this.rng = rng; this.params = params;
  }

  generate(cx, topY, bottomY) {
    const { chaos, complexity, symmetry } = this.params;
    const height = bottomY - topY;

    // Node positions — the key structural points where modules attach
    const nodeCount = 4 + Math.floor(complexity * 5);
    const nodes = [];
    const pad = height * 0.055;

    for (let i = 0; i < nodeCount; i++) {
      const t = i / (nodeCount - 1);
      const y = (topY + pad) + t * (height - pad * 2);
      // Chaos offset — symmetry pulls nodes toward center
      const xOff = (this.rng.next() - 0.5) * chaos * 30 * (1 - symmetry * 0.7);
      const x = cx + xOff;
      nodes.push({ x, y, t, index: i });
    }

    // Branch points are the nodes themselves
    const branchPoints = nodes.map(n => ({
      x: n.x, y: n.y, t: n.t,
      zone: n.t < 0.15 ? 'crown' :
            n.t < 0.40 ? 'upper' :
            n.t > 0.85 ? 'base'  :
            n.t > 0.60 ? 'lower' : 'mid'
    }));

    return { nodes, branchPoints, cx, topY, bottomY, height };
  }

  // Draw the extended spine — thin lines running the full canvas height
  draw(spine) {
    const p = this.p;
    const { nodes, cx, topY, bottomY, height } = spine;

    // Extended spine lines go beyond composition body (reference signature)
    const extTop    = topY - height * 0.02;
    const extBottom = bottomY + height * 0.02;

    p.push();
    p.noFill();
    p.stroke(0);

    // Primary spine — single thin line through all nodes
    p.strokeWeight(0.65);
    p.beginShape();
    p.curveVertex(cx, extTop - 20);
    p.curveVertex(cx, extTop);
    for (const n of nodes) p.curveVertex(n.x, n.y);
    p.curveVertex(cx, extBottom);
    p.curveVertex(cx, extBottom + 20);
    p.endShape();

    // Secondary parallel spine lines (reference: often double spine)
    const paraOffset = 3 + this.params.complexity * 4;
    p.strokeWeight(0.4);
    for (const side of [-1, 1]) {
      p.beginShape();
      p.curveVertex(cx + side * paraOffset, extTop - 10);
      p.curveVertex(cx + side * paraOffset, extTop);
      for (const n of nodes) p.curveVertex(n.x + side * paraOffset, n.y);
      p.curveVertex(cx + side * paraOffset, extBottom);
      p.curveVertex(cx + side * paraOffset, extBottom + 10);
      p.endShape();
    }

    // Crossbars along the spine between nodes (reference: thin horizontal lines)
    const crossbarCount = 3 + Math.floor(this.params.complexity * 5);
    p.strokeWeight(0.5);
    for (let i = 0; i < crossbarCount; i++) {
      const t = (i + 0.5) / crossbarCount;
      const cy = topY + t * height;
      const halfW = height * this.rng.range(0.04, 0.09);
      p.line(cx - halfW, cy, cx + halfW, cy);
    }

    p.pop();
  }

  // Draw small thorn pairs along spine between nodes
  drawThornDetails(spine, rng) {
    const { nodes, cx } = spine;
    const p = this.p;
    p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.42);

    for (let i = 0; i < nodes.length - 1; i++) {
      const y0 = nodes[i].y;
      const y1 = nodes[i + 1].y;
      const seg = y1 - y0;
      const thornCount = 2 + Math.floor(rng.range(0, 3));

      for (let j = 0; j < thornCount; j++) {
        const ty = y0 + ((j + 0.5) / thornCount) * seg;
        const tLen = rng.range(4, 8);
        for (const side of [-1, 1]) {
          p.line(cx, ty,
                 cx + side * tLen + rng.range(-1, 1),
                 ty + rng.range(-tLen * 0.4, tLen * 0.4));
        }
      }
    }
    p.pop();
  }
}
