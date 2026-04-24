class SeededRandom {
  constructor(seed) {
    this.seed = seed;
    this.state = (seed >>> 0) || 1;
  }

  next() {
    let x = this.state;
    x ^= x << 13; x ^= x >> 17; x ^= x << 5;
    this.state = x >>> 0;
    return this.state / 0x100000000;
  }

  range(min, max) { return min + this.next() * (max - min); }
  int(min, max)   { return Math.floor(this.range(min, max + 0.9999)); }
  bool(p = 0.5)   { return this.next() < p; }
  choose(arr)     { return arr[Math.floor(this.next() * arr.length)]; }

  shuffle(arr) {
    const r = [...arr];
    for (let i = r.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [r[i], r[j]] = [r[j], r[i]];
    }
    return r;
  }
}
