// UIControls — wires all HTML controls to the p5 sketch
class UIControls {
  constructor(sketch) {
    this.sk = sketch;
    this.fonts = [
      { name: 'Ak Ultra',       file: 'fonts/Ak_ultra-Regular.ttf' },
      { name: 'Block Ultra',    file: 'fonts/block_ultra.otf' },
      { name: 'CH1 Ultra',      file: 'fonts/CH1_ultra.otf' },
      { name: 'Cluster Ultra',  file: 'fonts/cluster_ultra.otf' },
      { name: 'Crazy Ultra',    file: 'fonts/Crazy2_ultra.otf' },
      { name: 'DRN Ultra',      file: 'fonts/DRN_ultra.otf' },
      { name: 'Echo Ultra',     file: 'fonts/echo_ultra.otf' },
      { name: 'Fck Ultra',      file: 'fonts/Fck_ultra-Regular.ttf' },
      { name: 'Fckup Ultra',    file: 'fonts/fckup_ultra.otf' },
      { name: 'Giga Ultra',     file: 'fonts/giga_ultra.otf' },
      { name: 'INK Ultra',      file: 'fonts/INK_ultra.otf' },
      { name: 'KID Ultra',      file: 'fonts/KID_ultra.otf' },
      { name: 'LLO Ultra',      file: 'fonts/LLO_ultra.otf' },
      { name: 'MAG Ultra',      file: 'fonts/MAG_ultra.otf' },
      { name: 'NOISE2 Ultra',   file: 'fonts/NOISE2_ultra.otf' },
      { name: 'Noise Ultra',    file: 'fonts/Noise_ultra-Regular.ttf' },
      { name: 'Rb Ultra',       file: 'fonts/Rb_ultra-Regular.ttf' },
      { name: 'Slice Ultra',    file: 'fonts/slice_ultra.otf' },
      { name: 'Sonar Ultra',    file: 'fonts/sonar_ultra.otf' },
      { name: 'TRB Ultra',      file: 'fonts/TRB_ultra.otf' },
      { name: 'TSU Ultra',      file: 'fonts/TSU_ultra.otf' },
      { name: 'Vv Ultra',       file: 'fonts/Vv_ultra-Regular.ttf' },
    ];
    this._loadedFonts = {};
    this._init();
  }

  _init() {
    this._injectFontFaces();
    this._buildFontSelector();
    this._bindSliders();
    this._bindButtons();
    this._bindTextControls();
    this._bindPresets();
    this._bindSeedInput();
  }

  _injectFontFaces() {
    let css = '';
    for (const f of this.fonts) {
      const family = f.name.replace(/\s+/g, '_');
      css += `@font-face { font-family: '${family}'; src: url('${f.file}'); }\n`;
    }
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
  }

  _buildFontSelector() {
    const sel = document.getElementById('font-select');
    if (!sel) return;
    for (const f of this.fonts) {
      const opt = document.createElement('option');
      opt.value = f.name.replace(/\s+/g, '_');
      opt.textContent = f.name;
      opt.style.fontFamily = f.name.replace(/\s+/g, '_');
      sel.appendChild(opt);
    }
    sel.addEventListener('change', () => {
      this.sk.setParam('fontName', sel.value);
      if (this.sk.getParam('textEnabled')) this.sk.generateWithCurrentSeed();
    });
  }

  _bindSliders() {
    const sliders = [
      ['complexity-slider', 'complexity'],
      ['density-slider',    'density'],
      ['symmetry-slider',   'symmetry'],
      ['chaos-slider',      'chaos'],
      ['distortion-slider', 'distortion'],
      ['fusion-slider',     'fusion'],
      ['visibility-slider', 'textVisibility'],
    ];

    for (const [id, param] of sliders) {
      const el = document.getElementById(id);
      if (!el) continue;
      const valEl = document.getElementById(id.replace('-slider', '-val'));

      // Sync display
      if (valEl) valEl.textContent = parseFloat(el.value).toFixed(2);

      el.addEventListener('input', () => {
        const v = parseFloat(el.value);
        if (valEl) valEl.textContent = v.toFixed(2);
        this.sk.setParam(param, v);
      });

      // Only regenerate on mouseup / touchend to avoid hammering
      el.addEventListener('change', () => {
        this.sk.generateWithCurrentSeed();
      });
    }
  }

  _bindButtons() {
    const btn = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    };

    btn('btn-randomize',  () => this.sk.randomize());
    btn('btn-variation',  () => this.sk.generateVariation());
    btn('btn-export-png', () => this.sk.exportPNG());
    btn('btn-export-svg', () => this.sk.exportSVG());
    btn('btn-seed-apply', () => {
      const seedInput = document.getElementById('seed-input');
      if (seedInput) this.sk.setSeed(seedInput.value);
    });
  }

  _bindTextControls() {
    const toggle = document.getElementById('text-toggle');
    const textInput = document.getElementById('text-input');
    const textPanel = document.getElementById('text-panel');

    if (toggle) {
      toggle.addEventListener('change', () => {
        this.sk.setParam('textEnabled', toggle.checked);
        if (textPanel) textPanel.style.display = toggle.checked ? 'block' : 'none';
        this.sk.generateWithCurrentSeed();
      });
    }

    if (textInput) {
      let debounce;
      textInput.addEventListener('input', () => {
        clearTimeout(debounce);
        this.sk.setParam('textContent', textInput.value);
        debounce = setTimeout(() => this.sk.generateWithCurrentSeed(), 600);
      });
    }
  }

  _bindPresets() {
    const presetBtns = document.querySelectorAll('[data-preset]');
    presetBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        presetBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const name = btn.dataset.preset;
        this.sk.setParam('style', name);
        this.sk.applyPreset(name);
        // Sync sliders after preset
        const p = this.sk;
        const sync = (id, param) => {
          const el = document.getElementById(id);
          const vEl = document.getElementById(id.replace('-slider', '-val'));
          if (el) { el.value = p.getParam(param); }
          if (vEl) vEl.textContent = parseFloat(p.getParam(param)).toFixed(2);
        };
        sync('complexity-slider', 'complexity');
        sync('density-slider',    'density');
        sync('symmetry-slider',   'symmetry');
        sync('chaos-slider',      'chaos');
      });
    });
  }

  _bindSeedInput() {
    const display = document.getElementById('seed-display');
    const input   = document.getElementById('seed-input');
    if (display && input) {
      display.addEventListener('click', () => {
        input.value = this.sk.getSeed();
        input.focus();
      });
    }
  }
}
