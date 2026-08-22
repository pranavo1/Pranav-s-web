/* ============================================================
   PRANAV DHATRAK — CYBERSECURITY PORTFOLIO
   Cinematic Redesign — script.js
============================================================ */

'use strict';

// ============================================================
// REFS & HELPERS
// ============================================================
const $ = id => document.getElementById(id);
const $$ = sel => document.querySelectorAll(sel);

// ============================================================
// GLOBAL STATE
// ============================================================
let mouseX = window.innerWidth / 2;
let mouseY = window.innerHeight / 2;
let introActive = true;

// ============================================================
// INITIALIZATION
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initIntroScreen();
  initEnterWebBtn();
  initNavbar();
  initScrollProgress();
  initTimeline();
  initSkills();
  initReveal();
});

// ============================================================
// 1. CUSTOM CURSOR & GLOWING CANVAS TRAIL
// ============================================================
function initCursor() {
  const cursor = $('cursor');
  const cursorRing = $('cursorRing');
  const canvas = $('trailCanvas');

  if (!cursor || !canvas) return;

  // Disable on mobile/touch screens
  if (window.matchMedia('(hover:none),(pointer:coarse)').matches) {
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

    // Add trail point
    trail.push({
      x: mouseX,
      y: mouseY,
      a: 1.0, // Alpha
      r: 3.5  // Size
    });

    if (trail.length > 25) trail.shift();
  }, { passive: true });

  // Add hovering class to body on interactive elements
  const interactives = 'a, button, input, textarea, [onclick], .gi, .pow-card, .id-card';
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
    ctx.clearRect(0, 0, W, H);

    // Draw spiderweb dot connection trail
    if (trail.length > 1) {
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < trail.length - 1; i++) {
        ctx.lineTo(trail[i].x, trail[i].y);
      }
      ctx.stroke();

      trail.forEach((pt) => {
        pt.a -= 0.035; 
        pt.r -= 0.09;  
        if (pt.a <= 0 || pt.r <= 0) return;

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${pt.a * 0.45})`;
        ctx.fill();
      });
    }

    // Lerp cursor dot
    curX += (mouseX - curX) * 0.25;
    curY += (mouseY - curY) * 0.25;
    cursor.style.left = `${curX}px`;
    cursor.style.top = `${curY}px`;

    // Lerp cursor ring (slow lag)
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
  const portrait = $('introPortrait');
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
  initProceduralWebs(false);

  // Fade-in status badge
  setTimeout(() => {
    if (badge) badge.classList.add('show');
  }, 300);

  let resizeTimeout;
  window.addEventListener('resize', () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
    
    // Regenerate procedural webs on resize for a perfect fit
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (introActive) {
        initProceduralWebs(true); // Skip slow load animation on resize
      }
    }, 150);
  }, { passive: true });

  // Floating particles inside intro screen
  const particles = [];
  const count = Math.min(30, Math.floor(W / 45));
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

  window.addEventListener('mousemove', e => {
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    targetParallaxX = (e.clientX - cx) / cx; // -1 to 1
    targetParallaxY = (e.clientY - cy) / cy; // -1 to 1
  }, { passive: true });

  function loop() {
    animTime += 0.006; // Controls pace of continuous 4D breathing

    // Smoothly interpolate mouse positions (lerping prevents layout jitter)
    currentParallaxX += (targetParallaxX - currentParallaxX) * 0.08;
    currentParallaxY += (targetParallaxY - currentParallaxY) * 0.08;

    if (introActive) {
      // --- STAGE 1: INTRO ANIMATIONS ---
      ctx.clearRect(0, 0, W, H);

      // 1. Calculate and apply interactive 3D-4D transforms on web layers
      // Background webs layer (translates in Z-depth at -150px)
      if (bgLayer) {
        const bgOscX = Math.sin(animTime) * 8;
        const bgOscY = Math.cos(animTime) * 6;
        const bgRot = Math.sin(animTime * 0.6) * 1.5;
        const bgScale = 1.0 + Math.sin(animTime * 0.4) * 0.015;
        bgLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * 16 + bgOscX}px, ${currentParallaxY * 16 + bgOscY}px, -150px) rotateX(${currentParallaxY * -3 + bgRot}deg) rotateY(${currentParallaxX * 4 + bgRot}deg) scale(${bgScale})`;
      }

      // Midground webs layer (Z-depth at 0px)
      if (midLayer) {
        const midOscX = Math.cos(animTime * 0.9) * 12;
        const midOscY = Math.sin(animTime * 0.8) * 9;
        const midRot = Math.cos(animTime * 0.7) * -2;
        const midScale = 1.0 + Math.cos(animTime * 0.5) * 0.025;
        midLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -24 + midOscX}px, ${currentParallaxY * -24 + midOscY}px, 0px) rotateX(${currentParallaxY * 4 + midRot}deg) rotateY(${currentParallaxX * -5 + midRot}deg) scale(${midScale})`;
      }

      // Foreground webs layer (translates in Z-depth at +120px)
      if (fgLayer) {
        const fgOscX = Math.sin(animTime * 1.2) * 18;
        const fgOscY = Math.cos(animTime * 1.1) * 14;
        const fgRot = Math.sin(animTime * 0.9) * 3;
        const fgScale = 1.0 + Math.sin(animTime * 0.6) * 0.035;
        fgLayer.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -38 + fgOscX}px, ${currentParallaxY * -38 + fgOscY}px, 120px) rotateX(${currentParallaxY * 7 + fgRot}deg) rotateY(${currentParallaxX * -8 + fgRot}deg) scale(${fgScale})`;
      }

      // 3D Portrait Wrap rotation and sway sines (placed between layers)
      if (portraitWrap) {
        portraitWrap.style.transform = `translateY(-50%) translate(${currentParallaxX * -9}px, ${currentParallaxY * -9}px) rotateX(${currentParallaxY * -5 + Math.sin(animTime * 0.7) * 1.2}deg) rotateY(${currentParallaxX * 6 + Math.cos(animTime * 0.7) * 1.2}deg)`;
      }

      // Parallax background image (deep cover layout sways)
      if (bgWrap) {
        bgWrap.style.transform = `translate(${currentParallaxX * 5 + Math.sin(animTime * 0.25) * 1.5}px, ${currentParallaxY * 5 + Math.cos(animTime * 0.25) * 1.5}px) scale(${1.01 + Math.sin(animTime * 0.15) * 0.004})`;
      }

      // Content text parallax translation
      if (introContent) {
        introContent.style.transform = `translate(${currentParallaxX * -4}px, ${currentParallaxY * -4}px)`;
      }

      // 2. Draw floating particles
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

      // 3. Draw canvas web bursts
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.progress += (1.0 - b.progress) * 0.12; // grow rapidly
        b.alpha -= 0.016; // fade out slowly

        if (b.alpha <= 0) {
          activeBursts.splice(i, 1);
        } else {
          drawWebBurst(ctx, b);
        }
      }
    } else {
      // --- STAGE 3: PORTFOLIO BACKDROP WEBS ANIMATIONS ---
      const pwBg = $('pwBg');
      const pwMid = $('pwMid');
      const pwFg = $('pwFg');

      if (pwBg) {
        const bgOscX = Math.sin(animTime * 0.7) * 6;
        const bgOscY = Math.cos(animTime * 0.7) * 4;
        const bgRot = Math.sin(animTime * 0.5) * 1.0;
        const bgScale = 1.0 + Math.sin(animTime * 0.3) * 0.012;
        pwBg.style.transform = `perspective(1000px) translate3d(${currentParallaxX * 10 + bgOscX}px, ${currentParallaxY * 10 + bgOscY}px, -120px) rotateX(${currentParallaxY * -2 + bgRot}deg) rotateY(${currentParallaxX * 3 + bgRot}deg) scale(${bgScale})`;
      }
      if (pwMid) {
        const midOscX = Math.cos(animTime * 0.8) * 9;
        const midOscY = Math.sin(animTime * 0.8) * 6;
        const midRot = Math.cos(animTime * 0.6) * -1.2;
        const midScale = 1.0 + Math.cos(animTime * 0.4) * 0.018;
        pwMid.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -18 + midOscX}px, ${currentParallaxY * -18 + midOscY}px, 0px) rotateX(${currentParallaxY * 3 + midRot}deg) rotateY(${currentParallaxX * -4 + midRot}deg) scale(${midScale})`;
      }
      if (pwFg) {
        const fgOscX = Math.sin(animTime * 1.0) * 14;
        const fgOscY = Math.cos(animTime * 1.0) * 10;
        const fgRot = Math.sin(animTime * 0.8) * 2.0;
        const fgScale = 1.0 + Math.sin(animTime * 0.5) * 0.025;
        pwFg.style.transform = `perspective(1000px) translate3d(${currentParallaxX * -28 + fgOscX}px, ${currentParallaxY * -28 + fgOscY}px, 80px) rotateX(${currentParallaxY * 5 + fgRot}deg) rotateY(${currentParallaxX * -6 + fgRot}deg) scale(${fgScale})`;
      }
    }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  // Trigger web burst at click/touch origin
  function triggerBurst(e) {
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = canvas.getBoundingClientRect();
    const bx = clientX - rect.left;
    const by = clientY - rect.top;

    // Generate spark particles flying outward
    const sparks = [];
    const sparkCount = 12 + Math.floor(Math.random() * 8);
    for (let i = 0; i < sparkCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.0 + Math.random() * 4.0;
      sparks.push({
        x: bx,
        y: by,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 0.8 + Math.random() * 1.3
      });
    }

    activeBursts.push({
      x: bx,
      y: by,
      progress: 0,
      alpha: 1.0,
      radials: 10 + Math.floor(Math.random() * 6),
      rings: 3 + Math.floor(Math.random() * 2),
      maxRadius: 110 + Math.random() * 50,
      sparkParticles: sparks
    });
  }

  intro.addEventListener('mousedown', triggerBurst, { passive: true });
  intro.addEventListener('touchstart', triggerBurst, { passive: true });

}

function drawWebBurst(ctx, burst) {
  const { x, y, progress, alpha, radials, rings, maxRadius, sparkParticles } = burst;

  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.72})`;
  ctx.lineWidth = 0.8;

  const currentR = maxRadius * progress;

  // Draw radial spokes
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

  // Draw concentric sagging rings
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

        if (i === 0) {
          ctx.moveTo(x1, y1);
        }

        // Sag control point pulled slightly towards center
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

  // Update & Draw Sparks
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha * 0.95})`;
  sparkParticles.forEach(sp => {
    sp.x += sp.vx;
    sp.y += sp.vy;
    sp.vx *= 0.93; // friction
    sp.vy *= 0.93;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  });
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

  // 1. Web 1 (Top Left) -> wl-fg (Near Layer)
  generateProceduralWeb('wlFg', {
    cx: 0,
    cy: 0,
    startAngle: 0,
    endAngle: Math.PI / 2,
    radius: Math.max(W, H) * (isMobile ? 0.28 : 0.38),
    spokesCount: isMobile ? 5 : 7,
    ringsCount: isMobile ? 4 : 7,
    strokeColor: 'rgba(255, 255, 255, 0.35)',
    strokeWidth: 0.65,
    delay: skipAnimation ? 0 : 0.3
  });

  // 2. Web 2 (Top Right) -> wl-mid (Mid Layer)
  generateProceduralWeb('wlMid', {
    cx: W,
    cy: 0,
    startAngle: Math.PI / 2,
    endAngle: Math.PI,
    radius: Math.max(W, H) * (isMobile ? 0.30 : 0.42),
    spokesCount: isMobile ? 5 : 8,
    ringsCount: isMobile ? 5 : 8,
    strokeColor: 'rgba(255, 255, 255, 0.22)',
    strokeWidth: 0.55,
    delay: skipAnimation ? 0 : 0.6
  });

  // 3. Web 3 (Behind Portrait) -> wl-bg (Far Layer)
  const portraitCX = isMobile ? W * 0.5 : W * 0.74;
  const portraitCY = isMobile ? H * 0.65 : H * 0.48;
  generateProceduralWeb('wlBg', {
    cx: portraitCX,
    cy: portraitCY,
    startAngle: 0,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.22 : 0.32),
    spokesCount: isMobile ? 8 : 12,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.12)',
    strokeWidth: 0.45,
    delay: skipAnimation ? 0 : 0.9
  });

  // 4. Web 4 (Bottom Left) -> wl-mid (Mid Layer)
  generateProceduralWeb('wlMid', {
    cx: 0,
    cy: H,
    startAngle: Math.PI * 1.5,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.25 : 0.34),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.22)',
    strokeWidth: 0.5,
    delay: skipAnimation ? 0 : 1.1
  });

  // 5. Web 5 (Bottom Right) -> wl-fg (Near Layer)
  generateProceduralWeb('wlFg', {
    cx: W,
    cy: H,
    startAngle: Math.PI,
    endAngle: Math.PI * 1.5,
    radius: Math.max(W, H) * (isMobile ? 0.28 : 0.36),
    spokesCount: isMobile ? 5 : 7,
    ringsCount: isMobile ? 5 : 7,
    strokeColor: 'rgba(255, 255, 255, 0.30)',
    strokeWidth: 0.6,
    delay: skipAnimation ? 0 : 1.3
  });

  // 6. Web 6 (Top Center Edge) -> wl-bg (Far Layer)
  generateProceduralWeb('wlBg', {
    cx: W * 0.5,
    cy: 0,
    startAngle: Math.PI * 0.25,
    endAngle: Math.PI * 0.75,
    radius: Math.max(W, H) * (isMobile ? 0.20 : 0.28),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 3 : 5,
    strokeColor: 'rgba(255, 255, 255, 0.10)',
    strokeWidth: 0.45,
    delay: skipAnimation ? 0 : 0.45
  });

  // 7. Web 7 (Left Edge Center) -> wl-mid (Mid Layer)
  generateProceduralWeb('wlMid', {
    cx: 0,
    cy: H * 0.5,
    startAngle: Math.PI * 1.75,
    endAngle: Math.PI * 2.25,
    radius: Math.max(W, H) * (isMobile ? 0.22 : 0.30),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.20)',
    strokeWidth: 0.5,
    delay: skipAnimation ? 0 : 0.75
  });

  // 8. Web 8 (Right Edge Center) -> wl-mid (Mid Layer)
  generateProceduralWeb('wlMid', {
    cx: W,
    cy: H * 0.5,
    startAngle: Math.PI * 0.75,
    endAngle: Math.PI * 1.25,
    radius: Math.max(W, H) * (isMobile ? 0.20 : 0.28),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 4 : 6,
    strokeColor: 'rgba(255, 255, 255, 0.18)',
    strokeWidth: 0.5,
    delay: skipAnimation ? 0 : 1.0
  });

  // 9. Web 9 (Bottom Center Edge) -> wl-bg (Far Layer)
  generateProceduralWeb('wlBg', {
    cx: W * 0.5,
    cy: H,
    startAngle: Math.PI * 1.25,
    endAngle: Math.PI * 1.75,
    radius: Math.max(W, H) * (isMobile ? 0.18 : 0.26),
    spokesCount: isMobile ? 4 : 6,
    ringsCount: isMobile ? 3 : 5,
    strokeColor: 'rgba(255, 255, 255, 0.10)',
    strokeWidth: 0.45,
    delay: skipAnimation ? 0 : 1.2
  });

  // 10. Web 10 (Around/Behind Title Name) -> wl-fg (Near Layer)
  const nameCX = isMobile ? W * 0.5 : W * 0.18;
  const nameCY = isMobile ? H * 0.30 : H * 0.35;
  generateProceduralWeb('wlFg', {
    cx: nameCX,
    cy: nameCY,
    startAngle: 0,
    endAngle: Math.PI * 2,
    radius: Math.max(W, H) * (isMobile ? 0.20 : 0.28),
    spokesCount: isMobile ? 6 : 9,
    ringsCount: isMobile ? 3 : 5,
    strokeColor: 'rgba(255, 255, 255, 0.28)',
    strokeWidth: 0.55,
    delay: skipAnimation ? 0 : 0.5
  });

  // Generate 45 random connecting strands in the background/midground
  const strandCount = isMobile ? 15 : 45;
  for (let i = 0; i < strandCount; i++) {
    const x1 = Math.random() * W;
    const y1 = Math.random() * H;
    const x2 = x1 + (Math.random() - 0.5) * (W * 0.25);
    const y2 = y1 + (Math.random() - 0.5) * (H * 0.25);
    const layer = Math.random() > 0.5 ? 'wlMid' : 'wlBg';
    drawSingleStrand(layer, x1, y1, x2, y2, skipAnimation ? 0 : 1.4 + (Math.random() * 0.6));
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
  svg.style.transition = `opacity 1.5s ease ${options.delay || 0}s`;
  svg.classList.add('procedural-web');

  const { cx, cy, startAngle, endAngle, radius, spokesCount, ringsCount } = options;
  const strokeColor = options.strokeColor || 'rgba(255, 255, 255, 0.25)';
  const strokeWidth = options.strokeWidth || 0.6;

  // Generate spokes
  const angles = [];
  const delta = (endAngle - startAngle) / (spokesCount - 1);
  for (let i = 0; i < spokesCount; i++) {
    const noise = (Math.random() - 0.5) * delta * 0.2;
    angles.push(startAngle + i * delta + noise);
  }

  // Draw spoke strands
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

  // Draw concentric sagging rings (curves)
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

      if (i === 0) {
        d += `M ${x1} ${y1}`;
      }

      // Pulled inward toward center for curved sag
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
    ringPath.style.transition = `opacity 1.5s ease ${options.delay + 0.5}s`;
    svg.appendChild(ringPath);
    
    setTimeout(() => {
      ringPath.style.opacity = '1';
    }, 50);
  }

  // Hanging loose fibers
  const detailCount = Math.random() > 0.5 ? 2 : 1;
  for (let i = 0; i < detailCount; i++) {
    const randomSpoke = Math.floor(Math.random() * (spokesCount - 1));
    const angle = (angles[randomSpoke] + angles[randomSpoke + 1]) / 2;
    const rStart = radius * (0.4 + Math.random() * 0.4);
    const rLen = radius * (0.08 + Math.random() * 0.12);

    const x1 = cx + Math.cos(angle) * rStart;
    const y1 = cy + Math.sin(angle) * rStart;
    
    const x2 = x1 + (Math.random() - 0.5) * 12;
    const y2 = y1 + rLen + Math.random() * 8;

    const detailPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    detailPath.setAttribute('d', `M ${x1} ${y1} Q ${(x1+x2)/2 + (Math.random()-0.5)*5} ${(y1+y2)/2} ${x2} ${y2}`);
    detailPath.setAttribute('stroke', strokeColor);
    detailPath.setAttribute('stroke-width', strokeWidth * 0.8);
    detailPath.setAttribute('fill', 'none');
    
    detailPath.style.opacity = '0';
    detailPath.style.transition = `opacity 1.5s ease ${options.delay + 0.8}s`;
    svg.appendChild(detailPath);
    
    setTimeout(() => {
      detailPath.style.opacity = '1';
    }, 50);
  }

  container.appendChild(svg);

  setTimeout(() => {
    svg.style.opacity = '1';
  }, 100);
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
  const cpX = midX + (Math.random() - 0.5) * 15;
  const cpY = midY + 12;

  path.setAttribute('d', `M ${x1} ${y1} Q ${cpX} ${cpY} ${x2} ${y2}`);
  path.setAttribute('stroke', 'rgba(255, 255, 255, 0.16)');
  path.setAttribute('stroke-width', '0.45');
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

// ============================================================
// 3. ENTER WEB BUTTON & EXPANSION TRANSITION
// ============================================================
function initEnterWebBtn() {
  const btn = $('enterWebBtn');
  const trans = $('webTransition');
  const canvas = $('wtCanvas');
  const flash = $('wtFlash');

  if (!btn || !trans || !canvas) return;

  const ctx = canvas.getContext('2d');

  btn.addEventListener('click', () => {
    // 1. Initialise transition viewport size
    let W = canvas.width = window.innerWidth;
    let H = canvas.height = window.innerHeight;
    trans.style.display = 'flex';
    trans.style.opacity = '1';
    trans.style.transition = 'opacity 0.25s ease';

    let progress = 0;
    let flashTriggered = false;

    // Draw expanding spiderweb transition (cartoon style with sagging webs)
    function drawTransitionWeb(t) {
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2;
      const cy = H / 2;
      const maxR = Math.max(W, H) * 1.15;
      const spokes = 18;
      const rings = 12;

      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.max(0, 1.1 - t * 0.85)})`;
      ctx.lineWidth = 1.0;

      // Draw spoke strands
      for (let i = 0; i < spokes; i++) {
        const angle = (i / spokes) * Math.PI * 2;
        const len = maxR * Math.min(t * 1.35, 1);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(angle) * len, cy + Math.sin(angle) * len);
        ctx.stroke();
      }

      // Draw concentric cartoon sagging rings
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

          if (i === 0) {
            ctx.moveTo(x1, y1);
          }
          
          // Calculate control point sagging toward center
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
      // Slower progress step for a more dramatic entrance
      progress += 0.016;
      drawTransitionWeb(progress);

      // Camera flies through web + triggers camera flash
      if (progress >= 0.65 && !flashTriggered) {
        flashTriggered = true;
        flash.style.opacity = '1';
        flash.style.transition = 'none';

        // Stage transition
        introActive = false;
        $('introScreen').style.display = 'none';
        
        // Start Stage 2 Hanging Card
        initHangingCard();

        setTimeout(() => {
          flash.style.opacity = '0';
          flash.style.transition = 'opacity 1s cubic-bezier(0.1, 0.9, 0.2, 1)';
        }, 50);
      }

      if (progress < 1.4) {
        requestAnimationFrame(animateTransition);
      } else {
        trans.style.opacity = '0';
        trans.style.transition = 'opacity 0.6s ease';
        setTimeout(() => {
          trans.style.display = 'none';
          ctx.clearRect(0, 0, W, H);
        }, 600);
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

  if (!scene || !wrap || !card || !strandPath) return;

  scene.style.display = 'flex';

  let W = window.innerWidth;
  let H = window.innerHeight;

  // Spring physics variables
  let x = 0;
  let y = -H - 300; // Start high off-screen
  let vx = 0;
  let vy = 0;
  let targetX = 0;
  let targetY = 0;
  let targetScale = 1.0;
  let currentScale = 1.0;
  const k = 0.024;    // Spring tension
  const damping = 0.86; // Drag friction

  // Dynamic web thread anchor variables
  let targetAnchorX = W / 2;
  let anchorX = W / 2;

  // Dynamic sway variables
  let swayX = 0;
  let swayAngle = 0;
  let idleTimer = 0;
  let settled = false;

  window.addEventListener('resize', () => {
    W = window.innerWidth;
    H = window.innerHeight;
    if (settled) {
      const isDesktop = W > 768;
      if (isDesktop) {
        targetX = W / 2 - 180;
        targetY = -H / 2 + 250;
        targetScale = 0.52;
        targetAnchorX = W - 180;
      } else {
        targetX = 0;
        targetY = -H / 2 + 160;
        targetScale = 0.45;
        targetAnchorX = W / 2;
      }
    } else {
      targetAnchorX = W / 2;
    }
  }, { passive: true });

  // Track mouse coordinates over card for 3D tilt
  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const mx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2); // -1 to 1
    const my = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);  // -1 to 1

    card.style.transform = `perspective(1200px) rotateX(${my * -10}deg) rotateY(${mx * 12}deg) translateZ(10px)`;
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg) translateZ(0px)';
  });

  function physicsLoop() {
    if (!introActive) {
      idleTimer += 0.022;

      // 1. Spring Calculations (horizontal and vertical)
      const dx = targetX - x;
      const dy = targetY - y;
      const ax = dx * k;
      const ay = dy * k;
      vx = (vx + ax) * damping;
      vy = (vy + ay) * damping;
      x += vx;
      y += vy;

      // Interpolate scale & top thread anchor position
      currentScale += (targetScale - currentScale) * 0.05;
      anchorX += (targetAnchorX - anchorX) * 0.05;

      // 2. Hanging Swaying Logic (keeps card swaying continuously)
      if (settled) {
        // Continuous left-right sway
        swayX = Math.sin(idleTimer * 1.5) * 16;
        swayAngle = Math.cos(idleTimer * 1.5) * 4.5;
      } else {
        // Drop swing decay
        const swayLimit = Math.max(8, Math.abs(vy) * 2.8);
        swayX = Math.sin(idleTimer * 2.5) * swayLimit;
        swayAngle = Math.cos(idleTimer * 2.5) * (swayLimit * 0.4);
      }

      // Update Card Wrapper positioning & scale
      wrap.style.transform = `translate(${x + swayX}px, ${y}px) rotate(${swayAngle}deg) scale(${currentScale})`;

      // Apply forward/back rotateX tilt based on velocity drag (during initial drop only)
      if (!settled) {
        const velTilt = Math.max(-20, Math.min(20, -vy * 0.7));
        card.style.transform = `perspective(1200px) rotateX(${velTilt}deg)`;
      }

      // 3. Draw Hanging Web Silk Thread
      const startX = anchorX;
      const startY = 0;
      
      // Slot coordinate on card relative to screen center
      const cardSlotX = W / 2 + x + swayX;
      const cardSlotY = H / 2 + y - (224 * currentScale); 

      // Curve path to simulate realistic rope tension (sagging thread)
      const cpX = (startX + cardSlotX) / 2 + (swayX * 0.2);
      const cpY = cardSlotY * 0.48;

      strandPath.setAttribute('d', `M ${startX} ${startY} Q ${cpX} ${cpY} ${cardSlotX} ${cardSlotY}`);
      if (strandKnot) {
        strandKnot.setAttribute('cx', `${cardSlotX}`);
        strandKnot.setAttribute('cy', `${cardSlotY}`);
      }

      // 4. Settling Check
      if (Math.abs(targetY - y) < 0.15 && Math.abs(vy) < 0.15 && !settled) {
        settled = true;
        y = targetY;
        vy = 0;

        // Start revealing the main portfolio
        setTimeout(() => {
          unlockPortfolio();
        }, 800);
      }

      requestAnimationFrame(physicsLoop);
    }
  }
  requestAnimationFrame(physicsLoop);

  // Transition Stage 2 to Stage 3 portfolio reveal
  function unlockPortfolio() {
    // 1. Move card target coordinates to the right side (or top-center on mobile)
    const isDesktop = W > 768;
    if (isDesktop) {
      targetX = W / 2 - 180;
      targetY = -H / 2 + 250;
      targetScale = 0.52;
      targetAnchorX = W - 180; // Slide top anchor to align with card
    } else {
      targetX = 0;
      targetY = -H / 2 + 160;
      targetScale = 0.45;
      targetAnchorX = W / 2; // Center anchor on mobile
    }

    // Keep thread visible
    strandPath.style.opacity = '1';
    if (strandKnot) {
      strandKnot.style.opacity = '1';
    }

    // 2. Unlock main portfolio container
    const port = $('mainPortfolio');
    port.style.display = 'block';
    initPortfolioWebs();
    
    setTimeout(() => {
      port.style.opacity = '1';
      port.style.transition = 'opacity 1.6s ease';
      document.body.classList.remove('intro-active'); // unlock scrollbars

      // Fade-in navbar links stagger
      const nav = $('navbar');
      if (nav) {
        nav.classList.add('scrolled');
      }
      
      // Trigger animations checks for visible sections
      setTimeout(() => {
        initReveal();
      }, 300);
    }, 100);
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
