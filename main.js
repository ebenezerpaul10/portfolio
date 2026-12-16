import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  CORE_DUMP_ENTRIES,
  DOMAINS_DETAIL,
  LAB_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
  SOC_EVENTS,
} from './portfolioData.js';
import { initPortraitMorph } from './portraitMorph.js';
import { initBackdropStage, initDomainGyroStage } from './stage3d.js';

gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isFinePointer = window.matchMedia?.('(pointer: fine)').matches ?? false;

  // =========================================================================
  // 1. Web Audio Synthesizer (SFX + Optional Ambient Synth)
  // =========================================================================
  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.master = null;
      this.jazzGain = null;
      this.sfxEnabled = !prefersReducedMotion;
      this.jazzEnabled = false;
      this.jazzTimer = null;
      this.chordIdx = 0;
      this.unlocked = false;
    }

    unlock() {
      this.unlocked = true;
      if (this.ctx?.state === 'suspended') this.ctx.resume().catch(() => {});
    }

    ensure() {
      if (!this.unlocked) return null;
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.7;
        this.master.connect(this.ctx.destination);
        this.jazzGain = this.ctx.createGain();
        this.jazzGain.gain.value = 0.08;
        this.jazzGain.connect(this.master);
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return this.ctx;
    }

    playHover() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(640, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.04);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.018, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.05);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.055);
    }

    playClick() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, t);
      osc.frequency.exponentialRampToValueAtTime(310, t + 0.05);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.042, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.065);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.07);
    }

    playKeystroke() {
      if (!this.sfxEnabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(260 + Math.random() * 110, t);
      osc.frequency.exponentialRampToValueAtTime(135, t + 0.022);
      g.gain.setValueAtTime(0.016, t);
      g.gain.exponentialRampToValueAtTime(0.0005, t + 0.028);
      osc.connect(g);
      g.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.032);
    }

    startJazz() {
      this.unlock();
      const ctx = this.ensure();
      if (!ctx || !this.jazzGain || this.jazzEnabled) return;
      this.jazzEnabled = true;
      const prog = [
        [174.61, 220.0, 261.63, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [146.83, 174.61, 220.0, 261.63],
        [130.81, 164.81, 196.0, 246.94],
      ];
      const bar = () => {
        if (!this.jazzEnabled || !this.ctx || !this.jazzGain) return;
        const t = this.ctx.currentTime;
        const notes = prog[this.chordIdx++ % prog.length];
        notes.forEach((f, idx) => {
          const osc = this.ctx.createOscillator();
          const flt = this.ctx.createBiquadFilter();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, t + idx * 0.07);
          flt.type = 'lowpass';
          flt.frequency.setValueAtTime(580, t);
          g.gain.setValueAtTime(0.0001, t + idx * 0.07);
          g.gain.linearRampToValueAtTime(0.06, t + idx * 0.07 + 0.09);
          g.gain.exponentialRampToValueAtTime(0.0005, t + 2.9);
          osc.connect(flt);
          flt.connect(g);
          g.connect(this.jazzGain);
          osc.start(t + idx * 0.07);
          osc.stop(t + 3.0);
        });
      };
      bar();
      this.jazzTimer = window.setInterval(bar, 3100);
    }

    stopJazz() {
      this.jazzEnabled = false;
      if (this.jazzTimer !== null) {
        clearInterval(this.jazzTimer);
        this.jazzTimer = null;
      }
    }
  }

  const soundEngine = new SoundEngine();
  const unlockOnce = () => {
    soundEngine.unlock();
    window.removeEventListener('pointerdown', unlockOnce);
    window.removeEventListener('keydown', unlockOnce);
  };
  window.addEventListener('pointerdown', unlockOnce, { passive: true });
  window.addEventListener('keydown', unlockOnce, { passive: true });

  // =========================================================================
  // 2. Initialize 3D Three.js Stages + Portrait Point-Cloud Morph
  // =========================================================================
  const backdropStage = initBackdropStage();
  const domainGyro = initDomainGyroStage('domainGyroCanvas');
  const portraitMorph = initPortraitMorph({
    canvasId: 'portraitMorphCanvas',
    wrapId: 'portraitCanvasWrap',
    imgId: 'portraitStudioImg',
    coordsId: 'portraitCoords',
  });

  document.querySelectorAll('[data-portrait-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      const mode = btn.getAttribute('data-portrait-mode') || 'repel';
      document.querySelectorAll('[data-portrait-mode]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      portraitMorph.setMode(mode);
    });
  });

  document.getElementById('replayMorphBtn')?.addEventListener('click', () => {
    soundEngine.playClick();
    portraitMorph.replayMorph();
  });

  // =========================================================================
  // 3. Lenis Smooth Scrolling + Scroll Progress Bar
  // =========================================================================
  const progressBar = document.getElementById('scrollProgressBar');
  const bgGridEl = document.getElementById('bgTelemetryGrid');
  let lenis = null;

  if (!prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.09,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, (e.scroll ?? window.scrollY) / maxScroll));
      if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      backdropStage.setScrollProgress(ratio);
      if (bgGridEl) {
        bgGridEl.style.transform = `translate3d(0, ${(-ratio * 90).toFixed(1)}px, 0)`;
      }
    });

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    window.addEventListener(
      'scroll',
      () => {
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        backdropStage.setScrollProgress(ratio);
      },
      { passive: true }
    );
  }

  function jumpToTarget(target) {
    soundEngine.playClick();
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.05, easing: (x) => 1 - Math.pow(1 - x, 3) });
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: target, behavior: 'smooth' });
    }
  }

  // =========================================================================
  // 4. Split-Text Hero Reveal & Scramble Identity
  // =========================================================================
  const SCRAMBLE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_#*+';

  function scrambleReveal(el, targetText, durationMs = 760) {
    if (!el) return;
    if (prefersReducedMotion) {
      el.textContent = targetText;
      return;
    }
    const start = performance.now();
    const len = targetText.length;
    function frame(now) {
      const progress = Math.min(1, (now - start) / durationMs);
      const revealedCount = Math.floor(progress * len);
      let out = '';
      for (let i = 0; i < len; i++) {
        const ch = targetText[i];
        if (ch === ' ' || ch === '/' || ch === '.') {
          out += ch;
        } else if (i < revealedCount) {
          out += ch;
        } else {
          out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
        }
      }
      el.textContent = out;
      if (progress < 1) requestAnimationFrame(frame);
      else el.textContent = targetText;
    }
    requestAnimationFrame(frame);
  }

  document.querySelectorAll('[data-scramble="true"]').forEach((el) => {
    const targetSpan = el.querySelector('span:last-child') || el;
    const orig = targetSpan.textContent.trim();
    el.addEventListener('pointerenter', () => {
      soundEngine.playHover();
      scrambleReveal(targetSpan, orig, 320);
    });
  });

  document.querySelectorAll('.arch-btn').forEach((btn) => {
    const wrap = btn.querySelector('.scramble-wrap');
    if (!wrap) return;
    const orig = wrap.getAttribute('data-scramble-text') || wrap.textContent.trim();
    btn.addEventListener('pointerenter', () => {
      soundEngine.playHover();
      scrambleReveal(wrap, orig, 360);
    });
  });

  // Build split-text masks for Hero Manifesto
  const heroHeadlineEl = document.getElementById('heroSplitHeadline');
  if (heroHeadlineEl) {
    const rawLines = [
      { text: 'Defending networks,', em: [] },
      { text: 'hunting packet & log anomalies,', em: ['packet & log'] },
      { text: 'hardening systems at the wire.', em: ['at the wire.'] },
    ];
    heroHeadlineEl.innerHTML = '';
    rawLines.forEach((lineObj) => {
      const lineMask = document.createElement('span');
      lineMask.className = 'split-line-mask';

      const lineInner = document.createElement('span');
      lineInner.className = 'split-line-inner';

      const words = lineObj.text.split(' ');
      words.forEach((w, wIdx) => {
        const wSpan = document.createElement('span');
        wSpan.className = 'split-word';
        // Check if word falls inside an emphasized phrase
        const isEm = lineObj.em.some((phrase) => phrase.includes(w));
        if (isEm) wSpan.classList.add('is-em');

        // Split characters inside word mask
        for (const ch of w) {
          const cSpan = document.createElement('span');
          cSpan.className = 'split-char';
          cSpan.textContent = ch;
          wSpan.appendChild(cSpan);
        }
        lineInner.appendChild(wSpan);
        if (wIdx < words.length - 1) {
          const sp = document.createTextNode(' ');
          lineInner.appendChild(sp);
        }
      });

      lineMask.appendChild(lineInner);
      heroHeadlineEl.appendChild(lineMask);
    });
  }

  // Preloader -> Split-Text Entrance Choreography
  const preloader = document.getElementById('preloader');
  const preloaderPercent = document.getElementById('preloaderPercent');

  function runHeroEntrance() {
    document.querySelectorAll('[data-decode]').forEach((el, idx) => {
      const target = el.getAttribute('data-decode') || el.textContent;
      window.setTimeout(() => scrambleReveal(el, target, 620), idx * 80);
    });

    if (prefersReducedMotion) return;

    const chars = document.querySelectorAll('#heroSplitHeadline .split-char');
    if (chars.length) {
      gsap.fromTo(
        chars,
        { yPercent: 120, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.011,
          ease: 'expo.out',
          clearProps: 'transform',
        }
      );
    }

    gsap.fromTo(
      '.hero-fade-in',
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.85, stagger: 0.09, delay: 0.25, ease: 'power3.out' }
    );
  }

  function finishPreloader() {
    if (!document.body.classList.contains('is-preloading')) return;
    if (preloader) preloader.classList.add('is-done');
    document.body.classList.remove('is-preloading');
    document.body.classList.add('is-ready');
    runHeroEntrance();
  }

  if (prefersReducedMotion) {
    finishPreloader();
  } else {
    const preStart = performance.now();
    const tickPre = (now) => {
      const pct = Math.min(100, Math.floor(((now - preStart) / 360) * 100));
      if (preloaderPercent) preloaderPercent.textContent = `${String(pct).padStart(2, '0')}%`;
      if (pct < 100) requestAnimationFrame(tickPre);
      else finishPreloader();
    };
    requestAnimationFrame(tickPre);
    window.setTimeout(finishPreloader, 550);
  }

  document.getElementById('mainId')?.addEventListener('click', () => {
    soundEngine.playClick();
    document.querySelectorAll('#mainId [data-decode]').forEach((el, idx) => {
      const target = el.getAttribute('data-decode') || el.textContent;
      window.setTimeout(() => scrambleReveal(el, target, 780), idx * 100);
    });
  });

  // =========================================================================
  // 5. Scroll Animations: Counters, Clip-Path Wipes, 3D Tilt & Scroll Reveals
  // =========================================================================
  if (!prefersReducedMotion) {
    // Section header clip-path wipes
    document.querySelectorAll('.clip-wipe').forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(0 0 100% 0)', y: 26, opacity: 0.2 },
        {
          clipPath: 'inset(0 0 0% 0)',
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        }
      );
    });

    // Reveal-on-scroll cards (fade + translate + slight 3D rotateX)
    document.querySelectorAll('.reveal-card').forEach((card, i) => {
      gsap.fromTo(
        card,
        { y: 34, opacity: 0, rotateX: 6 },
        {
          y: 0,
          opacity: 1,
          rotateX: 0,
          duration: 0.78,
          delay: (i % 3) * 0.06,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        }
      );
    });

    // Animated telemetry metric counters
    document.querySelectorAll('[data-count-to]').forEach((counterEl) => {
      const targetVal = Number(counterEl.getAttribute('data-count-to') || 0);
      const pad = Number(counterEl.getAttribute('data-count-pad') || 2);
      const suffix = counterEl.getAttribute('data-count-suffix') || '';
      const obj = { val: 0 };
      gsap.to(obj, {
        val: targetVal,
        duration: 1.35,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: counterEl,
          start: 'top 90%',
          once: true,
        },
        onUpdate: () => {
          const n = Math.round(obj.val);
          counterEl.textContent = `${String(n).padStart(pad, '0')}${suffix}`;
        },
      });
    });
  }

  // Subtle interactive 3D pointer tilt for cards & tiles
  function attachTilt(el, maxDeg = 4.5) {
    if (!isFinePointer || prefersReducedMotion) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
      const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
      el.style.transform = `perspective(820px) rotateX(${(ny * maxDeg).toFixed(2)}deg) rotateY(${(nx * maxDeg).toFixed(2)}deg) translateY(-3px)`;
    });
    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
    });
  }

  document.querySelectorAll('.tilt-card').forEach((card) => attachTilt(card, 3.8));

  // =========================================================================
  // 6. Navigation Active Section Tracking & Reticle Cursor
  // =========================================================================
  const chapterIds = ['hero', 'ops', 'domains', 'labs', 'arsenal', 'contact'];

  function setActiveNav(curId) {
    document.querySelectorAll('.site-nav__link').forEach((a) => {
      a.classList.toggle('active', a.getAttribute('data-chapter') === curId);
    });
    document.querySelectorAll('.rail-pip').forEach((p) => {
      p.classList.toggle('is-active', p.getAttribute('data-rail-target') === curId);
    });
  }

  function updateActiveNavFromViewport() {
    const probe = (window.innerHeight || 900) * 0.42;
    let curId = chapterIds[0];
    for (let i = 0; i < chapterIds.length; i++) {
      const el = document.getElementById(chapterIds[i]);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= probe) {
        curId = chapterIds[i];
      }
    }
    setActiveNav(curId);
  }
  window.addEventListener('scroll', updateActiveNavFromViewport, { passive: true });
  updateActiveNavFromViewport();

  document.querySelectorAll('[data-chapter-jump], .site-nav__link').forEach((el) => {
    el.addEventListener('click', (e) => {
      const id = el.getAttribute('data-chapter-jump') || el.getAttribute('data-chapter');
      if (id) {
        e.preventDefault();
        jumpToTarget(`#${id}`);
      }
    });
  });

  document.querySelectorAll('.rail-pip').forEach((pip) => {
    pip.addEventListener('click', () => {
      const id = pip.getAttribute('data-rail-target');
      if (id) jumpToTarget(`#${id}`);
    });
  });

  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  menuToggle?.addEventListener('click', () => {
    const open = navLinks?.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
  });
  navLinks?.querySelectorAll('a').forEach((a) => {
    a.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Reticle Cursor
  const cursorLayer = document.getElementById('customCursorLayer');
  const cursorReticle = document.getElementById('cursorReticle');
  const cursorDiamond = document.getElementById('cursorDiamond');
  if (cursorLayer && cursorReticle && cursorDiamond && isFinePointer && !prefersReducedMotion) {
    const tgt = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: tgt.x, y: tgt.y };
    let prevX = tgt.x;
    let tilt = 0;

    window.addEventListener(
      'mousemove',
      (e) => {
        tgt.x = e.clientX;
        tgt.y = e.clientY;
        cursorLayer.classList.add('is-visible');
        cursorDiamond.style.transform = `translate3d(${tgt.x}px, ${tgt.y}px, 0)`;
      },
      { passive: true }
    );
    window.addEventListener('mousedown', () => cursorReticle.classList.add('is-pressed'));
    window.addEventListener('mouseup', () => cursorReticle.classList.remove('is-pressed'));
    document.addEventListener('mouseleave', () => cursorLayer.classList.remove('is-visible'));
    document.addEventListener('mouseover', (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('.hoverable, a, button, input')) {
        cursorReticle.classList.add('is-hovered');
      }
    });
    document.addEventListener('mouseout', (e) => {
      if (e.target instanceof HTMLElement && e.target.closest('.hoverable, a, button, input')) {
        cursorReticle.classList.remove('is-hovered');
      }
    });

    const tickCursor = () => {
      pos.x += (tgt.x - pos.x) * 0.2;
      pos.y += (tgt.y - pos.y) * 0.2;
      const vx = pos.x - prevX;
      prevX = pos.x;
      tilt += (Math.max(-8, Math.min(8, vx * 0.42)) - tilt) * 0.16;
      cursorReticle.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      requestAnimationFrame(tickCursor);
    };
    requestAnimationFrame(tickCursor);
  }

  // =========================================================================
  // 7. Theme, Toast, Copy & Live Clocks
  // =========================================================================
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const toastEl = document.getElementById('toast');
  let toastTimer = null;
  function triggerToast(msg) {
    if (!toastEl) return;
    if (toastTimer) clearTimeout(toastTimer);
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    toastTimer = window.setTimeout(() => toastEl.classList.remove('show'), 2500);
  }

  async function copyText(val, btn) {
    soundEngine.playClick();
    try {
      await navigator.clipboard.writeText(val);
      triggerToast(`Copied: ${val}`);
      if (btn) {
        const lbl = btn.querySelector('.scramble-wrap') || btn;
        const prev = lbl.textContent;
        lbl.textContent = 'COPIED ✓';
        window.setTimeout(() => {
          lbl.textContent = prev;
        }, 1600);
      }
    } catch {
      window.prompt('Copy:', val);
    }
  }

  const themeToggleBtn = document.getElementById('themeToggleBtn');
  const themeToggleLabel = document.getElementById('themeToggleLabel');
  function setTheme(next) {
    const resolved = next === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    if (themeToggleLabel) themeToggleLabel.textContent = resolved === 'light' ? 'DARK' : 'LIGHT';
    try {
      localStorage.setItem('epg_portfolio_theme', resolved);
    } catch {}
    return resolved;
  }
  themeToggleBtn?.addEventListener('click', () => {
    soundEngine.playClick();
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = setTheme(cur === 'dark' ? 'light' : 'dark');
    triggerToast(`Theme: ${next.toUpperCase()}`);
  });

  const navClock = document.getElementById('navClock');
  const digitalClock = document.getElementById('digitalClock');
  const utcClockBadge = document.getElementById('utcClockBadge');
  function updateClocks() {
    const now = new Date();
    const ist = now.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const utc = now.toLocaleTimeString('en-GB', {
      timeZone: 'UTC',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    if (navClock) navClock.textContent = `CBE ${ist}`;
    if (digitalClock) digitalClock.textContent = ist;
    if (utcClockBadge) utcClockBadge.textContent = `UTC ${utc}`;
  }
  updateClocks();
  window.setInterval(updateClocks, 1000);

  // =========================================================================
  // 8. Act 02: Live Simulated SOC Triage Stream
  // =========================================================================
  const socFeedList = document.getElementById('socFeedList');
  const socVerdictText = document.getElementById('socVerdictText');
  const socStreamToggle = document.getElementById('socStreamToggle');
  const socStreamToggleLabel = document.getElementById('socStreamToggleLabel');
  let socStreamLive = true;
  let socOffset = 0;

  function renderSocFeed() {
    if (!socFeedList) return;
    socFeedList.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const ev = SOC_EVENTS[(socOffset + i) % SOC_EVENTS.length];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'soc-event hoverable';
      btn.innerHTML = `<span class="soc-sev soc-sev--${ev.cls}"></span><span class="soc-msg"></span><span class="soc-time"></span>`;
      btn.children[0].textContent = `[${ev.sev}]`;
      btn.children[1].textContent = ev.msg;
      btn.children[2].textContent = ev.time;
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        socFeedList.querySelectorAll('.soc-event').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (socVerdictText) socVerdictText.textContent = ev.verdict;
      });
      socFeedList.appendChild(btn);
    }
  }
  renderSocFeed();

  window.setInterval(() => {
    if (!socStreamLive) return;
    socOffset = (socOffset + 1) % SOC_EVENTS.length;
    renderSocFeed();
  }, 4200);

  socStreamToggle?.addEventListener('click', () => {
    soundEngine.playClick();
    socStreamLive = !socStreamLive;
    socStreamToggle.classList.toggle('is-live', socStreamLive);
    if (socStreamToggleLabel) socStreamToggleLabel.textContent = socStreamLive ? 'LIVE FEED' : 'PAUSED';
  });

  // =========================================================================
  // 9. Act 03: Pinned Scroll-Driven Storytelling for Domains + Defender/Attacker Toggle
  // =========================================================================
  let activeDomainIdx = 0;
  let activePersp = 'defender';
  let domainsTrigger = null;

  const domainCode = document.getElementById('domainCode');
  const domainStepCounter = document.getElementById('domainStepCounter');
  const domainTitle = document.getElementById('domainTitle');
  const domainSummary = document.getElementById('domainSummary');
  const domainTraceLabel = document.getElementById('domainTraceLabel');
  const domainTraceCode = document.getElementById('domainTraceCode');
  const domainSignals = document.getElementById('domainSignals');
  const domainTools = document.getElementById('domainTools');
  const domainBlueprint = document.getElementById('domainBlueprint');

  function updateDomainContent(idx, animateFade = false) {
    const d = DOMAINS_DETAIL[idx];
    if (!d) return;

    document.querySelectorAll('#domainsList .domain-row').forEach((row) => {
      row.classList.toggle('is-active', Number(row.getAttribute('data-domain-idx')) === idx);
    });

    const applyFields = () => {
      if (domainCode) domainCode.textContent = d.code;
      if (domainStepCounter) domainStepCounter.textContent = `0${idx + 1} / 0${DOMAINS_DETAIL.length}`;
      if (domainTitle) domainTitle.textContent = d.title;
      if (domainSummary) domainSummary.textContent = d.summary;

      const isDef = activePersp === 'defender';
      if (domainTraceLabel) domainTraceLabel.textContent = isDef ? d.defenderLabel : d.attackerLabel;
      if (domainTraceCode) domainTraceCode.textContent = isDef ? d.defenderTrace : d.attackerTrace;

      if (domainSignals) {
        domainSignals.innerHTML = '';
        d.signals.forEach((s) => {
          const li = document.createElement('li');
          li.textContent = s;
          domainSignals.appendChild(li);
        });
      }
      if (domainTools) {
        domainTools.innerHTML = '';
        d.tools.forEach((t) => {
          const span = document.createElement('span');
          span.className = 'tool-cell';
          span.textContent = t;
          domainTools.appendChild(span);
        });
      }
      if (domainBlueprint) {
        domainBlueprint.style.setProperty('--domain-accent', d.accent);
      }
    };

    if (animateFade && domainBlueprint && !prefersReducedMotion) {
      gsap.to(domainBlueprint, {
        opacity: 0.32,
        y: 8,
        duration: 0.14,
        onComplete: () => {
          applyFields();
          gsap.to(domainBlueprint, { opacity: 1, y: 0, duration: 0.24, ease: 'power2.out' });
        },
      });
    } else {
      applyFields();
    }
  }

  function selectDomain(idx, animateFade = true) {
    if (idx === activeDomainIdx && animateFade) return;
    activeDomainIdx = idx;
    updateDomainContent(idx, animateFade);
    domainGyro.setState({ idx, perspective: activePersp });
  }
  updateDomainContent(0, false);

  // ScrollTrigger Pinned Storytelling for Desktop
  const mm = gsap.matchMedia();
  mm.add('(min-width: 960px)', () => {
    const pinEl = document.getElementById('domainsPinStage');
    if (!pinEl) return;

    domainsTrigger = ScrollTrigger.create({
      trigger: pinEl,
      start: 'top 76px',
      end: '+=1900',
      pin: true,
      scrub: 0.45,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        const targetIdx = Math.min(DOMAINS_DETAIL.length - 1, Math.floor(p * DOMAINS_DETAIL.length));
        domainGyro.setState({ idx: targetIdx, progress: p, perspective: activePersp });
        if (targetIdx !== activeDomainIdx) {
          activeDomainIdx = targetIdx;
          updateDomainContent(targetIdx, true);
        }
      },
    });

    return () => {
      domainsTrigger?.kill();
      domainsTrigger = null;
    };
  });

  document.querySelectorAll('#domainsList .domain-row').forEach((row) => {
    const idx = Number(row.getAttribute('data-domain-idx'));
    row.addEventListener('click', () => {
      soundEngine.playClick();
      if (domainsTrigger && domainsTrigger.end > domainsTrigger.start) {
        const targetY =
          domainsTrigger.start +
          ((idx + 0.12) / DOMAINS_DETAIL.length) * (domainsTrigger.end - domainsTrigger.start);
        jumpToTarget(targetY);
      } else {
        selectDomain(idx, true);
      }
    });
  });

  document.querySelectorAll('[data-persp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      activePersp = btn.getAttribute('data-persp') || 'defender';
      document.querySelectorAll('[data-persp]').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      updateDomainContent(activeDomainIdx, false);
      domainGyro.setState({ idx: activeDomainIdx, perspective: activePersp });
    });
  });

  // =========================================================================
  // 10. Act 04: Horizontal Scroll Case Studies Gallery + Slide-Over Dossier
  // =========================================================================
  const labsTrack = document.getElementById('labsTrack');
  const labsProgressFill = document.getElementById('labsGalleryFill');
  let labsScrollTrigger = null;
  let labsCleanupFn = null;

  function renderLabsGallery(filter = 'All') {
    if (!labsTrack) return;
    labsTrack.innerHTML = '';

    const items =
      filter === 'All' ? LAB_PROJECTS : LAB_PROJECTS.filter((p) => p.category === filter);

    items.forEach((lab) => {
      const card = document.createElement('article');
      card.className = 'lab-card tilt-card hoverable';
      card.setAttribute('data-lab-id', lab.id);
      card.innerHTML = `
        <div class="lab-card__top">
          <span class="lab-card__idx">${lab.num}</span>
          <span class="lab-card__badge"></span>
        </div>
        <div class="lab-card__cat"></div>
        <h3 class="lab-card__title"></h3>
        <p class="lab-card__sum"></p>
        <div class="lab-card__pipeline"></div>
        <div class="lab-card__foot">
          <div class="lab-card__stack"></div>
          <button type="button" class="arch-btn lab-open-btn hoverable">
            <span class="arch-btn__body"><span class="scramble-wrap">OPEN DOSSIER</span></span>
            <span class="btn-arrow btn-arrow--up-right" aria-hidden="true">
              <svg viewBox="0 0 16 16"><path d="M3.5 12.5L12.5 3.5M6 3.5H12.5V10"/></svg>
              <svg viewBox="0 0 16 16"><path d="M3.5 12.5L12.5 3.5M6 3.5H12.5V10"/></svg>
            </span>
          </button>
        </div>
      `;

      card.querySelector('.lab-card__badge').textContent = lab.metric;
      card.querySelector('.lab-card__cat').textContent = `${lab.category.toUpperCase()} · ${lab.year}`;
      card.querySelector('.lab-card__title').textContent = lab.title;
      card.querySelector('.lab-card__sum').textContent = lab.summary;

      const pipeEl = card.querySelector('.lab-card__pipeline');
      lab.pipeline.forEach((step, sIdx) => {
        const node = document.createElement('span');
        node.className = 'pipe-step';
        node.textContent = step;
        pipeEl.appendChild(node);
        if (sIdx < lab.pipeline.length - 1) {
          const arr = document.createElement('span');
          arr.className = 'pipe-arrow';
          arr.textContent = '→';
          pipeEl.appendChild(arr);
        }
      });

      const stackEl = card.querySelector('.lab-card__stack');
      lab.stack.slice(0, 4).forEach((s) => {
        const tag = document.createElement('span');
        tag.className = 'tool-cell';
        tag.textContent = s;
        stackEl.appendChild(tag);
      });

      card.addEventListener('click', () => openLabDossier(lab.id));
      attachTilt(card, 3.6);
      labsTrack.appendChild(card);
    });

    setupHorizontalLabs();
  }

  function setupHorizontalLabs() {
    if (labsCleanupFn) {
      labsCleanupFn();
      labsCleanupFn = null;
    }
    const pinWrap = document.getElementById('labsPinWrap');
    const viewport = document.getElementById('labsViewport');
    if (!pinWrap || !viewport || !labsTrack) return;

    gsap.set(labsTrack, { x: 0 });
    if (labsProgressFill) labsProgressFill.style.transform = 'scaleX(0)';

    if (prefersReducedMotion) return;

    const mmLabs = gsap.matchMedia();
    mmLabs.add('(min-width: 960px)', () => {
      const getScrollDist = () => Math.max(0, labsTrack.scrollWidth - viewport.clientWidth);
      if (getScrollDist() <= 20) return;

      const tween = gsap.to(labsTrack, {
        x: () => -getScrollDist(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinWrap,
          start: 'top 92px',
          end: () => `+=${Math.max(520, getScrollDist() + 260)}`,
          pin: true,
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (labsProgressFill) {
              labsProgressFill.style.transform = `scaleX(${self.progress.toFixed(4)})`;
            }
          },
        },
      });
      labsScrollTrigger = tween.scrollTrigger;
    });

    labsCleanupFn = () => {
      mmLabs.revert();
      labsScrollTrigger = null;
    };
  }

  renderLabsGallery('All');

  document.querySelectorAll('#labFilterRow .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#labFilterRow .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      renderLabsGallery(tab.getAttribute('data-filter') || 'All');
      window.setTimeout(() => ScrollTrigger.refresh(), 60);
    });
  });

  // Slide-Over Architectural Case Study / Field Note Dossier
  const dossierBackdrop = document.getElementById('detailModalBackdrop');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  function closeDossier() {
    dossierBackdrop?.setAttribute('hidden', '');
    lenis?.start();
  }

  function openLabDossier(id) {
    const lab = LAB_PROJECTS.find((p) => p.id === id);
    if (!lab || !dossierBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    lenis?.stop();
    modalKicker.textContent = `${lab.category.toUpperCase()} // ${lab.year}`;
    modalTitle.textContent = lab.title;
    modalBody.innerHTML = '';

    const p = document.createElement('p');
    p.textContent = lab.summary;
    modalBody.appendChild(p);

    const hPipe = document.createElement('h4');
    hPipe.textContent = 'ARCHITECTURE PIPELINE';
    modalBody.appendChild(hPipe);

    const pipeBox = document.createElement('div');
    pipeBox.className = 'modal-code-box';
    pipeBox.textContent = lab.pipeline.join('  →  ');
    modalBody.appendChild(pipeBox);

    const hKey = document.createElement('h4');
    hKey.textContent = 'KEY TAKEAWAYS';
    modalBody.appendChild(hKey);

    const ul = document.createElement('ul');
    lab.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    modalBody.appendChild(ul);

    const hStack = document.createElement('h4');
    hStack.textContent = 'TOOLING & STACK';
    modalBody.appendChild(hStack);

    const row = document.createElement('div');
    row.className = 'domain-tools-row';
    lab.stack.forEach((tech) => {
      const s = document.createElement('span');
      s.className = 'tool-cell';
      s.textContent = tech;
      row.appendChild(s);
    });
    modalBody.appendChild(row);

    dossierBackdrop.removeAttribute('hidden');
  }

  function openDumpDossier(id) {
    const dump = CORE_DUMP_ENTRIES.find((d) => d.id === id);
    if (!dump || !dossierBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    lenis?.stop();
    modalKicker.textContent = `${dump.code} · ${dump.readTime}`;
    modalTitle.textContent = dump.title;
    modalBody.innerHTML = '';

    dump.content.forEach((para) => {
      const p = document.createElement('p');
      p.textContent = para;
      modalBody.appendChild(p);
    });

    const hCmd = document.createElement('h4');
    hCmd.textContent = 'ANALYST COMMANDS';
    modalBody.appendChild(hCmd);

    const box = document.createElement('div');
    box.className = 'modal-code-box';
    dump.commands.forEach((cmd) => {
      const row = document.createElement('div');
      row.className = 'modal-cmd-row';
      const code = document.createElement('code');
      code.textContent = `$ ${cmd}`;
      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'chrome-btn hoverable';
      copyBtn.textContent = 'COPY';
      copyBtn.addEventListener('click', () => copyText(cmd, copyBtn));
      row.appendChild(code);
      row.appendChild(copyBtn);
      box.appendChild(row);
    });
    modalBody.appendChild(box);

    dossierBackdrop.removeAttribute('hidden');
  }

  modalCloseBtn?.addEventListener('click', closeDossier);
  dossierBackdrop?.addEventListener('click', (e) => {
    if (e.target === dossierBackdrop) closeDossier();
  });

  // =========================================================================
  // 11. Act 05: Searchable 27-Tool Tactical Matrix & Core Dumps
  // =========================================================================
  const arsenalToolsGrid = document.getElementById('arsenalToolsGrid');
  const arsenalGroupLabel = document.getElementById('arsenalGroupLabel');
  const arsenalHoverCaption = document.getElementById('arsenalHoverCaption');
  const arsenalSearchInput = document.getElementById('arsenalSearchInput');
  let activeZone = 'All';

  function renderArsenal() {
    if (!arsenalToolsGrid || !arsenalGroupLabel || !arsenalHoverCaption) return;
    const query = (arsenalSearchInput?.value || '').trim().toLowerCase();
    arsenalToolsGrid.innerHTML = '';

    const items = [];
    SKILL_GROUPS.forEach((g) => {
      if (activeZone !== 'All' && g.category !== activeZone) return;
      g.items.forEach((it) => {
        if (!query || it.name.toLowerCase().includes(query) || it.role.toLowerCase().includes(query)) {
          items.push({ ...it, group: g.category });
        }
      });
    });

    arsenalGroupLabel.textContent = `${activeZone.toUpperCase()} // ${items.length} TOOLS`;
    if (items.length === 0) {
      arsenalHoverCaption.textContent = `No tools matched "${query}".`;
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-tile hoverable';
      btn.innerHTML = `<span class="tool-tile__name"></span><span class="tool-tile__cat"></span>`;
      btn.children[0].textContent = item.name;
      btn.children[1].textContent = item.group;
      const inspect = () => {
        arsenalToolsGrid.querySelectorAll('.tool-tile').forEach((t) => t.classList.remove('is-active'));
        btn.classList.add('is-active');
        arsenalHoverCaption.textContent = `${item.name} — ${item.role}`;
      };
      btn.addEventListener('mouseenter', () => {
        soundEngine.playHover();
        inspect();
      });
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        inspect();
      });
      attachTilt(btn, 4.2);
      arsenalToolsGrid.appendChild(btn);
    });
  }
  renderArsenal();

  document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeZone = tab.getAttribute('data-zone') || 'All';
      renderArsenal();
    });
  });
  arsenalSearchInput?.addEventListener('input', renderArsenal);

  const coreDumpList = document.getElementById('coreDumpList');
  if (coreDumpList) {
    CORE_DUMP_ENTRIES.forEach((dump) => {
      const row = document.createElement('article');
      row.className = 'dump-row reveal-card hoverable';
      row.setAttribute('data-dump-id', dump.id);
      row.tabIndex = 0;
      row.innerHTML = `
        <div>
          <span class="dump-row__code"></span>
          <h3 class="dump-row__title"></h3>
          <p class="dump-row__excerpt"></p>
        </div>
        <span class="dump-row__meta"></span>
      `;
      row.querySelector('.dump-row__code').textContent = dump.code;
      row.querySelector('.dump-row__title').textContent = dump.title;
      row.querySelector('.dump-row__excerpt').textContent = dump.excerpt;
      row.querySelector('.dump-row__meta').textContent = `${dump.readTime} ↗`;
      row.addEventListener('click', () => openDumpDossier(dump.id));
      row.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openDumpDossier(dump.id);
        }
      });
      coreDumpList.appendChild(row);
    });
  }

  // =========================================================================
  // 12. Interactive Shell (Ops Terminal + Slide-Up Drawer)
  // =========================================================================
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalInput = document.getElementById('terminalInput');
  const terminalSubmitBtn = document.getElementById('terminalSubmitBtn');

  const TABS_OUT = {
    profile: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">whoami --verbose</span></div>
<div class="term-response text-gold">
  [IDENTITY] : ${PROFILE.name} (@${PROFILE.handle})<br />
  [COLLEGE]  : ${PROFILE.institution}<br />
  [FOCUS]    : SOC Triage · Network Forensics · VAPT · DFIR · AppSec<br />
  [OS_SETUP] : ${PROFILE.osPrimary} + ${PROFILE.osSecondary}<br />
  [LOCATION] : ${PROFILE.location} (${PROFILE.timezone})
</div>`,
    nmap: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">nmap -sV ebenezer-paul.sec</span></div>
<div class="term-response">
  PORT &nbsp;&nbsp;&nbsp;&nbsp; STATE &nbsp; SERVICE &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; FOCUS_AREA<br />
  22/tcp &nbsp;&nbsp; open &nbsp;&nbsp; ssh-hardening &nbsp;&nbsp; Kali Hyprland &amp; Dual-Boot Ops<br />
  80/tcp &nbsp;&nbsp; open &nbsp;&nbsp; appsec-http &nbsp;&nbsp;&nbsp;&nbsp; OWASP Top-10 / Burp Suite / FFUF<br />
  443/tcp &nbsp; open &nbsp;&nbsp; net-sec-tls &nbsp;&nbsp;&nbsp;&nbsp; Wireshark / tshark / Wi-Fi Audit<br />
  514/udp &nbsp; open &nbsp;&nbsp; soc-syslog &nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Splunk / Wazuh / Sysmon Triage<br />
  8080/tcp open &nbsp;&nbsp; dfir-forensics &nbsp; Autopsy / Volatility / Memory Lab
</div>`,
    telemetry: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">uname -a</span></div>
<div class="term-response text-ok">
  Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)
