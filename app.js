/* Frank Pizza · Borello — script unico. Ogni effetto è isolato in run(). */
(function () {
  'use strict';
  function run(fn) { try { fn(); } catch (e) { console.error(e); } }
  var doc = document, html = doc.documentElement;
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var weak = (navigator.deviceMemory && navigator.deviceMemory < 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency < 3);
  var calm = false;
  try { calm = localStorage.getItem('fp-calm') === '1'; } catch (e) {}
  if (calm) html.classList.add('calm');
  var motion = function () { return !reduced && !html.classList.contains('calm'); };
  var D = {};
  try { D = JSON.parse(doc.getElementById('dati').textContent); } catch (e) {}
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var euro = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };

  /* intro: una volta per sessione */
  run(function () {
    try { sessionStorage.setItem('fp-intro', '1'); } catch (e) {}
    setTimeout(function () { html.classList.add('is-introdone-late'); }, 1800);
  });

  /* stato aperto/chiuso sull'ora di Roma */
  function oraRoma() {
    var p = new Intl.DateTimeFormat('it-IT', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    var o = {}; p.forEach(function (x) { o[x.type] = x.value; });
    var giorni = { dom: 0, lun: 1, mar: 2, mer: 3, gio: 4, ven: 5, sab: 6 };
    return { d: giorni[o.weekday.replace('.', '').slice(0, 3).toLowerCase()], m: (+o.hour) * 60 + (+o.minute) };
  }
  function min(s) { var a = s.split(':'); return (+a[0]) * 60 + (+a[1]); }
  run(function () {
    if (!D.orari) return;
    var r = oraRoma(), oggi = D.orari[String(r.d)];
    var el = $('#stato'), t = el && $('.stato-t', el);
    var aperto = oggi && r.m >= min(oggi[0]) && r.m < min(oggi[1]);
    var testo;
    if (aperto) testo = 'Aperto ora · fino alle ' + oggi[1];
    else if (oggi && r.m < min(oggi[0])) testo = 'Chiuso ora · apriamo alle ' + oggi[0];
    else { var dom = D.orari[String((r.d + 1) % 7)]; testo = 'Chiuso ora · domani dalle ' + dom[0]; }
    if (el) { el.classList.add(aperto ? 'is-aperto' : 'is-chiuso'); t.textContent = testo; }
    $$('[data-oggi]').forEach(function (n) { n.textContent = aperto ? 'Adesso siamo aperti, fino alle ' + oggi[1] + '.' : 'Stasera apriamo alle ' + oggi[0] + ' e chiudiamo alle ' + oggi[1] + '.'; });
    var row = $('.tab-orari tr[data-d="' + r.d + '"]'); if (row) row.classList.add('oggi');
  });

  /* parola che cambia nell'eroe, dimensionata sulla variante più lunga */
  run(function () {
    var rot = $('.rotore'); if (!rot) return;
    var parole = ['una Diavola', 'una Borellese', 'una Capricciosa', 'un rotolo', 'la Pizza Gigante', 'una Margherita'];
    function adatta() {
      rot.style.setProperty('--rot', '1em');
      var m = doc.createElement('span'); m.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
      rot.appendChild(m); var max = 0;
      parole.forEach(function (p) { m.textContent = p; max = Math.max(max, m.getBoundingClientRect().width); });
      m.remove();
      var w = rot.getBoundingClientRect().width;
      var k = Math.min(1, (w - 4) / max);
      rot.style.setProperty('--rot', k.toFixed(3) + 'em');
    }
    adatta();
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(adatta);
    addEventListener('resize', function () { clearTimeout(adatta.t); adatta.t = setTimeout(adatta, 150); });
    var i = 0;
    setInterval(function () {
      if (!motion() || doc.hidden) return;
      i = (i + 1) % parole.length;
      $$('.rot-w', rot).forEach(function (o) {
        if (!o.classList.contains('is-on')) { o.remove(); return; }
        o.classList.remove('is-on');
        var a = o.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-40%)', opacity: 0 }], { duration: 260, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
        a.onfinish = function () { o.remove(); };
      });
      var n = doc.createElement('span'); n.className = 'rot-w is-on'; n.textContent = parole[i];
      rot.appendChild(n);
      n.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' });
    }, 2600);
  });

  /* un solo listener di scroll: testata, barra, omino mini, su, barra mobile, logo */
  run(function () {
    var testata = $('#testata'), bar = $('.avanzamento'), mini = $('#omino-mini'), su = $('#su'), sup = su && $('.su-p', su), bm = $('#barra-mob'), pom = $('.testata .marchio-pom'), eroe = $('.eroe'), chiusura = $('.chiusura');
    var supportsTL = CSS.supports && CSS.supports('animation-timeline: scroll()');
    var ticking = false;
    function f() {
      ticking = false;
      var y = scrollY, h = doc.documentElement.scrollHeight - innerHeight, p = h > 0 ? y / h : 0;
      if (testata) testata.classList.toggle('is-scesa', y > 20);
      if (bar && (!supportsTL || !motion())) bar.style.setProperty('--p', p.toFixed(4));
      var dopoEroe = eroe ? y > eroe.offsetHeight * .7 : y > 300;
      if (mini) mini.classList.toggle('is-su', dopoEroe);
      if (su) { su.classList.toggle('is-su', y > 900); if (sup) sup.style.strokeDashoffset = (100 - p * 100).toFixed(1); }
      if (bm) bm.classList.toggle('is-su', y > innerHeight * .5);
      if (pom && motion()) pom.style.transform = 'rotate(' + (y * .12 % 360).toFixed(1) + 'deg)';
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(f); } }, { passive: true });
    f();
  });

  /* l'omino mini si toglie da dove coprirebbe pulsanti */
  run(function () {
    var mini = $('#omino-mini'); if (!mini || !('IntersectionObserver' in window)) return;
    var vis = new Set();
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) vis.add(x.target); else vis.delete(x.target); }); mini.classList.toggle('is-via', vis.size > 0); }, { rootMargin: '0px 0px -20% 0px' });
    $$('[data-no-mini]').forEach(function (s) { io.observe(s); });
  });

  /* rete di sicurezza: a fine scorrimento mostra ciò che è già passato */
  run(function () {
    var t;
    addEventListener('scroll', function () {
      clearTimeout(t);
      t = setTimeout(function () { $$('[data-r]:not(.in),.voce[data-in]:not(.in)').forEach(function (e) { if (e.getBoundingClientRect().top < innerHeight) e.classList.add('in'); }); }, 220);
    }, { passive: true });
  });

  /* omino che si sporge verso il cursore */
  run(function () {
    var box = $('.eroe-omino'), eroe = $('.eroe'); if (!box || !fine || weak) return;
    var cur = 0, tgt = 0, raf = 0;
    function step() { cur += (tgt - cur) * .08; box.style.transform = 'rotate(' + cur.toFixed(2) + 'deg)'; if (Math.abs(tgt - cur) > .02) raf = requestAnimationFrame(step); else raf = 0; }
    box.style.transformOrigin = '50% 100%';
    eroe.addEventListener('pointermove', function (e) {
      if (!motion()) return;
      var r = box.getBoundingClientRect(); var dx = (e.clientX - (r.left + r.width / 2)) / innerWidth;
      tgt = Math.max(-3, Math.min(3, dx * 7)); if (!raf) raf = requestAnimationFrame(step);
    });
    eroe.addEventListener('pointerleave', function () { tgt = 0; if (!raf) raf = requestAnimationFrame(step); });
  });

  /* comparse */
  run(function () {
    var els = $$('[data-r]');
    var voci = $$('.lav-menu .voce');
    voci.forEach(function (v) { v.setAttribute('data-in', ''); });
    if (!('IntersectionObserver' in window)) { els.concat(voci).forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .05 });
    els.forEach(function (e, i) { var sib = e.parentElement ? Array.prototype.indexOf.call(e.parentElement.children, e) : 0; e.style.setProperty('--dl', Math.min(sib, 5) * 80 + 'ms'); io.observe(e); });
    voci.forEach(function (v) { var k = Array.prototype.indexOf.call(v.parentElement.children, v); v.style.setProperty('--dl', Math.round(Math.min(k, 8) * (60 - k * 2)) + 'ms'); io.observe(v); });
    addEventListener('load', function () { setTimeout(function () { $$('[data-r]:not(.in),.voce[data-in]:not(.in)').forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) e.classList.add('in'); }); }, 2500); });
  });

  /* testo che si riempie con lo scorrimento */
  run(function () {
    var p = $('.riempi'); if (!p) return;
    var sp = $$('span', p);
    if (!motion()) { sp.forEach(function (s) { s.classList.add('on'); }); return; }
    var t = false;
    function f() {
      t = false;
      var r = p.getBoundingClientRect();
      var k = (innerHeight * .85 - r.top) / (r.height + innerHeight * .35);
      k = Math.max(0, Math.min(1, k));
      var n = Math.round(k * sp.length);
      sp.forEach(function (s, i) { s.classList.toggle('on', i < n); });
    }
    addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(f); } }, { passive: true });
    f();
  });

  /* contatori: il valore vero è già nell'HTML */
  run(function () {
    if (!motion() || !('IntersectionObserver' in window)) return;
    $$('.conta').forEach(function (el) {
      var to = +el.dataset.to; var started = false;
      var io = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting || started) return; started = true; io.disconnect();
        var t0 = performance.now(), from = Math.max(1, Math.round(to * .4));
        (function s(t) { var k = Math.min(1, (t - t0) / 1100); var e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(from + (to - from) * e); if (k < 1) requestAnimationFrame(s); else el.textContent = to; })(t0);
      }, { threshold: .6 });
      io.observe(el);
    });
  });

  /* indice della lavagna e pillole */
  run(function () {
    var links = $$('[data-spy]'); if (!links.length) return;
    var cats = $$('.lav-menu .cat[id]');
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle('on', l.dataset.spy === x.target.id); });
        var pill = $('.pillole [data-spy="' + x.target.id + '"]');
        if (pill && pill.parentElement.scrollWidth > pill.parentElement.clientWidth) pill.parentElement.scrollTo({ left: pill.offsetLeft - 20, behavior: motion() ? 'smooth' : 'auto' });
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    cats.forEach(function (c) { io.observe(c); });
  });

  /* lavagna chiusa finché non si apre con il pulsante */
  run(function () {
    var corpo = $('#lav-corpo'), apri = $('#lav-apri'), chiudi = $('#lav-chiudi'); if (!corpo || !apri) return;
    var ids = ['lavagna'].concat($$('.lav-menu .cat[id]').map(function (c) { return c.id; }));
    function stato(on, salta) {
      corpo.classList.toggle('is-aperto', on); apri.setAttribute('aria-expanded', on ? 'true' : 'false');
      if (!on && salta) { var l = $('#lavagna'); scrollTo({ top: l.getBoundingClientRect().top + scrollY - 70, behavior: motion() ? 'smooth' : 'auto' }); }
    }
    window.fpApriLavagna = function () { stato(true); };
    stato(false);
    apri.addEventListener('click', function () { stato(true); var p = corpo.getBoundingClientRect(); if (p.top > innerHeight * .7) scrollTo({ top: p.top + scrollY - 140, behavior: motion() ? 'smooth' : 'auto' }); });
    if (chiudi) chiudi.addEventListener('click', function () { stato(false, true); apri.focus({ preventScroll: true }); });
    doc.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="#"]'); if (!a) return;
      var h = a.getAttribute('href').split('#')[1];
      if (ids.indexOf(h) > -1 && h !== 'lavagna') stato(true);
    }, true);
    var h0 = location.hash.slice(1);
    if (h0 && ids.indexOf(h0) > 0) { stato(true); var t = doc.getElementById(h0); if (t) setTimeout(function () { t.scrollIntoView(); }, 50); }
  });

  /* cerca nella lavagna */
  run(function () {
    var inp = $('#cerca-in'), out = $('#cerca-esito'); if (!inp) return;
    var norm = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var voci = $$('.lav-menu .voce').map(function (v) { return { el: v, t: norm(v.textContent) }; });
    var cats = $$('.lav-menu .cat[id]');
    var t;
    function filtra() {
      var q = norm(inp.value.trim()), n = 0;
      voci.forEach(function (v) { var ok = !q || q.split(/\s+/).every(function (w) { return v.t.indexOf(w) > -1; }); v.el.classList.toggle('is-fuori', !ok); if (ok) { n++; v.el.classList.add('in'); } });
      cats.forEach(function (c) { c.classList.toggle('is-vuota', !!q && !$('.voce:not(.is-fuori)', c)); });
      out.textContent = !q ? '' : n ? n + (n === 1 ? ' pizza' : ' voci') + ' con «' + inp.value.trim() + '»' : 'Nessuna voce con «' + inp.value.trim() + '»: prova un altro ingrediente';
    }
    inp.addEventListener('input', function () { if (window.fpApriLavagna && inp.value.trim()) window.fpApriLavagna(); clearTimeout(t); t = setTimeout(filtra, 120); });
  });

  /* luce sulla lavagna che segue il mouse */
  run(function () {
    var l = $('.lavagna'); if (!l || !fine) return;
    l.addEventListener('pointermove', function (e) {
      if (!motion()) return;
      var r = l.getBoundingClientRect(); l.style.setProperty('--mx', (e.clientX - r.left) + 'px'); l.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* toast */
  var toastT;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-on'); clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }

  /* il conto: la cosa viva */
  run(function () {
    var righe = $('#sc-righe'), vuoto = $('#sc-vuoto'), tot = $('#sc-tot');
    var stato = [];
    try { stato = JSON.parse(localStorage.getItem('fp-conto') || '[]'); } catch (e) { stato = []; }
    var EX = {}; (D.extra || []).forEach(function (x) { EX[x[0]] = x; });
    function salva() { try { localStorage.setItem('fp-conto', JSON.stringify(stato)); } catch (e) {} }
    function modo() { var m = $('input[name="modo"]:checked'); return m ? m.value : 'ritiro'; }
    function totale() { var s = 0; stato.forEach(function (r) { var v = D.voci[r.id]; if (v) s += (v[1] + (EX[r.x] ? EX[r.x][2] : 0)) * r.q; }); if (s > 0 && modo() === 'consegna') s += D.consegna; return s; }
    function contaPezzi() { return stato.reduce(function (a, r) { return a + r.q; }, 0); }
    function aggiornaBadge() {
      var n = contaPezzi();
      $$('[data-conto-n]').forEach(function (b) { b.textContent = n; b.hidden = n === 0; });
    }
    function render(nuovo) {
      aggiornaBadge();
      if (!righe) return;
      righe.innerHTML = '';
      vuoto.hidden = stato.length > 0;
      stato.forEach(function (r, i) {
        var v = D.voci[r.id]; if (!v) return;
        var li = doc.createElement('li'); li.className = 'sc-riga' + (nuovo === i ? ' is-nuova' : '');
        var opts = (D.extra || []).map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === r.x ? ' selected' : '') + '>' + x[1] + (x[2] ? ' +' + x[2].toFixed(2).replace('.', ',') : '') + '</option>'; }).join('');
        var pr = (v[1] + (EX[r.x] ? EX[r.x][2] : 0)) * r.q;
        li.innerHTML = '<span class="sc-nome"></span><span class="sc-pr">' + euro(pr) + '</span>' +
          '<div class="sc-ctrl"><span class="sc-q"><button type="button" data-m="-1" aria-label="Togli uno">−</button><span>' + r.q + '</span><button type="button" data-m="1" aria-label="Aggiungi uno">+</button></span>' +
          '<select aria-label="Aggiunta per questa pizza">' + opts + '</select><button type="button" class="sc-via">togli</button></div>';
        $('.sc-nome', li).textContent = v[0];
        li.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          if (b.dataset.m) { r.q += +b.dataset.m; if (r.q < 1) stato.splice(i, 1); }
          else if (b.classList.contains('sc-via')) stato.splice(i, 1);
          salva(); render();
        });
        $('select', li).addEventListener('change', function (e) {
          var x = e.target.value, dup = stato.findIndex(function (o, k) { return k !== i && o.id === r.id && o.x === x; });
          if (dup > -1) { stato[dup].q += r.q; stato.splice(i, 1); } else r.x = x;
          salva(); render();
        });
        righe.appendChild(li);
      });
      if (tot) tot.textContent = euro(totale());
    }
    function aggiungi(id, btn) {
      if (!D.voci || !D.voci[id]) return;
      var k = stato.findIndex(function (o) { return o.id === id && !o.x; });
      if (k > -1) stato[k].q++; else { stato.push({ id: id, q: 1, x: '' }); k = stato.length - 1; }
      salva(); render(k);
      toast(D.voci[id][0] + ' nel conto · ' + contaPezzi() + (contaPezzi() === 1 ? ' pezzo' : ' pezzi'));
      if (btn) { btn.classList.add('is-ok'); setTimeout(function () { btn.classList.remove('is-ok'); }, 900); }
    }
    doc.addEventListener('click', function (e) {
      var b = e.target.closest('.v-add'); if (!b) return;
      var id = b.dataset.add || (b.closest('.voce') && b.closest('.voce').dataset.id);
      aggiungi(id, b);
    });
    $$('input[name="modo"]').forEach(function (r) { r.addEventListener('change', function () { render(); }); });
    var sv = $('#svuota'); if (sv) sv.addEventListener('click', function () { stato = []; salva(); render(); toast('Conto svuotato'); });
    var cp = $('#copia');
    if (cp) cp.addEventListener('click', function () {
      if (!stato.length) { toast('Il conto è vuoto: tocca + sulla lavagna'); return; }
      var txt = 'Ordine per Frank Pizza\n' + stato.map(function (r) { var v = D.voci[r.id]; return r.q + ' × ' + v[0] + (EX[r.x] && r.x ? ' (' + EX[r.x][1].toLowerCase() + ')' : ''); }).join('\n') +
        '\n' + (modo() === 'consegna' ? 'Consegna a domicilio' : 'Ritiro in Via Borello 312') + '\nTotale indicativo: ' + euro(totale());
      var ok = function () { toast('Lista copiata'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function () { toast('Copia non riuscita: tienila a schermo mentre chiami'); });
      else toast('Copia non disponibile: tienila a schermo mentre chiami');
    });
    render();
  });

  /* il mappamondo: gira e si ferma sull'isola, con la scheda */
  run(function () {
    var cv = $('#globo'), scheda = $('#scheda'), btn = $('#gira'); if (!cv || !D.info) return;
    var ctx = cv.getContext('2d'), R2D = 180 / Math.PI, D2R = Math.PI / 180;
    var punti = null, lon0 = -D.casa[1], lat0 = 28, scelta = null, anim = null, visibile = false, trascina = null, ultima = '';
    var COL = { mare: '#1B1D1E', terra: 'rgba(246,241,231,.78)', isola: '#FFC531', pin: '#D3242A', casa: '#5BC26A', arco: 'rgba(255,197,49,.95)' };
    function misura() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = Math.max(200, Math.round(r.width)); cv.width = w * dpr; cv.height = w * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); cv._w = w; disegna();
    }
    function proietta(lat, lon, c, R) {
      var la = lat * D2R, lo = (lon + lon0) * D2R, p = lat0 * D2R;
      var x = Math.cos(la) * Math.sin(lo), y = Math.cos(p) * Math.sin(la) - Math.sin(p) * Math.cos(la) * Math.cos(lo), z = Math.sin(p) * Math.sin(la) + Math.cos(p) * Math.cos(la) * Math.cos(lo);
      return [c + R * x, c - R * y, z];
    }
    function arco(a, b, n) {
      var v = function (q) { var la = q[0] * D2R, lo = q[1] * D2R; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; };
      var A = v(a), B = v(b), d = Math.acos(Math.max(-1, Math.min(1, A[0] * B[0] + A[1] * B[1] + A[2] * B[2]))), out = [];
      for (var i = 0; i <= n; i++) { var t = i / n, s1 = Math.sin((1 - t) * d) / Math.sin(d), s2 = Math.sin(t * d) / Math.sin(d);
        var x = s1 * A[0] + s2 * B[0], y = s1 * A[1] + s2 * B[1], z = s1 * A[2] + s2 * B[2]; out.push([Math.asin(z) * R2D, Math.atan2(y, x) * R2D]); }
      return { p: out, km: Math.round(d * 6371) };
    }
    var zoom = 1;
    function disegna() {
      var w = cv._w || 400, c = w / 2, R0 = w / 2 - 6, R = R0 * zoom;
      ctx.clearRect(0, 0, w, w);
      var g = ctx.createRadialGradient(c - R * .35, c - R * .4, R * .1, c, c, R);
      g.addColorStop(0, '#2c3032'); g.addColorStop(1, COL.mare);
      ctx.save(); ctx.beginPath(); ctx.arc(c, c, R0, 0, 7); ctx.clip();
      ctx.beginPath(); ctx.arc(c, c, R, 0, 7); ctx.fillStyle = g; ctx.fill();
      if (punti) {
        ctx.fillStyle = COL.terra; var s = Math.max(1.4, w / 300) * (1 + (zoom - 1) * .75);
        for (var i = 0; i < punti.length; i += 2) { var q = proietta(punti[i + 1], punti[i], c, R); if (q[2] > 0) ctx.fillRect(q[0] - s / 2, q[1] - s / 2, s, s); }
      }
      Object.keys(D.info).forEach(function (k) { var f = D.info[k], q = proietta(f[0], f[1], c, R); if (q[2] > 0 && k !== scelta) { ctx.beginPath(); ctx.arc(q[0], q[1], Math.max(2.5, w / 160), 0, 7); ctx.fillStyle = COL.isola; ctx.fill(); } });
      var h = proietta(D.casa[0], D.casa[1], c, R);
      if (scelta) {
        var f = D.info[scelta], a = arco(D.casa, [f[0], f[1]], 48);
        ctx.setLineDash([5, 5]); ctx.strokeStyle = COL.arco; ctx.lineWidth = 2; ctx.beginPath(); var on = false;
        a.p.forEach(function (pt) { var q = proietta(pt[0], pt[1], c, R); if (q[2] > 0) { if (on) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); on = true; } else on = false; });
        ctx.stroke(); ctx.setLineDash([]);
        var p = proietta(f[0], f[1], c, R);
        if (p[2] > 0) {
          var r = Math.max(7, w / 48);
          ctx.beginPath(); ctx.arc(p[0], p[1], r * 1.9, 0, 7); ctx.fillStyle = 'rgba(211,36,42,.28)'; ctx.fill();
          ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = COL.pin; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#fff'; ctx.stroke();
          ctx.font = '700 ' + Math.round(w / 15) + 'px Caveat, cursive'; ctx.fillStyle = '#fff'; ctx.textAlign = p[0] > c ? 'right' : 'left';
          ctx.fillText(D.voci[scelta][0], p[0] + (p[0] > c ? -r * 1.6 : r * 1.6), p[1] - r * 1.2);
        }
      }
      var vicino = false;
      if (scelta) { var pp = proietta(D.info[scelta][0], D.info[scelta][1], c, R); vicino = pp[2] > 0 && Math.hypot(pp[0] - h[0], pp[1] - h[1]) < w / 5; }
      if (h[2] > 0) {
        ctx.beginPath(); ctx.arc(h[0], h[1], Math.max(4, w / 90), 0, 7); ctx.fillStyle = COL.casa; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#1B1D1E'; ctx.stroke();
        ctx.font = '700 ' + Math.round(w / 22) + 'px Caveat, cursive'; ctx.fillStyle = COL.casa; ctx.textAlign = 'left'; if (!vicino) ctx.fillText('Borello', h[0] + 8, h[1] + 16); else { ctx.textAlign = 'right'; ctx.fillText('Borello', h[0] - 8, h[1] - 8); }
      }
      ctx.restore(); bordo();
    }
    function bordo() { var w = cv._w || 400, c = w / 2; ctx.beginPath(); ctx.arc(c, c, w / 2 - 6, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(246,241,231,.25)'; ctx.stroke(); }
    function giro(dLon, dLat, ms, fine) {
      cancelAnimationFrame(anim);
      var a0 = lon0, b0 = lat0, z0 = zoom, zT = giro.zT || 1, t0 = performance.now();
      if (!motion() || ms === 0) { lon0 = a0 + dLon; lat0 = dLat; zoom = zT; disegna(); if (fine) fine(); return; }
      (function step(t) {
        var k = Math.min(1, (t - t0) / ms), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        lon0 = a0 + dLon * e; lat0 = b0 + (dLat - b0) * e; zoom = k < .3 ? z0 + (1 - z0) * (k / .3) : k < .6 ? 1 : 1 + (zT - 1) * ((k - .6) / .4); if (k >= 1) zoom = zT; disegna();
        if (k < 1) anim = requestAnimationFrame(step); else { anim = 0; if (fine) fine(); }
      })(t0);
    }
    function vai(id, giri) {
      var f = D.info[id]; if (!f) return;
      scelta = null;
      var target = -f[1], d = ((target - lon0) % 360 + 540) % 360 - 180;
      d += (giri || 0) * 360;
      var latT = Math.max(-35, Math.min(45, f[0]));
      var dist = arco(D.casa, [f[0], f[1]], 2).km; giro.zT = dist < 1500 ? 2.2 : dist < 4000 ? 1.4 : 1;
      if (btn) btn.disabled = true;
      giro(d, latT, giri ? 2200 : 1100, function () {
        scelta = id; disegna(); mostra(id); if (btn) btn.disabled = false;
      });
      $$('.isola.is-scelta').forEach(function (c) { c.classList.remove('is-scelta'); });
      var card = $('.isola[data-isola="' + id + '"]'); if (card) card.classList.add('is-scelta');
    }
    function mostra(id) {
      var f = D.info[id], v = D.voci[id], a = arco(D.casa, [f[0], f[1]], 2);
      scheda.innerHTML = '<p class="scheda-luogo"></p><h3></h3><p class="scheda-storia"></p><div class="scheda-piede"><p class="scheda-dati"><b></b><span></span></p><button class="v-add" type="button" aria-label="Aggiungi al conto"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button></div>';
      $('.scheda-luogo', scheda).textContent = f[2];
      $('h3', scheda).textContent = v[0];
      $('.scheda-storia', scheda).textContent = f[3];
      $('.scheda-dati b', scheda).textContent = euro(v[1]);
      $('.scheda-dati span', scheda).textContent = 'a ' + String(a.km).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' km da Borello';
      var add = $('.v-add', scheda); add.dataset.add = id; add.setAttribute('aria-label', 'Aggiungi ' + v[0] + ' al conto');
      scheda.classList.remove('is-nuova'); void scheda.offsetWidth; scheda.classList.add('is-nuova');
    }
    if (btn) btn.addEventListener('click', function () {
      var scelte = D.isole.filter(function (x) { return x !== ultima; });
      var id = scelte[Math.floor(Math.random() * scelte.length)]; ultima = id; vai(id, 2);
    });
    $$('[data-vai]').forEach(function (b) { b.addEventListener('click', function () { ultima = b.dataset.vai; vai(b.dataset.vai, 0); var r = cv.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) cv.scrollIntoView({ block: 'center', behavior: motion() ? 'smooth' : 'auto' }); }); });
    // trascinamento
    cv.addEventListener('pointerdown', function (e) { cancelAnimationFrame(anim); anim = 0; trascina = { x: e.clientX, y: e.clientY, l: lon0, p: lat0 }; zoom = 1; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) { if (!trascina) return; var w = cv._w || 400; lon0 = trascina.l + (e.clientX - trascina.x) / w * 180; lat0 = Math.max(-60, Math.min(70, trascina.p + (e.clientY - trascina.y) / w * 180)); disegna(); });
    var fineTr = function () { trascina = null; }; cv.addEventListener('pointerup', fineTr); cv.addEventListener('pointercancel', fineTr);
    // rotazione lenta quando è visibile e nessuna isola è scelta
    var tPrec = 0;
    function idle(t) {
      if (visibile && !scelta && !anim && !trascina && motion() && !doc.hidden) { if (tPrec) { lon0 += (t - tPrec) * .006; disegna(); } tPrec = t; } else tPrec = 0;
      requestAnimationFrame(idle);
    }
    var caricato = false;
    function carica() {
      if (caricato) return; caricato = true;
      fetch('terre.json').then(function (r) { return r.json(); }).then(function (p) { punti = p; disegna(); }).catch(function (e) { console.error(e); });
      requestAnimationFrame(idle);
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visibile = en[0].isIntersecting; if (en[0].isIntersecting) carica(); }, { rootMargin: '300px 0px' }).observe(cv);
    } else { visibile = true; carica(); }
    addEventListener('resize', function () { clearTimeout(misura.t); misura.t = setTimeout(misura, 150); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(disegna);
    misura();
  });

  /* inclinazione 3D sulle cartoline delle isole */
  run(function () {
    if (!fine || weak) return;
    $$('.isola-in').forEach(function (c) {
      c.addEventListener('pointermove', function (e) {
        if (!motion()) return;
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.transform = 'rotateX(' + (-y * 8).toFixed(2) + 'deg) rotateY(' + (x * 10).toFixed(2) + 'deg) translateZ(0)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
  });

  /* galleria: frecce, trascinamento, barra */
  run(function () {
    var g = $('.galleria'), bar = $('.g-barra span'); if (!g) return;
    function upd() { var m = g.scrollWidth - g.clientWidth; var k = m > 0 ? g.scrollLeft / m : 1; if (bar) bar.style.setProperty('--g', (.12 + k * .88).toFixed(3)); }
    g.addEventListener('scroll', upd, { passive: true }); upd();
    $$('[data-g]').forEach(function (b) { b.addEventListener('click', function () { g.scrollBy({ left: +b.dataset.g * g.clientWidth * .7, behavior: motion() ? 'smooth' : 'auto' }); }); });
    g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') g.scrollBy({ left: 300 }); if (e.key === 'ArrowLeft') g.scrollBy({ left: -300 }); });
    if (!fine) return;
    var down = false, sx = 0, sl = 0, moved = 0;
    g.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = 0; sx = e.clientX; sl = g.scrollLeft; g.classList.add('is-drag'); });
    addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - sx; moved = Math.abs(d); g.scrollLeft = sl - d; });
    addEventListener('pointerup', function () { if (!down) return; down = false; g.classList.remove('is-drag'); });
  });

  /* mappa solo al clic */
  run(function () {
    var b = $('#mappa-btn'), m = $('#mappa'); if (!b) return;
    b.addEventListener('click', function () {
      var f = doc.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Frank Pizza, Via Borello 312, 47522 Cesena FC') + '&output=embed';
      f.title = 'Mappa di Frank Pizza in Via Borello 312'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f); b.remove();
    });
  });

  /* pannelli con <dialog> */
  run(function () {
    function apri(id) { var d = doc.getElementById(id); if (d && !d.open && d.showModal) d.showModal(); }
    function chiudi(d) {
      if (!d.open) return;
      if (!motion()) { d.close(); return; }
      d.classList.add('is-chiude');
      setTimeout(function () { d.classList.remove('is-chiude'); d.close(); }, 280);
    }
    $$('[data-apri]').forEach(function (b) { b.addEventListener('click', function () { apri(b.dataset.apri); }); });
    $$('dialog.pannello').forEach(function (d) {
      d.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(d); });
      $$('[data-chiudi]', d).forEach(function (b) { b.addEventListener('click', function () { chiudi(d); }); });
      $$('a', d).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').indexOf('#') > -1) chiudi(d); }); });
    });
  });

  /* pulsanti magnetici */
  run(function () {
    if (!fine || weak) return;
    $$('.magnet').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        if (!motion()) return;
        var r = b.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = 'translate(' + (x * .22).toFixed(1) + 'px,' + (y * .32).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  });

  /* ferma le animazioni */
  run(function () {
    var b = $('#ferma'); if (!b) return;
    b.setAttribute('aria-pressed', html.classList.contains('calm') ? 'true' : 'false');
    b.textContent = html.classList.contains('calm') ? 'Riattiva le animazioni' : 'Ferma le animazioni';
    b.addEventListener('click', function () {
      var on = html.classList.toggle('calm');
      try { localStorage.setItem('fp-calm', on ? '1' : '0'); } catch (e) {}
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? 'Riattiva le animazioni' : 'Ferma le animazioni';
      $$('.riempi span').forEach(function (s) { if (on) s.classList.add('on'); });
    });
  });
})();
