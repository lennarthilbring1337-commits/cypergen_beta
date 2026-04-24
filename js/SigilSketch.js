// Cyber Tribal Sigil Generator — Reference-matched composition engine
// Style: bilateral vertebra nodes + thin needle spikes + baroque scrollwork
(function () {
  const CANVAS_W = 540;
  const CANVAS_H = 810;

  const PRESETS = {
    'Cathedral':     { complexity: 0.70, density: 0.62, symmetry: 0.92, chaos: 0.16 },
    'Cyber Sigil':   { complexity: 0.82, density: 0.55, symmetry: 0.96, chaos: 0.10 },
    'Thorn Relic':   { complexity: 0.62, density: 0.82, symmetry: 0.32, chaos: 0.70 },
    'Sacred Tribal': { complexity: 0.74, density: 0.70, symmetry: 0.84, chaos: 0.28 },
    'Biomech Gothic':{ complexity: 0.90, density: 0.70, symmetry: 0.55, chaos: 0.48 },
  };

  const sketch = (p) => {
    let params = {
      complexity:     0.65,
      density:        0.60,
      symmetry:       0.80,
      chaos:          0.28,
      style:          'Cathedral',
      seed:           Math.floor(Math.random() * 999999),
      textEnabled:    false,
      textContent:    '',
      fontName:       'serif',
      distortion:     0.3,
      fusion:         0.5,
      textVisibility: 0.8,
    };

    let currentSeed = params.seed;
    let spineGen, spikeGen, ornGen, sigilGen, microGen, textGen;

    p.setup = () => {
      const canvas = p.createCanvas(CANVAS_W, CANVAS_H);
      canvas.parent('canvas-wrap');
      p.pixelDensity(2);
      p.noLoop();
      generate(currentSeed);
    };

    // ── Public API ─────────────────────────────────────────────────────────
    p.setParam = (key, val) => { params[key] = val; };
    p.getParam = (key)      => params[key];
    p.getSeed  = ()         => currentSeed;

    p.randomize = () => {
      currentSeed = Math.floor(Math.random() * 999999);
      const el = document.getElementById('seed-display');
      if (el) el.textContent = currentSeed;
      generate(currentSeed);
    };

    p.generateWithCurrentSeed = () => generate(currentSeed);

    p.setSeed = (s) => {
      currentSeed = parseInt(s, 10) || Math.floor(Math.random() * 999999);
      generate(currentSeed);
    };

    p.applyPreset = (name) => {
      const preset = PRESETS[name];
      if (!preset) return;
      Object.assign(params, preset, { style: name });
      generate(currentSeed);
    };

    p.generateVariation = () => renderToThumbnail(Math.floor(Math.random() * 999999));

    p.exportPNG = () =>
      SVGExporter.exportPNG(
        document.querySelector('#canvas-wrap canvas'),
        `sigil-${currentSeed}.png`
      );

    p.exportSVG = () =>
      SVGExporter.exportSVGFromCanvas(
        document.querySelector('#canvas-wrap canvas'),
        CANVAS_W, CANVAS_H,
        `sigil-${currentSeed}.svg`
      );

    // ── Generation ─────────────────────────────────────────────────────────
    function generate(seed) {
      const rng = new SeededRandom(seed);

      spineGen = new SpineGenerator(p, rng, params);
      spikeGen = new SpikeGenerator(p, rng, params);
      ornGen   = new OrnamentGenerator(p, rng, params);
      sigilGen = new SigilGenerator(p, rng, params);
      microGen = new MicroDetailGenerator(p, rng, params);
      textGen  = new TextIntegrator(p, rng, params);

      p.clear();
      p.background(255);

      const cx      = CANVAS_W / 2;
      const topY    = CANVAS_H * 0.05;
      const bottomY = CANVAS_H * 0.95;
      const spine   = spineGen.generate(cx, topY, bottomY);

      // Reference composition: layer order (back → front)
      spineGen.draw(spine);              // 1. Extended spine + crossbars
      spineGen.drawThornDetails(spine, new SeededRandom(seed + 7));  // 2. Tiny spine thorns

      drawCrownSection(spine, new SeededRandom(seed + 1));   // 3. Crown
      drawBodyNodes(spine, new SeededRandom(seed + 2));       // 4. Vertebra nodes + scrollwork
      drawCentralSigil(spine, new SeededRandom(seed + 3));    // 5. Central sigil
      drawBaseSection(spine, new SeededRandom(seed + 4));     // 6. Base
      drawGothicFrames(spine, new SeededRandom(seed + 5));    // 7. Gothic window overlays
      drawBeadArcs(spine, new SeededRandom(seed + 6));        // 8. Bead arc accents
      microGen.scatter(spine, new SeededRandom(seed + 8));    // 9. ✦ sparkles, drips, marks

      if (params.textEnabled && params.textContent) {
        const midBP = spine.branchPoints.find(b => b.zone === 'mid')
                   || { x: cx, y: CANVAS_H * 0.5 };
        textGen.drawText(
          params.textContent, midBP.x, midBP.y,
          params.fontName, params.distortion, params.fusion, params.textVisibility,
          new SeededRandom(seed + 9)
        );
      }

      // Sync UI
      const sdEl = document.getElementById('seed-display');
      const sfEl = document.getElementById('footer-seed');
      if (sdEl) sdEl.textContent = seed;
      if (sfEl) sfEl.textContent = 'seed: ' + seed;

      pushHistory(seed, document.querySelector('#canvas-wrap canvas'));
    }

    // ── CROWN ──────────────────────────────────────────────────────────────
    // Reference: pointed spire top — thin needles + arch frame + crescent
    function drawCrownSection(spine, rng) {
      const { cx, topY, height } = spine;
      const crownNode = spine.nodes[0];
      const cx2 = crownNode ? crownNode.x : cx;
      const cy  = crownNode ? crownNode.y : topY + height * 0.07;
      const h   = height;

      p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.6);

      // Gothic arch frame at crown
      const archW = h * rng.range(0.15, 0.22);
      const archH = archW * rng.range(1.4, 1.9);
      ornGen.nestedArches(cx2, cy + archH * 0.5, archW, archH, rng.int(1, 3));

      // Top needle spires (most prominent reference feature)
      const numSpires = 3 + rng.int(0, 3);
      for (let i = 0; i < numSpires; i++) {
        const t = i / numSpires;
        const spireAngle = -Math.PI / 2 + (t - 0.5) * 0.7;
        const spireLen   = h * rng.range(0.07, 0.15) * (1 - Math.abs(t - 0.5) * 0.6);
        spikeGen.drawNeedle(cx2, cy - archH * 0.45, spireAngle, spireLen, 0.65);
      }

      // Central medallion within arch
      const medR = archW * 0.28;
      ornGen.medallion(cx2, cy - archH * 0.38, medR, 6, 1);

      // Sparkle inside arch
      microGen.sparkle(cx2, cy - archH * 0.6, h * 0.025, 4);

      // Crescent above arch (reference: frequent crescent moon motif)
      if (rng.bool(0.65)) {
        const cR = h * rng.range(0.03, 0.052);
        ornGen.crescent(cx2 + rng.range(-archW * 0.2, archW * 0.2),
                        cy - archH * 0.55 - cR * 1.8,
                        cR, rng.range(-0.4, 0.4));
      }

      // Side spike clusters from crown
      const crowBP = { x: cx2, y: cy, zone: 'crown', t: 0 };
      spikeGen.drawCluster(crowBP, spine, 0.8);

      p.pop();
    }

    // ── BODY NODES ─────────────────────────────────────────────────────────
    // Reference: stacked bilateral vertebra nodes with scrollwork flanking
    function drawBodyNodes(spine, rng) {
      const { nodes, height, cx } = spine;
      // Skip first (crown) and last (base)
      const bodyNodes = nodes.slice(1, -1);

      // Find mid index for scaling
      const midIdx = Math.floor(bodyNodes.length / 2);

      for (let i = 0; i < bodyNodes.length; i++) {
        const n = bodyNodes[i];
        const isMid = (i === midIdx);

        // Node size — bigger in the middle section (reference silhouette)
        const distFromMid = Math.abs(i - midIdx) / Math.max(bodyNodes.length - 1, 1);
        const sizeMult    = 0.72 + (1 - distFromMid) * 0.52;
        const nodeW       = height * rng.range(0.18, 0.25) * sizeMult;
        const nodeH       = height * rng.range(0.055, 0.09) * sizeMult;

        // Choose module type from style
        const usesBulb = params.style === 'Biomech Gothic' ||
                         (params.style === 'Thorn Relic' && rng.bool(0.5));

        if (usesBulb) {
          ornGen.bulbNode(n.x, n.y, nodeW * 0.42, rng);
        } else {
          ornGen.vertebra(n.x, n.y, nodeW, nodeH, rng);
        }

        // Spike clusters at every node
        const nodeBP = { x: n.x, y: n.y, zone: n.t > 0.6 ? 'lower' : 'upper', t: n.t };
        spikeGen.drawCluster(nodeBP, spine, sizeMult * 0.85);

        // Scrollwork flanking (reference: frequent S and C scrolls)
        if (rng.bool(0.72)) {
          const scrollR = nodeH * rng.range(1.4, 2.4);
          const scrollX = n.x + nodeW * rng.range(0.48, 0.62);
          const clockw  = rng.bool();
          const scrollT = rng.choose(['S', 'C', 'C', 'S']);

          if (scrollT === 'S') {
            ornGen.scrollS(scrollX, n.y, scrollR, clockw);
            if (params.symmetry > 0.5) {
              ornGen.scrollS(n.x * 2 - scrollX, n.y, scrollR, !clockw);
            } else if (rng.bool(0.4)) {
              ornGen.scrollS(scrollX - nodeW * 1.1, n.y, scrollR * 0.75, !clockw);
            }
          } else {
            ornGen.scrollC(scrollX, n.y, scrollR, clockw);
            if (params.symmetry > 0.5) {
              ornGen.scrollC(n.x * 2 - scrollX, n.y, scrollR, !clockw);
            }
          }
        }

        // Leaf accents
        if (params.complexity > 0.5 && rng.bool(0.45)) {
          const leafLen = nodeH * rng.range(1.2, 2.0);
          const side    = rng.bool() ? 1 : -1;
          const leafX   = n.x + side * nodeW * 0.5;
          ornGen.leaf(leafX, n.y, leafLen, side * rng.range(0.1, 0.55) + Math.PI / 2, rng);
          if (params.symmetry > 0.6) {
            ornGen.leaf(n.x * 2 - leafX, n.y, leafLen,
                        -side * rng.range(0.1, 0.55) + Math.PI / 2, rng);
          }
        }

        // Crossbar at this node's y — thin line extensions
        if (rng.bool(0.55)) {
          const crossHW = nodeW * rng.range(0.55, 0.85) + height * rng.range(0.02, 0.05);
          ornGen.crossbar(n.x, n.y, crossHW, nodeH * 0.18, rng);
        }

        // ✦ Sparkle at or near the node
        if (rng.bool(0.65)) {
          const sx = n.x + rng.range(-nodeW * 0.5, nodeW * 0.5);
          const sy = n.y + rng.range(-nodeH * 0.8, nodeH * 0.8);
          microGen.sparkle(sx, sy, height * rng.range(0.014, 0.028), 4);
        }
      }
    }

    // ── CENTRAL SIGIL ──────────────────────────────────────────────────────
    // Reference: geometric sigil overlay at the middle node
    function drawCentralSigil(spine, rng) {
      const { nodes, height, cx } = spine;
      const midNode = nodes[Math.floor(nodes.length / 2)];
      if (!midNode) return;

      const r = height * rng.range(0.065, 0.095);
      sigilGen.drawSigil(midNode.x, midNode.y, r, rng, params.style);

      // Diamond frame (reference: diamond outlines are common)
      ornGen.diamond(midNode.x, midNode.y, r * 1.55, r * 2.0);

      // Flanking gothic windows
      if (params.complexity > 0.55 && params.style === 'Cathedral') {
        const winW = r * 0.65;
        const winH = winW * 1.75;
        for (const side of [-1, 1]) {
          ornGen.gothicWindow(midNode.x + side * (r * 1.85), midNode.y + winH * 0.5, winW, winH, rng);
        }
      }

      // Large ✦ sparkle surrounding the sigil
      microGen.sparkle(midNode.x, midNode.y, r * 1.22, 4);
    }

    // ── BASE SECTION ───────────────────────────────────────────────────────
    // Reference: tapers to a compass star / pointed termination
    function drawBaseSection(spine, rng) {
      const { nodes, height, cx } = spine;
      const baseNode = nodes[nodes.length - 1];
      if (!baseNode) return;

      const { x: bx, y: by } = baseNode;
      const r = height * rng.range(0.045, 0.07);

      // Compass star (reference base terminus)
      ornGen.compassStar(bx, by + r * 0.9, r * 1.1);
      ornGen.medallion(bx, by, r, 5 + rng.int(0, 2), 1);

      // Spike cluster pointing downward from base
      const downBP = { x: bx, y: by, zone: 'base', t: 1 };
      // Draw downward-pointing needles
      const numDown = 3 + Math.floor(params.density * 3);
      for (let i = 0; i < numDown; i++) {
        const t = i / (numDown - 1 || 1);
        const dAngle = Math.PI / 2 + (t - 0.5) * 0.65;
        const dLen   = height * rng.range(0.04, 0.09) * (1 - Math.abs(t - 0.5) * 0.7);
        spikeGen.drawNeedle(bx, by + r, dAngle, dLen, 0.62);
      }

      // Base scroll flanking
      const scrollR = r * rng.range(1.4, 2.0);
      ornGen.scrollC(bx + r * 0.55, by, scrollR, true);
      ornGen.scrollC(bx - r * 0.55, by, scrollR, false);

      // Hanging drips
      const numDrips = 2 + rng.int(0, 3);
      for (let i = 0; i < numDrips; i++) {
        const dx = bx + (i - numDrips / 2 + 0.5) * r * 0.5;
        microGen.drip(dx, by + r * 1.1, height * rng.range(0.02, 0.055), rng);
      }
    }

    // ── GOTHIC FRAMES ──────────────────────────────────────────────────────
    // Overlay gothic window / arch shapes at select nodes
    function drawGothicFrames(spine, rng) {
      if (params.complexity < 0.45) return;
      const { nodes, height } = spine;

      // Pick 1-2 nodes for arch overlay
      const candidates = nodes.slice(1, -1);
      const count = Math.min(2, Math.floor(params.complexity * 3));

      for (let c = 0; c < count; c++) {
        const n = rng.choose(candidates);
        const archW = height * rng.range(0.12, 0.19);
        const archH = archW * rng.range(1.35, 1.8);
        p.push(); p.noFill(); p.stroke(0); p.strokeWeight(0.5);
        ornGen.arch(n.x, n.y + archH * 0.5, archW, archH);
        p.pop();
      }
    }

    // ── BEAD ARCS ──────────────────────────────────────────────────────────
    // Reference: curved bead chains are a signature asymmetric accent
    function drawBeadArcs(spine, rng) {
      if (!rng.bool(0.65 + params.density * 0.2)) return;
      const { nodes, cx, height } = spine;
      if (nodes.length < 3) return;

      const midNode = nodes[Math.floor(nodes.length / 2)];
      const arcR    = height * rng.range(0.08, 0.15);
      const side    = params.symmetry < 0.5 ? (rng.bool() ? 1 : -1) : -1;

      // Curved arc of beads
      ornGen.beadArc(
        midNode.x + side * arcR * 0.5, midNode.y,
        arcR,
        Math.PI * 0.5,  // start angle
        Math.PI * 1.5,  // end angle
        12 + Math.floor(params.density * 8),
        height * 0.006
      );

      // Mirror if symmetry high
      if (params.symmetry > 0.7) {
        ornGen.beadArc(
          midNode.x - side * arcR * 0.5, midNode.y,
          arcR,
          -Math.PI * 0.5,
          Math.PI * 0.5,
          12 + Math.floor(params.density * 8),
          height * 0.006
        );
      }
    }

    // ── THUMBNAIL ─────────────────────────────────────────────────────────
    function pushHistory(seed, canvasEl) {
      const gallery = document.getElementById('gallery');
      if (!gallery || !canvasEl) return;

      const thumb = document.createElement('div');
      thumb.className = 'thumb';
      thumb.dataset.seed = seed;

      const img = document.createElement('img');
      try { img.src = canvasEl.toDataURL('image/png'); } catch (e) { return; }
      img.title = `Seed: ${seed}`;

      const label = document.createElement('span');
      label.textContent = seed;

      thumb.appendChild(img);
      thumb.appendChild(label);
      thumb.addEventListener('click', () => {
        currentSeed = parseInt(thumb.dataset.seed, 10);
        const sdEl = document.getElementById('seed-display');
        if (sdEl) sdEl.textContent = currentSeed;
        generate(currentSeed);
      });

      gallery.prepend(thumb);
      if (gallery.children.length > 24) gallery.lastChild.remove();
    }

    function renderToThumbnail(seed) {
      // Quick offscreen render for variation thumbnail
      const offCanvas = document.createElement('canvas');
      offCanvas.width  = CANVAS_W;
      offCanvas.height = CANVAS_H;
      offCanvas.style.display = 'none';
      document.body.appendChild(offCanvas);

      const offP5 = new p5((q) => {
        q.setup = () => {
          const c = q.createCanvas(CANVAS_W, CANVAS_H);
          c.parent(offCanvas);
          q.pixelDensity(1);
          q.noLoop();

          const rng2 = new SeededRandom(seed);
          const sp   = new SpineGenerator(q, new SeededRandom(seed),     params);
          const spk  = new SpikeGenerator(q, new SeededRandom(seed + 1), params);
          const or   = new OrnamentGenerator(q, new SeededRandom(seed + 2), params);
          const si   = new SigilGenerator(q, new SeededRandom(seed + 3), params);
          const mi   = new MicroDetailGenerator(q, new SeededRandom(seed + 4), params);

          q.background(255);
          const spine = sp.generate(CANVAS_W / 2, CANVAS_H * 0.05, CANVAS_H * 0.95);
          sp.draw(spine);

          const bodyNodes = spine.nodes.slice(1, -1);
          for (const n of bodyNodes) {
            or.vertebra(n.x, n.y, spine.height * 0.22, spine.height * 0.075, rng2);
          }
          si.drawSigil(CANVAS_W / 2, CANVAS_H / 2, CANVAS_H * 0.085, new SeededRandom(seed + 5), params.style);
          mi.scatter(spine, new SeededRandom(seed + 6));

          pushHistory(seed, c.elt);
          setTimeout(() => { q.remove(); offCanvas.remove(); }, 300);
        };
      });
    }
  };

  window.sigilSketch = new p5(sketch);
})();
