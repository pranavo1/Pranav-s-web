/* ============================================================
   PRANAV DHATRAK — CYBERSECURITY PORTFOLIO
   Cinematic Redesign & Performance-Adaptive Engine
============================================================ */

'use strict';

// ============================================================
// REFS & HELPERS
// ============================================================
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// ============================================================
// DEVICE PERFORMANCE & CAPABILITY DETECTION
// ============================================================
const Perf = {
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  reducedMotion: false,
  dpr: 1,
  tier: 'HIGH', // HIGH | MEDIUM | LOW

  init() {
    try {
      const W = window.innerWidth;
      this.isMobile = W <= 768 || window.matchMedia('(max-width: 768px)').matches || window.matchMedia('(pointer:coarse)').matches;
      this.isTablet = W > 768 && W <= 1024;
      this.isDesktop = W > 1024 && !window.matchMedia('(pointer:coarse)').matches;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Cap devicePixelRatio for mobile GPUs to prevent memory exhaustion & black screens
      const rawDpr = window.devicePixelRatio || 1;
      this.dpr = this.isMobile ? Math.min(rawDpr, 1.5) : Math.min(rawDpr, 2.0);

      // Determine performance tier
      const mem = navigator.deviceMemory || 4;
      const cores = navigator.hardwareConcurrency || 4;
      if (this.isMobile && (mem < 4 || cores < 4)) {
        this.tier = 'LOW';
      } else if (this.isMobile || this.isTablet) {
        this.tier = 'MEDIUM';
      } else {
        this.tier = 'HIGH';
      }
    } catch (e) {
      this.tier = 'MEDIUM';
      this.dpr = 1;
    }
  }
};

Perf.init();

// ============================================================
// GLOBAL STATE
// ============================================================
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let introActive = true;
let isPageVisible = true;
let unlockTriggered = false;

// ============================================================
// INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  try {
    initCursor();
    initIntroScreen();
    initEnterWebBtn();
    initNavbar();
    initScrollProgress();
    initTimeline();
    initSkills();
    initReveal();
    initTouchWebBurst();
    initVisibilityHandler();
    initMobileOrientation();
  } catch (err) {
    console.warn('[Portfolio] Non-blocking init error:', err);
    // Fail-safe: guarantee portfolio is visible if any script errors
    emergencyUnlock();
  }
});

// Watchdog: If Stage 1/2 gets stuck for more than 4 seconds on mobile, auto-unlock Stage 3
function emergencyUnlock() {
  if (unlockTriggered) return;
  unlockTriggered = true;
  introActive = false;
  
  const intro = $('introScreen');
  const trans = $('webTransition');
  const port = $('mainPortfolio');
  const nav = $('navbar');
  
  if (intro) intro.style.display = 'none';
  if (trans) trans.style.display = 'none';
  if (port) {
    port.style.display = 'block';
    port.style.opacity = '1';
  }
  if (nav) nav.classList.add('scrolled');
  document.body.classList.remove('intro-active');
  document.body.style.overflow = '';
  initReveal();
}

// Handle tab visibility change (pauses animations to save GPU/battery)
function initVisibilityHandler() {
  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
  }, { passive: true });
}

