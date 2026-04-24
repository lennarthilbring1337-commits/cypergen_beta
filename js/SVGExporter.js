class SVGExporter {
  constructor() { this.paths = []; this.w = 540; this.h = 810; }

  reset(w, h) { this.paths = []; this.w = w; this.h = h; }

  // Export canvas element to PNG data URL
  static exportPNG(canvasEl, filename = 'sigil.png') {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvasEl.toDataURL('image/png');
    link.click();
  }

  // Build minimal SVG wrapper from p5 canvas (rasterized fallback)
  static exportSVGFromCanvas(canvasEl, w, h, filename = 'sigil.svg') {
    const dataURL = canvasEl.toDataURL('image/png');
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
     width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="white"/>
  <image href="${dataURL}" x="0" y="0" width="${w}" height="${h}"/>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const link = document.createElement('a');
    link.download = filename;
    link.href = URL.createObjectURL(blob);
    link.click();
    URL.revokeObjectURL(link.href);
  }

  static exportHighRes(sketch, scale = 3, filename = 'sigil-hires.png') {
    // Trigger p5 pixel density change for hi-res capture
    const orig = sketch.pixelDensity();
    sketch.pixelDensity(scale);
    sketch._renderer.resize(sketch.width, sketch.height);
    // Redraw is triggered by caller
    return { orig, scale };
  }
}
