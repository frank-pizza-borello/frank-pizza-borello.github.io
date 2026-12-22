/* Frank Pizza · Da Borello a Bora Bora. Ogni parte e' isolata: se una si rompe, le altre vanno. */
(function () {
  'use strict';
  function parte(f) { try { f(); } catch (e) { console.error(e); } }
  var doc = document, html = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var leggi = function (id) { var n = doc.getElementById(id); return n ? JSON.parse(n.textContent) : null; };
  var D = leggi('dati') || {}, GEO = leggi('geo');
  var ridotto = matchMedia('(prefers-reduced-motion: reduce)');
  var moto = function () { return !ridotto.matches && !html.classList.contains('fk-calma'); };
  var stretto = matchMedia('(max-width: 700px)');
  var euro = function (v) { return v.toFixed(2).replace('.', ',') + ' €'; };
  var limita = function (v, a, b) { return Math.max(a, Math.min(b, v)); };

  /* ---------------- aperto o chiuso, sull'ora di Roma ---------------- */
  function adesso() {
    var o = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Rome', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date()).forEach(function (x) { o[x.type] = x.value; });
    return { d: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday), m: (+o.hour) * 60 + (+o.minute) };
  }
  function minuti(s) { var a = s.split(':'); return (+a[0]) * 60 + (+a[1]); }
  parte(function () {
    if (!D.orari) return;
    function aggiorna() {
      var r = adesso(), oggi = D.orari[r.d], dom = D.orari[(r.d + 1) % 7];
      var aperto = r.m >= minuti(oggi[0]) && r.m < minuti(oggi[1]);
      var prima = r.m < minuti(oggi[0]);
      var lungo = aperto ? 'Aperto adesso, fino alle ' + oggi[1] : prima ? 'Chiuso adesso, apre oggi alle ' + oggi[0] : 'Chiuso adesso, apre domani alle ' + dom[0];
      var breve = aperto ? ['Aperto', ' fino alle ' + oggi[1]] : ['Chiuso', ', apre ' + (prima ? 'alle ' + oggi[0] : 'domani')];
      $$('[data-stato]').forEach(function (n) { n.classList.toggle('is-aperto', aperto); });
      $$('[data-stato-lungo]').forEach(function (n) { n.textContent = lungo; });
      $$('[data-stato-breve]').forEach(function (n) { n.textContent = breve[0]; var i = doc.createElement('i'); i.textContent = breve[1]; n.appendChild(i); });
      $$('[data-stato-faro]').forEach(function (n) { n.textContent = aperto ? 'Il faro è acceso: siamo aperti fino alle ' + oggi[1] + '.' : 'Il faro è spento: ' + (prima ? 'apriamo oggi alle ' + oggi[0] : 'apriamo domani alle ' + dom[0]) + '.'; });
      $$('.fk-ore tr[data-d]').forEach(function (t) { t.classList.toggle('is-oggi', +t.dataset.d === r.d); });
      var f = $('[data-faro]'); if (f) { f.dataset.aperto = aperto ? '1' : ''; if (f.dataset.visto || !moto()) f.classList.toggle('is-acceso', aperto); }
    }
    aggiorna(); setInterval(aggiorna, 30000);
    var f = $('[data-faro]');
    if (f && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) { f.dataset.visto = '1'; f.classList.toggle('is-acceso', f.dataset.aperto === '1'); } }, { threshold: .35 }).observe(f);
    } else if (f) { f.dataset.visto = '1'; aggiorna(); }
  });

  /* ---------------- testata e barra sul telefono ---------------- */
  parte(function () {
    var t = $('#testata'), b = $('#barra'), cta = $('.fk-ap-az'), at = false;
    function f() {
      at = false;
      if (t) t.classList.toggle('is-scesa', scrollY > 12);
      if (b) b.classList.toggle('is-su', cta ? cta.getBoundingClientRect().bottom < 64 : true);
    }
    addEventListener('scroll', function () { if (!at) { at = true; requestAnimationFrame(f); } }, { passive: true });
    addEventListener('resize', f); f();
  });

  /* ---------------- comparse, con rete di sicurezza ---------------- */
  parte(function () {
    var els = $$('[data-r]');
    function su(e) { e.classList.add('is-in'); }
    if (!('IntersectionObserver' in window)) { els.forEach(su); return; }
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { su(x.target); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -7% 0px', threshold: .08 });
    var rit = [0, 70, 30, 110, 60, 20, 130, 80, 40, 100, 10, 90];
    els.forEach(function (e, i) { e.style.setProperty('--rit', rit[i % rit.length] + 'ms'); io.observe(e); });
    function passati() { els.forEach(function (e) { if (!e.classList.contains('is-in') && e.getBoundingClientRect().top < innerHeight) su(e); }); }
    var t; addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(passati, 260); }, { passive: true });
    addEventListener('load', function () { setTimeout(passati, 1800); });
    addEventListener('beforeprint', function () { els.forEach(su); });
  });

  /* ---------------- la barca ---------------- */
  var NS = 'http://www.w3.org/2000/svg';
  function Barca(radice) {
    var g = $('.fk-barca', radice), scia = $('.fk-scia', radice), scala = +g.dataset.scala;
    var svg = $('svg', g); svg.classList.add('fk-onda');
    var stato = { x: 0, y: 0, verso: -1, raf: 0 };
    function metti(x, y, incl) {
      stato.x = x; stato.y = y;
      g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + (incl || 0).toFixed(2) + ') scale(' + (scala * stato.verso).toFixed(3) + ' ' + scala + ') translate(-36 -53)');
    }
    /* campiona una linea in punti a passo costante */
    function passi(pt, p) {
      var out = [pt[0]], res = 0;
      for (var i = 1; i < pt.length; i++) {
        var a = pt[i - 1], b = pt[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = p - res;
        while (k <= l) { out.push([a[0] + (b[0] - a[0]) * k / l, a[1] + (b[1] - a[1]) * k / l]); k += p; }
        res = (res + l) % p;
      }
      return out;
    }
    /* tratti: elenco di linee; fra una e l'altra la barca esce dal foglio e rientra nel riquadro */
    function salpa(tratti, durata, tratto, poi) {
      cancelAnimationFrame(stato.raf);
      var P = [], gr = doc.createElementNS(NS, 'g'), segni = [];
      tratti.forEach(function (t, j) { passi(t, 3).forEach(function (q) { P.push([q[0], q[1], j]); }); });
      if (P.length < 2) { if (poi) poi(); return; }
      var ogni = Math.max(2, Math.round(tratto / 3));
      for (var i = ogni; i < P.length - 3; i += ogni) {
        var a = P[i], b = P[Math.min(P.length - 1, i + Math.max(1, Math.round(ogni * .42)))]; if (a[2] !== b[2]) continue;
        var e = doc.createElementNS(NS, 'path'); e.setAttribute('d', 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1));
        gr.appendChild(e); segni.push([i, e]);
      }
      $$('g', scia).forEach(function (v) { v.classList.add('is-vecchia'); });
      while (scia.children.length > 3) scia.removeChild(scia.firstChild);
      scia.appendChild(gr);
      function fine() { var u = P[P.length - 1]; g.style.opacity = 1; metti(u[0], u[1], 0); segni.forEach(function (s) { s[1].classList.add('on'); }); stato.raf = 0; if (poi) poi(); }
      if (!moto() || !durata) { var p = P[Math.max(0, P.length - 8)], u = P[P.length - 1]; stato.verso = u[0] < p[0] ? -1 : 1; fine(); return; }
      var t0 = performance.now(), fatto = 0;
      (function passo(t) {
        var k = limita((t - t0) / durata, 0, 1), v = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        var i = Math.round(v * (P.length - 1)), q = P[i], r = P[Math.min(P.length - 1, i + 6)], s = P[Math.max(0, i - 6)];
        var dx = r[0] - s[0], dy = r[1] - s[1];
        if (Math.abs(dx) > 5 && r[2] === s[2]) stato.verso = dx < 0 ? -1 : 1;
        g.style.opacity = r[2] !== s[2] ? 0 : 1;
        metti(q[0], q[1], limita(Math.atan2(dy, Math.abs(dx)) * 12, -9, 9) * stato.verso);
        while (fatto < segni.length && segni[fatto][0] <= i) segni[fatto++][1].classList.add('on');
        if (k < 1) stato.raf = requestAnimationFrame(passo); else fine();
      })(t0);
    }
    return { metti: metti, salpa: salpa, stato: stato };
  }

  /* ---------------- apertura: la rotta e la scheda sopra la carta ---------------- */
  parte(function () {
    var ap = $('.fk-ap'), pop = $('#pop'); if (!ap || !GEO) return;
    var scene = {}, ultimo = null;
    function scena() {
      var el = $$('.fk-scena', ap).filter(function (s) { return getComputedStyle(s).display !== 'none'; })[0], n = el.dataset.scena;
      if (!scene[n]) {
        var linea = $('.fk-rotta-linea', el), L = linea.getTotalLength(), P = [];
        for (var i = 0; i <= 240; i++) { var q = linea.getPointAtLength(L * i / 240); P.push([q.x, q.y]); }
        scene[n] = { el: el, P: P, L: L, t: 0, barca: Barca(el), soste: GEO.soste[n] };
        var k0 = Math.ceil(78 / L * 240); scene[n].barca.metti(P[k0][0], P[k0][1], 0);
      }
      return scene[n];
    }
    function pezzo(P, a, b) {
      var i = Math.round(a * 240), j = Math.round(b * 240), o = [];
      if (i <= j) for (; i <= j; i++) o.push(P[i]); else for (; i >= j; i--) o.push(P[i]);
      return o;
    }
    function vai(s, t, durata, poi) {
      /* se si cambia rotta a meta' viaggio, si riparte dal punto piu' vicino della linea */
      var b = s.barca.stato, k = 0, m = 1e9;
      s.P.forEach(function (q, i) { var d = Math.hypot(q[0] - b.x, q[1] - b.y); if (d < m) { m = d; k = i; } });
      var da = k / 240, l = Math.abs(t - da) * s.L;
      s.barca.salpa([pezzo(s.P, da, t)], durata === undefined ? limita(500 + l * 1.5, 700, 2400) : durata, 13, poi);
    }
    /* primo viaggio: una volta, da Borello a Bora Bora */
    var s0 = scena(), partita = false;
    setTimeout(function () { if (!partita) vai(s0, 1, moto() ? 9500 : 0); }, 900);
    addEventListener('resize', function () { scena(); if (pop.open && !pop.matches(':modal')) chiudi(); });

    function chiudi() { if (pop.open) pop.close(); }
    pop.addEventListener('close', function () { $$('.fk-isola.is-scelta', ap).forEach(function (x) { x.classList.remove('is-scelta'); }); if (ultimo) ultimo.focus({ preventScroll: true }); });
    function apri(a) {
      var id = a.dataset.isola, orig = $('#s-' + id);
      $('.fk-pop-in', pop).innerHTML = '<div class="fk-is">' + orig.innerHTML + '</div>';
      $$('.fk-add', pop).forEach(function (b) { b.classList.remove('is-ok'); });
      pop.setAttribute('aria-label', 'Isola ' + D.voci[id][0]);
      if (stretto.matches) { pop.style.cssText = ''; if (pop.open) pop.close(); ultimo = a; pop.showModal(); return; }
      if (!pop.open) pop.show();
      ultimo = a;
      var R = ap.getBoundingClientRect(), r = a.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, m = 26;
      var vista = { t: Math.max(0, -R.top + 84), b: Math.min(R.height, innerHeight - R.top) };
      var dx = r.right - R.left + w + m + 14 < R.width, x = dx ? r.right - R.left + m : r.left - R.left - w - m;
      x = limita(x, 14, R.width - w - 14);
      /* mai sopra indirizzo, stato e link: se a sinistra non c'e' posto si sta dove si copre meno la pizza */
      var tx = 0, ty = 0; $$('.fk-ap-sub,.fk-ap-az', ap).forEach(function (n) { var q = doc.createRange(); q.selectNodeContents(n); tx = Math.max(tx, q.getBoundingClientRect().right - R.left); ty = q.getBoundingClientRect().bottom - R.top; });
      if (!dx && x < tx + 18) { var sx = tx + 18, dd = R.width - w - 14, pl = r.left - R.left, pr = r.right - R.left; dx = pr - dd <= sx + w - pl; x = dx ? dd : sx; }
      else if (dx && x < tx + 18 && vista.b - h - 14 < ty + 12) x = tx + 18;
      var y = limita(r.top - R.top + r.height / 2 - h / 2, vista.t + 10, Math.max(vista.t + 10, vista.b - h - 14));
      /* se la scheda finirebbe sul titolo, scende sotto */
      var T = $('h1', ap).getBoundingClientRect(), g = T.bottom - R.top + 8;
      if (x < T.left - R.left + T.width * .98 && y < g && g + h + 10 < vista.b) y = g;
      pop.style.left = x + 'px'; pop.style.top = y + 'px';
      pop.style.transformOrigin = (dx ? '0' : '100%') + ' ' + limita((r.top - R.top + r.height / 2 - y) / h * 100, 0, 100).toFixed(0) + '%';
    }
    ap.addEventListener('click', function (e) {
      var a = e.target.closest('.fk-isola');
      if (a) {
        e.preventDefault(); partita = true;
        $$('.fk-isola.is-scelta', ap).forEach(function (x) { x.classList.remove('is-scelta'); }); a.classList.add('is-scelta');
        var s = scena(); vai(s, s.soste[a.dataset.isola]);
        clearTimeout(apri.t);
        if (stretto.matches && moto()) apri.t = setTimeout(function () { apri(a); a.classList.add('is-scelta'); }, 620); else apri(a);
        a.classList.add('is-scelta'); return;
      }
      if (pop.open && (!e.target.closest('.fk-pop') || e.target === pop || e.target.closest('[data-chiudi]'))) chiudi();
    });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop.open && !pop.matches(':modal')) chiudi(); });
  });

  /* ---------------- il mappamondo ----------------
     Sfera vista da una distanza P (in raggi): avvicinandosi il Mediterraneo si allarga ma resta un globo, col suo orizzonte. */
  parte(function () {
    var box = $('#globo'), pan = $('#pannello'); if (!box || !GEO) return;
    var cv = $('canvas', box), ctx = cv.getContext('2d'), RAD = Math.PI / 180, viaggio = D.viaggio;
    var C = { mare: ['#17557B', '#236A8E', '#3A83A1', '#5C9FB5'], secca: '#86BCC8', terra: '#F4EAD6', costa: '#0E3A5B', rete: 'rgba(214,236,240,.2)', reteT: 'rgba(14,58,91,.11)' };
    var W = 0, H = 0, cx = 0, cy = 0, R = 300, anello = 30, dpr = 1, tel = false;
    var dati = null, ombre = null, corona = null, tacche = null, foto = {}, nave = null;
    var cam = { la: 39, lo: 8.5, P: 1.22 }, CASA = { la: 39, lo: 8.5 };
    var fine = .5, viag = null, scelta = null, qui = 'p', barca = { v: null, verso: -1, incl: 0 }, fatta = null;
    var drag = null, vel = [0, 0], libero = false, vista = false, sporco = true, t0 = 0, tUlt = 0, posti = [], sopra = null;

    function v3(la, lo) { la *= RAD; lo *= RAD; return [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]; }
    function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
    function ll(v) { return [Math.asin(limita(v[2], -1, 1)) / RAD, Math.atan2(v[1], v[0]) / RAD]; }
    function ang(a, b) { return Math.acos(limita(dot(a, b), -1, 1)); }
    function slerp(a, b, t) { var d = ang(a, b); if (d < 1e-5) return b; var s = Math.sin(d), p = Math.sin((1 - t) * d) / s, q = Math.sin(t * d) / s; return [p * a[0] + q * b[0], p * a[1] + q * b[1], p * a[2] + q * b[2]]; }
    function liscio(t) { t = limita(t, 0, 1); return t * t * (3 - 2 * t); }
    function giro180(d) { return ((d % 360) + 540) % 360 - 180; }

    /* ---- proiezione ---- */
    var E, N, Z, P, S, zo, ch;
    function base() {
      var la = cam.la * RAD, lo = cam.lo * RAD;
      E = [-Math.sin(lo), Math.cos(lo), 0]; N = [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)]; Z = v3(cam.la, cam.lo);
      P = cam.P; zo = 1 / P; ch = Math.acos(zo); S = R / Math.sqrt((P - 1) / (P + 1));
    }
    /* oltre l'orizzonte i punti restano fuori dal disco, sempre piu' lontani: cosi' i poligoni si chiudono da soli */
    function pr(v) {
      var x = dot(v, E), y = dot(v, N), z = dot(v, Z), k;
      if (z > zo) k = (P - 1) / (P - z) * S; else k = R * (1 + (zo - z) * .9) / Math.max(1e-6, Math.sqrt(x * x + y * y));
      return [cx + x * k, cy - y * k, z];
    }
    /* anelli su un tracciato unico, riempito a pari e dispari; se un anello contiene il punto opposto si capovolge */
    function traccia(path, anelli) {
      var ribalta = false, m, i, j, n, A, q, x, y, z, k, px, py, pz, x0, y0, z0, s;
      for (i = 0; i < anelli.length; i++) {
        A = anelli[i]; m = Math.acos(limita(dot(A.c, Z), -1, 1));
        if (A.r < 1.4 && m - A.r > ch + .02) continue;
        q = A.p; n = q.length; s = 0;
        for (j = 0; j <= n; j += 3) {
          if (j === n) { x = x0; y = y0; z = z0; } else {
            x = q[j] * E[0] + q[j + 1] * E[1]; y = q[j] * N[0] + q[j + 1] * N[1] + q[j + 2] * N[2]; z = q[j] * Z[0] + q[j + 1] * Z[1] + q[j + 2] * Z[2];
            k = z > zo ? (P - 1) / (P - z) * S : R * (1 + (zo - z) * .9) / Math.max(1e-6, Math.sqrt(x * x + y * y)); x *= k; y *= -k;
          }
          if (j && j < n && z > zo && pz > zo && Math.abs(x - px) + Math.abs(y - py) < fine) continue;   /* punti piu' fitti di un pixel: inutili */
          if (!j) { path.moveTo(cx + x, cy + y); x0 = x; y0 = y; z0 = z; } else {
            if (z < zo && pz < zo && x * px + y * py < .8 * Math.sqrt((x * x + y * y) * (px * px + py * py))) {   /* due punti nascosti: si gira attorno al disco, non si taglia */
              var a = Math.atan2(py, px), b = Math.atan2(y, x), da = b - a; da -= 2 * Math.PI * Math.round(da / (2 * Math.PI));
              var ra = Math.hypot(px, py), rb = Math.hypot(x, y), ps = Math.ceil(Math.abs(da) / .35), ux = px, uy = py;
              for (var h = 1; h < ps; h++) { var aa = a + da * h / ps, rr = ra + (rb - ra) * h / ps, nx = Math.cos(aa) * rr, ny = Math.sin(aa) * rr; path.lineTo(cx + nx, cy + ny); s += ux * ny - nx * uy; ux = nx; uy = ny; }
              s += ux * y - x * uy;
            } else s += px * y - x * py;
            if (j < n) path.lineTo(cx + x, cy + y); else path.closePath();
          }
          px = x; py = y; pz = z;
        }
        if (s > 0 && m + A.r > 3.1) ribalta = !ribalta;
      }
      if (ribalta) { path.moveTo(cx + R * 4, cy); path.arc(cx, cy, R * 4, 0, 7); path.closePath(); }
      return path;
    }
    function apri(l) {
      return l.map(function (a) {
        var p = new Float32Array(a.length / 2 * 3), lo = 0, la = 0, c = [0, 0, 0], v, i, k = 0, r = 0;
        for (i = 0; i < a.length; i += 2) { lo += a[i]; la += a[i + 1]; v = v3(la / 100, lo / 100); p[k++] = v[0]; p[k++] = v[1]; p[k++] = v[2]; c[0] += v[0]; c[1] += v[1]; c[2] += v[2]; }
        var m = Math.hypot(c[0], c[1], c[2]) || 1; c = [c[0] / m, c[1] / m, c[2] / m];
        for (i = 0; i < p.length; i += 3) r = Math.max(r, Math.acos(limita(p[i] * c[0] + p[i + 1] * c[1] + p[i + 2] * c[2], -1, 1)));
        return { p: p, c: c, r: r };
      });
    }
    var rete = [];
    (function () { var a, b, l; for (a = -180; a < 180; a += 10) { l = []; for (b = -80; b <= 80; b += 4) l.push(v3(b, a)); rete.push(l); } for (b = -80; b <= 80; b += 10) { l = []; for (a = -180; a <= 180; a += 4) l.push(v3(b, a)); rete.push(l); } })();
    function linea(path, l) { var su = false; for (var i = 0; i < l.length; i++) { var q = pr(l[i]); if (q[2] > zo) { if (su) path.lineTo(q[0], q[1]); else { if (i) { var o = pr(l[i - 1]); path.moveTo(o[0], o[1]); path.lineTo(q[0], q[1]); } else path.moveTo(q[0], q[1]); } su = true; } else { if (su) path.lineTo(q[0], q[1]); su = false; } } }

    /* ---- parti fisse: luce sulla sfera, anello graduato ---- */
    function tela(w, h) { var c = doc.createElement('canvas'); c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr); var x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; }
    var alone = doc.createElement('canvas'); alone.width = alone.height = 120;
    (function () { var x = alone.getContext('2d'), g = x.createRadialGradient(60, 60, 34, 60, 60, 59); g.addColorStop(0, 'rgba(4,24,40,.62)'); g.addColorStop(1, 'rgba(4,24,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 120, 120); })();
    var giri = 0;
    function prepara() {
      giri++; var L = 2 * (R + anello + 60), m = L / 2, t = tela(L, L), x = t[1], g;
      ombre = t[0]; ombre.L = L;
      g = x.createRadialGradient(m, m, R * .52, m, m, R); g.addColorStop(0, 'rgba(6,30,50,0)'); g.addColorStop(.6, 'rgba(6,30,50,.05)'); g.addColorStop(.86, 'rgba(6,30,50,.2)'); g.addColorStop(1, 'rgba(6,30,50,.6)');
      x.beginPath(); x.arc(m, m, R, 0, 7); x.fillStyle = g; x.fill();
      g = x.createRadialGradient(m - R * .42, m - R * .5, 0, m - R * .42, m - R * .5, R * 1.7); g.addColorStop(0, 'rgba(255,253,244,.26)'); g.addColorStop(.32, 'rgba(255,253,244,.08)'); g.addColorStop(.55, 'rgba(6,30,50,0)'); g.addColorStop(1, 'rgba(6,30,50,.26)');
      x.fillStyle = g; x.fill();
      /* corona di carta con ombra morbida */
      t = tela(L, L); x = t[1]; corona = t[0]; corona.L = L;
      x.save(); x.shadowColor = 'rgba(10,45,72,.34)'; x.shadowBlur = 26 * dpr; x.shadowOffsetY = 10 * dpr; x.fillStyle = '#F4EAD6'; x.beginPath(); x.arc(m, m, R + anello, 0, 7); x.fill(); x.restore();
      g = x.createLinearGradient(m - R * .8, m - R, m + R * .7, m + R); g.addColorStop(0, '#FFFDF6'); g.addColorStop(.45, '#F4EAD6'); g.addColorStop(1, '#D9C8A6');
      x.fillStyle = g; x.beginPath(); x.arc(m, m, R + anello, 0, 7); x.fill();
      x.strokeStyle = C.costa; x.lineWidth = 1.5; x.beginPath(); x.arc(m, m, R + anello - .8, 0, 7); x.stroke(); x.lineWidth = .8; x.beginPath(); x.arc(m, m, R + anello - 4.5, 0, 7); x.stroke();
      x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(m, m, R - .5, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
      x.lineWidth = 2.2; x.beginPath(); x.arc(m, m, R + .4, 0, 7); x.stroke();
      /* ombra che l'anello getta sulla sfera */
      x.save(); x.beginPath(); x.arc(m, m, R, 0, 7); x.clip(); x.shadowColor = 'rgba(4,24,40,.55)'; x.shadowBlur = 14 * dpr; x.shadowOffsetY = 5 * dpr; x.lineWidth = 8; x.beginPath(); x.arc(m, m, R + 5, 0, 7); x.stroke(); x.restore();
      /* tacche: gradi di longitudine, girano col globo */
      t = tela(L, L); x = t[1]; tacche = t[0]; tacche.L = L; x.translate(m, m); x.strokeStyle = C.costa; x.fillStyle = C.costa; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '600 ' + (tel ? 11 : 13) + 'px "Hanken Grotesk",sans-serif';
      for (var a = 0; a < 360; a += 2) {
        x.save(); x.rotate(a * RAD); var l = a % 30 === 0 ? 0 : a % 10 === 0 ? 9 : 4.5;
        if (l) { x.lineWidth = a % 10 ? .8 : 1.4; x.beginPath(); x.moveTo(0, -R - 1); x.lineTo(0, -R - 1 - l); x.stroke(); }
        else { var gr = giro180(a); x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, -R - 1); x.lineTo(0, -R - 6); x.stroke(); x.fillText(gr === 0 || gr === -180 ? Math.abs(gr) + '°' : Math.abs(gr) + '° ' + (gr > 0 ? 'E' : 'O'), 0, -R - anello / 2 - 1.5); }
        x.restore();
      }
    }
    function misura() {
      var w = box.clientWidth; tel = innerWidth <= 700; dpr = Math.min(2, window.devicePixelRatio || 1);
      anello = tel ? 24 : 30; R = tel ? Math.min(w * .545, 270) : Math.min((w - 40) / 2, limita((innerHeight - 120) / 2, 300, 390)) - anello;
      H = Math.round(2 * (R + anello) + (tel ? 34 : 52)); W = w; cx = W / 2; cy = R + anello + (tel ? 8 : 12); if (!tel && w - 2 * (R + anello) > 40) cx = Math.min(W / 2, R + anello + 40 + (W - 2 * (R + anello) - 40) * .25);
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; prepara(); sporco = true; piani = {}; stato = {};
    }

    /* ---- scritte e rosa dei venti stese sulla sfera ---- */
    var SCRITTE = [['Oceano Atlantico', 33, -42, 3.4], ['Oceano Atlantico', -28, -14, 3.4], ['Oceano Pacifico', 8, -150, 3.6], ['Oceano Pacifico', -36, -118, 3.4], ['Oceano Indiano', -24, 78, 3.4], ['Africa', 12, 17, 4.4, 1], ['Europa', 51.5, 25, 2.1, 1], ['Asia', 48, 88, 5, 1], ['America del Nord', 45, -100, 3, 1], ['America del Sud', -11, -56, 2.6, 1], ['Oceania', -25, 134, 3.2, 1], ['Mare del Nord', 56.3, 3, .95], ['Spagna', 40.2, -4.2, 1.15, 1], ['Francia', 46.8, 2.6, 1.15, 1], ['Algeria', 28.5, 3, 1.4, 1], ['Libia', 27, 17.5, 1.4, 1], ['Germania', 51, 10.2, 1, 1], ['Turchia', 39, 33.5, 1.1, 1], ['Marocco', 31.8, -6.2, .85, 1], ['Mar Nero', 43.3, 34.4, 1.1], ['Mar Ionio', 36.4, 19.3, .85]];
    function stendi(la, lo, f) {
      var v = v3(la, lo), z = dot(v, Z); if (z < zo + .03) return;
      var q = pr(v), e = pr(v3(la, lo + 1)), n = pr(v3(la + 1, lo)), c = Math.cos(la * RAD);
      ctx.save(); ctx.globalAlpha = liscio((z - zo) / (1 - zo) * 3.2); ctx.transform((e[0] - q[0]) / c, (e[1] - q[1]) / c, q[0] - n[0], q[1] - n[1], q[0], q[1]); f(); ctx.restore();
    }
    function rosa(r) {
      var i, a; ctx.strokeStyle = 'rgba(244,234,214,.62)'; ctx.lineWidth = r * .012;
      [1, .94, .5].forEach(function (k) { ctx.beginPath(); ctx.arc(0, 0, r * k * .78, 0, 7); ctx.stroke(); });
      for (i = 0; i < 72; i++) { a = i * 5 * RAD; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * .78, Math.sin(a) * r * .78); ctx.lineTo(Math.cos(a) * r * .735, Math.sin(a) * r * .735); ctx.stroke(); }
      [[22.5, .5, .06], [45, .62, .1], [90, 1.08, .15]].forEach(function (s, k) {
        for (a = k === 0 ? 22.5 : k === 1 ? 45 : 0; a < 360; a += k === 0 ? 45 : 90) [[-1, '#F4EAD6'], [1, '#0E3A5B']].forEach(function (m) {
          ctx.save(); ctx.rotate(a * RAD); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(m[0] * r * s[2], -r * s[2]); ctx.lineTo(0, -r * s[1]); ctx.closePath(); ctx.fillStyle = m[1]; ctx.fill(); ctx.strokeStyle = '#F4EAD6'; ctx.lineWidth = r * .01; ctx.stroke(); ctx.restore();
        });
      });
    }

    /* ---- dove stanno le pizze: vicino al punto vero, senza coprirsi ---- */
    var VERSO = { tremiti: [1, -.8], stromboli: [1.35, .35], capri: [1.1, -.35], ischia: [-.55, -.3], ustica: [-.3, .45], pantelleria: [-.7, .7], lampedusa: [.45, .95], minorca: [.25, -.9], maiorca: [-.75, -.6], formentera: [.15, 1], ibiza: [-1.1, .35], lanzarote: [.55, -.55], tenerife: [-.4, .7], 'bora-bora': [0, -1] };
    var P3 = {}; viaggio.forEach(function (i) { P3[i] = v3(GEO.isole[i][0], GEO.isole[i][1]); });
    var borello = v3(GEO.casa[0], GEO.casa[1]);
    function unita(v) { var m = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / m, v[1] / m, v[2] / m]; }
    function assi(v) { var m = Math.hypot(v[0], v[1]) || 1e-6, e = [-v[1] / m, v[0] / m, 0]; return [e, [-v[2] * e[1], v[2] * e[0], v[0] * e[1] - v[1] * e[0]]]; }
    function sposta(v, x, y) { var a = assi(v); return unita([v[0] + a[0][0] * x + a[1][0] * y, v[1] + a[0][1] * x + a[1][1] * y, v[2] + a[1][2] * y]); }
    function scala(p) { return R / Math.sqrt((p - 1) / (p + 1)); }
    /* La disposizione si calcola una volta sola, in coordinate della sfera: girando il globo le pizze restano incollate e non si riordinano mai.
       Una disposizione per il globo fermo e una per ogni isola scelta; tra l'una e l'altra si scivola. */
    var piani = {}, stato = {};
    function piano(sel) {
      var ch = sel || 'casa'; if (piani[ch]) return piani[ch];
      var Ps = scala(sel ? altezza(sel) : 1.22), px = tel ? 27 : limita(R * .108, 31, 38), q = Math.min(px / scala(1.22), px * 1.12 / Ps), o = {}, l, k, i, j, ost;
      l = viaggio.map(function (id) {
        var sc = id === sel, r = sc ? px * (tel ? 1.4 : 1.5) / Ps : q, d = VERSO[id], m = sc ? sposta(P3[id], 0, r + (tel ? 22 : 30) / Ps) : sposta(P3[id], d[0] * r * 1.25, -d[1] * r * 1.25);
        return o[id] = { v: m, m: m, r: r, sc: sc };
      });
      ost = [[borello, (tel ? 9 : 14) / Ps], [sposta(borello, -(tel ? 44 : 60) / Ps, 2 / Ps), (tel ? 17 : 24) / Ps]];
      ost.push(sel ? [sposta(P3[sel], 0, 8 / Ps), 22 / Ps] : [sposta(borello, 8 / Ps, 14 / Ps), (tel ? 20 : 26) / Ps]);
      for (k = 0; k < 90; k++) {
        for (i = 0; i < l.length; i++) for (j = i + 1; j < l.length; j++) {
          var a = l[i], b = l[j]; if (dot(a.v, b.v) < .9) continue;
          var t = assi(a.v), c = [b.v[0] - a.v[0], b.v[1] - a.v[1], b.v[2] - a.v[2]], dx = dot(c, t[0]), dy = dot(c, t[1]), lu = Math.hypot(dx, dy * .84) || 1e-6, mi = a.r + b.r + (tel ? 4 : 8) / Ps;
          if (lu < mi) { var u = (mi - lu) / lu * .5; if (!a.sc) a.v = sposta(a.v, -dx * u * (b.sc ? 2 : 1), -dy * u * (b.sc ? 2 : 1)); if (!b.sc) b.v = sposta(b.v, dx * u * (a.sc ? 2 : 1), dy * u * (a.sc ? 2 : 1)); }
        }
        l.forEach(function (p) {
          if (p.sc) return;
          if (k < 60) p.v = slerp(p.v, p.m, .05);
          ost.forEach(function (z) { var d = ang(p.v, z[0]), mi = p.r + z[1]; if (d < mi) { var t = assi(p.v), c = [p.v[0] - z[0][0], p.v[1] - z[0][1], p.v[2] - z[0][2]], f = (mi - d) / (d || 1e-6); p.v = sposta(p.v, dot(c, t[0]) * f, dot(c, t[1]) * f); } });
        });
      }
      return piani[ch] = o;
    }
    /* da dove sono a dove devono stare, con la stessa dolcezza a 30 come a 120 fotogrammi al secondo */
    var assesta = false;
    function disponi(dt) {
      var sel = scelta && !(viag && viag.k < .62) ? scelta : null, p = piano(sel), f = moto() ? 1 - Math.exp(-dt / 190) : 1, out = [];
      assesta = false;
      viaggio.forEach(function (id) {
        var m = p[id], o = stato[id];
        if (!o) o = stato[id] = { v: m.v, r: m.r, s: +m.sc, h: 0 };
        else {
          var g = ang(o.v, m.v), h = sopra === id ? 1 : 0;
          if (g * S > .3 || Math.abs(o.r - m.r) * S > .2 || Math.abs(o.s - m.sc) > .02) { o.v = unita([o.v[0] + (m.v[0] - o.v[0]) * f, o.v[1] + (m.v[1] - o.v[1]) * f, o.v[2] + (m.v[2] - o.v[2]) * f]); o.r += (m.r - o.r) * f; o.s += (m.sc - o.s) * f; assesta = sporco = true; }
          if (Math.abs(o.h - h) > .02) { o.h += (h - o.h) * (moto() ? 1 - Math.exp(-dt / 70) : 1); sporco = true; }
        }
        var z = dot(o.v, Z); if (z < zo + .0015) return;
        var q = pr(o.v), a = pr(P3[id]), t = assi(o.v), k = (P - 1) / (P - z) * S, dz = P - z, x = dot(o.v, E), y = dot(o.v, N);
        function der(w) { var c = dot(w, Z) / dz; return [k * (dot(w, E) + x * c), -k * (dot(w, N) + y * c)]; }
        var e = der(t[0]), n = der(t[1]), r = Math.max(o.r, id === 'bora-bora' ? 26 / S : 0) * (1 + .06 * o.h);
        out.push({ id: id, x: q[0], y: q[1], ax: a[0], ay: a[1], vis: a[2] > zo, e: e, n: n, ra: r, r: r * Math.sqrt(Math.abs(e[0] * n[1] - e[1] * n[0])), alto: r * Math.hypot(e[1], n[1]), prof: (z - zo) / (1 - zo), op: liscio((z - zo) / (1 - zo) * 9), sc: id === sel, s: o.s });
      });
      return out;
    }

    /* ---- disegno ---- */
    function pillola(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
    function rotta(l, a, b) { var p = new Path2D(); linea(p, l.slice(a, b)); return p; }
    var schermo = ctx, strato = doc.createElement('canvas'), sx = strato.getContext('2d'), chiave = '', costo = 0, ris = 1;
    function disegna(t) {
      ris = leggero ? dpr * .7 : corsa > .004 && dpr > 1.5 ? 1.4 : dpr;   /* mentre corre basta meno definizione, da fermo torna piena */
      var inizio = performance.now(), ora = [cam.la.toFixed(4), cam.lo.toFixed(4), cam.P.toFixed(5), viag ? viag.i : 'f', fatta ? fatta.length + scelta : '', aloni.toFixed(2), ris, !!dati, W, H, giri].join();
      base();
      if (ora !== chiave) { chiave = ora; var lw = Math.round(W * ris), lh = Math.round(H * ris); if (strato.width !== lw || strato.height !== lh) { strato.width = lw; strato.height = lh; } ctx = sx; globo(); ctx = schermo; }
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(strato, 0, 0, cv.width, cv.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); sopraGlobo(t);
      costo += (performance.now() - inizio - costo) * .2; box.classList.add('is-pronto');
    }
    /* la sfera con coste, rotta e anello: si ridisegna solo se qualcosa si e' mosso */
    function globo() {
      fine = viag || drag || corsa > .004 ? 1.6 : .5;
      ctx.setTransform(ris, 0, 0, ris, 0, 0); ctx.clearRect(0, 0, W, H);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
      ctx.fillStyle = C.mare[3]; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
      var z = limita(Math.pow(S / R, .5), 1, 2.4), i;
      if (dati) {
        for (i = 0; i < 3; i++) { ctx.fillStyle = C.mare[2 - i]; ctx.fill(traccia(new Path2D(), dati.fondali[i]), 'evenodd'); }
        var T = traccia(new Path2D(), dati.terra); ctx.lineJoin = 'round';
        if (aloni > .02) { ctx.strokeStyle = 'rgba(134,188,200,' + .5 * aloni + ')'; ctx.lineWidth = 11 * z * (tel ? .7 : 1); ctx.stroke(T); }
        ctx.strokeStyle = C.secca; ctx.lineWidth = 4.6 * z * (tel ? .7 : 1); ctx.stroke(T);
      }
      var g = new Path2D(); rete.forEach(function (l) { linea(g, l); }); ctx.lineWidth = 1; ctx.strokeStyle = C.rete; ctx.stroke(g);
      if (dati) { ctx.fillStyle = C.terra; ctx.fill(T, 'evenodd'); ctx.save(); ctx.clip(T, 'evenodd'); if (aloni > .02) { ctx.strokeStyle = 'rgba(176,146,92,' + .2 * aloni + ')'; ctx.lineWidth = 7 * z; ctx.stroke(T); } ctx.strokeStyle = C.reteT; ctx.lineWidth = 1; ctx.stroke(g); ctx.restore(); ctx.strokeStyle = C.costa; ctx.lineWidth = tel ? .9 : 1.15; ctx.stroke(T); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      SCRITTE.forEach(function (s) { stendi(s[1], s[2], function () { var px = s[3] * S * RAD; var vi = limita((px - 9) / 5, 0, 1) * limita((100 - px) / 16, 0, 1); if (!vi) return; ctx.globalAlpha *= vi; ctx.scale(s[3] / 20, s[3] / 20); ctx.font = '400 20px "Young Serif",serif'; try { ctx.letterSpacing = '1.5px'; } catch (e) {} ctx.fillStyle = s[4] ? 'rgba(14,58,91,.5)' : 'rgba(237,246,245,.72)'; ctx.fillText(s[0], 0, 0); }); });
      [[-8, -27], [-22, -128], [-38, 62]].forEach(function (q) { stendi(q[0], q[1], function () { rosa(9); }); });
      /* la rotta: tratto pieno dietro la barca, puntini davanti */
      ctx.lineCap = 'round';
      var L = viag ? viag.l : fatta, n = viag ? viag.i : L ? L.length - 1 : 0;
      if (L) {
        if (viag) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2.4; ctx.setLineDash([.1, 8]); ctx.stroke(rotta(L, n, L.length)); }
        ctx.setLineDash([8, 6]); ctx.strokeStyle = 'rgba(10,45,72,.55)'; ctx.lineWidth = 5; var fr = rotta(L, 0, n + 1); ctx.stroke(fr); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.6; ctx.stroke(fr); ctx.setLineDash([]);
      }
      ctx.restore();
      ctx.drawImage(ombre, cx - ombre.L / 2, cy - ombre.L / 2, ombre.L, ombre.L);
      ctx.drawImage(corona, cx - corona.L / 2, cy - corona.L / 2, corona.L, corona.L);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-cam.lo * RAD); ctx.drawImage(tacche, -tacche.L / 2, -tacche.L / 2, tacche.L, tacche.L); ctx.restore();
      ctx.fillStyle = '#C62A1E'; ctx.beginPath(); ctx.moveTo(cx, cy - R + 9); ctx.lineTo(cx - 6, cy - R - 2); ctx.lineTo(cx + 6, cy - R - 2); ctx.closePath(); ctx.fill();

    }
    /* pizze, fili, nomi e barca */
    var tPrima = 0, camPrima = null, corsa = 0, nomi = {}, mostra = {}, tNomi = 0, fermo = 0;
    function sopraGlobo(t) {
      var dt = limita(t - tPrima, 1, 60); tPrima = t;
      posti = disponi(dt);
      /* quanto corre il globo: in corsa i nomi si spengono, da fermo tornano */
      if (camPrima) corsa += (Math.hypot(giro180(cam.lo - camPrima.lo) * Math.cos(cam.la * RAD), cam.la - camPrima.la) / dt - corsa) * Math.min(1, dt / 60);
      camPrima = { la: cam.la, lo: cam.lo };
      var veloce = moto() && (corsa > .007 || assesta || (viag && viag.k < .97)); fermo = veloce ? 0 : fermo + dt;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R - 1, 0, 7); ctx.clip();
      /* fili verso il punto vero */
      posti.forEach(function (o) {
        var d = Math.hypot(o.x - o.ax, o.y - o.ay); if (!o.vis || d < o.r * .8) return;
        ctx.globalAlpha = o.op * (1 - o.s); if (ctx.globalAlpha < .02) return;
        ctx.strokeStyle = 'rgba(10,45,72,.55)'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.moveTo(o.x, o.y); ctx.lineTo(o.ax, o.ay); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.beginPath(); ctx.arc(o.ax, o.ay, 3.4, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = C.costa; ctx.stroke();
      });
      ctx.globalAlpha = 1;
      var h = pr(borello), occ = [];
      if (h[2] > zo + .01) { ctx.beginPath(); ctx.arc(h[0], h[1], tel ? 5 : 6, 0, 7); ctx.fillStyle = C.costa; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = '#fff'; ctx.stroke(); }
      /* le pizze sono posate sulla sfera: verso il bordo si inclinano con lei e girano dietro, senza sparire di colpo */
      posti.slice().sort(function (a, b) { return a.s - b.s || a.prof - b.prof; }).forEach(function (o) {
        var r = o.ra, f = foto[o.id]; ctx.save(); ctx.transform(o.e[0], o.e[1], -o.n[0], -o.n[1], o.x, o.y);
        ctx.drawImage(alone, -r * 1.17, -r * 1.04, r * 2.4, r * 2.4);
        if (o.s > .02) { ctx.globalAlpha = o.s; ctx.beginPath(); ctx.arc(0, 0, r * 1.1, 0, 7); ctx.lineWidth = r * .05; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.globalAlpha = 1; }
        if (f) ctx.drawImage(o.r * dpr > 60 ? f[0] : f[1], -r, -r, 2 * r, 2 * r); else { ctx.beginPath(); ctx.arc(0, 0, r * .97, 0, 7); ctx.fillStyle = '#E8DABF'; ctx.fill(); }
        ctx.restore();
      });
      ctx.restore();
      /* nomi: si decide quali stanno senza coprirsi solo a globo quieto, poi appaiono e spariscono sfumando */
      var fz = tel ? 13 : 14, q = barca.v && pr(barca.v), bs = q ? (tel ? .66 : .86) * liscio((q[2] - zo) / (1 - zo) * 5) : 0; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { ctx.letterSpacing = '0px'; } catch (e) {}
      function etichetta(id, testo, x, y, forte) {
        ctx.font = (forte ? '400 ' + (fz + 3) + 'px "Young Serif",serif' : '600 ' + fz + 'px "Hanken Grotesk",sans-serif');
        var w = ctx.measureText(testo).width + (forte ? 20 : 13), hh = forte ? 27 : fz + 7; return { id: id, t: testo, x: x, y: y, f: forte, w: w, h: hh };
      }
      var et = [];
      posti.forEach(function (o) { if (o.sc) et.unshift(etichetta(o.id, D.voci[o.id][0], o.x, o.y - o.alto - (tel ? 15 : 19), true)); else if (o.alto > (tel ? 14 : 18) && o.prof > .72) et.push(etichetta(o.id, D.voci[o.id][0], o.x, o.y + o.alto + (tel ? 3 : 4), false)); });
      if (h[2] > zo + .01 && S / R > 1.7) et.splice(et[0] && et[0].f ? 1 : 0, 0, etichetta('p', 'Borello', h[0] - (tel ? 44 : 60), h[1] - 3, false));
      if (veloce) { mostra = {}; tNomi = 0; }
      else if ((fermo > 90 || !moto()) && (!tNomi || t - tNomi > 900 || !moto())) {
        tNomi = t; var pr0 = mostra; mostra = {}; if (bs > .2) occ.push([q[0] - 30 * bs, q[1] - 50 * bs, 60 * bs, 54 * bs]);
        et.sort(function (a, b) { return b.f - a.f || (b.id === 'p') - (a.id === 'p') || !!pr0[b.id] - !!pr0[a.id]; }).forEach(function (e) {
          var x = e.x - e.w / 2, y = e.y - e.h / 2; if (!e.f && (occ.some(function (o) { return x < o[0] + o[2] && x + e.w > o[0] && y < o[1] + o[3] && y + e.h > o[1]; }) || (tel && (x < 2 || x + e.w > W - 2)))) return;
          occ.push([x, y, e.w, e.h]); mostra[e.id] = 1;
        });
      }
      et.reverse().forEach(function (e) {
        var v = mostra[e.id] ? 1 : 0, a = nomi[e.id] || 0; a = moto() ? a + (v - a) * (1 - Math.exp(-dt / (v ? 130 : 60))) : v; if (Math.abs(v - a) < .02) a = v; else sporco = true; nomi[e.id] = a; if (!a) return;
        ctx.globalAlpha = a; ctx.font = (e.f ? '400 ' + (fz + 3) + 'px "Young Serif",serif' : '600 ' + fz + 'px "Hanken Grotesk",sans-serif');
        pillola(e.x - e.w / 2, e.y - e.h / 2, e.w, e.h, e.h / 2); ctx.fillStyle = e.f ? '#0E3A5B' : '#FFFDF6'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = e.f ? '#fff' : 'rgba(14,58,91,.6)'; ctx.stroke(); ctx.fillStyle = e.f ? '#fff' : '#0E3A5B'; ctx.fillText(e.t, e.x, e.y + .5); ctx.globalAlpha = 1;
      });
      viaggio.concat('p').forEach(function (id) { if (nomi[id] && !et.some(function (e) { return e.id === id; })) nomi[id] = 0; });
      if (nave && bs > .02) {
        var on = moto() ? Math.sin(t / 620) : 0; ctx.save(); ctx.translate(q[0], q[1] + on * 1.1); ctx.rotate((barca.incl + on * 1.6) * RAD); ctx.scale(bs * barca.verso, bs);
        ctx.fillStyle = 'rgba(4,24,40,.28)'; ctx.beginPath(); ctx.ellipse(0, 5, 30, 5, 0, 0, 7); ctx.fill(); ctx.drawImage(nave, -36, -53, 72, 64); ctx.restore();
      }
    }

    /* ---- rotte di mare (Dijkstra sui punti veri) ---- */
    var G3 = {}, vic = {}; Object.keys(GEO.nodi).forEach(function (k) { G3[k] = v3(GEO.nodi[k][0], GEO.nodi[k][1]); }); viaggio.forEach(function (k) { G3[k] = P3[k]; });
    GEO.archi.forEach(function (a) { var l = ang(G3[a[0]], G3[a[1]]); (vic[a[0]] = vic[a[0]] || []).push([a[1], l]); (vic[a[1]] = vic[a[1]] || []).push([a[0], l]); });
    function strada(a, b) {
      var dist = {}, da = {}, ap = [a], n; dist[a] = 0;
      while (ap.length) { ap.sort(function (x, y) { return dist[x] - dist[y]; }); n = ap.shift(); if (n === b) break; (vic[n] || []).forEach(function (v) { if (P3[v[0]] && v[0] !== b) return; var d = dist[n] + v[1]; if (dist[v[0]] === undefined || d < dist[v[0]] - 1e-9) { dist[v[0]] = d; da[v[0]] = n; ap.push(v[0]); } }); }
      var o = [b]; while (o[0] !== a) { if (!da[o[0]]) return [a, b]; o.unshift(da[o[0]]); } return o;
    }
    function curva(p) {
      var o = [], i, k, j; if (p.length === 1) return p;
      for (i = 0; i < p.length - 1; i++) {
        var b = p[i], c = p[i + 1], d = ang(b, c), n = limita(Math.ceil(d / .006), 4, 160), a = p[i - 1] || b, e = p[i + 2] || c, da = ang(a, b) || d, de = ang(c, e) || d;
        for (k = 0; k < n; k++) {
          var t = k / n, v = slerp(b, c, t), s1 = t * (1 - t) * (1 - t), s2 = -t * t * (1 - t), w = [0, 0, 0];
          for (j = 0; j < 3; j++) { var m1 = ((b[j] - a[j]) / da + (c[j] - b[j]) / d) / 2 * d, m2 = ((c[j] - b[j]) / d + (e[j] - c[j]) / de) / 2 * d; w[j] = v[j] + (s1 * (m1 - (c[j] - b[j])) + s2 * (m2 - (c[j] - b[j]))) * .8; }
          var m = Math.hypot(w[0], w[1], w[2]); o.push([w[0] / m, w[1] / m, w[2] / m]);
        }
      }
      o.push(p[p.length - 1]); return o;
    }

    /* ---- la camera ---- */
    function altezza(id) { return id === 'bora-bora' ? 1.9 : id === 'tenerife' || id === 'lanzarote' ? 1.26 : 1.1; }
    function mira(id) { /* l'isola sta un po' piu' in basso del centro e, col pannello accanto, un po' a sinistra */
      var p = altezza(id), s = R / Math.sqrt((p - 1) / (p + 1)), g = GEO.isole[id], dx = tel ? 0 : R * .2, dy = R * (tel ? .06 : .1);
      return { la: limita(g[0] + dy / s / RAD, -70, 70), lo: g[1] + dx / s / RAD / Math.cos(g[0] * RAD), P: p };
    }
    function vai(id, giri) {
      scorri = true;
      carica(); if (scelta === id && !viag && !libero) return;
      var parte1 = viag ? barca.v : null, nodi = strada(viag ? viag.vicino() : qui, id).map(function (k) { return G3[k]; });
      if (parte1) nodi = [parte1].concat(nodi.length > 2 ? nodi.slice(1) : nodi.slice(-1));
      var l = curva(nodi), lun = 0, som = [0]; for (var i = 1; i < l.length; i++) { lun += ang(l[i - 1], l[i]); som.push(lun); }
      scelta = id; libero = false; vel = [0, 0]; fatta = null; sopra = null;
      segna(id); var m = mira(id);
      if (!moto() || lun === 0) { arriva(l, id, m); return; }
      var lungo = lun > 1, dur = limita(1500 + lun * 5200, 1700, lungo ? 7200 : 3800); if (giri) dur = Math.max(dur, 3600);
      var Pm = Math.max(cam.P, m.P, lungo ? 3.4 : 1.13 + lun * 1.2, giri ? 2.7 : 0);
      viag = { id: id, l: l, som: som, lun: lun, dur: dur, t0: 0, k: 0, i: 0, da: { la: cam.la, lo: cam.lo, P: cam.P }, m: m, Pm: Pm, giri: giri || 0,
        vicino: function () { var b = 'p', d = 9; Object.keys(G3).forEach(function (k) { var x = ang(G3[k], barca.v); if (x < d) { d = x; b = k; } }); return b; } };
      pannello('rotta', id); sporco = true;
    }
    var scorri = false;
    function arriva(l, id, m) { fatta = l; viag = null; qui = id; barca.v = l[l.length - 1]; barca.incl = 0; var a = l[Math.max(0, l.length - 8)]; if (l.length > 1) { base(); barca.verso = dot(barca.v, [-a[1], a[0], 0]) < 0 ? -1 : 1; } cam.la = m.la; cam.lo = m.lo; cam.P = m.P; sporco = true; pannello('isola', id); if (scorri && innerWidth <= 1180) { var r = pan.getBoundingClientRect(), g = box.getBoundingClientRect(), fondo = innerHeight - (stretto.matches ? 80 : 14); if (r.bottom > fondo && g.bottom > 160 && g.top < innerHeight * .6) scrollBy({ top: Math.min(r.bottom - fondo, Math.max(0, g.top + cy - R * .52 - (stretto.matches ? 68 : 84))), behavior: moto() ? 'smooth' : 'auto' }); } }
    function naviga(t) {
      var v = viag; if (!v.t0) v.t0 = t; var k = v.k = limita((t - v.t0) / v.dur, 0, 1);
      var kb = limita((k - .1) / .84, 0, 1), e = kb < .5 ? 2 * kb * kb : 1 - Math.pow(-2 * kb + 2, 2) / 2, s = e * v.lun, i = v.i; while (i < v.som.length - 1 && v.som[i + 1] < s) i++; v.i = i;
      var j = Math.min(i + 1, v.l.length - 1), tr = v.som[j] - v.som[i], b = slerp(v.l[i], v.l[j], tr ? limita((s - v.som[i]) / tr, 0, 1) : 1); barca.v = b;
      /* la camera segue la barca: parte da dove si era, finisce sull'isola */
      if (!libero) {
        var c = ll(b), w0 = 1 - liscio(k / .3), w1 = liscio((k - .55) / .45), la = c[0], lo = c[1], ml = giro180(v.m.lo - c[1]), dl = giro180(v.da.lo - c[1]);
        la = c[0] * (1 - w0 - w1) + v.da.la * w0 + v.m.la * w1; lo = c[1] + dl * w0 + ml * w1;
        if (v.giri) lo += 360 * v.giri * (1 - liscio(k / .82)) ;
        cam.la = limita(la, -70, 70); cam.lo = lo;
        var su = liscio(k / .34), giu = liscio((k - .58) / .42), L = Math.log, q = L(v.da.P - 1) + (L(v.Pm - 1) - L(v.da.P - 1)) * su; q += (L(v.m.P - 1) - q) * giu; cam.P = 1 + Math.exp(q);
      }
      base(); var p0 = pr(v.l[Math.max(0, i - 2)]), p1 = pr(v.l[Math.min(v.l.length - 1, i + 3)]), dx = p1[0] - p0[0], dy = p1[1] - p0[1];
      if (Math.abs(dx) > 1.5 && p0[2] > zo) barca.verso = dx < 0 ? -1 : 1; barca.incl += (limita(Math.atan2(dy, Math.abs(dx) + 1) * 13, -9, 9) * barca.verso - barca.incl) * .12;
      if (k >= 1) { var cc = libero ? { la: cam.la, lo: cam.lo, P: cam.P } : v.m; arriva(v.l, v.id, cc); }
    }
    /* da fermo: quota giusta per quello che si guarda e un'oscillazione lenta */
    var fermoDa = 0, onda0 = 0;
    function riposo(t, dt) {
      if (drag) return true;
      if (Math.abs(vel[0]) + Math.abs(vel[1]) > .002) { cam.lo += vel[0] * dt; cam.la = limita(cam.la + vel[1] * dt, -70, 70); var f = Math.pow(.9965, dt); vel[0] *= f; vel[1] *= f; fermoDa = t; }
      if (scelta && !libero) return false;
      if (libero) { var c = v3(cam.la, cam.lo), med = ang(c, v3(38.5, 9)) / RAD, can = ang(c, v3(28.6, -15)) / RAD, Pt = med < 15 ? 1.22 : med < 32 || can < 16 ? 1.4 : 2.3, a = Math.log(cam.P - 1), d = Math.log(Pt - 1) - a; if (Math.abs(d) > .004) cam.P = 1 + Math.exp(a + d * Math.min(1, dt * .0022)); }
      if (libero && t - fermoDa > 900) cam.lo += dt * .0016 * liscio((t - fermoDa - 900) / 1500) * (cam.P > 1.8 ? 2.2 : 0);
      if (!libero) { if (!onda0) onda0 = t; cam.lo = CASA.lo + Math.sin((t - onda0) / 5200) * 3.2 * liscio((t - onda0) / 4000); cam.la = CASA.la + Math.sin((t - onda0) / 7400) * 1; }
      return true;
    }
    /* se il telefono non tiene il passo, mentre il globo si muove si tolgono i due aloni della costa */
    var leggero = false, media = 16, aloni = 1;
    function passo(t) {
      if (!vista || doc.hidden) { gira.on = false; tUlt = 0; return; }
      var dt = tUlt ? Math.min(60, t - tUlt) : 16, m = moto(), corre = viag || drag || Math.abs(vel[0]) > .004;
      if (corre && tUlt) media += (dt - media) * .1; leggero = !!corre && (leggero || media > 24); var al = leggero ? 0 : 1; if (aloni !== al) { aloni = Math.abs(al - aloni) < .05 ? al : aloni + (al - aloni) * Math.min(1, dt / 160); sporco = true; }
      if (viag) { if (m) naviga(t); else arriva(viag.l, viag.id, viag.m); tUlt = t; disegna(t); }
      else {
        var lento = !drag && Math.abs(vel[0]) + Math.abs(vel[1]) < .004 && !sporco;
        if (!lento || t - tUlt > Math.max(31, costo * 5)) { var muove = m ? riposo(t, dt) : false; if (muove || sporco || m) { sporco = false; disegna(t); } tUlt = t; }
      }
      requestAnimationFrame(passo);
    }
    function gira() { if (!gira.on) { gira.on = true; requestAnimationFrame(passo); } }

    /* ---- pannello ed elenco ---- */
    function pannello(modo, id) {
      $$('.fk-is', pan).forEach(function (s) { s.classList.toggle('is-on', modo === 'isola' && s.dataset.scheda === id); });
      $('.fk-pannello-vuoto', pan).hidden = true; var r = $('.fk-pannello-rotta', pan); r.hidden = modo !== 'rotta';
      if (modo === 'rotta') { $('h3', r).textContent = 'In rotta per ' + D.voci[id][0]; $('p', r).textContent = $('#s-' + id + ' .fk-is-luogo').textContent + ', a ' + $('#s-' + id + ' .fk-is-km b').textContent + ' da Borello.'; }
      $('[data-giro-n]', pan).textContent = (viaggio.indexOf(id) + 1) + ' di ' + viaggio.length;
    }
    function segna(id) { $$('#elenco a').forEach(function (a) { var s = a.dataset.isola === id; if (s) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); if (s) { var u = a.closest('ul'); if (u.scrollWidth > u.clientWidth + 4) u.scrollTo({ left: a.offsetLeft - u.clientWidth / 2 + a.offsetWidth / 2, behavior: moto() ? 'smooth' : 'auto' }); } }); }
    function inVista() { var r = box.getBoundingClientRect(), ht = parseFloat(getComputedStyle(html).getPropertyValue('--ht')) || 72; if (r.top < ht - 60 || r.top > innerHeight - r.height * .75) scrollTo({ top: r.top + scrollY - ht - 2, behavior: moto() ? 'smooth' : 'auto' }); }
    $('#elenco').addEventListener('click', function (e) { var a = e.target.closest('a'); if (!a) return; e.preventDefault(); inVista(); vai(a.dataset.isola); });
    $$('[data-giro]', pan).forEach(function (b) { b.addEventListener('click', function () { var i = scelta ? viaggio.indexOf(scelta) : (+b.dataset.giro > 0 ? -1 : 0); vai(viaggio[(i + (+b.dataset.giro) + viaggio.length) % viaggio.length]); }); });
    $('#salta').addEventListener('click', function () { if (viag) { arriva(viag.l, viag.id, viag.m); var b = $('.fk-is.is-on .fk-add', pan); if (b) b.focus({ preventScroll: true }); } });
    $('#scegli').addEventListener('click', function () { var alt = viaggio.filter(function (x) { return x !== scelta; }); inVista(); vai(alt[Math.floor(Math.random() * alt.length)], 1); });

    /* ---- dita e mouse ---- */
    function tocco(e) { var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, b = null, m = 1e9; posti.forEach(function (o) { var d = Math.hypot(o.x - x, o.y - y); if (d < Math.max(o.r + 5, 22) && d < m) { m = d; b = o.id; } }); return b; }
    cv.addEventListener('pointerdown', function (e) { if (e.button) return; var r = cv.getBoundingClientRect(); if (Math.hypot(e.clientX - r.left - cx, e.clientY - r.top - cy) > R + anello) return; drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), mosso: false, id: tocco(e) }; vel = [0, 0]; try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      if (!drag) { if (e.pointerType === 'mouse') { var s = tocco(e); if (s !== sopra) { sopra = s; sporco = true; } cv.style.cursor = s ? 'pointer' : 'grab'; } return; }
      if (!drag.mosso) { if (Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return; if (e.pointerType === 'touch' && Math.abs(e.clientY - drag.y0) > Math.abs(e.clientX - drag.x0)) { drag = null; return; } /* sta scorrendo la pagina */ drag.mosso = true; libero = true; cv.style.cursor = 'grabbing'; }
      var t = performance.now(), dt = Math.max(1, t - drag.t), g = 1 / (S * RAD) * (cam.P > 1.6 ? 1.25 : 1), dx = -(e.clientX - drag.x) * g / Math.max(.4, Math.cos(cam.la * RAD)), dy = (e.clientY - drag.y) * g;
      if (Math.abs(e.clientX - drag.x0) > R * .35 && cam.P < 1.9 && moto()) cam.P += (1.9 - cam.P) * .06;
      cam.lo += dx; cam.la = limita(cam.la + dy, -70, 70); vel[0] = vel[0] * .6 + dx / dt * .4; vel[1] = vel[1] * .6 + dy / dt * .4; drag.x = e.clientX; drag.y = e.clientY; drag.t = t; sporco = true; gira();
    });
    function lascia(e) { if (!drag) return; var d = drag; drag = null; cv.style.cursor = 'grab'; fermoDa = performance.now(); if (!d.mosso) { vel = [0, 0]; if (e.type === 'pointerup' && d.id) vai(d.id); } else { if (performance.now() - d.t > 90 || !moto()) vel = [0, 0]; vel[0] = limita(vel[0], -.14, .14); vel[1] = limita(vel[1], -.08, .08); } sporco = true; }
    cv.addEventListener('pointerup', lascia); cv.addEventListener('pointercancel', lascia);
    cv.addEventListener('pointerleave', function () { if (sopra) { sopra = null; sporco = true; } });

    /* ---- caricamento quando la sezione si avvicina ---- */
    var chiesto = false;
    function carica() {
      if (chiesto) return; chiesto = true;
      fetch(box.dataset.coste).then(function (r) { if (!r.ok) throw new Error('coste ' + r.status); return r.json(); }).then(function (j) { dati = { terra: apri(j.terra), fondali: j.fondali.map(apri) }; sporco = true; }).catch(function (e) { console.error(e); });
      viaggio.forEach(function (id) { var im = new Image(); im.onload = function () { var t = doc.createElement('canvas'); t.width = t.height = 150; var x = t.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, 150, 150); foto[id] = [im, t]; sporco = true; }; im.src = 'img/isole/' + id + '-320.webp'; });
      var sv = $('.fk-barca-svg').cloneNode(true); sv.setAttribute('xmlns', NS); sv.setAttribute('width', 288); sv.setAttribute('height', 256); var b = new Image(); b.onload = function () { nave = b; sporco = true; }; b.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sv.outerHTML);
    }
    misura(); base(); barca.v = G3.p;
    var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { if (box.clientWidth !== W) { misura(); if (scelta && !viag && !libero) { var m = mira(scelta); cam.la = m.la; cam.lo = m.lo; } } }, 120); });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { prepara(); sporco = true; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { if (en[0].isIntersecting) carica(); }, { rootMargin: '700px 0px' }).observe(box);
      new IntersectionObserver(function (en) { vista = en[0].isIntersecting; if (vista) { sporco = true; gira(); } }).observe(box);
    } else { vista = true; carica(); gira(); }
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden && vista) gira(); });
    /* per le prove: dove sono pizze e barca sullo schermo */
    box.fkStato = function () { var q = barca.v && pr(barca.v); return { posti: posti.map(function (o) { return { id: o.id, x: o.x, y: o.y, r: o.r, ax: o.ax, ay: o.ay, nome: nomi[o.id] || 0 }; }), barca: q && [q[0], q[1], q[2] > zo], viaggio: !!viag, scelta: scelta, cam: [cam.la, cam.lo, cam.P], R: R, centro: [cx, cy], coste: !!dati }; };
    box.fkTerra = function (la, lo, p, q) { var c = cam; cam = { la: la, lo: lo, P: p }; base(); var v = pr(v3(q[0], q[1])), t = traccia(new Path2D(), dati.terra); cam = c; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); var o = v[2] < zo + .05 ? null : ctx.isPointInPath(t, v[0], v[1], 'evenodd'); ctx.restore(); return o; };
    /* chi arriva con #s-capri nell'indirizzo trova la scheda aperta */
    var hs = location.hash.slice(3); if (location.hash.indexOf('#s-') === 0 && P3[hs]) { vai(hs); scorri = false; if (viag) arriva(viag.l, viag.id, viag.m); setTimeout(function () { $('#isole').scrollIntoView(); }, 60); }
  });

  /* ---------------- il menu ---------------- */
  parte(function () {
    var or = $('#orario'), apri = $('#apri-menu'), inp = $('#cerca'), esito = $('#esito'); if (!or) return;
    var cat = $$('.fk-cat', or), link = $$('#indice a');
    function stato(on) { or.classList.toggle('is-aperto', on); apri.setAttribute('aria-expanded', on ? 'true' : 'false'); $('span', apri).textContent = on ? 'Chiudi il menu' : 'Mostra tutte le 62 voci'; }
    stato(false);
    apri.addEventListener('click', function () {
      var on = !or.classList.contains('is-aperto'); stato(on);
      if (!on) $('#menu').scrollIntoView({ behavior: moto() ? 'smooth' : 'auto' });
    });
    link.forEach(function (a) { a.addEventListener('click', function () { pulisci(); if (a.dataset.cat !== 'classiche') stato(true); }); });
    var h = location.hash.slice(1); if (cat.some(function (c) { return c.id === h && h !== 'classiche'; })) { stato(true); setTimeout(function () { doc.getElementById(h).scrollIntoView(); }, 60); }
    /* categoria corrente */
    function segna(id) { link.forEach(function (a) { var s = a.dataset.cat === id; if (s === a.classList.contains('is-qui')) return; a.classList.toggle('is-qui', s); if (s) { a.setAttribute('aria-current', 'true'); var u = a.closest('ul'); u.scrollTo({ left: a.offsetLeft - 24, behavior: moto() ? 'smooth' : 'auto' }); } else a.removeAttribute('aria-current'); }); }
    segna('classiche');
    if ('IntersectionObserver' in window) { var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) segna(x.target.id); }); }, { rootMargin: '-30% 0px -65% 0px' }); cat.forEach(function (c) { io.observe(c); }); }
    /* ricerca su nomi e ingredienti */
    var norma = function (s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var voci = $$('.fk-voce', or).map(function (v) { return { el: v, t: norma($('th', v).textContent + ' ' + $('.fk-v-ing', v).textContent) }; }), prima = null, t;
    function filtra() {
      var q = norma(inp.value.trim()), n = 0;
      if (q && prima === null) prima = or.classList.contains('is-aperto');
      voci.forEach(function (v) { var ok = !q || q.split(/[\s,]+/).every(function (w) { return v.t.indexOf(w) > -1; }); v.el.classList.toggle('is-fuori', !ok); if (ok) n++; });
      cat.forEach(function (c) { c.classList.toggle('is-vuota', !!q && !$('.fk-voce:not(.is-fuori)', c)); });
      if (q) stato(true); else if (prima !== null) { stato(prima); prima = null; }
      $('.fk-menu-apri').hidden = !!q;
      esito.textContent = !q ? '' : n ? (n === 1 ? 'Una voce' : n + ' voci') + ' con «' + inp.value.trim() + '»' : 'Nessuna voce con «' + inp.value.trim() + '». Prova un altro ingrediente.';
    }
    function pulisci() { if (inp.value) { inp.value = ''; filtra(); } }
    inp.addEventListener('input', function () { clearTimeout(t); t = setTimeout(filtra, 110); });
  });

  /* ---------------- avviso breve ---------------- */
  var avT;
  function avvisa(m) { var a = $('#avviso'); if (!a) return; a.textContent = m; a.classList.add('is-su'); clearTimeout(avT); avT = setTimeout(function () { a.classList.remove('is-su'); }, 2400); }

  /* ---------------- il biglietto (stessa memoria del sito di prima: fp-conto) ---------------- */
  parte(function () {
    var righe = $('#tk-righe'), vuoto = $('#tk-vuoto'), tot = $('#tk-tot'), stato = [], EX = {};
    try { stato = JSON.parse(localStorage.getItem('fp-conto') || '[]'); } catch (e) { stato = []; }
    if (!Array.isArray(stato)) stato = [];
    stato = stato.filter(function (r) { return r && D.voci && D.voci[r.id] && r.q > 0; });
    (D.extra || []).forEach(function (x) { EX[x[0]] = x; });
    function salva() { try { localStorage.setItem('fp-conto', JSON.stringify(stato)); } catch (e) {} }
    function modo() { var m = $('input[name="modo"]:checked'); return m ? m.value : 'ritiro'; }
    function prezzo(r) { return (D.voci[r.id][1] + (EX[r.x] ? EX[r.x][2] : 0)) * r.q; }
    function totale() { var s = stato.reduce(function (a, r) { return a + prezzo(r); }, 0); if (s > 0 && modo() === 'consegna') s += D.consegna; return s; }
    function pezzi() { return stato.reduce(function (a, r) { return a + r.q; }, 0); }
    function disegna(nuova) {
      var n = pezzi();
      $$('[data-conta]').forEach(function (b) { b.textContent = n; });
      $$('[data-se-pieno]').forEach(function (b) { b.hidden = !n; });
      if (!righe) return;
      vuoto.hidden = stato.length > 0; righe.textContent = '';
      stato.forEach(function (r, i) {
        var v = D.voci[r.id], li = doc.createElement('li'); if (nuova === i) li.className = 'is-nuova';
        li.innerHTML = '<div class="fk-q"><button type="button" data-m="-1">−</button><span>' + r.q + '</span><button type="button" data-m="1">+</button></div><span class="fk-r-nome"></span><select>' +
          (D.extra || []).map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === r.x ? ' selected' : '') + '>' + x[1] + (x[2] ? ' +' + x[2].toFixed(2).replace('.', ',') : '') + '</option>'; }).join('') + '</select><span class="fk-r-pr">' + euro(prezzo(r)) + '</span>';
        $('.fk-r-nome', li).textContent = v[0];
        $('[data-m="-1"]', li).setAttribute('aria-label', 'Togli una ' + v[0]); $('[data-m="1"]', li).setAttribute('aria-label', 'Aggiungi una ' + v[0]);
        $('select', li).setAttribute('aria-label', 'Aggiunta per ' + v[0]);
        li.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b) return;
          r.q += +b.dataset.m; var via = r.q < 1; if (via) stato.splice(i, 1); salva(); disegna();
          var f = via ? $('#svuota') : $('[data-m="' + b.dataset.m + '"]', righe.children[i]); if (f) f.focus({ preventScroll: true });
        });
        $('select', li).addEventListener('change', function (e) {
          var x = e.target.value, dup = stato.findIndex(function (o, k) { return k !== i && o.id === r.id && o.x === x; });
          if (dup > -1) { stato[dup].q += r.q; stato.splice(i, 1); } else r.x = x;
          salva(); disegna();
        });
        righe.appendChild(li);
      });
      $('#svuota').hidden = !stato.length;
      tot.textContent = euro(totale());
      var a = $('[data-arrivo]'); if (a) a.textContent = modo() === 'consegna' ? 'Casa tua' : 'Ritiro al banco';
    }
    function aggiungi(id, b) {
      if (!D.voci[id]) return;
      var k = stato.findIndex(function (o) { return o.id === id && !o.x; });
      if (k > -1) stato[k].q++; else { stato.push({ id: id, q: 1, x: '' }); k = stato.length - 1; }
      salva(); disegna(k);
      var n = pezzi(); avvisa(D.voci[id][0] + ' nel biglietto, ' + n + (n === 1 ? ' pezzo' : ' pezzi'));
      if (b) { b.classList.add('is-ok'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('is-ok'); }, 1100); }
    }
    doc.addEventListener('click', function (e) { var b = e.target.closest('[data-add]'); if (b) aggiungi(b.dataset.add, b); });
    $$('input[name="modo"]').forEach(function (r) { r.addEventListener('change', function () { disegna(); }); });
    var sv = $('#svuota'); if (sv) sv.addEventListener('click', function () { stato = []; salva(); disegna(); avvisa('Biglietto svuotato'); });
    var cp = $('#copia');
    if (cp) cp.addEventListener('click', function () {
      if (!stato.length) { avvisa('Il biglietto è vuoto: tocca il più nel menu'); return; }
      var txt = 'Ordine per Frank Pizza\n' + stato.map(function (r) { return r.q + ' × ' + D.voci[r.id][0] + (r.x && EX[r.x] ? ' (' + EX[r.x][1].toLowerCase() + ')' : ''); }).join('\n') +
        '\n' + (modo() === 'consegna' ? 'Consegna a domicilio' : 'Ritiro in Via Borello 312') + '\nTotale indicativo: ' + euro(totale());
      var no = function () { avvisa('Copia non riuscita: tieni la lista a schermo mentre chiami'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () {
        avvisa('Lista copiata'); var tk = $('#tk'); tk.classList.add('is-staccato'); setTimeout(function () { tk.classList.remove('is-staccato'); }, 1500);
      }, no); else no();
    });
    disegna();
  });

  /* ---------------- mappa di Google solo se richiesta ---------------- */
  parte(function () {
    var b = $('#mappa-b'), m = $('#mappa'); if (!b) return;
    b.addEventListener('click', function () {
      var f = doc.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + encodeURIComponent('Frank Pizza, Via Borello 312, 47522 Cesena FC') + '&output=embed';
      f.title = 'Mappa di Frank Pizza in Via Borello 312'; f.referrerPolicy = 'no-referrer-when-downgrade';
      m.appendChild(f); b.remove(); f.focus();
    });
  });

  /* ---------------- menu del sito ---------------- */
  parte(function () {
    var n = $('#navigazione'); if (!n) return;
    function chiudi() { if (!n.open) return; if (!moto()) { n.close(); return; } n.classList.add('is-via'); setTimeout(function () { n.classList.remove('is-via'); n.close(); }, 200); }
    $$('[data-apri="navigazione"]').forEach(function (b) { b.addEventListener('click', function () { n.showModal(); }); });
    n.addEventListener('cancel', function (e) { e.preventDefault(); chiudi(); });
    n.addEventListener('click', function (e) { if (e.target === n || e.target.closest('[data-chiudi]')) chiudi(); else if (e.target.closest('a[href*="#"]')) n.close(); });
  });

  /* ---------------- ferma le animazioni ---------------- */
  parte(function () {
    var b = $('#ferma'); if (!b) return;
    function scrivi() { var on = html.classList.contains('fk-calma'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.textContent = on ? 'Riattiva le animazioni' : 'Ferma le animazioni'; }
    scrivi();
    b.addEventListener('click', function () { var on = html.classList.toggle('fk-calma'); try { localStorage.setItem('fp-calm', on ? '1' : '0'); } catch (e) {} scrivi(); });
  });
})();