// ============================================================
// 1. CUSTOM CURSOR & GLOWING CANVAS TRAIL (DESKTOP ONLY)
// ============================================================
function initCursor() {
  const cursor = $('cursor');
  const cursorRing = $('cursorRing');
  const canvas = $('trailCanvas');

  if (!cursor || !canvas) return;

  // Disable on mobile/touch screens
  if (Perf.isMobile || window.matchMedia('(hover:none),(pointer:coarse)').matches) {
    cursor.style.display = 'none';
    if (cursorRing) cursorRing.style.display = 'none';
    canvas.style.display = 'none';
    return;
  }

  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }, { passive: true });

  let curX = mouseX, curY = mouseY;
  let ringX = mouseX, ringY = mouseY;
  const trail = [];

  document.addEventListener('mousemove', e => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    trail.push({
      x: mouseX,
      y: mouseY,
      a: 1.0,
      r: 3.5
    });

    if (trail.length > 20) trail.shift();
  }, { passive: true });

  const interactives = 'a, button, input, textarea, [onclick], .gi, .pow-card, .id-card, .stat-card, .tag';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactives)) {
      document.body.classList.add('hovering');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactives)) {
      document.body.classList.remove('hovering');
    }
  });

  function tick() {
    if (!isPageVisible) {
      requestAnimationFrame(tick);
      return;
    }

    ctx.clearRect(0, 0, W, H);

    if (trail.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < trail.length - 1; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
      }
      ctx.stroke();

      trail.forEach((pt) => {
        pt.a -= 0.04;
        pt.r -= 0.1;
        if (pt.a <= 0 || pt.r <= 0) return;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${pt.a * 0.4})`;
        ctx.fill();
      });
    }

    curX += (mouseX - curX) * 0.25;
    curY += (mouseY - curY) * 0.25;
    cursor.style.left = `${curX}px`;
    cursor.style.top = `${curY}px`;

    if (cursorRing) {
      ringX += (mouseX - ringX) * 0.12;
      ringY += (mouseY - ringY) * 0.12;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

// ============================================================
// 2. STAGE 1 INTRO SCREEN — PARALLAX & PARTICLES
// ============================================================
function initIntroScreen() {
  const intro = $('introScreen');
  const portraitWrap = $('introPortraitWrap');
  const bgWrap = $('introBgWrap');
  const canvas = $('introParticles');
  const badge = $('introBadge');
  const introContent = document.querySelector('.intro-content');

  if (!intro || !canvas) return;

  const ctx = canvas.getContext('2d');
  let W = canvas.width = window.innerWidth;
  let H = canvas.height = window.innerHeight;

  const activeBursts = [];

  // Initialize the procedural white silk spider webs
  try {
    initProceduralWebs(false);
  } catch (e) {
    console.warn('[Webs] Procedural webs init fallback:', e);
  }

  // Fade-in status badge
  setTimeout(() => {
    if (badge) badge.classList.add('show');
  }, 250);

  let resizeTimeout;
  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    Perf.init();
    
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (introActive) {
        initProceduralWebs(true);
      }
    }, 150);
  }, { passive: true });

  // Floating particles inside intro screen (adaptive count)
  const particles = [];
  const count = Perf.isMobile ? (Perf.tier === 'LOW' ? 8 : 14) : Math.min(28, Math.floor(W / 45));
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.2 + 0.4,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      a: Math.random() * 0.4 + 0.1
    });
  }

  let targetParallaxX = 0;
  let targetParallaxY = 0;
  let currentParallaxX = 0;
  let currentParallaxY = 0;
  let animTime = 0;

  const bgLayer = $('wlBg');
  const midLayer = $('wlMid');
  const fgLayer = $('wlFg');

  // Mouse Parallax
  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    targetParallaxX = (e.clientX - cx) / cx;
    targetParallaxY = (e.clientY - cy) / cy;
  }, { passive: true });

  // Mobile Touch Movement Parallax (subtle, clamped)
  window.addEventListener('touchmove', e => {
    if (!introActive || e.touches.length === 0) return;
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    const touch = e.touches[0];
    targetParallaxX = Math.max(-0.6, Math.min(0.6, (touch.clientX - cx) / cx));
    targetParallaxY = Math.max(-0.6, Math.min(0.6, (touch.clientY - cy) / cy));
  }, { passive: true });

  function loop() {
    if (!isPageVisible) {
      requestAnimationFrame(loop);
      return;
    }

    animTime += 0.006;

    currentParallaxX += (targetParallaxX - currentParallaxX) * 0.08;
    currentParallaxY += (targetParallaxY - currentParallaxY) * 0.08;

    if (introActive) {
      ctx.clearRect(0, 0, W, H);

      // On desktop or medium tier, apply 3D transform layers
      if (!Perf.reducedMotion && Perf.tier !== 'LOW') {
        if (bgLayer) {
          const bgOscX = Math.sin(animTime) * (Perf.isMobile ? 3 : 8);
          const bgOscY = Math.cos(animTime) * (Perf.isMobile ? 2 : 6);
          const bgRot = Math.sin(animTime * 0.6) * (Perf.isMobile ? 0.6 : 1.5);
          bgLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * 12 + bgOscX}px, ${currentParallaxY * 12 + bgOscY}px, -100px) rotateX(${currentParallaxY * -2 + bgRot}deg) rotateY(${currentParallaxX * 3 + bgRot}deg)`;
        }

        if (midLayer) {
          const midOscX = Math.cos(animTime * 0.9) * (Perf.isMobile ? 4 : 12);
          const midOscY = Math.sin(animTime * 0.8) * (Perf.isMobile ? 3 : 9);
          const midRot = Math.cos(animTime * 0.7) * (Perf.isMobile ? -0.8 : -2);
          midLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -16 + midOscX}px, ${currentParallaxY * -16 + midOscY}px, 0px) rotateX(${currentParallaxY * 3 + midRot}deg) rotateY(${currentParallaxX * -4 + midRot}deg)`;
        }

        if (fgLayer) {
          const fgOscX = Math.sin(animTime * 1.2) * (Perf.isMobile ? 6 : 18);
          const fgOscY = Math.cos(animTime * 1.1) * (Perf.isMobile ? 4 : 14);
          const fgRot = Math.sin(animTime * 0.9) * (Perf.isMobile ? 1.0 : 3);
          fgLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -24 + fgOscX}px, ${currentParallaxY * -24 + fgOscY}px, 60px) rotateX(${currentParallaxY * 4 + fgRot}deg) rotateY(${currentParallaxX * -5 + fgRot}deg)`;
        }

        if (portraitWrap) {
          if (Perf.isMobile) {
            portraitWrap.style.transform = `translate(-50%, -50%) translate3d(${currentParallaxX * -10}px, ${currentParallaxY * -10}px, 0) rotateX(${currentParallaxY * -3 + Math.sin(animTime * 0.7) * 1.0}deg) rotateY(${currentParallaxX * 4 + Math.cos(animTime * 0.7) * 1.0}deg)`;
          } else {
            portraitWrap.style.transform = `translateY(-50%) translate(${currentParallaxX * -9}px, ${currentParallaxY * -9}px) rotateX(${currentParallaxY * -5 + Math.sin(animTime * 0.7) * 1.2}deg) rotateY(${currentParallaxX * 6 + Math.cos(animTime * 0.7) * 1.2}deg)`;
          }
        }

        if (bgWrap) {
          bgWrap.style.transform = `translate(${currentParallaxX * 4}px, ${currentParallaxY * 4}px) scale(1.02)`;
        }

        if (introContent && !Perf.isMobile) {
          introContent.style.transform = `translate(${currentParallaxX * -4}px, ${currentParallaxY * -4}px)`;
        }
      }

      // Draw floating particles
      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${p.a})`;
        ctx.fill();
      });

      // Draw canvas web bursts
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.progress += (1.0 - b.progress) * 0.14;
        b.alpha -= 0.02;

        if (b.alpha <= 0) {
          activeBursts.splice(i, 1);
        } else {
          drawWebBurst(ctx, b);
        }
      }
    } else {
      // Stage 3 backdrop webs
      const pwBg = $('pwBg');
      const pwMid = $('pwMid');
      const pwFg = $('pwFg');

      if (!Perf.reducedMotion && Perf.tier !== 'LOW') {
        if (pwBg) {
          pwBg.style.transform = `translate3d(${currentParallaxX * 6}px, ${currentParallaxY * 6}px, 0)`;
        }
        if (pwMid) {
          pwMid.style.transform = `translate3d(${currentParallaxX * -10}px, ${currentParallaxY * -10}px, 0)`;
        }
        if (pwFg) {
          pwFg.style.transform = `translate3d(${currentParallaxX * -16}px, ${currentParallaxY * -16}px, 0)`;
        }
      }
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Trigger web burst on touch/click
  function triggerBurst(e) {
    let clientX, clientY;
    if (e.touches && e.touches.length > 0) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    if (clientX === undefined || clientY === undefined) return;

    const rect = canvas.getBoundingClientRect();
    const bx = clientX - rect.left;
    const by = clientY - rect.top;

    const sparks = [];
    const sparkCount = Perf.isMobile ? 8 : 16;
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 3.5;
      sparks.push({
        x: bx,
        y: by,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 0.8 + Math.random() * 1.2
      });
    }

    activeBursts.push({
      x: bx,
      y: by,
      progress: 0,
      alpha: 1.0,
      radials: Perf.isMobile ? 8 : 12,
      rings: Perf.isMobile ? 3 : 4,
      maxRadius: Perf.isMobile ? 85 : 120,
      sparkParticles: sparks
    });
  }

  intro.addEventListener('mousedown', triggerBurst, { passive: true });
  intro.addEventListener('touchstart', triggerBurst, { passive: true });
}

function drawWebBurst(ctx, burst) {
  const { x, y, progress, alpha, radials, rings, maxRadius, sparkParticles } = burst;

  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.7})`;
  ctx.lineWidth = 0.8;

  const currentR = maxRadius * progress;

  const angles = [];
  for (let i = 0; i < radials; i++) {
    const angle = (i / radials) * Math.PI * 2;
    angles.push(angle);
    const sx = x + Math.cos(angle) * currentR;
    const sy = y + Math.sin(angle) * currentR;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  }

  if (progress > 0.15) {
    for (let r = 0; r < rings; r++) {
      const ringRatio = (r + 1) / rings;
      const ringR = currentR * ringRatio;
      ctx.beginPath();
      for (let i = 0; i < radials; i++) {
        const a1 = angles[i];
        const a2 = angles[(i + 1) % radials];

        const x1 = x + Math.cos(a1) * ringR;
        const y1 = y + Math.sin(a1) * ringR;
        const x2 = x + Math.cos(a2) * ringR;
        const y2 = y + Math.sin(a2) * ringR;

        if (i === 0) ctx.moveTo(x1, y1);

        const midX = (x1 + x2) / 2;
        const midY = (y1 + y2) / 2;
        const pull = 0.08;
        const cpX = midX - (midX - x) * pull;
        const cpY = midY - (midY - y) * pull;

        ctx.quadraticCurveTo(cpX, cpY, x2, y2);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.9})`;
  sparkParticles.forEach(sp => {
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.vx *= 0.92;
    sp.vy *= 0.92;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Global Touch Web Burst across all screens & stages
function initTouchWebBurst() {
  document.addEventListener('touchstart', e => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const target = e.target;
    // Don't trigger ripple if tapping directly on interactive controls
    if (target && (target.tagName === 'BUTTON' || target.tagName === 'A' || target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.closest('button, a, input, textarea, .id-card'))) {
      return;
    }
    spawnSmallWebRipple(touch.clientX, touch.clientY);
  }, { passive: true });
}

function spawnSmallWebRipple(cx, cy) {
  if (Perf.reducedMotion) return;
  const ripple = document.createElement('div');
  ripple.className = 'touch-web-ripple';
  ripple.style.left = `${cx}px`;
  ripple.style.top = `${cy}px`;
  document.body.appendChild(ripple);
  setTimeout(() => {
    ripple.remove();
  }, 700);
}

// Mobile Device Orientation handler (subtle 3D depth)
function initMobileOrientation() {
  if (!window.DeviceOrientationEvent || Perf.isDesktop) return;

  window.addEventListener('deviceorientation', e => {
    if (e.gamma === null || e.beta === null) return;
    // Clamped tilt (-1 to 1)
    const tiltX = Math.max(-1, Math.min(1, e.gamma / 25));
    const tiltY = Math.max(-1, Math.min(1, (e.beta - 40) / 25));

    const portraitWrap = $('introPortraitWrap');
    if (portraitWrap && introActive) {
      portraitWrap.style.transform = `translate(-50%, -50%) translate3d(${tiltX * 8}px, ${tiltY * 8}px, 0)`;
    }
  }, { passive: true });
}

// ============================================================
// PROCEDURAL SPIDER-WEB GENERATOR (REALISTIC SILK STRANDS)
// ============================================================
function initProceduralWebs(skipAnimation = false) {
  const existing = document.querySelectorAll('.procedural-web');
  existing.forEach(el => el.remove());

  const W = window.innerWidth;
  const H = window.innerHeight;
  const isMobile = W <= 768;

  if (isMobile) {
    // 1. Mobile Layer 1: Central Web behind Character Portrait -> wlBg (Far)
    generateProceduralWeb('wlBg', {
      cx: W * 0.5,
      cy: H * 0.40,
      startAngle: 0,
      endAngle: Math.PI * 2,
      radius: Math.max(W, H) * 0.28,
      spokesCount: 8,
      ringsCount: 5,
      strokeColor: 'rgba(255, 255, 255, 0.20)',
      strokeWidth: 0.5,
      delay: skipAnimation ? 0 : 0.2
    });

    // 2. Mobile Layer 1: Top Anchor Web -> wlBg (Far)
    generateProceduralWeb('wlBg', {
      cx: W * 0.5,
      cy: 0,
      startAngle: Math.PI * 0.2,
      endAngle: Math.PI * 0.8,
      radius: Math.max(W, H) * 0.24,
      spokesCount: 6,
      ringsCount: 4,
      strokeColor: 'rgba(255, 255, 255, 0.16)',
      strokeWidth: 0.45,
      delay: skipAnimation ? 0 : 0.35
    });

    // 3. Mobile Layer 2: Top-Left Web -> wlMid (Midground)
    generateProceduralWeb('wlMid', {
      cx: 0,
      cy: 0,
      startAngle: 0,
      endAngle: Math.PI / 2,
      radius: Math.max(W, H) * 0.30,
      spokesCount: 5,
      ringsCount: 4,
      strokeColor: 'rgba(255, 255, 255, 0.26)',
      strokeWidth: 0.55,
      delay: skipAnimation ? 0 : 0.4
    });

    // 4. Mobile Layer 2: Bottom-Left Web -> wlMid (Midground)
    generateProceduralWeb('wlMid', {
      cx: 0,
      cy: H,
      startAngle: Math.PI * 1.5,
      endAngle: Math.PI * 2,
      radius: Math.max(W, H) * 0.26,
      spokesCount: 5,
      ringsCount: 4,
      strokeColor: 'rgba(255, 255, 255, 0.22)',
      strokeWidth: 0.5,
      delay: skipAnimation ? 0 : 0.6
    });

    // 5. Mobile Layer 3: Top-Right Web -> wlFg (Foreground near camera)
    generateProceduralWeb('wlFg', {
      cx: W,
      cy: 0,
      startAngle: Math.PI / 2,
      endAngle: Math.PI,
      radius: Math.max(W, H) * 0.28,
      spokesCount: 5,
      ringsCount: 4,
      strokeColor: 'rgba(255, 255, 255, 0.34)',
      strokeWidth: 0.6,
      delay: skipAnimation ? 0 : 0.5
    });

    // 6. Mobile Layer 3: Bottom-Right Web -> wlFg (Foreground near camera)
    generateProceduralWeb('wlFg', {
      cx: W,
      cy: H * 0.88,
      startAngle: Math.PI,
      endAngle: Math.PI * 1.5,
      radius: Math.max(W, H) * 0.26,
      spokesCount: 4,
      ringsCount: 4,
      strokeColor: 'rgba(255, 255, 255, 0.28)',
      strokeWidth: 0.55,
      delay: skipAnimation ? 0 : 0.7
    });

    // 6 lightweight strands on mobile
    for (let i = 0; i < 6; i++) {
      const x1 = Math.random() * W;
      const y1 = Math.random() * H;
      const x2 = x1 + (Math.random() - 0.5) * (W * 0.3);
      const y2 = y1 + (Math.random() - 0.5) * (H * 0.3);
      drawSingleStrand('wlMid', x1, y1, x2, y2, skipAnimation ? 0 : 0.8);
    }
  } else {
    // 1. Web 1 (Top Left) -> wlFg
    generateProceduralWeb('wlFg', {
      cx: 0,
      cy: 0,
      startAngle: 0,
      endAngle: Math.PI / 2,
      radius: Math.max(W, H) * 0.38,
      spokesCount: 7,
      ringsCount: 7,
      strokeColor: 'rgba(255, 255, 255, 0.35)',
      strokeWidth: 0.65,
      delay: skipAnimation ? 0 : 0.2
    });

    // 2. Web 2 (Top Right) -> wlMid
    generateProceduralWeb('wlMid', {
      cx: W,
      cy: 0,
      startAngle: Math.PI / 2,
      endAngle: Math.PI,
      radius: Math.max(W, H) * 0.42,
      spokesCount: 8,
      ringsCount: 8,
      strokeColor: 'rgba(255, 255, 255, 0.24)',
      strokeWidth: 0.55,
      delay: skipAnimation ? 0 : 0.4
    });

    // 3. Web 3 (Center Background) -> wlBg
    const portraitCX = W * 0.74;
    const portraitCY = H * 0.48;
    generateProceduralWeb('wlBg', {
      cx: portraitCX,
      cy: portraitCY,
      startAngle: 0,
      endAngle: Math.PI * 2,
      radius: Math.max(W, H) * 0.32,
      spokesCount: 12,
      ringsCount: 6,
      strokeColor: 'rgba(255, 255, 255, 0.14)',
      strokeWidth: 0.45,
      delay: skipAnimation ? 0 : 0.6
    });

    // 4. Web 4 (Bottom Right) -> wlFg
    generateProceduralWeb('wlFg', {
      cx: W,
      cy: H,
      startAngle: Math.PI,
      endAngle: Math.PI * 1.5,
      radius: Math.max(W, H) * 0.36,
      spokesCount: 7,
      ringsCount: 7,
      strokeColor: 'rgba(255, 255, 255, 0.28)',
      strokeWidth: 0.6,
      delay: skipAnimation ? 0 : 0.8
    });

    // 5. Web 5 (Bottom Left) -> wlMid
    generateProceduralWeb('wlMid', {
      cx: 0,
      cy: H,
      startAngle: Math.PI * 1.5,
      endAngle: Math.PI * 2,
      radius: Math.max(W, H) * 0.34,
      spokesCount: 6,
      ringsCount: 6,
      strokeColor: 'rgba(255, 255, 255, 0.22)',
      strokeWidth: 0.5,
      delay: skipAnimation ? 0 : 0.9
    });

    // Additional desktop-only web layers for maximum fidelity
    generateProceduralWeb('wlBg', {
      cx: W * 0.5,
      cy: 0,
      startAngle: Math.PI * 0.25,
      endAngle: Math.PI * 0.75,
      radius: Math.max(W, H) * 0.28,
      spokesCount: 6,
      ringsCount: 5,
      strokeColor: 'rgba(255, 255, 255, 0.12)',
      strokeWidth: 0.45,
      delay: skipAnimation ? 0 : 0.5
    });

    generateProceduralWeb('wlMid', {
      cx: 0,
      cy: H * 0.5,
      startAngle: Math.PI * 1.75,
      endAngle: Math.PI * 2.25,
      radius: Math.max(W, H) * 0.30,
      spokesCount: 6,
      ringsCount: 6,
      strokeColor: 'rgba(255, 255, 255, 0.20)',
      strokeWidth: 0.5,
      delay: skipAnimation ? 0 : 0.7
    });

    const strandCount = 25;
    for (let i = 0; i < strandCount; i++) {
      const x1 = Math.random() * W;
      const y1 = Math.random() * H;
      const x2 = x1 + (Math.random() - 0.5) * (W * 0.25);
      const y2 = y1 + (Math.random() - 0.5) * (H * 0.25);
      const layer = Math.random() > 0.5 ? 'wlMid' : 'wlBg';
      drawSingleStrand(layer, x1, y1, x2, y2, skipAnimation ? 0 : 1.0 + (Math.random() * 0.5));
    }
  }
}

function generateProceduralWeb(containerId, options) {
  const container = $(containerId);
  if (!container) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const W = window.innerWidth;
  const H = window.innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.position = 'absolute';
  svg.style.inset = '0';
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.pointerEvents = 'none';
  svg.style.opacity = '0';
  svg.style.transition = `opacity 1.2s ease ${options.delay || 0}s`;
  svg.classList.add('procedural-web');

  const { cx, cy, startAngle, endAngle, radius, spokesCount, ringsCount } = options;
  const strokeColor = options.strokeColor || 'rgba(255, 255, 255, 0.25)';
  const strokeWidth = options.strokeWidth || 0.6;

  const angles = [];
  const delta = (endAngle - startAngle) / (spokesCount - 1);
  for (let i = 0; i < spokesCount; i++) {
    const noise = (Math.random() - 0.5) * delta * 0.15;
    angles.push(startAngle + i * delta + noise);
  }

  angles.forEach(angle => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    path.setAttribute('d', `M ${cx} ${cy} L ${x} ${y}`);
    path.setAttribute('stroke', strokeColor);
    path.setAttribute('stroke-width', strokeWidth);
    path.setAttribute('fill', 'none');
    
    path.style.strokeDasharray = radius;
    path.style.strokeDashoffset = radius;
    path.style.transition = `stroke-dashoffset 1.8s cubic-bezier(0.1, 0.9, 0.2, 1) ${options.delay || 0}s`;
    svg.appendChild(path);
    
    setTimeout(() => {
      path.style.strokeDashoffset = '0';
    }, 40);
  });

  for (let r = 0; r < ringsCount; r++) {
    const ringR = (radius / ringsCount) * (r + 1);
    const ringPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let d = '';

    for (let i = 0; i < spokesCount - 1; i++) {
      const a1 = angles[i];
      const a2 = angles[i + 1];

      const x1 = cx + Math.cos(a1) * ringR;
      const y1 = cy + Math.sin(a1) * ringR;
      const x2 = cx + Math.cos(a2) * ringR;
      const y2 = cy + Math.sin(a2) * ringR;

      if (i === 0) d += `M ${x1} ${y1}`;

      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const pull = 0.08;
      const cpX = midX - (midX - cx) * pull;
      const cpY = midY - (midY - cy) * pull;

      d += ` Q ${cpX} ${cpY} ${x2} ${y2}`;
    }

    ringPath.setAttribute('d', d);
    ringPath.setAttribute('stroke', strokeColor);
    ringPath.setAttribute('stroke-width', strokeWidth);
    ringPath.setAttribute('fill', 'none');
    
    ringPath.style.opacity = '0';
    ringPath.style.transition = `opacity 1.2s ease ${options.delay + 0.3}s`;
    svg.appendChild(ringPath);
    
    setTimeout(() => {
      ringPath.style.opacity = '1';
    }, 40);
  }

  container.appendChild(svg);

  setTimeout(() => {
    svg.style.opacity = '1';
  }, 80);
}

function drawSingleStrand(containerId, x1, y1, x2, y2, delay = 0) {
  const container = $(containerId);
  if (!container) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const W = window.innerWidth;
  const H = window.innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.position = 'absolute';
  svg.style.inset = '0';
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.pointerEvents = 'none';
  svg.classList.add('procedural-web');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const cpX = midX + (Math.random() - 0.5) * 12;
  const cpY = midY + 10;

  path.setAttribute('d', `M ${x1} ${y1} Q ${cpX} ${cpY} ${x2} ${y2}`);
  path.setAttribute('stroke', 'rgba(255, 255, 255, 0.16)');
  path.setAttribute('stroke-width', '0.45');
  path.setAttribute('fill', 'none');

  const length = Math.hypot(x2 - x1, y2 - y1);
  path.style.strokeDasharray = length;
  path.style.strokeDashoffset = length;
  path.style.transition = `stroke-dashoffset 1.8s cubic-bezier(0.1, 0.9, 0.2, 1) ${delay}s`;
  
  svg.appendChild(path);
  container.appendChild(svg);

  setTimeout(() => {
    path.style.strokeDashoffset = '0';
  }, 40);
}

// ============================================================
// 3. ENTER WEB BUTTON & EXPANSION TRANSITION
// ============================================================
function initEnterWebBtn() {
  const btn = $('enterWebBtn');
  const trans = $('webTransition');
  const canvas = $('wtCanvas');
  const flash = $('wtFlash');

  if (!btn) return;

  btn.addEventListener('click', () => {
    if (unlockTriggered) return;

    // Fail-safe timeout: guarantees Stage 3 unlocks within 1.2 seconds no matter what!
    const safetyTimeout = setTimeout(() => {
      emergencyUnlock();
    }, 1200);

    if (!trans || !canvas) {
      emergencyUnlock();
      return;
    }

    const ctx = canvas.getContext('2d');
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    trans.style.display = 'flex';
    trans.style.opacity = '1';
    trans.style.transition = 'opacity 0.25s ease';

    let progress = 0;
    let flashTriggered = false;

    function drawTransitionWeb(t) {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const maxR = Math.max(W, H) * 1.15;
      const spokes = Perf.isMobile ? 12 : 18;
      const rings = Perf.isMobile ? 8 : 12;

      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 1.1 - t * 0.85)})`;
      ctx.lineWidth = 1.0;

      for (let i = 0; i < spokes; i++) {
        const angle = (i / spokes) * Math.PI * 2;
        const len = maxR * Math.min(t * 1.35, 1);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
        ctx.stroke();
      }

      for (let r = 0; r < rings; r++) {
        const ringR = (maxR / rings) * (r + 1) * t;
        if (ringR <= 0 || ringR > maxR * 1.4) continue;
        ctx.beginPath();
        for (let i = 0; i <= spokes; i++) {
          const angle1 = (i / spokes) * Math.PI * 2;
          const angle2 = ((i + 1) / spokes) * Math.PI * 2;
          const x1 = cx + Math.cos(angle1) * ringR;
          const y1 = cy + Math.sin(angle1) * ringR;
          const x2 = cx + Math.cos(angle2) * ringR;
          const y2 = cy + Math.sin(angle2) * ringR;

          if (i === 0) ctx.moveTo(x1, y1);
          
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          const cpX = midX - (midX - cx) * 0.12;
          const cpY = midY - (midY - cy) * 0.12;
          
          ctx.quadraticCurveTo(cpX, cpY, x2, y2);
        }
        ctx.stroke();
      }
    }

    function animateTransition() {
      progress += 0.024; // Smooth, snappy entrance
      drawTransitionWeb(progress);

      if (progress >= 0.65 && !flashTriggered) {
        flashTriggered = true;
        clearTimeout(safetyTimeout);

        if (flash) {
          flash.style.opacity = '1';
          flash.style.transition = 'none';
        }

        introActive = false;
        $('introScreen').style.display = 'none';
        
        initHangingCard();

        setTimeout(() => {
          if (flash) {
            flash.style.opacity = '0';
            flash.style.transition = 'opacity 0.8s ease';
          }
        }, 50);
      }

      if (progress < 1.4) {
        requestAnimationFrame(animateTransition);
      } else {
        trans.style.opacity = '0';
        trans.style.transition = 'opacity 0.5s ease';
        setTimeout(() => {
          trans.style.display = 'none';
          ctx.clearRect(0, 0, W, H);
        }, 500);
      }
    }

    requestAnimationFrame(animateTransition);
  });
}