</div>`,
    contact: `<div class="term-line"><span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd">netstat --direct-reach</span></div>
<div class="term-response">
  &gt; Email &nbsp;&nbsp;&nbsp;: ${PROFILE.email}<br />
  &gt; Phone &nbsp;&nbsp;&nbsp;: ${PROFILE.phone}<br />
  &gt; GitHub &nbsp;&nbsp;: ${PROFILE.github}<br />
  &gt; LinkedIn : ${PROFILE.linkedin}
</div>`,
  };

  document.querySelectorAll('.tab-cmd').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('.tab-cmd').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      const key = tab.getAttribute('data-tab');
      if (key && TABS_OUT[key] && terminalOutput) {
        terminalOutput.innerHTML = TABS_OUT[key];
      }
    });
  });

  function getShellOutput(cmd) {
    const low = cmd.trim().toLowerCase();
    if (low === 'help') {
      return [
        { kind: 'accent', text: 'Commands: whoami | nmap | cat skills.txt | cat projects.json | uname -a | theme light/dark | clear | exit' },
      ];
    }
    if (low === 'whoami') {
      return [
        { kind: 'accent', text: `${PROFILE.name} (@${PROFILE.handle}) — ${PROFILE.headline}` },
        { kind: 'out', text: `${PROFILE.institution} | ${PROFILE.osPrimary} + ${PROFILE.osSecondary}` },
        { kind: 'out', text: `Email: ${PROFILE.email} | Phone: ${PROFILE.phone}` },
      ];
    }
    if (low.startsWith('nmap')) {
      return [
        { kind: 'accent', text: 'Nmap scan report for ebenezer-paul.sec (127.0.0.1)' },
        { kind: 'out', text: '22/tcp open ssh-hardening | 80/tcp open appsec-http | 443/tcp open net-sec-tls | 514/udp open soc-syslog | 8080/tcp open dfir-forensics' },
      ];
    }
    if (low === 'cat skills.txt' || low === 'skills') {
      const out = [{ kind: 'accent', text: '# === EBENEZER PAUL G // CYBERSECURITY ARSENAL ===' }];
      SKILL_GROUPS.forEach((g) => {
        out.push({ kind: 'accent', text: `[${g.category}]` });
        out.push({ kind: 'out', text: '  ' + g.items.map((i) => i.name).join(' · ') });
      });
      return out;
    }
    if (low === 'cat projects.json' || low === 'labs') {
      return JSON.stringify(
        LAB_PROJECTS.map((p) => ({ id: p.id, title: p.title, category: p.category, stack: p.stack })),
        null,
        2
      )
        .split('\n')
        .map((l) => ({ kind: 'out', text: l }));
    }
    if (low === 'uname -a') {
      return [{ kind: 'out', text: 'Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)' }];
    }
    if (low === 'theme light' || low === 'theme dark') {
      const t = setTheme(low.endsWith('light') ? 'light' : 'dark');
      return [{ kind: 'accent', text: `Theme set to ${t}.` }];
    }
    return [{ kind: 'error', text: `zsh: command not found: ${cmd}. Try 'help'.` }];
  }

  function runInlineCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !terminalOutput) return;
    if (cmd.toLowerCase() === 'clear') {
      terminalOutput.innerHTML = '';
      return;
    }
    const line = document.createElement('div');
    line.className = 'term-line';
    line.innerHTML = `<span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd"></span>`;
    line.querySelector('.term-cmd').textContent = cmd;
    terminalOutput.appendChild(line);

    const resp = document.createElement('div');
    resp.className = 'term-response';
    getShellOutput(cmd).forEach((e) => {
      const d = document.createElement('div');
      if (e.kind === 'accent') d.className = 'text-gold';
      if (e.kind === 'error') d.style.color = '#f87171';
      d.textContent = e.text;
      resp.appendChild(d);
    });
    terminalOutput.appendChild(resp);
    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runInlineCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });
  terminalSubmitBtn?.addEventListener('click', () => {
    if (terminalInput) {
      runInlineCmd(terminalInput.value);
      terminalInput.value = '';
    }
  });

  // Slide-Up Terminal Drawer
  const terminalDrawer = document.getElementById('terminalDrawer');
  const drawerToggleBtn = document.getElementById('drawerToggleBtn');
  const drawerCloseBtn = document.getElementById('drawerCloseBtn');
  const openDrawerHeroBtn = document.getElementById('openDrawerHeroBtn');
  const drawerTerminalBody = document.getElementById('drawerTerminalBody');
  const drawerTerminalInput = document.getElementById('drawerTerminalInput');
  const hist = [];
  let hIdx = -1;

  function setDrawerOpen(open) {
    if (!terminalDrawer || !drawerToggleBtn) return;
    soundEngine.playClick();
    if (open) {
      terminalDrawer.removeAttribute('hidden');
      drawerToggleBtn.classList.add('is-active');
      window.setTimeout(() => drawerTerminalInput?.focus(), 50);
    } else {
      terminalDrawer.setAttribute('hidden', '');
      drawerToggleBtn.classList.remove('is-active');
    }
  }

  function runDrawerCmd(raw) {
    const cmd = raw.trim();
    if (!cmd || !drawerTerminalBody) return;
    hist.unshift(cmd);
    hIdx = -1;
    if (cmd.toLowerCase() === 'clear') {
      drawerTerminalBody.innerHTML = '';
      return;
    }
    if (cmd.toLowerCase() === 'exit') {
      setDrawerOpen(false);
      return;
    }
    const p = document.createElement('pre');
    p.className = 'term-line is-cmd';
    p.textContent = `ebenezer@kali:~$ ${cmd}`;
    drawerTerminalBody.appendChild(p);
    getShellOutput(cmd).forEach((e) => {
      const o = document.createElement('pre');
      o.className = `term-line is-${e.kind}`;
      o.textContent = e.text;
      drawerTerminalBody.appendChild(o);
    });
    drawerTerminalBody.scrollTop = drawerTerminalBody.scrollHeight;
  }

  drawerToggleBtn?.addEventListener('click', () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))));
  drawerCloseBtn?.addEventListener('click', () => setDrawerOpen(false));
  openDrawerHeroBtn?.addEventListener('click', () => setDrawerOpen(true));
  document.querySelectorAll('[data-drawer-cmd]').forEach((c) => {
    c.addEventListener('click', () => {
      const cmd = c.getAttribute('data-drawer-cmd');
      if (cmd) runDrawerCmd(cmd);
    });
  });

  drawerTerminalInput?.addEventListener('keydown', (e) => {
    soundEngine.playKeystroke();
    if (e.key === 'Enter') {
      runDrawerCmd(drawerTerminalInput.value);
      drawerTerminalInput.value = '';
    } else if (e.key === 'ArrowUp' && hist.length) {
      e.preventDefault();
      hIdx = Math.min(hIdx + 1, hist.length - 1);
      drawerTerminalInput.value = hist[hIdx];
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (hIdx > 0) {
        hIdx--;
        drawerTerminalInput.value = hist[hIdx];
      } else {
        hIdx = -1;
        drawerTerminalInput.value = '';
      }
    }
  });

  // =========================================================================
  // 13. Audio Controls, Copy Actions & Command Palette
  // =========================================================================
  const jazzToggleBtn = document.getElementById('jazzToggleBtn');
  const jazzToggleLabel = document.getElementById('jazzToggleLabel');
  const jazzWaveform = document.getElementById('jazzWaveform');
  const sfxToggleBtn = document.getElementById('sfxToggleBtn');
  const sfxToggleLabel = document.getElementById('sfxToggleLabel');

  function syncAudio() {
    jazzToggleBtn?.classList.toggle('is-active', soundEngine.jazzEnabled);
    if (jazzToggleLabel) jazzToggleLabel.textContent = soundEngine.jazzEnabled ? 'AMBIENT: ON' : 'AMBIENT';
    if (jazzWaveform) {
      if (soundEngine.jazzEnabled) jazzWaveform.removeAttribute('hidden');
      else jazzWaveform.setAttribute('hidden', '');
    }
    sfxToggleBtn?.classList.toggle('is-active', soundEngine.sfxEnabled);
    if (sfxToggleLabel) sfxToggleLabel.textContent = `SFX: ${soundEngine.sfxEnabled ? 'ON' : 'OFF'}`;
  }
  syncAudio();

  jazzToggleBtn?.addEventListener('click', () => {
    if (soundEngine.jazzEnabled) soundEngine.stopJazz();
    else soundEngine.startJazz();
    syncAudio();
  });
  sfxToggleBtn?.addEventListener('click', () => {
    soundEngine.sfxEnabled = !soundEngine.sfxEnabled;
    if (soundEngine.sfxEnabled) soundEngine.playClick();
    syncAudio();
  });

  document.getElementById('copyEmailMainBtn')?.addEventListener('click', (e) => copyText(PROFILE.email, e.currentTarget));
  document.getElementById('copyPhoneMainBtn')?.addEventListener('click', (e) => copyText(PROFILE.phone, e.currentTarget));

  const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
  const cmdSearchInput = document.getElementById('cmdSearchInput');
  const cmdResults = document.getElementById('cmdResults');
  const CMD_ITEMS = [
    { label: '01 · Overview & 3D Morph', tag: 'ACT', action: () => jumpToTarget('#hero') },
    { label: '02 · Daily Ops & SOC Stream', tag: 'ACT', action: () => jumpToTarget('#ops') },
    { label: '03 · Five Security Domains', tag: 'ACT', action: () => jumpToTarget('#domains') },
    { label: '04 · Case Studies Horizontal Gallery', tag: 'ACT', action: () => jumpToTarget('#labs') },
    { label: '05 · 27-Tool Arsenal & Field Notes', tag: 'ACT', action: () => jumpToTarget('#arsenal') },
    { label: '06 · Direct Uplink & Contact', tag: 'ACT', action: () => jumpToTarget('#contact') },
    ...LAB_PROJECTS.map((l) => ({ label: `Open Dossier: ${l.title}`, tag: 'LAB', action: () => openLabDossier(l.id) })),
    ...CORE_DUMP_ENTRIES.map((d) => ({ label: `Read Field Note: ${d.title}`, tag: 'NOTE', action: () => openDumpDossier(d.id) })),
    { label: 'Portrait Mode: Cursor Repel', tag: '3D', action: () => document.querySelector('[data-portrait-mode="repel"]')?.click() },
    { label: 'Portrait Mode: Cursor Attract', tag: '3D', action: () => document.querySelector('[data-portrait-mode="attract"]')?.click() },
    { label: 'Portrait Mode: Studio Clarity', tag: '3D', action: () => document.querySelector('[data-portrait-mode="studio"]')?.click() },
    { label: 'Download Resume (PDF)', tag: 'FILE', action: () => window.open(PROFILE.resumeUrl, '_blank') },
    { label: 'Toggle Kali Terminal Shell', tag: 'SHELL', action: () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))) },
    { label: 'Copy Email Address', tag: 'COPY', action: () => copyText(PROFILE.email) },
  ];

  let cmdFiltered = CMD_ITEMS;
  let cmdIdx = 0;
  function renderCmd(q) {
    if (!cmdResults) return;
    const low = q.trim().toLowerCase();
    cmdFiltered = low
      ? CMD_ITEMS.filter((i) => i.label.toLowerCase().includes(low) || i.tag.toLowerCase().includes(low))
      : CMD_ITEMS;
    cmdIdx = 0;
    cmdResults.innerHTML = '';
    cmdFiltered.forEach((it, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `cmd-item hoverable ${idx === 0 ? 'is-active' : ''}`;
      b.innerHTML = `<span></span><span class="cmd-item-tag"></span>`;
      b.children[0].textContent = it.label;
      b.children[1].textContent = it.tag;
      b.addEventListener('click', () => {
        cmdBackdrop?.setAttribute('hidden', '');
        lenis?.start();
        it.action();
      });
      cmdResults.appendChild(b);
    });
  }

  const openCmd = () => {
    if (!cmdBackdrop || !cmdSearchInput) return;
    soundEngine.playClick();
    lenis?.stop();
    cmdBackdrop.removeAttribute('hidden');
    cmdSearchInput.value = '';
    renderCmd('');
    window.setTimeout(() => cmdSearchInput.focus(), 40);
  };
  document.getElementById('cmdPaletteBtn')?.addEventListener('click', openCmd);
  document.getElementById('cmdCloseBtn')?.addEventListener('click', () => {
    cmdBackdrop?.setAttribute('hidden', '');
    lenis?.start();
  });
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) {
      cmdBackdrop.setAttribute('hidden', '');
      lenis?.start();
    }
  });
  cmdSearchInput?.addEventListener('input', () => renderCmd(cmdSearchInput.value));
  cmdSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx + 1) % cmdFiltered.length;
      cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-active', i === cmdIdx));
    } else if (e.key === 'ArrowUp' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx - 1 + cmdFiltered.length) % cmdFiltered.length;
      cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => el.classList.toggle('is-active', i === cmdIdx));
    } else if (e.key === 'Enter' && cmdFiltered[cmdIdx]) {
      e.preventDefault();
      cmdBackdrop?.setAttribute('hidden', '');
      lenis?.start();
      cmdFiltered[cmdIdx].action();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop?.hasAttribute('hidden')) openCmd();
      else {
        cmdBackdrop?.setAttribute('hidden', '');
        lenis?.start();
      }
      return;
    }
    if (e.key === 'Escape') {
      cmdBackdrop?.setAttribute('hidden', '');
      closeDossier();
      lenis?.start();
      return;
    }
    const t = e.target;
    if (t instanceof HTMLElement && ['INPUT', 'TEXTAREA'].includes(t.tagName)) return;
    if (e.key === '`') {
      e.preventDefault();
      setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden')));
    } else if (e.key >= '1' && e.key <= '6' && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      jumpToTarget(`#${chapterIds[Number(e.key) - 1]}`);
    }
  });
});
