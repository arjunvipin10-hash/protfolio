/* ====================================================
   ARJUN V – PORTFOLIO  |  main.js
   ==================================================== */

'use strict';

// ── VERCEL WEB ANALYTICS ────────────────────────────
import { inject } from '@vercel/analytics';
inject();

// ── 1. CURSOR GLOW ──────────────────────────────────
(function initCursor() {
  const glow = document.getElementById('cursorGlow');
  if (!glow) return;
  let mx = 0, my = 0, cx = 0, cy = 0;
  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
  function animate() {
    cx += (mx - cx) * 0.12;
    cy += (my - cy) * 0.12;
    glow.style.left = cx + 'px';
    glow.style.top  = cy + 'px';
    requestAnimationFrame(animate);
  }
  animate();
  // custom cursor dot
  const dot = document.createElement('div');
  dot.style.cssText = `
    width:10px;height:10px;background:#6366f1;border-radius:50%;
    position:fixed;pointer-events:none;z-index:9999;
    transform:translate(-50%,-50%);
    transition:width .2s,height .2s,background .2s;
    mix-blend-mode:screen;
  `;
  document.body.appendChild(dot);
  const ring = document.createElement('div');
  ring.style.cssText = `
    width:32px;height:32px;border:1.5px solid rgba(99,102,241,0.5);border-radius:50%;
    position:fixed;pointer-events:none;z-index:9998;
    transform:translate(-50%,-50%);
    transition:width .15s,height .15s,border-color .2s;
  `;
  document.body.appendChild(ring);

  let rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    dot.style.left = e.clientX + 'px';
    dot.style.top  = e.clientY + 'px';
    rx += (e.clientX - rx) * 0.18;
    ry += (e.clientY - ry) * 0.18;
  });
  function animateRing() {
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    rx += (mx - rx) * 0.1;
    ry += (my - ry) * 0.1;
    requestAnimationFrame(animateRing);
  }
  animateRing();

  // Hover effects
  document.querySelectorAll('a, button, .pill, .project-card, .contact-card, .glass-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      dot.style.width = '16px'; dot.style.height = '16px';
      ring.style.width = '48px'; ring.style.height = '48px';
      ring.style.borderColor = 'rgba(99,102,241,0.9)';
    });
    el.addEventListener('mouseleave', () => {
      dot.style.width = '10px'; dot.style.height = '10px';
      ring.style.width = '32px'; ring.style.height = '32px';
      ring.style.borderColor = 'rgba(99,102,241,0.5)';
    });
  });
})();

// ── 2. NAVBAR ────────────────────────────────────────
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 40) navbar.classList.add('scrolled');
    else                     navbar.classList.remove('scrolled');
  }, { passive: true });

  hamburger && hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section[id]');
  const links    = document.querySelectorAll('.nav-link');
  function onScroll() {
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 120) current = s.id;
    });
    links.forEach(l => {
      l.classList.remove('active');
      if (l.getAttribute('href') === '#' + current) l.classList.add('active');
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();

// ── 3. HERO CANVAS (PARTICLE NETWORK) ────────────────
(function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], mouse = { x: -999, y: -999 };

  const PARTICLE_COUNT = 80;
  const MAX_DIST = 140;
  const COLORS = ['#6366f1', '#06b6d4', '#a855f7'];

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  function Particle() {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.r  = Math.random() * 2 + 1;
    this.color = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.alpha = Math.random() * 0.5 + 0.3;
  }
  Particle.prototype.update = function() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
  };
  Particle.prototype.draw = function() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.fill();
    ctx.globalAlpha = 1;
  };

  function init() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) particles.push(new Particle());
  }

  function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < MAX_DIST) {
          const alpha = (1 - dist / MAX_DIST) * 0.25;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
      // Mouse repulsion
      const mdx = particles[i].x - mouse.x;
      const mdy = particles[i].y - mouse.y;
      const md  = Math.sqrt(mdx * mdx + mdy * mdy);
      if (md < 100) {
        const force = (100 - md) / 100 * 0.8;
        particles[i].vx += (mdx / md) * force * 0.3;
        particles[i].vy += (mdy / md) * force * 0.3;
        const speed = Math.sqrt(particles[i].vx ** 2 + particles[i].vy ** 2);
        if (speed > 2) { particles[i].vx /= speed; particles[i].vy /= speed; }
      }
    }
  }

  function animate() {
    ctx.clearRect(0, 0, W, H);
    drawConnections();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }

  resize();
  init();
  animate();
  window.addEventListener('resize', () => { resize(); init(); });
  document.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
})();

// ── 4. TYPEWRITER ─────────────────────────────────────
(function initTypewriter() {
  const el = document.getElementById('heroType');
  if (!el) return;
  const words = ['Engineer', 'Specialist', 'Automation Expert', 'AI QA Pioneer'];
  let wi = 0, ci = 0, deleting = false;
  function type() {
    const word = words[wi];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci === word.length) { deleting = true; setTimeout(type, 1800); return; }
      setTimeout(type, 70);
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi = (wi + 1) % words.length; }
      setTimeout(type, 40);
    }
  }
  setTimeout(type, 600);
})();

// ── 5. SCROLL REVEAL ──────────��──────────────────────
(function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  const observer = new IntersectionObserver(entries => {
    entries.forEach((entry, idx) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('revealed');
        }, parseInt(delay));
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
  els.forEach((el, i) => {
    el.style.transitionDelay = (i * 0.08) + 's';
    observer.observe(el);
  });
})();

// ── 6. SMOOTH SCROLL & LINK HANDLING ─────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('navLinks').classList.remove('open');
    }
  });
});

// ── 7. HERO STATS COUNTER ANIMATION ─────────────────
(function initCounters() {
  function animateCounter(el, target, suffix, duration) {
    let start = 0;
    const step = (timestamp) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target + suffix;
    };
    requestAnimationFrame(step);
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // All three stats just need to display correctly
        // The 0% and 99.9% are already set; animate if numeric
        observer.disconnect();
      }
    });
  }, { threshold: 0.5 });

  const statsEl = document.querySelector('.hero-stats');
  if (statsEl) observer.observe(statsEl);
})();

// ── 8. CARD TILT EFFECT ──────────────────────────────
(function initTilt() {
  document.querySelectorAll('.glass-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width  / 2;
      const y = e.clientY - rect.top  - rect.height / 2;
      const rX = (-y / rect.height) * 8;
      const rY = ( x / rect.width)  * 8;
      card.style.transform = `perspective(600px) rotateX(${rX}deg) rotateY(${rY}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s ease';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  });
})();

// ── 9. ACTIVE NAV ON LOAD ─────────────────────────────
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  setTimeout(() => { document.body.style.opacity = '1'; }, 50);
});

// ── 10. NOISE OVERLAY (SUBTLE TEXTURE) ───────────────
(function addNoise() {
  const noiseCanvas = document.createElement('canvas');
  noiseCanvas.width  = 256;
  noiseCanvas.height = 256;
  const nc = noiseCanvas.getContext('2d');
  const img = nc.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(Math.random() * 255);
    img.data[i] = img.data[i+1] = img.data[i+2] = v;
    img.data[i+3] = 8;
  }
  nc.putImageData(img, 0, 0);
  const div = document.createElement('div');
  div.style.cssText = `
    position:fixed;inset:0;z-index:9999;pointer-events:none;
    background-image:url(${noiseCanvas.toDataURL()});
    background-repeat:repeat;
    opacity:0.018;
  `;
  document.body.appendChild(div);
})();