// ============================================================
// 4. STAGE 2 — HANGING ID CARD REVEAL (SPRING PHYSICS)
// ============================================================
function initHangingCard() {
  const scene = $('hangingScene');
  const wrap = $('idCardWrap');
  const card = $('idCard');
  const strandPath = $('hangingStrandPath');
  const strandKnot = $('hangingStrandKnot');

  if (!scene || !wrap || !card || !strandPath) {
    emergencyUnlock();
    return;
  }

  scene.style.display = 'flex';

  let W = window.innerWidth;
  let H = window.innerHeight;

  let x = 0;
  let y = -H - 200;
  let vx = 0;
  let vy = 0;
  let targetX = 0;
  let targetY = 0;
  let targetScale = 1.0;
  let currentScale = 1.0;
  const k = 0.03;
  const damping = 0.84;

  let targetAnchorX = W / 2;
  let anchorX = W / 2;

  let swayX = 0;
  let swayAngle = 0;
  let idleTimer = 0;
  let settled = false;

  function updateCardTargets() {
    W = window.innerWidth;
    H = window.innerHeight;
    const isDesktop = W > 768;
    if (isDesktop) {
      targetX = W / 2 - 180;
      targetY = -H / 2 + 250;
      targetScale = 0.52;
      targetAnchorX = W - 180;
    } else {
      // Mobile Viewport: Floating smoothly on the RIGHT EDGE
      targetScale = W < 380 ? 0.35 : 0.38;
      const cardHalfW = (280 * targetScale) / 2;
      const cardHalfH = (410 * targetScale) / 2;
      targetX = (W / 2) - 10 - cardHalfW;
      targetY = (-H / 2) + 72 + cardHalfH;
      targetAnchorX = W - 26;
    }
  }

  // Maximum 2.0s watchdog to unlock main portfolio regardless of physics completion
  const cardWatchdog = setTimeout(() => {
    if (!settled) {
      settled = true;
      unlockPortfolio();
    }
  }, 2000);

  window.addEventListener('resize', () => {
    if (settled) {
      updateCardTargets();
    } else {
      W = window.innerWidth;
      H = window.innerHeight;
      targetAnchorX = W > 768 ? W / 2 : W - 26;
    }
  }, { passive: true });

  if (!Perf.isMobile) {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const mx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const my = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      card.style.transform = `perspective(1200px) rotateX(${my * -10}deg) rotateY(${mx * 12}deg) translateZ(10px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  } else {
    // Touch drag interaction on mobile
    let touchDragging = false;
    let startTouchX = 0, startTouchY = 0;
    let dragStartX = 0, dragStartY = 0;

    card.addEventListener('touchstart', e => {
      if (e.touches.length > 0) {
        touchDragging = true;
        startTouchX = e.touches[0].clientX;
        startTouchY = e.touches[0].clientY;
        dragStartX = x;
        dragStartY = y;
        vx = 0;
        vy = 0;
      }
    }, { passive: true });

    window.addEventListener('touchmove', e => {
      if (!touchDragging || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - startTouchX;
      const dy = e.touches[0].clientY - startTouchY;
      x = dragStartX + dx * 0.6;
      y = dragStartY + dy * 0.6;
    }, { passive: true });

    window.addEventListener('touchend', () => {
      touchDragging = false;
    }, { passive: true });
  }

  function physicsLoop() {
    if (!introActive) {
      idleTimer += 0.024;

      const dx = targetX - x;
      const dy = targetY - y;
      const ax = dx * k;
      const ay = dy * k;
      vx = (vx + ax) * damping;
      vy = (vy + ay) * damping;
      x += vx;
      y += vy;

      currentScale += (targetScale - currentScale) * 0.06;
      anchorX += (targetAnchorX - anchorX) * 0.06;

      if (settled) {
        swayX = Math.sin(idleTimer * 1.5) * (Perf.isMobile ? 5 : 16);
        swayAngle = Math.cos(idleTimer * 1.5) * (Perf.isMobile ? 1.8 : 4.5);
      } else {
        const swayLimit = Math.max(Perf.isMobile ? 3 : 6, Math.abs(vy) * 2.2);
        swayX = Math.sin(idleTimer * 2.5) * swayLimit;
        swayAngle = Math.cos(idleTimer * 2.5) * (swayLimit * 0.35);
      }

      const restTiltZ = Perf.isMobile ? 3.5 : 0;
      const totalAngle = swayAngle + restTiltZ;

      wrap.style.transform = `translate(${x + swayX}px, ${y}px) rotate(${totalAngle}deg) scale(${currentScale})`;

      const startX = anchorX;
      const startY = 0;
      const cardSlotX = W / 2 + x + swayX;
      const slotOffsetY = Perf.isMobile ? 185 : 224;
      const cardSlotY = H / 2 + y - (slotOffsetY * currentScale); 

      const cpX = (startX + cardSlotX) / 2 + (swayX * 0.2);
      const cpY = cardSlotY * 0.48;

      strandPath.setAttribute('d', `M ${startX} ${startY} Q ${cpX} ${cpY} ${cardSlotX} ${cardSlotY}`);
      if (strandKnot) {
        strandKnot.setAttribute('cx', `${cardSlotX}`);
        strandKnot.setAttribute('cy', `${cardSlotY}`);
      }

      if (Math.abs(targetY - y) < 0.3 && Math.abs(vy) < 0.3 && !settled) {
        settled = true;
        clearTimeout(cardWatchdog);
        y = targetY;
        vy = 0;

        setTimeout(() => {
          unlockPortfolio();
        }, 600);
      }

      requestAnimationFrame(physicsLoop);
    }
  }
  requestAnimationFrame(physicsLoop);

  function unlockPortfolio() {
    if (unlockTriggered) return;
    unlockTriggered = true;

    updateCardTargets();

    strandPath.style.opacity = '1';
    if (strandKnot) strandKnot.style.opacity = '1';

    const port = $('mainPortfolio');
    if (port) {
      port.style.display = 'block';
      try {
        initPortfolioWebs();
      } catch (e) {
        console.warn('[Webs] Portfolio webs init error:', e);
      }
      
      setTimeout(() => {
        port.style.opacity = '1';
        port.style.transition = 'opacity 1.2s ease';
        document.body.classList.remove('intro-active');
        document.body.style.overflow = '';

        const nav = $('navbar');
        if (nav) nav.classList.add('scrolled');
        
        setTimeout(() => {
          initReveal();
        }, 200);
      }, 50);
    }

    // Auto-hide ID card after showing for 2.5 seconds (2-3s duration)
    setTimeout(() => {
      if (scene) {
        scene.style.transition = 'opacity 0.8s ease, transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1)';
        scene.style.opacity = '0';
        scene.style.pointerEvents = 'none';
        setTimeout(() => {
          scene.style.display = 'none';
        }, 850);
      }
    }, 2500);
  }
}

// ============================================================
// 5. NAVBAR (SCROLL CLASSES + MOBILE NAVIGATION)
// ============================================================
function initNavbar() {
  const navbar = $('navbar');
  const burger = $('navBurger');
  const mobileNav = $('mobileNav');

  if (!navbar) return;

  // Active section highlights on scroll
  const sections = $$('section, main > div, #final');
  const navLinks = $$('.nav-links a, .mobile-nav a');

  window.addEventListener('scroll', () => {
    let currentId = '';
    const scrollPos = window.scrollY + 120; // offset

    sections.forEach(sec => {
      if (sec.id) {
        const top = sec.offsetTop;
        const h = sec.offsetHeight;
        if (scrollPos >= top && scrollPos < top + h) {
          currentId = sec.id;
        }
      }
    });

    if (currentId) {
      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${currentId}`) {
          link.classList.add('active');
        }
      });
    }
  }, { passive: true });

  // Mobile Hamburger Toggle
  if (burger && mobileNav) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('open');
      mobileNav.classList.toggle('open');
      const expanded = burger.classList.contains('open');
      burger.setAttribute('aria-expanded', expanded);
    });

    // Close mobile nav on click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        burger.classList.remove('open');
        mobileNav.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

