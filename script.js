/* Mis patitas Mimí · «La Puntada» */
// Único lugar donde vive el número de WhatsApp (formato internacional sin +). Vacío = se oculta todo lo de WhatsApp.
const WHATSAPP_NUMBER = "527772099367";

(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const root = document.documentElement;
  const body = document.body;
  const safe = (fn) => { try { fn(); } catch (e) { /* una mejora no debe romper la página */ } };

  /* ---------- WhatsApp ---------- */
  const waOK = /^\d{10,15}$/.test(WHATSAPP_NUMBER);
  const waUrl = (t) => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t)}`;
  function initWA() {
    root.classList.toggle('sin-wa', !waOK);
    $$('[data-wa]').forEach((a) => {
      if (!waOK) { a.hidden = true; return; }
      a.href = waUrl(a.dataset.wa || 'Hola, quiero surtir mi tienda');
      a.target = '_blank';
      a.rel = 'noopener';
    });
    const f = $('#f-enviar');
    if (f && !waOK) f.hidden = true;
  }

  /* ---------- Cargador ---------- */
  function cargador() {
    const c = $('#cargador');
    if (!c) { body.classList.add('listo'); return; }
    const num = $('#cg-num');
    const dur = reduce ? 300 : 1700;
    let hecho = false;
    const abrir = () => {
      if (hecho) return; hecho = true;
      body.classList.add('listo');
      c.classList.add('abre');
      setTimeout(() => c.remove(), reduce ? 300 : 450);
    };
    const t0 = performance.now();
    (function tick(now) {
      const p = clamp((now - t0) / dur);
      if (num) num.textContent = Math.round(p * 100) + '%';
      if (p < 1) requestAnimationFrame(tick); else abrir();
    })(t0);
    setTimeout(abrir, 1900); // tope duro
    setTimeout(() => { if (c.isConnected) c.remove(); body.classList.add('listo'); }, 2200);
  }

  /* ---------- Modos fijados (pinned) ---------- */
  const mqPin = matchMedia('(min-width: 1024px) and (hover: hover) and (pointer: fine)');
  const catSec = $('#productos');
  const corSec = $('#corazon');
  const maskOK = !!(window.CSS && (CSS.supports('mask-size', '10%') || CSS.supports('-webkit-mask-size', '10%')));
  function setPin() {
    const on = mqPin.matches && !reduce;
    [catSec, corSec].forEach((s) => s && s.classList.toggle('pinned', on));
    if (corSec) corSec.classList.toggle('sin-mask', !maskOK);
    if (!on) {
      const p = $('#pista'); if (p) p.style.transform = '';
      $$('.tarjeta').forEach((t) => { t.style.transform = ''; const i = $('img', t); if (i) i.style.transform = ''; });
      const cf = $('#cor-foto'); if (cf) { cf.style.removeProperty('--ms'); cf.style.removeProperty('--r'); }
      $$('.frase').forEach((f) => { f.style.opacity = ''; f.style.transform = ''; });
    }
  }

  /* ---------- Cursor de huellitas ---------- */
  function cursor() {
    if (!fine || reduce) return;
    const pool = [];
    for (let i = 0; i < 14; i++) {
      const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      s.setAttribute('class', 'huella-cur');
      s.setAttribute('aria-hidden', 'true');
      s.innerHTML = '<use href="#i-paw"/>';
      body.appendChild(s); pool.push(s);
    }
    let idx = 0, lx = 0, ly = 0, last = 0;
    addEventListener('pointermove', (e) => {
      const now = performance.now();
      if (now - last < 90) return;
      const dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy < 400) return;
      const ang = Math.atan2(dy, dx) * 180 / Math.PI + 90;
      lx = e.clientX; ly = e.clientY; last = now;
      const el = pool[idx++ % pool.length];
      el.getAnimations().forEach((a) => a.cancel());
      el.animate([
        { opacity: .85, transform: `translate(${lx - 11}px,${ly - 11}px) rotate(${ang}deg) scale(.6)` },
        { opacity: 0, transform: `translate(${lx - 11}px,${ly - 11}px) rotate(${ang}deg) scale(1)` }
      ], { duration: 900, easing: 'ease-out', fill: 'forwards' });
    }, { passive: true });
  }

  /* ---------- Botones magnéticos + estallido de corazones ---------- */
  function botones() {
    if (fine && !reduce) {
      $$('.btn').forEach((b) => {
        b.addEventListener('pointermove', (e) => {
          const r = b.getBoundingClientRect();
          const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
          b.style.setProperty('--tx', clamp(x * .18, -8, 8) + 'px');
          b.style.setProperty('--ty', clamp(y * .25, -8, 8) + 'px');
        });
        b.addEventListener('pointerleave', () => { b.style.setProperty('--tx', '0px'); b.style.setProperty('--ty', '0px'); });
      });
    }
    $$('.btn-rojo,.btn-amarillo').forEach((b) => b.addEventListener('click', (e) => {
      if (reduce || !window.anime) return;
      safe(() => {
        for (let i = 0; i < 8; i++) {
          const h = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
          h.innerHTML = '<use href="#i-heart"/>';
          Object.assign(h.style, { position: 'fixed', left: e.clientX + 'px', top: e.clientY + 'px', width: '16px', height: '16px', color: '#FF5A4A', pointerEvents: 'none', zIndex: 450 });
          body.appendChild(h);
          const a = (Math.PI * 2 * i) / 8;
          window.anime({ targets: h, translateX: Math.cos(a) * 70, translateY: Math.sin(a) * 70 - 20, opacity: [1, 0], scale: [1, .4], duration: 800, easing: 'easeOutCubic', complete: () => h.remove() });
        }
      });
    }));
  }

  /* ---------- Menú móvil ---------- */
  function menu() {
    const b = $('#burger'), m = $('#menu');
    if (!b || !m) return;
    const cerrar = () => { root.classList.remove('abierto'); body.classList.remove('abierto'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Abrir menú'); m.setAttribute('aria-hidden', 'true'); };
    b.addEventListener('click', () => {
      const ab = !body.classList.contains('abierto');
      root.classList.toggle('abierto', ab); body.classList.toggle('abierto', ab);
      b.setAttribute('aria-expanded', String(ab)); b.setAttribute('aria-label', ab ? 'Cerrar menú' : 'Abrir menú'); m.setAttribute('aria-hidden', String(!ab));
    });
    $$('a', m).forEach((a) => a.addEventListener('click', cerrar));
    addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
    matchMedia('(min-width:1024px)').addEventListener('change', cerrar);
  }

  /* ---------- Partículas del hero ---------- */
  const heroSec = $('#inicio');
  let heroVisible = true;
  const particulas = (() => {
    const cv = $('#particulas');
    if (!cv || !cv.getContext) return { step() {} };
    const ctx = cv.getContext('2d');
    const heart = new Path2D('M32 56C8 38 2 22 12 12C20 5 29 9 32 17C35 9 44 5 52 12C62 22 56 38 32 56Z');
    const colores = ['#FF5A4A', '#FFB8B0', '#E3B91D', 'rgba(255,255,255,.6)'];
    let w = 0, h = 0, dpr = 1, mx = -999, my = -999;
    let ps = [];
    const nueva = (inicio) => ({
      x: Math.random() * (w || 400), y: inicio ? Math.random() * (h || 600) : (h || 600) + 20,
      s: 6 + Math.random() * 12, v: 12 + Math.random() * 26, ph: Math.random() * 6.28, am: 10 + Math.random() * 24,
      r: Math.random() * 6.28, vr: (Math.random() - .5) * .8, c: colores[(Math.random() * colores.length) | 0],
      tipo: Math.random() < .55 ? 0 : 1, vx: 0, vy: 0
    });
    function size() {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      w = r.width; h = r.height;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = innerWidth < 700 ? 24 : 46;
      ps = Array.from({ length: n }, () => nueva(true));
    }
    function pata(c) {
      c.beginPath();
      [[32, 42, 14, 12], [13, 29, 6, 8], [25, 16, 6, 8], [39, 16, 6, 8], [51, 29, 6, 8]].forEach(([x, y, a, b]) => { c.moveTo(x + a, y); c.ellipse(x, y, a, b, 0, 0, 6.2832); });
      c.fill();
    }
    function dibuja() {
      ctx.clearRect(0, 0, w, h);
      ps.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(p.s / 64, p.s / 64); ctx.translate(-32, -32);
        ctx.fillStyle = p.c;
        if (p.tipo === 0) ctx.fill(heart); else pata(ctx);
        ctx.restore();
      });
    }
    size();
    addEventListener('resize', size);
    heroSec && heroSec.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    heroSec && heroSec.addEventListener('pointerleave', () => { mx = my = -999; });
    if (reduce) { dibuja(); return { step() {} }; }
    let t = 0;
    return {
      step(dt) {
        t += dt;
        ps.forEach((p, i) => {
          p.y -= p.v * dt;
          p.x += Math.sin(t * .8 + p.ph) * p.am * dt;
          p.r += p.vr * dt;
          const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
          if (d2 < 14400) { const d = Math.sqrt(d2) || 1, f = (120 - d) / 120; p.vx += dx / d * f * 120 * dt * 3; p.vy += dy / d * f * 120 * dt * 3; }
          p.vx *= .92; p.vy *= .92; p.x += p.vx * dt * 6; p.y += p.vy * dt * 6;
          if (p.y < -30) ps[i] = nueva(false);
          if (p.x < -30) p.x = w + 20; if (p.x > w + 30) p.x = -20;
        });
        dibuja();
      }
    };
  })();

  /* ---------- Medalla 3D ---------- */
  const medalla = (() => {
    const m = $('#medalla'), esc = $('#escena'), orbs = $$('.orb');
    if (!m || !esc) return { step() {} };
    let rx = 0, ry = 0, tx = 0, ty = 0, activo = false, t = 0;
    heroSec && heroSec.addEventListener('pointermove', (e) => {
      if (!fine) return;
      const r = esc.getBoundingClientRect();
      const nx = clamp((e.clientX - (r.left + r.width / 2)) / (innerWidth / 2), -1, 1);
      const ny = clamp((e.clientY - (r.top + r.height / 2)) / (innerHeight / 2), -1, 1);
      ty = nx * 9; tx = -ny * 9; activo = true;
    });
    heroSec && heroSec.addEventListener('pointerleave', () => { activo = false; });
    return {
      step(dt) {
        t += dt;
        if (!activo) { ty = Math.sin(t * .6) * 4; tx = Math.cos(t * .45) * 3; }
        rx = lerp(rx, tx, .08); ry = lerp(ry, ty, .08);
        m.style.setProperty('--rx', rx.toFixed(2) + 'deg');
        m.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        const sz = esc.offsetWidth, rX = sz * .62, rY = sz * .5;
        orbs.forEach((o, i) => {
          const a = t * .45 + (i * Math.PI * 2) / orbs.length;
          const x = Math.cos(a) * rX, y = Math.sin(a) * rY, z = Math.sin(a) * 60;
          const fl = Math.sin(t * 1.4 + i) * 5;
          o.style.transform = `translate3d(${x.toFixed(1)}px,${(y + fl).toFixed(1)}px,${z.toFixed(1)}px)`;
        });
      }
    };
  })();

  /* ---------- Marquesina ---------- */
  const marquesina = (() => {
    const sec = $('#marquesina');
    if (!sec || reduce) return { step() {} };
    const filas = $$('.mq-fila', sec).map((f, i) => ({ el: $('.mq-pista', f), dir: i ? 1 : -1, x: 0, f }));
    if (!filas.length) return { step() {} };
    sec.classList.add('mq-js');
    let vel = 0, lastY = scrollY, pausa = false, vis = true;
    $$('.mq-fila', sec).forEach((f) => { f.addEventListener('pointerenter', () => { pausa = true; }); f.addEventListener('pointerleave', () => { pausa = false; }); });
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(sec);
    return {
      step(dt) {
        const dy = scrollY - lastY; lastY = scrollY;
        vel = lerp(vel, dy / Math.max(dt, .001), .08);
        if (!vis) return;
        const sk = clamp(vel * .006, -9, 9);
        filas.forEach((r) => {
          const half = r.el.scrollWidth / 2 || 1;
          const base = half / 40;
          const sp = pausa ? 0 : base + Math.abs(vel) * .5;
          r.x += r.dir * sp * dt;
          if (r.x <= -half) r.x += half; if (r.x >= 0 && r.dir > 0) r.x -= half;
          if (r.dir < 0 && r.x > 0) r.x -= half;
          r.el.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0) skewX(${(-sk).toFixed(2)}deg)`;
        });
      }
    };
  })();

  /* ---------- Reveals con respaldo por geometría ---------- */
  const pend = new Set($$('.rev, .rev-m'));
  const revelar = (el) => { el.classList.add('vis'); pend.delete(el); };
  function revelarGeo() {
    const vh = innerHeight;
    pend.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < vh * .95 && r.bottom > 0) revelar(el); });
  }
  function reveals() {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
      pend.forEach((el) => io.observe(el));
    }
    let tick = false;
    const geo = () => { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; revelarGeo(); }); };
    addEventListener('scroll', geo, { passive: true });
    addEventListener('resize', geo);
    setTimeout(revelarGeo, 2000);
    setTimeout(revelarGeo, 4000);
    revelarGeo();
  }

  /* ---------- Taller: palabras que se iluminan ---------- */
  const manif = $('#manifiesto');
  let palabras = [];
  function prepararManifiesto() {
    if (!manif || reduce) return;
    const txt = manif.textContent.trim().split(/\s+/);
    manif.setAttribute('aria-label', txt.join(' '));
    manif.innerHTML = txt.map((w) => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    palabras = $$('.w', manif);
    palabras.forEach((w) => { w.style.opacity = '.18'; });
  }

  /* ---------- Paneles ---------- */
  function paneles() {
    const cont = $('#paneles'); if (!cont) return;
    const ps = $$('.panel', cont);
    let vis = false, pausaHasta = 0;
    const activar = (i, user) => {
      ps.forEach((p, k) => { const on = k === i; p.classList.toggle('on', on); $('.p-btn', p).setAttribute('aria-expanded', String(on)); });
      if (user) pausaHasta = Date.now() + 9000;
    };
    ps.forEach((p, i) => {
      $('.p-btn', p).addEventListener('click', () => activar(i, true));
      p.addEventListener('mouseenter', () => { if (mqPin.matches && !p.classList.contains('on')) activar(i, true); });
    });
    new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(cont);
    if (!reduce) setInterval(() => {
      if (!vis || Date.now() < pausaHasta || document.hidden) return;
      const cur = ps.findIndex((p) => p.classList.contains('on'));
      activar((cur + 1) % ps.length);
    }, 5000);
  }

  /* ---------- FAQ con altura animada ---------- */
  function faq() {
    $$('.faq-der details').forEach((d) => {
      const s = $('summary', d), r = $('.resp', d);
      s.addEventListener('click', (e) => {
        if (reduce || !d.animate) return;
        e.preventDefault();
        const h0 = d.offsetHeight;
        if (d.open) {
          const a = d.animate({ height: [h0 + 'px', s.offsetHeight + 'px'] }, { duration: 350, easing: 'cubic-bezier(.2,.8,.2,1)' });
          a.onfinish = () => { d.open = false; };
        } else {
          d.open = true;
          const h1 = d.offsetHeight;
          d.animate({ height: [s.offsetHeight + 'px', h1 + 'px'] }, { duration: 400, easing: 'cubic-bezier(.2,.8,.2,1)' });
        }
      });
    });
  }

  /* ---------- Bento: foco de luz y levitación ---------- */
  function bento() {
    if (!fine || reduce) return;
    $$('.mosaico').forEach((m) => {
      m.addEventListener('pointermove', (e) => {
        const r = m.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        m.style.setProperty('--mx', (px * 100) + '%'); m.style.setProperty('--my', (py * 100) + '%');
        m.style.transform = `perspective(900px) rotateX(${((.5 - py) * 10).toFixed(2)}deg) rotateY(${((px - .5) * 10).toFixed(2)}deg) translateZ(6px)`;
      });
      m.addEventListener('pointerleave', () => { m.style.transform = ''; });
    });
  }

  /* ---------- Catálogo: puntos en modo carrusel ---------- */
  function catalogoCarrusel() {
    const vp = $('#cat-vp'), dots = $('#cat-dots');
    if (!vp || !dots) return;
    const cards = $$('.tarjeta', vp);
    cards.forEach((c, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1;
      b.addEventListener('click', () => c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }));
      dots.appendChild(b);
    });
    const ds = $$('button', dots);
    const upd = () => {
      if (catSec && catSec.classList.contains('pinned')) return;
      const c = vp.getBoundingClientRect(); const mid = c.left + c.width / 2;
      let best = 0, bd = 1e9;
      cards.forEach((k, i) => { const r = k.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
      ds.forEach((d, i) => d.classList.toggle('on', i === best));
    };
    vp.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
    upd();
  }

  /* ---------- Formulario ---------- */
  function formulario() {
    const f = $('#form'); if (!f) return;
    const err = (k, msg) => { const e = $(`.err[data-for="${k}"]`, f); if (e) e.textContent = msg || ''; };
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!waOK) return;
      const nombre = f.nombre.value.trim(), negocio = f.negocio.value.trim(), tipo = f.tipo.value, msg = f.mensaje.value.trim();
      const prods = $$('input[name="prod"]:checked', f).map((i) => i.value);
      let ok = true;
      err('f-nombre', ''); err('f-negocio', ''); err('chips', '');
      f.nombre.removeAttribute('aria-invalid'); f.negocio.removeAttribute('aria-invalid');
      if (nombre.length < 2) { err('f-nombre', 'Dinos cómo te llamas.'); f.nombre.setAttribute('aria-invalid', 'true'); ok = false; }
      if (negocio.length < 2) { err('f-negocio', 'Escribe el nombre de tu tienda o marca.'); f.negocio.setAttribute('aria-invalid', 'true'); ok = false; }
      if (!prods.length && !msg) { err('chips', 'Elige al menos un producto o escribe un mensaje.'); ok = false; }
      if (!ok) { const p = $('[aria-invalid="true"]', f); if (p) p.focus(); return; }
      const partes = [`Hola, soy ${nombre} de ${negocio} (${tipo}).`];
      if (prods.length) partes.push(`Quiero surtir: ${prods.join(', ')}.`);
      if (msg) partes.push(msg);
      partes.push('¿Me pueden compartir modelos y condiciones de mayoreo? ¡Gracias!');
      window.open(waUrl(partes.join(' ')), '_blank', 'noopener');
    });
    ['f-nombre', 'f-negocio'].forEach((id) => { const i = document.getElementById(id); i.addEventListener('input', () => { if (i.value.trim().length >= 2) { err(id, ''); i.removeAttribute('aria-invalid'); } }); });
    $$('input[name="prod"]', f).forEach((c) => c.addEventListener('change', () => err('chips', '')));
  }

  /* ---------- WhatsApp flotante: burbuja ---------- */
  function burbujaWA() {
    const b = $('#wa-burbuja'); if (!b || !waOK) return;
    setTimeout(() => { b.classList.add('ver'); setTimeout(() => b.classList.remove('ver'), 5000); }, 6000);
  }

  /* ---------- Bucle de scroll / animación ---------- */
  const cab = $('#cab'), prog = $('#progreso');
  const secs = $$('main section[id]');
  const navLinks = $$('.nav-desk a');
  const catPista = $('#pista'), catVp = $('#cat-vp');
  const cards = $$('.tarjeta');
  const corFoto = $('#cor-foto'), frases = $$('.frase'), corCta = $('#cor-cta');
  const pasos = $$('.paso'), pasosCont = $('#pasos'), numRod = $('#num-rod');
  const sello = $('#sello'), zig = $('#zig');
  let catX = 0, lastT = performance.now(), activoNav = '', pasoAct = -1;
  const fase = (t, a, b, c, d) => clamp((t - a) / (b - a)) * (1 - clamp((t - c) / (d - c)));

  function actualizar(dt) {
    const vh = innerHeight, sy = scrollY;
    cab && cab.classList.toggle('comp', sy > 40);
    if (prog) { const mx = document.documentElement.scrollHeight - vh; prog.style.setProperty('--sp', (mx > 0 ? sy / mx * 100 : 0) + '%'); }

    if (heroSec) {
      const hr = heroSec.getBoundingClientRect();
      heroVisible = hr.bottom > 0 && hr.top < vh;
      if (heroVisible) heroSec.style.setProperty('--p', clamp(-hr.top / (hr.height * .9)).toFixed(3));
    }

    // nav activa
    let cur = '';
    secs.forEach((s) => { if (s.getBoundingClientRect().top <= vh * .4) cur = s.id; });
    if (cur !== activoNav) { activoNav = cur; navLinks.forEach((a) => a.classList.toggle('act', a.getAttribute('href') === '#' + cur)); }

    // taller
    if (palabras.length && manif) {
      const r = manif.getBoundingClientRect();
      const p = clamp((vh * .8 - r.top) / (r.height + vh * .3));
      const n = palabras.length;
      palabras.forEach((w, i) => {
        const v = clamp(p * (n + 6) - i);
        w.style.opacity = (.18 + .82 * v).toFixed(2);
        w.style.color = v > .5 ? 'var(--texto)' : '';
      });
    }
    if (sello) { const r = sello.getBoundingClientRect(); sello.style.setProperty('--rot', ((r.top / vh) * -240).toFixed(1) + 'deg'); }
    if (zig) { const r = zig.getBoundingClientRect(); zig.style.setProperty('--zp', clamp((vh * .85 - r.top) / (r.height + vh * .4)).toFixed(3)); }

    // catálogo
    if (catSec && catSec.classList.contains('pinned') && catPista && catVp) {
      const r = catSec.getBoundingClientRect();
      const total = r.height - vh;
      const pr = clamp(-r.top / total);
      const max = Math.max(0, catPista.scrollWidth - catVp.clientWidth);
      catX = lerp(catX, -pr * max, .1);
      catPista.style.transform = `translate3d(${catX.toFixed(1)}px,0,0)`;
      cards.forEach((c) => {
        const cr = c.getBoundingClientRect();
        const d = (cr.left + cr.width / 2 - vw() / 2) / vw();
        c.style.transform = `perspective(1200px) rotateY(${clamp(-d * 14, -8, 8).toFixed(2)}deg) scale(${(1 - Math.min(Math.abs(d), 1) * .06).toFixed(3)})`;
        const im = $('.t-foto img', c); if (im) im.style.transform = `translateX(${(d * -40).toFixed(1)}px)`;
      });
      catSec.style.setProperty('--cp', pr.toFixed(3));
      const ct = $('#cat-cont'); if (ct) ct.textContent = String(Math.round(pr * 5) + 1).padStart(2, '0') + ' / 06';
    }

    // corazón
    if (corSec && corSec.classList.contains('pinned') && corFoto) {
      const r = corSec.getBoundingClientRect();
      const t = clamp(-r.top / (r.height - vh));
      const e = t < .9 ? t / .9 : 1;
      const ease = e * e * (3 - 2 * e);
      if (maskOK) {
        const start = Math.max(220, Math.min(innerWidth, vh) * .5), end = Math.max(innerWidth, vh) * 3.3;
        corFoto.style.setProperty('--ms', (start * Math.pow(end / start, ease)).toFixed(0) + 'px');
      } else {
        const diag = Math.hypot(innerWidth, vh) / 2;
        const rad = lerp(110, diag, ease);
        corFoto.style.setProperty('--r', rad.toFixed(0) + 'px');
      }
      const tr = [[.03, .12, .3, .38], [.34, .44, .58, .66], [.62, .72, .86, .92]];
      frases.forEach((f, i) => {
        const [a, b, c, d] = tr[i];
        const o = fase(t, a, b, c, d);
        f.style.opacity = o.toFixed(2);
        f.style.transform = `translateY(${((1 - o) * 30 * (t < b ? 1 : -1)).toFixed(1)}px)`;
      });
      corCta && corCta.classList.toggle('ver', t > .92);
    }

    // proceso
    if (pasosCont && pasos.length) {
      const pr = pasosCont.getBoundingClientRect();
      pasosCont.style.setProperty('--pr', clamp((vh * .5 - pr.top) / pr.height).toFixed(3));
      let a = -1;
      pasos.forEach((p, i) => { const r = p.getBoundingClientRect(); if (r.top <= vh * .55) a = i; });
      if (a === -1 && pr.top < vh) a = 0;
      if (a !== pasoAct) {
        pasoAct = a;
        pasos.forEach((p, i) => p.classList.toggle('act', i === a));
        if (numRod && a >= 0) numRod.style.setProperty('--i', a);
      }
    }
  }
  const vw = () => innerWidth;

  function bucle(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    safe(() => actualizar(dt));
    if (!document.hidden) {
      if (heroVisible) { safe(() => particulas.step(dt)); safe(() => medalla.step(dt)); }
      safe(() => marquesina.step(dt));
    }
    requestAnimationFrame(bucle);
  }

  /* ---------- Subir ---------- */
  function subir() { const b = $('#subir'); b && b.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })); }

  /* ---------- Inicio ---------- */
  initWA();
  cargador();
  safe(setPin);
  mqPin.addEventListener('change', setPin);
  safe(prepararManifiesto);
  safe(reveals);
  safe(cursor);
  safe(botones);
  safe(menu);
  safe(paneles);
  safe(faq);
  safe(bento);
  safe(catalogoCarrusel);
  safe(formulario);
  safe(burbujaWA);
  safe(subir);
  addEventListener('resize', () => { revelarGeo(); });
  requestAnimationFrame(bucle);
})();
