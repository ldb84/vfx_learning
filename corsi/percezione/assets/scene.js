/* Scene sintetiche disegnate in canvas, usate dalle demo del corso.
   Scene.draw(ctx, W, H, nome, opzioni) — nomi: piazza, stanza, campo, barre */
{
  const rng = seed => { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = s * 16807 % 2147483647) / 2147483647; };
  const lin = (ctx, x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rad = (ctx, x, y, r0, r1, stops) => { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };

  function person(ctx, x, feet, h, col, o = {}) {
    const w = h * 0.27;
    ctx.fillStyle = col;
    // gambe
    ctx.fillRect(x - w * 0.32, feet - h * 0.42, w * 0.26, h * 0.42);
    ctx.fillRect(x + w * 0.06, feet - h * 0.42, w * 0.26, h * 0.42);
    // busto (cappotto)
    ctx.beginPath();
    ctx.moveTo(x - w * 0.42, feet - h * 0.78);
    ctx.quadraticCurveTo(x - w * 0.55, feet - h * 0.5, x - w * 0.48, feet - h * 0.36);
    ctx.lineTo(x + w * 0.48, feet - h * 0.36);
    ctx.quadraticCurveTo(x + w * 0.55, feet - h * 0.5, x + w * 0.42, feet - h * 0.78);
    ctx.quadraticCurveTo(x, feet - h * 0.86, x - w * 0.42, feet - h * 0.78);
    ctx.fill();
    // testa
    ctx.beginPath(); ctx.arc(x, feet - h * 0.9, h * 0.085, 0, Math.PI * 2); ctx.fill();
    if (o.rim) { // bordo di luce dal lato della sorgente
      ctx.strokeStyle = o.rim; ctx.lineWidth = Math.max(1, h * 0.012);
      ctx.beginPath(); ctx.arc(x, feet - h * 0.9, h * 0.085, -1.2, 0.9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + w * 0.42, feet - h * 0.78); ctx.quadraticCurveTo(x + w * 0.55, feet - h * 0.5, x + w * 0.48, feet - h * 0.36); ctx.stroke();
    }
    if (o.umbrella) {
      const uy = feet - h * 1.08, uw = h * 0.5;
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(1, h * 0.015);
      ctx.beginPath(); ctx.moveTo(x + w * 0.1, feet - h * 0.62); ctx.lineTo(x + w * 0.1, uy); ctx.stroke();
      ctx.fillStyle = o.umbrella;
      ctx.beginPath(); ctx.ellipse(x + w * 0.1, uy + h * 0.02, uw, h * 0.2, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.12)';
      ctx.beginPath(); ctx.ellipse(x + w * 0.1 - uw * 0.3, uy - h * 0.06, uw * 0.35, h * 0.08, -0.3, Math.PI, 0); ctx.fill();
    }
  }

  function piazza(ctx, W, H, o) {
    const r = rng(7), hz = H * 0.6;
    ctx.fillStyle = lin(ctx, 0, 0, 0, hz, [[0, '#18233f'], [0.55, '#3f4675'], [0.85, '#a8708a'], [1, '#e9a46e']]);
    ctx.fillRect(0, 0, W, hz);
    // skyline lontano
    ctx.fillStyle = '#2a2f4f';
    let x = W * 0.28;
    while (x < W * 0.74) { const bw = W * (0.03 + r() * 0.04), bh = H * (0.08 + r() * 0.14); ctx.fillRect(x, hz - bh, bw + 1, bh); x += bw; }
    if (!o.senzaCupola) {
      ctx.beginPath(); ctx.arc(W * 0.47, hz - H * 0.2, W * 0.045, Math.PI, 0); ctx.fill();
      ctx.fillRect(W * 0.425, hz - H * 0.2, W * 0.09, H * 0.2);
      ctx.fillRect(W * 0.468, hz - H * 0.3, W * 0.004, H * 0.05);
    }
    // torre con orologio
    ctx.fillStyle = '#323758'; ctx.fillRect(W * 0.6, hz - H * 0.42, W * 0.05, H * 0.42);
    ctx.beginPath(); ctx.moveTo(W * 0.595, hz - H * 0.42); ctx.lineTo(W * 0.625, hz - H * 0.5); ctx.lineTo(W * 0.655, hz - H * 0.42); ctx.fill();
    const cx = W * 0.625, cy = hz - H * 0.35, cr = W * 0.015;
    ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2a2f4f'; ctx.lineWidth = Math.max(1, W * 0.0015);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + cr * 0.55, cy - cr * 0.45); ctx.moveTo(cx, cy); ctx.lineTo(cx - cr * 0.1, cy - cr * 0.8); ctx.stroke();
    // finestre accese lontane
    for (let i = 0; i < 60; i++) { const wx = W * (0.29 + r() * 0.44), wy = hz - H * (0.02 + r() * 0.12); if (r() < 0.45) { ctx.fillStyle = r() < 0.5 ? '#f2c776' : '#d9a85b'; ctx.fillRect(wx, wy, W * 0.004, H * 0.008); } }
    // pavimento
    ctx.fillStyle = lin(ctx, 0, hz, 0, H, [[0, '#4b4250'], [1, '#2a2530']]);
    ctx.fillRect(0, hz, W, H - hz);
    ctx.strokeStyle = 'rgba(255,220,190,.08)'; ctx.lineWidth = 1;
    for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(W * 0.5, hz); ctx.lineTo(W * 0.5 + i * W * 0.12, H); ctx.stroke(); }
    for (let k = 1; k < 10; k++) { const yy = hz + (H - hz) * Math.pow(k / 10, 1.8); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
    // palazzo a sinistra
    ctx.fillStyle = lin(ctx, 0, 0, W * 0.3, 0, [[0, '#5a3d33'], [1, '#7a5440']]);
    ctx.fillRect(0, H * 0.08, W * 0.3, hz + H * 0.12 - H * 0.08);
    ctx.fillStyle = '#4a3029'; ctx.fillRect(W * 0.3, H * 0.08, W * 0.015, hz + H * 0.04);
    for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
      const wx = W * (0.025 + col * 0.07), wy = H * (0.13 + row * 0.12);
      ctx.fillStyle = '#2b2026'; ctx.fillRect(wx, wy, W * 0.035, H * 0.075);
      if (r() < 0.3) { ctx.fillStyle = '#b98d58'; ctx.fillRect(wx + 2, wy + 2, W * 0.035 - 4, H * 0.075 - 4); }
      ctx.fillStyle = '#3d5a4a'; ctx.fillRect(wx - W * 0.008, wy, W * 0.008, H * 0.075); ctx.fillRect(wx + W * 0.035, wy, W * 0.008, H * 0.075);
    }
    // caffè: vetrina, tenda, insegna
    const gy = H * 0.5;
    ctx.fillStyle = rad(ctx, W * 0.15, gy + H * 0.1, 4, W * 0.16, [[0, '#c99766'], [1, '#6e4a33']]);
    ctx.fillRect(W * 0.03, gy + H * 0.04, W * 0.24, H * 0.16);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#8d8670' : '#34483d'; ctx.beginPath(); ctx.moveTo(W * (0.02 + i * 0.029), gy); ctx.lineTo(W * (0.02 + (i + 1) * 0.029), gy); ctx.lineTo(W * (0.02 + (i + 1) * 0.029 + 0.006), gy + H * 0.04); ctx.lineTo(W * (0.02 + i * 0.029 + 0.006), gy + H * 0.04); ctx.fill(); }
    ctx.fillStyle = '#211a1d'; ctx.fillRect(W * 0.07, gy - H * 0.06, W * 0.16, H * 0.05);
    ctx.fillStyle = '#f3e3c3'; ctx.font = `600 ${Math.round(H * 0.034)}px Literata, Georgia, serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CAFFÈ', W * 0.15, gy - H * 0.035);
    ctx.fillStyle = '#3a2a24'; for (let i = 0; i < 3; i++) { ctx.fillRect(W * (0.06 + i * 0.075), gy + H * 0.04, W * 0.004, H * 0.16); }
    // palazzo a destra con portici
    ctx.fillStyle = lin(ctx, W * 0.7, 0, W, 0, [[0, '#6f6a62'], [1, '#56514b']]);
    ctx.fillRect(W * 0.72, H * 0.14, W * 0.28, hz + H * 0.08 - H * 0.14);
    for (let i = 0; i < 3; i++) {
      const ax = W * (0.74 + i * 0.088), aw = W * 0.07;
      ctx.fillStyle = '#2b2a2c'; ctx.beginPath(); ctx.moveTo(ax, hz + H * 0.08); ctx.lineTo(ax, hz - H * 0.08); ctx.arc(ax + aw / 2, hz - H * 0.08, aw / 2, Math.PI, 0); ctx.lineTo(ax + aw, hz + H * 0.08); ctx.fill();
    }
    for (let col = 0; col < 3; col++) { ctx.fillStyle = '#34373e'; ctx.fillRect(W * (0.75 + col * 0.088), H * 0.2, W * 0.045, H * 0.09); }
    // libreria: insegna e manifesto con testo piccolo
    ctx.fillStyle = '#1e2a33'; ctx.fillRect(W * 0.745, hz - H * 0.24, W * 0.23, H * 0.05);
    ctx.fillStyle = '#d7e6ee'; ctx.font = `600 ${Math.round(H * 0.028)}px Inter, sans-serif`;
    ctx.fillText('LIBRERIA', W * 0.86, hz - H * 0.215);
    ctx.fillStyle = '#9d978a'; ctx.fillRect(W * 0.925, hz - H * 0.06, W * 0.055, H * 0.11);
    ctx.fillStyle = '#2a2a33'; ctx.font = `700 ${Math.max(7, Math.round(H * 0.016))}px Inter, sans-serif`;
    ctx.fillText('MOSTRA', W * 0.9525, hz - H * 0.04);
    ctx.font = `400 ${Math.max(6, Math.round(H * 0.011))}px Inter, sans-serif`;
    ctx.fillText('12–28 maggio', W * 0.9525, hz - H * 0.018);
    for (let i = 0; i < 3; i++) ctx.fillRect(W * 0.932, hz + H * (0.0 + i * 0.012), W * 0.04, Math.max(1, H * 0.003));
    // lampione
    const lx = W * 0.56, ly = H * 0.36;
    ctx.fillStyle = rad(ctx, lx, ly, 2, W * 0.12, [[0, 'rgba(255,214,150,.35)'], [1, 'rgba(255,214,150,0)']]);
    ctx.fillRect(lx - W * 0.12, ly - W * 0.12, W * 0.24, W * 0.24);
    ctx.fillStyle = '#1c1c22'; ctx.fillRect(lx - W * 0.003, ly, W * 0.006, H * 0.5);
    ctx.fillStyle = '#d9c39a'; rr(ctx, lx - W * 0.011, ly - H * 0.03, W * 0.022, H * 0.04, 3); ctx.fill();
    // persone
    const shade = ['#23252e', '#2c2a33', '#1f2229', '#302d36', '#262830'];
    const crowd = [[0.36, 0.78, 0.17], [0.41, 0.74, 0.14], [0.47, 0.8, 0.18], [0.66, 0.76, 0.16], [0.7, 0.86, 0.24], [0.84, 0.9, 0.28], [0.22, 0.88, 0.25], [0.53, 0.7, 0.11], [0.33, 0.69, 0.1]];
    crowd.forEach(([px, py, ph], i) => person(ctx, W * px, H * py, H * ph, shade[i % shade.length]));
    const uc = o.ombrello === 'grigio' ? '#4d4f58' : '#e0242e';
    if (!o.senzaFigura) person(ctx, W * 0.6, H * 0.86, H * 0.24, '#25262d', { umbrella: o.ombrello === 'nessuno' ? null : uc });
  }

  function stanza(ctx, W, H, o) {
    const r = rng(11), fl = H * 0.72;
    ctx.fillStyle = lin(ctx, 0, 0, W, 0, [[0, '#1d2028'], [0.6, '#2a2e38'], [1, '#2f333d']]);
    ctx.fillRect(0, 0, W, fl);
    ctx.fillStyle = lin(ctx, 0, fl, 0, H, [[0, '#3a2c24'], [1, '#22191a']]);
    ctx.fillRect(0, fl, W, H - fl);
    // finestra
    const wx = W * 0.64, wy = H * 0.1, ww = W * 0.26, wh = H * 0.5;
    ctx.fillStyle = lin(ctx, 0, wy, 0, wy + wh, [[0, '#dfeaf5'], [1, '#f6efe0']]);
    ctx.fillRect(wx, wy, ww, wh);
    ctx.fillStyle = '#9fb3c4'; ctx.fillRect(wx, wy + wh * 0.72, ww, wh * 0.28);
    ctx.fillStyle = '#7c8e9d'; for (let i = 0; i < 5; i++) ctx.fillRect(wx + ww * (0.05 + i * 0.2), wy + wh * (0.55 - r() * 0.15), ww * 0.12, wh);
    ctx.fillStyle = '#dfeaf5'; ctx.fillRect(wx, wy, ww, wh * 0.45);
    ctx.fillStyle = '#1a1c22'; ctx.fillRect(wx + ww / 2 - 3, wy, 6, wh); ctx.fillRect(wx, wy + wh * 0.45 - 3, ww, 6);
    ctx.strokeStyle = '#141519'; ctx.lineWidth = Math.max(3, W * 0.008); ctx.strokeRect(wx, wy, ww, wh);
    // luce che entra
    ctx.fillStyle = 'rgba(255,244,220,.10)';
    ctx.beginPath(); ctx.moveTo(wx, wy + wh); ctx.lineTo(wx + ww, wy + wh); ctx.lineTo(wx + ww * 0.6, H); ctx.lineTo(wx - ww * 0.9, H); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,220,.06)';
    ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx, wy + wh); ctx.lineTo(wx - ww * 0.9, H); ctx.lineTo(wx - ww * 1.2, H * 0.92); ctx.fill();
    // libreria a sinistra
    const bx = W * 0.04, bw = W * 0.24;
    ctx.fillStyle = '#2a1f1b'; ctx.fillRect(bx, H * 0.12, bw, fl - H * 0.12);
    for (let s = 0; s < 4; s++) {
      const sy = H * (0.15 + s * 0.14); let px = bx + W * 0.008;
      while (px < bx + bw - W * 0.015) {
        const b = W * (0.007 + r() * 0.01), bh = H * (0.08 + r() * 0.035);
        const hue = [20, 200, 35, 0, 160, 45][Math.floor(r() * 6)];
        ctx.fillStyle = `hsl(${hue} ${20 + r() * 25}% ${22 + r() * 18}%)`;
        ctx.fillRect(px, sy + H * 0.12 - bh, b, bh);
        px += b + 1;
      }
      ctx.fillStyle = '#3a2a22'; ctx.fillRect(bx, sy + H * 0.12, bw, H * 0.012);
    }
    // quadro astratto e manifesto
    ctx.fillStyle = '#1a1b20'; ctx.fillRect(W * 0.34, H * 0.16, W * 0.17, H * 0.22);
    ctx.fillStyle = '#4d5a6b'; ctx.fillRect(W * 0.35, H * 0.175, W * 0.15, H * 0.19);
    ctx.fillStyle = '#8a6d4a'; ctx.beginPath(); ctx.arc(W * 0.42, H * 0.26, W * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3b4655'; ctx.fillRect(W * 0.35, H * 0.3, W * 0.15, H * 0.065);
    ctx.fillStyle = '#c9c2b2'; ctx.fillRect(W * 0.54, H * 0.22, W * 0.06, H * 0.12);
    ctx.fillStyle = '#2a2a30'; ctx.font = `700 ${Math.max(7, Math.round(H * 0.017))}px Inter, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('CONCERTO', W * 0.57, H * 0.245);
    for (let i = 0; i < 4; i++) ctx.fillRect(W * 0.548, H * (0.27 + i * 0.013), W * 0.044, Math.max(1, H * 0.003));
    // lampada da tavolo a sinistra
    ctx.fillStyle = rad(ctx, W * 0.36, H * 0.58, 2, W * 0.09, [[0, 'rgba(255,190,110,.45)'], [1, 'rgba(255,190,110,0)']]);
    ctx.fillRect(W * 0.27, H * 0.49, W * 0.18, W * 0.18);
    ctx.fillStyle = '#2c241f'; ctx.fillRect(W * 0.31, H * 0.66, W * 0.1, H * 0.08);
    ctx.fillStyle = '#c88a45'; ctx.beginPath(); ctx.moveTo(W * 0.345, H * 0.56); ctx.lineTo(W * 0.375, H * 0.56); ctx.lineTo(W * 0.385, H * 0.6); ctx.lineTo(W * 0.335, H * 0.6); ctx.fill();
    ctx.fillStyle = '#16161a'; ctx.fillRect(W * 0.358, H * 0.6, W * 0.004, H * 0.06);
    // tavolo vicino alla finestra e figura seduta in controluce
    ctx.fillStyle = '#15151a'; ctx.fillRect(W * 0.5, H * 0.66, W * 0.3, H * 0.025);
    ctx.fillStyle = 'rgba(255,240,215,.35)'; ctx.fillRect(W * 0.5, H * 0.66, W * 0.3, 2);
    ctx.fillStyle = '#15151a'; ctx.fillRect(W * 0.52, H * 0.685, W * 0.008, H * 0.2); ctx.fillRect(W * 0.77, H * 0.685, W * 0.008, H * 0.2);
    person(ctx, W * 0.6, H * 0.79, H * 0.4, '#17171c', { rim: 'rgba(255,238,210,.9)' });
    ctx.fillStyle = '#e6dccb'; rr(ctx, W * 0.68, H * 0.635, W * 0.018, H * 0.026, 2); ctx.fill();
  }

  function campo(ctx, W, H, o) {
    const r = rng(23), hz = H * 0.46;
    ctx.fillStyle = lin(ctx, 0, 0, 0, hz, [[0, '#4f7fc4'], [1, '#d5e6f0']]);
    ctx.fillRect(0, 0, W, hz + 2);
    ctx.fillStyle = rad(ctx, W * 0.16, H * 0.14, 2, W * 0.12, [[0, 'rgba(255,253,235,1)'], [0.25, 'rgba(255,248,215,.8)'], [1, 'rgba(255,248,215,0)']]);
    ctx.fillRect(0, 0, W * 0.4, H * 0.4);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    [[0.55, 0.12, 1], [0.78, 0.2, 0.8], [0.38, 0.24, 0.6]].forEach(([cx, cy, s]) => { for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(W * (cx + (i - 2) * 0.025 * s), H * (cy + (i % 2) * 0.01), W * 0.035 * s, H * 0.03 * s, 0, 0, Math.PI * 2); ctx.fill(); } });
    const hill = (y0, amp, col, seed) => { const q = rng(seed); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, y0); for (let x = 0; x <= W; x += W / 40) ctx.lineTo(x, y0 - amp * (0.5 + 0.5 * Math.sin(x / W * 5 + q() * 6)) - amp * 0.3 * Math.sin(x / W * 13)); ctx.lineTo(W, H); ctx.fill(); };
    hill(hz, H * 0.06, '#8fa9b8', 3);
    hill(hz + H * 0.05, H * 0.07, '#5f8a68', 5);
    hill(hz + H * 0.12, H * 0.05, '#7da35a', 9);
    // campo arato in primo piano con file che convergono
    ctx.fillStyle = lin(ctx, 0, H * 0.62, 0, H, [[0, '#b6b65a'], [1, '#8f8d3d']]);
    ctx.beginPath(); ctx.moveTo(0, H * 0.66); ctx.quadraticCurveTo(W * 0.5, H * 0.6, W, H * 0.68); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.fill();
    ctx.strokeStyle = 'rgba(80,70,20,.35)'; ctx.lineWidth = Math.max(1, W * 0.002);
    for (let i = -20; i <= 20; i++) { ctx.beginPath(); ctx.moveTo(W * 0.52 + i * W * 0.012, H * 0.64); ctx.lineTo(W * 0.52 + i * W * 0.09, H); ctx.stroke(); }
    // cipressi e alberi
    for (let i = 0; i < 9; i++) { const cx = W * (0.08 + i * 0.035), cy = hz + H * 0.08; ctx.fillStyle = '#2f4a32'; ctx.beginPath(); ctx.ellipse(cx, cy - H * 0.05, W * 0.008, H * 0.06, 0, 0, Math.PI * 2); ctx.fill(); }
    for (let i = 0; i < 14; i++) { const cx = W * (0.45 + r() * 0.5), cy = hz + H * (0.1 + r() * 0.06), s = W * (0.012 + r() * 0.012); ctx.fillStyle = '#3d5f38'; ctx.beginPath(); ctx.arc(cx, cy - s, s, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = 'rgba(255,255,220,.12)'; ctx.beginPath(); ctx.arc(cx - s * 0.3, cy - s * 1.3, s * 0.5, 0, Math.PI * 2); ctx.fill(); }
    // casa rossa
    const hx = W * 0.7, hy = hz + H * 0.14, hw = W * 0.06, hh = H * 0.06;
    ctx.fillStyle = '#c4473a'; ctx.fillRect(hx, hy - hh, hw, hh);
    ctx.fillStyle = '#8e2f27'; ctx.beginPath(); ctx.moveTo(hx - hw * 0.1, hy - hh); ctx.lineTo(hx + hw / 2, hy - hh * 1.7); ctx.lineTo(hx + hw * 1.1, hy - hh); ctx.fill();
    ctx.fillStyle = '#3a2420'; ctx.fillRect(hx + hw * 0.2, hy - hh * 0.6, hw * 0.18, hh * 0.3); ctx.fillRect(hx + hw * 0.6, hy - hh * 0.6, hw * 0.18, hh * 0.6);
    // sentiero
    ctx.strokeStyle = '#d9cfa8'; ctx.lineWidth = Math.max(2, W * 0.01); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W * 0.3, H); ctx.bezierCurveTo(W * 0.45, H * 0.85, W * 0.6, H * 0.75, hx + hw * 0.3, hy); ctx.stroke();
  }

  function barre(ctx, W, H, o) {
    const r = rng(41);
    ctx.fillStyle = '#2a2d36'; ctx.fillRect(0, 0, W, H);
    const cols = 13, rows = 7, odd = [9, 2];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const cx = W * (i + 0.5 + (r() - 0.5) * 0.3) / cols, cy = H * (j + 0.5 + (r() - 0.5) * 0.3) / rows;
      const a = (i === odd[0] && j === odd[1]) ? 0.75 : (r() - 0.5) * 0.12;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
      ctx.fillStyle = '#c9ccd4'; ctx.fillRect(-W * 0.005, -H * 0.045, W * 0.01, H * 0.09);
      ctx.restore();
    }
  }

  // soggetto in primo piano su livello separato (sfondo trasparente), per la demo della pagina 5
  function soggetto(ctx, W, H, o = {}) {
    const x = W * 0.66, feet = H * 1.02, h = H * 0.66, w = h * 0.27;
    const coat = o.cappotto === 'rosso' ? '#8e2a26' : '#30353f';
    ctx.fillStyle = '#1d1e24';
    ctx.fillRect(x - w * 0.32, feet - h * 0.42, w * 0.26, h * 0.42); ctx.fillRect(x + w * 0.06, feet - h * 0.42, w * 0.26, h * 0.42);
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.44, feet - h * 0.79);
    ctx.quadraticCurveTo(x - w * 0.6, feet - h * 0.5, x - w * 0.52, feet - h * 0.32);
    ctx.lineTo(x + w * 0.52, feet - h * 0.32);
    ctx.quadraticCurveTo(x + w * 0.6, feet - h * 0.5, x + w * 0.44, feet - h * 0.79);
    ctx.quadraticCurveTo(x, feet - h * 0.87, x - w * 0.44, feet - h * 0.79);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x - w * 0.02, feet - h * 0.8, w * 0.04, h * 0.48);
    ctx.fillStyle = o.cappotto === 'rosso' ? '#7d725f' : '#5e5040';
    ctx.beginPath(); ctx.moveTo(x - w * 0.3, feet - h * 0.82); ctx.quadraticCurveTo(x, feet - h * 0.76, x + w * 0.3, feet - h * 0.82); ctx.lineTo(x + w * 0.22, feet - h * 0.74); ctx.quadraticCurveTo(x, feet - h * 0.7, x - w * 0.22, feet - h * 0.74); ctx.fill();
    ctx.fillStyle = '#7e604f'; ctx.fillRect(x - w * 0.1, feet - h * 0.86, w * 0.2, h * 0.05);
    ctx.beginPath(); ctx.ellipse(x, feet - h * 0.91, h * 0.072, h * 0.088, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1d17';
    ctx.beginPath(); ctx.ellipse(x + h * 0.008, feet - h * 0.95, h * 0.078, h * 0.06, 0, Math.PI * 1.02, Math.PI * 2.05); ctx.fill();
    ctx.fillStyle = '#3b2a22'; ctx.beginPath(); ctx.arc(x - h * 0.024, feet - h * 0.905, h * 0.007, 0, Math.PI * 2); ctx.arc(x + h * 0.02, feet - h * 0.905, h * 0.007, 0, Math.PI * 2); ctx.fill();
  }

  window.Scene = {
    soggetto,
    names: { piazza: 'Piazza al tramonto', stanza: 'Stanza in controluce', campo: 'Campagna', barre: 'Elemento estraneo' },
    draw(ctx, W, H, name, o = {}) {
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ({ piazza, stanza, campo, barre }[name] || piazza)(ctx, W, H, o);
      ctx.restore();
    }
  };
}