// ============================================================
// 6. SCROLL PROGRESS
// ============================================================
function initScrollProgress() {
  const scrollBar = $('scrollBar');
  if (!scrollBar) return;

  window.addEventListener('scroll', () => {
    const winScroll = document.documentElement.scrollTop || document.body.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = height > 0 ? (winScroll / height) * 100 : 0;
    scrollBar.style.width = `${scrolled}%`;
  }, { passive: true });
}

// ============================================================
// 7. TIMELINE ACTIVE ITEMS LIT
// ============================================================
function initTimeline() {
  const items = $$('.tl-i');
  if (items.length === 0) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('lit');
      }
    });
  }, {
    threshold: 0.35,
    rootMargin: '0px 0px -10% 0px'
  });

  items.forEach(i => observer.observe(i));
}

// ============================================================
// 8. SKILL CATEGORY PROGRESS BARS & LASER SCAN LINE
// ============================================================
function initSkills() {
  const cats = $$('.sk-cat');

  cats.forEach(cat => {
    const fills = cat.querySelectorAll('.sk-fill');

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          fills.forEach(fill => {
            const w = fill.getAttribute('data-w') || '0';
            fill.style.width = `${w}%`;
          });
          observer.unobserve(cat);
        }
      });
    }, { threshold: 0.15 });

    observer.observe(cat);

    // Scan laser line effect on hover
    const sl = cat.querySelector('.sl');
    if (!sl) return;

    let animFrame;
    let scanning = false;
    let scanY = 0;
    let dir = 1;
    const speed = 1.35;

    function scan() {
      if (!scanning) return;
      const h = cat.offsetHeight;
      scanY += speed * dir;

      if (scanY >= h) {
        scanY = h;
        dir = -1;
      } else if (scanY <= 0) {
        scanY = 0;
        dir = 1;
      }

      sl.style.top = `${scanY}px`;
      animFrame = requestAnimationFrame(scan);
    }

    cat.addEventListener('mouseenter', () => {
      scanning = true;
      scanY = 0;
      dir = 1;
      sl.style.opacity = '0.55';
      animFrame = requestAnimationFrame(scan);
    });

    cat.addEventListener('mouseleave', () => {
      scanning = false;
      sl.style.opacity = '0';
      cancelAnimationFrame(animFrame);
    });
  });
}



