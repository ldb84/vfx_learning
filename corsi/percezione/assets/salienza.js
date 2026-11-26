/* Modello di salienza semplificato, ispirato a Itti, Koch e Niebur (1998).
   Differenze rispetto all'originale: differenze di gaussiane al posto della piramide di immagini,
   orientamento dai gradienti al posto dei filtri di Gabor, quattro coppie centro-contorno invece di sei. */
{
  // sfocatura gaussiana approssimata con tre passate di box blur (algoritmo di Kutskir)
  function boxes(sigma, n = 3) {
    const wIdeal = Math.sqrt((12 * sigma * sigma / n) + 1);
    let wl = Math.floor(wIdeal); if (wl % 2 === 0) wl--;
    const wu = wl + 2;
    const mIdeal = (12 * sigma * sigma - n * wl * wl - 4 * n * wl - 3 * n) / (-4 * wl - 4);
    const m = Math.round(mIdeal);
    return Array.from({ length: n }, (_, i) => i < m ? wl : wu);
  }
  function boxH(src, dst, w, h, r) {
    const iarr = 1 / (r + r + 1);
    for (let y = 0; y < h; y++) {
      let ti = y * w, li = ti, ri = ti + r;
      const fv = src[ti], lv = src[ti + w - 1];
      let val = (r + 1) * fv;
      for (let j = 0; j < r; j++) val += src[ti + Math.min(j, w - 1)];
      for (let j = 0; j <= r; j++) { val += src[Math.min(ri++, ti + w - 1)] - fv; dst[ti++] = val * iarr; }
      for (let j = r + 1; j < w - r; j++) { val += src[ri++] - src[li++]; dst[ti++] = val * iarr; }
      for (let j = Math.max(w - r, r + 1); j < w; j++) { val += lv - src[li++]; dst[ti++] = val * iarr; }
    }
  }
  function boxV(src, dst, w, h, r) {
    const iarr = 1 / (r + r + 1);
    for (let x = 0; x < w; x++) {
      let ti = x, li = ti, ri = ti + r * w;
      const fv = src[ti], lv = src[ti + w * (h - 1)];
      let val = (r + 1) * fv;
      for (let j = 0; j < r; j++) val += src[ti + Math.min(j, h - 1) * w];
      for (let j = 0; j <= r; j++) { val += src[Math.min(ri, x + w * (h - 1))] - fv; dst[ti] = val * iarr; ri += w; ti += w; }
      for (let j = r + 1; j < h - r; j++) { val += src[ri] - src[li]; dst[ti] = val * iarr; li += w; ri += w; ti += w; }
      for (let j = Math.max(h - r, r + 1); j < h; j++) { val += lv - src[li]; dst[ti] = val * iarr; li += w; ti += w; }
    }
  }
  function blur(src, w, h, sigma) {
    if (sigma < 0.5) return Float32Array.from(src);
    const a = Float32Array.from(src), b = new Float32Array(src.length);
    for (const bx of boxes(sigma)) {
      const r = Math.min((bx - 1) / 2, Math.floor((Math.min(w, h) - 1) / 2));
      boxH(a, b, w, h, r); boxV(b, a, w, h, r);
    }
    return a;
  }

  // normalizzazione: premia le mappe con un picco netto, penalizza quelle con tanti picchi simili
  function norm(m, w, h) {
    let mx = 0; for (let i = 0; i < m.length; i++) if (m[i] > mx) mx = m[i];
    const out = new Float32Array(m.length);
    if (mx <= 1e-9) return out;
    for (let i = 0; i < m.length; i++) out[i] = m[i] / mx;
    const bs = Math.max(4, Math.round(w / 8)), peaks = [];
    for (let by = 0; by < h; by += bs) for (let bx = 0; bx < w; bx += bs) {
      let p = 0;
      for (let y = by; y < Math.min(h, by + bs); y++) for (let x = bx; x < Math.min(w, bx + bs); x++) { const v = out[y * w + x]; if (v > p) p = v; }
      peaks.push(p);
    }
    peaks.sort((a, b) => b - a);
    const rest = peaks.slice(1);
    const mean = rest.length ? rest.reduce((s, v) => s + v, 0) / rest.length : 0;
    const k = (1 - mean) * (1 - mean);
    for (let i = 0; i < out.length; i++) out[i] *= k;
    return out;
  }
  const add = (a, b) => { for (let i = 0; i < a.length; i++) a[i] += b[i]; return a; };
  const PAIRS = [[2, 16], [2, 32], [4, 32], [4, 64]];
  function centerSurround(ch, w, h, cache) {
    const out = new Float32Array(ch.length), get = s => cache[s] || (cache[s] = blur(ch, w, h, s * w / 256));
    for (const [c, s] of PAIRS) {
      const C = get(c), S = get(s), d = new Float32Array(ch.length);
      for (let i = 0; i < d.length; i++) d[i] = Math.abs(C[i] - S[i]);
      add(out, norm(d, w, h));
    }
    return out;
  }

  function compute(img, opt = {}) {
    const { width: w, height: h, data } = img, n = w * h;
    const I = new Float32Array(n), RG = new Float32Array(n), BY = new Float32Array(n);
    let imax = 0;
    for (let i = 0; i < n; i++) { const v = (data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2]) / 765; I[i] = v; if (v > imax) imax = v; }
    for (let i = 0; i < n; i++) {
      if (I[i] < imax * 0.1) continue; // sotto un decimo dell'intensità massima la tinta non è affidabile
      const r = data[i * 4] / 255 / I[i] / 3, g = data[i * 4 + 1] / 255 / I[i] / 3, b = data[i * 4 + 2] / 255 / I[i] / 3;
      const R = Math.max(0, r - (g + b) / 2), G = Math.max(0, g - (r + b) / 2), B = Math.max(0, b - (r + g) / 2), Y = Math.max(0, (r + g) / 2 - Math.abs(r - g) / 2 - b);
      RG[i] = R - G; BY[i] = B - Y;
    }
    const cI = centerSurround(I, w, h, {});
    const cC = add(centerSurround(RG, w, h, {}), centerSurround(BY, w, h, {}));
    // orientamento: energia del gradiente in quattro direzioni (0, 45, 90, 135 gradi)
    const Ib = blur(I, w, h, w / 256), oris = [0, 1, 2, 3].map(() => new Float32Array(n));
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = Ib[i + 1] - Ib[i - 1] + 0.5 * (Ib[i - w + 1] - Ib[i - w - 1] + Ib[i + w + 1] - Ib[i + w - 1]);
      const gy = Ib[i + w] - Ib[i - w] + 0.5 * (Ib[i + w - 1] - Ib[i - w - 1] + Ib[i + w + 1] - Ib[i - w + 1]);
      const mag = Math.hypot(gx, gy); if (mag < 1e-4) continue;
      const phi = Math.atan2(gy, gx);
      for (let k = 0; k < 4; k++) { const c = Math.cos(2 * (phi - k * Math.PI / 4)); if (c > 0) oris[k][i] = mag * c * c; }
    }
    const cO = new Float32Array(n);
    oris.forEach(o => add(cO, norm(centerSurround(o, w, h, {}), w, h)));
    const use = opt.canali || { I: 1, C: 1, O: 1 };
    const NI = norm(cI, w, h), NC = norm(cC, w, h), NO = norm(cO, w, h);
    let S = new Float32Array(n), cnt = 0;
    if (use.I) { add(S, NI); cnt++; }
    if (use.C) { add(S, NC); cnt++; }
    if (use.O) { add(S, NO); cnt++; }
    S = blur(S, w, h, 3 * w / 256);
    let mx = 0; for (let i = 0; i < n; i++) if (S[i] > mx) mx = S[i];
    if (mx > 0) for (let i = 0; i < n; i++) S[i] /= mx;
    // winner-take-all con inibizione di ritorno: raggio scelto pari a 1/12 della larghezza
    const fix = [], T = Float32Array.from(S), rad = w / 12;
    for (let k = 0; k < (opt.fissazioni || 5) && cnt; k++) {
      let bi = 0; for (let i = 1; i < n; i++) if (T[i] > T[bi]) bi = i;
      if (T[bi] <= 0.02) break;
      const fx = bi % w, fy = Math.floor(bi / w);
      fix.push({ x: (fx + 0.5) / w, y: (fy + 0.5) / h, v: T[bi] });
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d2 = (x - fx) ** 2 + (y - fy) ** 2; T[y * w + x] *= 1 - Math.exp(-d2 / (2 * rad * rad)); }
    }
    const nrm = m => { let v = 0; for (const a of m) if (a > v) v = a; return v > 0 ? m.map(a => a / v) : m; };
    return { w, h, S, I: nrm(NI), C: nrm(NC), O: nrm(NO), fix, active: cnt };
  }

  // scala di colori percettiva tipo "magma": nero, viola, rosso, arancio, giallo chiaro
  const STOPS = [[0, [0, 0, 4]], [0.22, [59, 15, 112]], [0.45, [140, 41, 129]], [0.68, [222, 73, 104]], [0.86, [254, 159, 109]], [1, [252, 253, 191]]];
  const LUT = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = i / 255; let k = 0; while (k < STOPS.length - 2 && t > STOPS[k + 1][0]) k++;
    const [t0, c0] = STOPS[k], [t1, c1] = STOPS[k + 1], f = (t - t0) / (t1 - t0);
    for (let j = 0; j < 3; j++) LUT[i * 3 + j] = c0[j] + (c1[j] - c0[j]) * f;
  }
  function mapCanvas(map, w, h, alpha) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const cx = c.getContext('2d'), id = cx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) {
      const v = Math.max(0, Math.min(255, Math.round(map[i] * 255)));
      id.data[i * 4] = LUT[v * 3]; id.data[i * 4 + 1] = LUT[v * 3 + 1]; id.data[i * 4 + 2] = LUT[v * 3 + 2];
      id.data[i * 4 + 3] = alpha == null ? 255 : Math.min(255, Math.pow(map[i], 0.9) * 255 * alpha);
    }
    cx.putImageData(id, 0, 0); return c;
  }
  function drawFix(ctx, fix, W, H, col) {
    ctx.save();
    const r = Math.max(10, W * 0.022);
    ctx.lineWidth = Math.max(1.5, W * 0.0025);
    ctx.strokeStyle = col; ctx.beginPath();
    fix.forEach((f, i) => { const x = f.x * W, y = f.y * H; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke();
    fix.forEach((f, i) => {
      const x = f.x * W, y = f.y * H;
      ctx.fillStyle = 'rgba(20,18,30,.75)'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = `600 ${Math.round(r * 1.05)}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), x, y + 1);
    });
    ctx.restore();
  }
  window.Salienza = { compute, mapCanvas, drawFix, blur };
}
