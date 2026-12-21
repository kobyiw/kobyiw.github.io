try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
if (!location.hash) { window.scrollTo(0, 0); window.addEventListener('load', () => window.scrollTo(0, 0)); }
(() => {
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const motionOK = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ─────────────── footer year ───────────────
  const y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ─────────────── scroll progress bar ───────────────
  const progBar = document.createElement('div');
  progBar.className = 'scroll-prog';
  document.body.appendChild(progBar);
  const updateProg = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    progBar.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
  };
  window.addEventListener('scroll', updateProg, { passive: true });
  updateProg();

  // ─────────────── nav scroll state ───────────────
  const nav = document.getElementById('nav');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ─────────────── mobile menu ───────────────
  const menuBtn = document.getElementById('navMenu');
  const navLinks = document.querySelector('.nav__links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('is-open');
    });
    navLinks.addEventListener('click', e => {
      if (e.target.tagName === 'A') navLinks.classList.remove('is-open');
    });
  }

  // ─────────────── cursor glow ───────────────
  const glow = document.getElementById('glow');
  if (glow && finePointer && motionOK) {
    let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, on = false;
    window.addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!on) { document.body.classList.add('has-glow'); on = true; }
    }, { passive: true });
    (function tick() {
      gx += (tx - gx) * 0.09;
      gy += (ty - gy) * 0.09;
      glow.style.transform = `translate(${gx}px, ${gy}px)`;
      requestAnimationFrame(tick);
    })();
  }

  // ─────────────── magnetic buttons ───────────────
  if (finePointer && motionOK) {
    document.querySelectorAll('.btn, .nav__cta').forEach(btn => {
      btn.addEventListener('pointermove', e => {
        const r = btn.getBoundingClientRect();
        const mx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const my = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate(${mx}px, ${my}px)`;
      });
      btn.addEventListener('pointerleave', () => { btn.style.transform = ''; });
    });
  }

  // ─────────────── parallax portrait ───────────────
  const portrait = document.querySelector('.portrait-frame');
  const heroSection = document.querySelector('.hero');
  if (portrait && heroSection && motionOK) {
    const updatePortrait = () => {
      const r = heroSection.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const t = Math.max(-1, Math.min(1, -r.top / innerHeight));
      portrait.style.setProperty('--drift', `${t * -16}px`);
    };
    window.addEventListener('scroll', updatePortrait, { passive: true });
    updatePortrait();
  }

  // ─────────────── hero stat counters ───────────────
  function animateCounter(el, finalText) {
    const match = finalText.match(/^([^\d]*)([\d,]+)(.*)$/);
    if (!match) { el.textContent = finalText; return; }
    const num = parseInt(match[2].replace(/,/g, ''), 10);
    if (isNaN(num) || num === 0) { el.textContent = finalText; return; }
    const start = performance.now();
    (function tick(now) {
      const t = Math.min(1, (now - start) / 1300);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = match[1] + Math.floor(num * eased).toLocaleString() + match[3];
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = finalText;
    })(start);
  }
  document.querySelectorAll('.hero__stats dt').forEach(el => {
    const final = el.textContent.trim();
    if (/^[\$]?[\d,]+\+?$/.test(final) && motionOK) {
      el.textContent = final.replace(/[\d,]+/, '0');
      setTimeout(() => animateCounter(el, final), 500);
    }
  });

  // ─────────────── staggered reveal ───────────────
  const revealSelectors = [
    '.about__lede', '.about__index',
    '.project__head', '.deck',
    '.role', '.edu__card', '.skills__col',
    '.contact__card', '.section__head'
  ];
  const revealEls = [];
  revealSelectors.forEach(sel => document.querySelectorAll(sel).forEach(el => revealEls.push(el)));
  const parentCounts = new Map();
  revealEls.forEach(el => {
    const p = el.parentElement;
    const idx = parentCounts.get(p) || 0;
    parentCounts.set(p, idx + 1);
    el.style.opacity = '0';
    el.style.transform = 'translateY(26px)';
    el.style.transition = 'opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1)';
    el.style.transitionDelay = Math.min(idx * 90, 450) + 'ms';
  });
  const show = el => { el.style.opacity = ''; el.style.transform = ''; };
  revealEls.forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight * 0.95 && r.bottom > 0) show(el);
  });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.06, rootMargin: '0px 0px -6% 0px' });
    revealEls.forEach(el => io.observe(el));
  }
  setTimeout(() => revealEls.forEach(show), 1100);

  // ─────────────── ambient market canvas (dark) ───────────────
  (function bgChart() {
    const canvas = document.getElementById('bgChart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0;
    const resize = () => {
      W = innerWidth; H = innerHeight;
      canvas.width = W * DPR; canvas.height = H * DPR;
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const SAMPLE = 6, COLS = Math.ceil(2400 / SAMPLE);
    const s1 = new Float32Array(COLS), s2 = new Float32Array(COLS);
    let v1 = 0, v2 = 0;
    for (let i = 0; i < COLS; i++) {
      v1 += (Math.random() - 0.5) * 1.4; v1 *= 0.985; s1[i] = v1;
      v2 += (Math.random() - 0.5) * 0.9; v2 *= 0.99;  s2[i] = v2;
    }
    let offset = 0, acc = 0, last = performance.now();
    const SPEED = motionOK ? 16 : 0;

    function push() {
      for (let i = 0; i < COLS - 1; i++) { s1[i] = s1[i + 1]; s2[i] = s2[i + 1]; }
      let n1 = s1[COLS - 1] + (Math.random() - 0.5) * 1.4; n1 *= 0.985; s1[COLS - 1] = n1;
      let n2 = s2[COLS - 1] + (Math.random() - 0.5) * 0.9; n2 *= 0.99;  s2[COLS - 1] = n2;
    }

    function drawSeries(s, baseY, amp, stroke, width, fill) {
      ctx.lineWidth = width; ctx.strokeStyle = stroke;
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath();
      const startX = -(offset % SAMPLE);
      for (let i = 0; i < COLS; i++) {
        const x = startX + i * SAMPLE, yy = baseY - s[i] * amp;
        if (i === 0) ctx.moveTo(x, yy);
        else {
          const px = startX + (i - 1) * SAMPLE, py = baseY - s[i - 1] * amp;
          ctx.quadraticCurveTo(px, py, (x + px) / 2, (yy + py) / 2);
        }
      }
      ctx.stroke();
      if (fill) {
        ctx.lineTo(startX + (COLS - 1) * SAMPLE, H);
        ctx.lineTo(startX, H);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      }
    }

    function drawCandles(baseY, amp) {
      const cw = 6, spacing = 130;
      const startX = -((offset * 0.6) % spacing);
      for (let x = startX; x < W; x += spacing) {
        const seed = Math.floor((x + offset * 0.6) / spacing) * 9173;
        const r = (Math.sin(seed) + 1) / 2;
        const up = r > 0.5;
        const open = (r - 0.5) * amp * 1.4;
        const close = open + (Math.cos(seed * 1.3) * amp * 0.35) * (up ? 1 : -1);
        const hi = Math.max(open, close) + Math.abs(Math.sin(seed * 0.7)) * amp * 0.25;
        const lo = Math.min(open, close) - Math.abs(Math.cos(seed * 0.9)) * amp * 0.25;
        ctx.strokeStyle = up ? 'rgba(43,176,150,0.16)' : 'rgba(224,123,94,0.14)';
        ctx.fillStyle   = up ? 'rgba(43,176,150,0.08)' : 'rgba(224,123,94,0.07)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, baseY - hi); ctx.lineTo(x, baseY - lo); ctx.stroke();
        const top = baseY - Math.max(open, close);
        const bh = Math.max(2, Math.abs(open - close));
        ctx.fillRect(x - cw / 2, top, cw, bh);
        ctx.strokeRect(x - cw / 2, top, cw, bh);
      }
    }

    (function draw(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      offset += dt * SPEED; acc += dt * SPEED;
      while (acc >= SAMPLE) { push(); acc -= SAMPLE; }

      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(242,238,227,0.028)';
      ctx.lineWidth = 1;
      const g = 90, phase = offset % g;
      ctx.beginPath();
      for (let x = -phase; x < W; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let yy = 0; yy < H; yy += g) { ctx.moveTo(0, yy); ctx.lineTo(W, yy); }
      ctx.stroke();

      const mid = H * 0.6, amp = Math.min(H * 0.22, 180);
      drawSeries(s2, mid, amp * 0.8, 'rgba(43,176,150,0.14)', 1.2);
      drawSeries(s1, mid, amp, 'rgba(216,169,78,0.20)', 1.6, 'rgba(216,169,78,0.03)');
      drawCandles(mid, amp);
      requestAnimationFrame(draw);
    })(last);
  })();

  // ─────────────── deck viewer (image slides) ───────────────
  const DECKS = window.DECKS || {};
  const pad = n => String(n).padStart(2, '0');

  document.querySelectorAll('.deck').forEach(deck => {
    const cfg = DECKS[deck.dataset.deck];
    if (!cfg) return;
    const src = i => `${cfg.dir}/s${pad(i + 1)}.png`;

    const viewport = deck.querySelector('.deck__viewport');
    const filmWrap = deck.querySelector('.deck__dots');
    const current  = deck.querySelector('.deck__current');
    const total    = deck.querySelector('.deck__total');
    const progress = deck.querySelector('.deck__progress-bar');
    const prevBtn  = deck.querySelector('.deck__nav--prev');
    const nextBtn  = deck.querySelector('.deck__nav--next');
    const stage    = deck.querySelector('.deck__stage');

    viewport.innerHTML = Array.from({ length: cfg.count }, (_, k) =>
      `<div class="slide-frame"><img ${k === 0 ? '' : 'loading="lazy"'} src="${src(k)}" alt="${cfg.label} — slide ${k + 1} of ${cfg.count}" draggable="false"/></div>`
    ).join('');

    filmWrap.classList.add('deck__film');
    filmWrap.innerHTML = Array.from({ length: cfg.count }, (_, k) =>
      `<button class="deck__thumb${k === 0 ? ' is-active' : ''}" data-i="${k}" aria-label="Go to slide ${k + 1}">
         <img loading="lazy" src="${src(k)}" alt="" draggable="false"/>
       </button>`
    ).join('');

    // fullscreen control
    const fsBtn = document.createElement('button');
    fsBtn.className = 'deck__fs';
    fsBtn.setAttribute('aria-label', 'Toggle fullscreen');
    fsBtn.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    stage.appendChild(fsBtn);
    fsBtn.addEventListener('click', () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else stage.requestFullscreen?.();
    });

    total.textContent = pad(cfg.count);

    let i = 0;
    const go = n => {
      i = Math.max(0, Math.min(cfg.count - 1, n));
      viewport.style.transform = `translateX(-${i * 100}%)`;
      current.textContent = pad(i + 1);
      progress.style.width = `${((i + 1) / cfg.count) * 100}%`;
      filmWrap.querySelectorAll('.deck__thumb').forEach((t, k) => {
        t.classList.toggle('is-active', k === i);
      });
      const active = filmWrap.querySelector('.deck__thumb.is-active');
      if (active) {
        const left = active.offsetLeft - (filmWrap.clientWidth - active.clientWidth) / 2;
        filmWrap.scrollTo({ left: Math.max(0, left), behavior: motionOK ? 'smooth' : 'auto' });
      }
      prevBtn.toggleAttribute('disabled', i === 0);
      nextBtn.toggleAttribute('disabled', i === cfg.count - 1);
    };

    prevBtn.addEventListener('click', () => go(i - 1));
    nextBtn.addEventListener('click', () => go(i + 1));
    filmWrap.addEventListener('click', e => {
      const t = e.target.closest('.deck__thumb');
      if (t) go(Number(t.dataset.i));
    });

    deck.tabIndex = 0;
    deck.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); go(i - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    });

    let touchX = null;
    deck.addEventListener('touchstart', e => { touchX = e.changedTouches[0].clientX; }, { passive: true });
    deck.addEventListener('touchend', e => {
      if (touchX == null) return;
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 40) dx > 0 ? go(i - 1) : go(i + 1);
      touchX = null;
    }, { passive: true });

    go(0);
  });
})();