// ============================================================
// 10. REVEAL SYSTEM ON SCROLL (rv, rvl, rvr)
// ============================================================
function initReveal() {
  const elements = $$('.rv, .rvl, .rvr');
  if (elements.length === 0) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('up');
        observer.unobserve(entry.target); 
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -40px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

// ============================================================
// 11. LIGHTBOX SYSTEM
// ============================================================
window.openLb = function(src, title, cat) {
  const lb = $('lightbox');
  const lbImg = $('lbImg');
  const lbT = $('lbT');
  const lbC = $('lbC');

  if (!lb || !lbImg) return;

  lbImg.src = src;
  if (lbT) lbT.textContent = title || '';
  if (lbC) lbC.textContent = cat || '';

  lb.classList.add('open');
  document.body.style.overflow = 'hidden'; 
};

window.closeLightbox = function() {
  const lb = $('lightbox');
  if (!lb) return;

  lb.classList.remove('open');
  // Only unlock body overflow if main portfolio is active!
  if (!document.body.classList.contains('intro-active')) {
    document.body.style.overflow = '';
  }
};

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeLightbox();
  }
});

// ============================================================
// 12. SECURE FORM HANDLER
// ============================================================
window.handleForm = function(e) {
  e.preventDefault();
  const form = $('contactForm');
  if (!form) return;

  const btn = form.querySelector('.cf-sub');
  if (!btn) return;

  const originalText = btn.innerHTML;

  btn.disabled = true;
  btn.style.pointerEvents = 'none';
  btn.innerHTML = '<span>📡 TRANSMITTING SECURE ENVELOPE...</span>';

  setTimeout(() => {
    btn.innerHTML = '<span>🔒 SECURE CONNECTION ESTABLISHED. MESSAGE SENT!</span>';
    btn.style.borderColor = '#00FF66';
    btn.style.color = '#00FF66';
    btn.style.background = 'rgba(0, 255, 102, 0.04)';
    form.reset();

    setTimeout(() => {
      btn.disabled = false;
      btn.style.pointerEvents = '';
      btn.innerHTML = originalText;
      btn.style.borderColor = '';
      btn.style.color = '';
      btn.style.background = '';
    }, 4500);
  }, 2200);
};

