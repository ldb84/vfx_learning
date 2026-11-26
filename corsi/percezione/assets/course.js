/* Indice laterale, navigazione tra pagine e glossario a clic, comuni a tutte le pagine del corso */
{
  const PAGES = [
    { f: 'index.html', t: 'Introduzione' },
    { f: 'occhio.html', t: 'Come vede l’occhio' },
    { f: 'salienza.html', t: 'Cosa attira lo sguardo da sé' },
    { f: 'cervello.html', t: 'Cosa sceglie il cervello' },
    { f: 'costruzione.html', t: 'Come il cervello costruisce l’immagine' },
    { f: 'luce-colore.html', t: 'Guidare lo sguardo con luce e colore' },
    { f: 'vfx.html', t: 'Nei VFX: guidare e nascondere' },
    { f: 'emozioni.html', t: 'Dalla percezione all’emozione' },
    { f: 'glossario.html', t: 'Glossario e fonti' }
  ];
  const cur = document.body.dataset.page || 'index.html';
  const ci = PAGES.findIndex(p => p.f === cur);
  const side = document.getElementById('side');
  const main = document.querySelector('main');
  const heads = [...main.querySelectorAll('h2[id]')];

  const secList = heads.map(h => `<li><a href="#${h.id}" data-id="${h.id}">${h.dataset.short || h.textContent.replace(/\s*(misurato|discusso|regola di mestiere)\s*$/,'')}</a></li>`).join('');
  side.innerHTML = `
    <a class="brand" href="index.html">Percezione visiva<small>come il cervello sceglie cosa guardare, e come cinema e VFX lo usano</small></a>
    <ol>${PAGES.map((p, i) => `
      <li class="${i === ci ? 'cur' : ''} ${p.off ? 'off' : ''}">
        <a class="ch" href="${p.off ? '#' : p.f}" ${p.off ? 'aria-disabled="true" tabindex="-1"' : ''}><span>${i}</span>${p.t}</a>
        ${i === ci && heads.length ? `<ol class="sec">${secList}</ol>` : ''}
      </li>`).join('')}
    </ol>
    <div class="legend">Livelli di prova
      <div><span class="prova mis">misurato</span> risultato sperimentale solido</div>
      <div><span class="prova dis">discusso</span> risultati contrastanti</div>
      <div><span class="prova mes">regola di mestiere</span> pratica, non verificata in laboratorio</div>
    </div>`;

  // apertura su telefono
  const tb = document.querySelector('.topbar button');
  if (tb) tb.addEventListener('click', e => { e.stopPropagation(); document.body.classList.toggle('nav-open'); });
  side.addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('nav-open'); });
  document.addEventListener('click', e => { if (document.body.classList.contains('nav-open') && !side.contains(e.target)) document.body.classList.remove('nav-open'); });

  // sezione corrente evidenziata
  const links = [...side.querySelectorAll('ol.sec a')];
  if (links.length && 'IntersectionObserver' in window) {
    const vis = new Map();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vis.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : null));
      let best = null;
      for (const h of heads) { if (h.getBoundingClientRect().top < window.innerHeight * 0.35) best = h.id; }
      links.forEach(a => a.classList.toggle('on', a.dataset.id === best));
    }, { rootMargin: '0px 0px -60% 0px' });
    heads.forEach(h => io.observe(h));
  }

  // pagina precedente e successiva
  const pn = document.querySelector('.pn');
  if (pn) {
    const prev = PAGES[ci - 1], next = PAGES[ci + 1];
    pn.innerHTML =
      (prev ? `<a href="${prev.f}"><small>Pagina precedente</small>${prev.t}</a>` : '') +
      (next ? (next.off ? `<a class="next" href="#" aria-disabled="true"><small>Pagina successiva (in arrivo)</small>${next.t}</a>` : `<a class="next" href="${next.f}"><small>Pagina successiva</small>${next.t}</a>`) : '');
  }

  // glossario a clic
  const G = window.GLOSSARIO || {};
  const pop = document.createElement('div');
  pop.id = 'gpop'; pop.hidden = true; pop.setAttribute('role', 'dialog');
  document.body.appendChild(pop);
  let openFor = null;
  const close = () => { pop.hidden = true; openFor = null; };
  document.addEventListener('click', e => {
    const t = e.target.closest('.t');
    if (!t) { if (!pop.contains(e.target)) close(); return; }
    e.preventDefault();
    if (openFor === t) { close(); return; }
    const g = G[t.dataset.t];
    if (!g) return;
    const here = g.p && g.p.split('#')[0] === cur;
    pop.innerHTML = `<b>${g.t}</b>${g.d}${g.p && !(here && document.getElementById(g.p.split('#')[1]) && t.closest('#' + g.p.split('#')[1])) ? `<div style="margin-top:6px"><a href="${here ? '#' + g.p.split('#')[1] : g.p}">Dove se ne parla</a></div>` : ''}`;
    pop.hidden = false;
    const r = t.getBoundingClientRect();
    const pw = pop.offsetWidth;
    let x = r.left + window.scrollX;
    x = Math.max(16 + window.scrollX, Math.min(x, window.scrollX + document.documentElement.clientWidth - pw - 16));
    pop.style.left = x + 'px';
    pop.style.top = (r.bottom + window.scrollY + 8) + 'px';
    openFor = t;
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { close(); document.body.classList.remove('nav-open'); } });
  window.addEventListener('resize', close);
  // ogni termine marcato diventa focalizzabile da tastiera
  document.querySelectorAll('.t').forEach(t => { if (t.tagName !== 'BUTTON') { t.setAttribute('role', 'button'); t.tabIndex = 0; } });
  document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('t')) { e.preventDefault(); e.target.click(); } });
}