// ============================================================
// STAGE 3 — PORTFOLIO BACKGROUND WEB GENERATOR
// ============================================================
function initPortfolioWebs(skipAnimation = false) {
  const existing = document.querySelectorAll('.portfolio-procedural-web');
  existing.forEach(el => el.remove());

  const W = window.innerWidth;
  const H = window.innerHeight;
  const isMobile = W <= 768;

  // Web 1 (Top Left of Portfolio Screen) -> pw-fg (Near)
  generatePortfolioWeb('pwFg', {
    cx: 0,
    cy: 0,
    startAngle: 0,
    endAngle: Math.PI / 2,
    radius: Math.max(W, H) * (isMobile ? 0.25 : 0.35),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 3 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.24)',
    strokeWidth: 0.6,
    delay: skipAnimation ? 0 : 0.2
  });

  // Web 2 (Top Right of Portfolio Screen) -> pw-mid (Mid)
  generatePortfolioWeb('pwMid', {
    cx: W,
    cy: 0,
    startAngle: Math.PI / 2,
    endAngle: Math.PI,
    radius: Math.max(W, H) * (isMobile ? 0.28 : 0.38),
    spokesCount: isMobile ? 5 : 7,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.18)',
    strokeWidth: 0.5,
    delay: skipAnimation ? 0 : 0.45
  });

  // Web 3 (Center background web - behind About info) -> pw-bg (Far)
  const aboutCX = isMobile ? W * 0.5 : W * 0.25;
  const aboutCY = isMobile ? H * 0.5 : H * 0.60;
  generatePortfolioWeb('pwBg', {
    cx: aboutCX,
    cy: aboutCY,
    startAngle: 0,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.20 : 0.30),
    spokesCount: isMobile ? 6 : 10,
    ringsCount: isMobile ? 3 : 5,
    strokeColor: 'rgba(255, 255, 255, 0.10)',
    strokeWidth: 0.45,
    delay: skipAnimation ? 0 : 0.7
  });

  // Web 4 (Center background web - behind Skills cards) -> pw-bg (Far)
  const skillsCX = isMobile ? W * 0.5 : W * 0.75;
  const skillsCY = isMobile ? H * 0.5 : H * 0.45;
  generatePortfolioWeb('pwBg', {
    cx: skillsCX,
    cy: skillsCY,
    startAngle: 0,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.20 : 0.28),
    spokesCount: isMobile ? 6 : 10,
    ringsCount: isMobile ? 3 : 5,
    strokeColor: 'rgba(255, 255, 255, 0.08)',
    strokeWidth: 0.4,
    delay: skipAnimation ? 0 : 0.95
  });

  // Web 5 (Bottom Left Corner) -> pw-mid (Mid)
  generatePortfolioWeb('pwMid', {
    cx: 0,
    cy: H,
    startAngle: Math.PI * 1.5,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.22 : 0.32),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.16)',
    strokeWidth: 0.5,
    delay: skipAnimation ? 0 : 1.2
  });

  // Web 6 (Bottom Right Corner) -> pw-fg (Near)
  generatePortfolioWeb('pwFg', {
    cx: W,
    cy: H,
    startAngle: Math.PI,
    endAngle: Math.PI * 1.5,
    radius: Math.max(W, H) * (isMobile ? 0.25 : 0.34),
    spokesCount: isMobile ? 5 : 7,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.22)',
    strokeWidth: 0.55,
    delay: skipAnimation ? 0 : 1.4
  });

  // 25 connecting strands across the screen
  const count = isMobile ? 8 : 25;
  for (let i = 0; i < count; i++) {
    const x1 = Math.random() * W;
    const y1 = Math.random() * H;
    const x2 = x1 + (Math.random() - 0.5) * (W * 0.35);
    const y2 = y1 + (Math.random() - 0.5) * (H * 0.35);
    const layer = Math.random() > 0.5 ? 'pwMid' : 'pwBg';
    drawPortfolioSingleStrand(layer, x1, y1, x2, y2, skipAnimation ? 0 : 1.2 + (Math.random() * 0.6));
  }

  // Fade in the layers
  setTimeout(() => {
    const layers = document.querySelectorAll('.portfolio-web-layer');
    layers.forEach(el => el.classList.add('show'));
  }, 100);
}

function generatePortfolioWeb(containerId, options) {
  const container = $(containerId);
  if (!container) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const W = window.innerWidth;
  const H = window.innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.position = 'absolute';
  svg.style.inset = '0';
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.pointerEvents = 'none';
  svg.classList.add('portfolio-procedural-web');

  const { cx, cy, startAngle, endAngle, radius, spokesCount, ringsCount } = options;
  const strokeColor = options.strokeColor || 'rgba(255, 255, 255, 0.2)';
  const strokeWidth = options.strokeWidth || 0.5;

  const angles = [];
  const delta = (endAngle - startAngle) / (spokesCount - 1);
  for (let i = 0; i < spokesCount; i++) {
    const noise = (Math.random() - 0.5) * delta * 0.15;
    angles.push(startAngle + i * delta + noise);
  }

  angles.forEach(angle => {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    path.setAttribute('d', `M ${cx} ${cy} L ${x} ${y}`);
    path.setAttribute('stroke', strokeColor);
    path.setAttribute('stroke-width', strokeWidth);
    path.setAttribute('fill', 'none');
    
    path.style.strokeDasharray = radius;
    path.style.strokeDashoffset = radius;
    path.style.transition = `stroke-dashoffset 2.0s cubic-bezier(0.1, 0.9, 0.2, 1) ${options.delay || 0}s`;
    svg.appendChild(path);
    
    setTimeout(() => {
      path.style.strokeDashoffset = '0';
    }, 50);
  });

  for (let r = 0; r < ringsCount; r++) {
    const ringR = (radius / ringsCount) * (r + 1);
    const ringPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    let d = '';

    for (let i = 0; i < spokesCount - 1; i++) {
      const a1 = angles[i];
      const a2 = angles[i + 1];

      const x1 = cx + Math.cos(a1) * ringR;
      const y1 = cy + Math.sin(a1) * ringR;
      const x2 = cx + Math.cos(a2) * ringR;
      const y2 = cy + Math.sin(a2) * ringR;

      if (i === 0) d += `M ${x1} ${y1}`;

      const midX = (x1 + x2) / 2;
      const midY = (y1 + y2) / 2;
      const pull = 0.08 + Math.random() * 0.04;
      const cpX = midX - (midX - cx) * pull;
      const cpY = midY - (midY - cy) * pull;

      d += ` Q ${cpX} ${cpY} ${x2} ${y2}`;
    }

    ringPath.setAttribute('d', d);
    ringPath.setAttribute('stroke', strokeColor);
    ringPath.setAttribute('stroke-width', strokeWidth);
    ringPath.setAttribute('fill', 'none');
    
    ringPath.style.opacity = '0';
    ringPath.style.transition = `opacity 1.5s ease ${options.delay + 0.4}s`;
    svg.appendChild(ringPath);
    
    setTimeout(() => {
      ringPath.style.opacity = '1';
    }, 50);
  }

  container.appendChild(svg);
}

function drawPortfolioSingleStrand(containerId, x1, y1, x2, y2, delay = 0) {
  const container = $(containerId);
  if (!container) return;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const W = window.innerWidth;
  const H = window.innerHeight;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.position = 'absolute';
  svg.style.inset = '0';
  svg.style.width = '100%';
  svg.style.height = '100%';
  svg.style.pointerEvents = 'none';
  svg.classList.add('portfolio-procedural-web');

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;
  const cpX = midX + (Math.random() - 0.5) * 15;
  const cpY = midY + 12;

  path.setAttribute('d', `M ${x1} ${y1} Q ${cpX} ${cpY} ${x2} ${y2}`);
  path.setAttribute('stroke', 'rgba(255, 255, 255, 0.12)');
  path.setAttribute('stroke-width', '0.4');
  path.setAttribute('fill', 'none');

  const length = Math.hypot(x2 - x1, y2 - y1);
  path.style.strokeDasharray = length;
  path.style.strokeDashoffset = length;
  path.style.transition = `stroke-dashoffset 2.2s cubic-bezier(0.1, 0.9, 0.2, 1) ${delay}s`;
  
  svg.appendChild(path);
  container.appendChild(svg);

  setTimeout(() => {
    path.style.strokeDashoffset = '0';
  }, 50);
}
