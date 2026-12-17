import {
  CORE_DUMP_ENTRIES,
  DOMAINS_DETAIL,
  LAB_PROJECTS,
  PROFILE,
  SKILL_GROUPS,
  SOC_EVENTS,
  TRAINING_PLATFORMS,
} from './portfolioData.js';

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isFinePointer = !(window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const getIsCompactMobile = () => window.matchMedia?.('(max-width: 767px)').matches ?? false;

  let stage3dPromise = null;
  const loadStage3d = () => {
    if (!stage3dPromise) stage3dPromise = import('./stage3d.js');
    return stage3dPromise;
  };

  let motionPromise = null;
  const loadMotionLibs = () => {
    if (!motionPromise) {
      motionPromise = Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('lenis'),
      ]).then(([gsapMod, stMod, lenisMod]) => {
        const gsapInst = gsapMod.default || gsapMod.gsap;
        const ST = stMod.ScrollTrigger || stMod.default;
        gsapInst.registerPlugin(ST);
        return { gsap: gsapInst, ScrollTrigger: ST, Lenis: lenisMod.default || lenisMod.Lenis };
      });
    }
    return motionPromise;
  };

  function observeNearViewport(el, callback, rootMargin = '460px 0px') {
    if (!el) return;
    if (!('IntersectionObserver' in window)) {
      callback();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          callback();
        }
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(el);
  }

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
  // 2. Lazy-Load Three.js Stages + Portrait Point-Cloud Morph
  // =========================================================================
  let backdropScrollRatio = 0;
  let backdropCtrl = null;
  const backdropStage = {
    setScrollProgress(ratio) {
      backdropScrollRatio = ratio;
      backdropCtrl?.setScrollProgress(ratio);
    },
  };

  let domainGyroState = { idx: 0, progress: 0, perspective: 'defender' };
  let domainGyroCtrl = null;
  let domainGyroStarted = false;
  const domainGyro = {
    setState(patch) {
      domainGyroState = { ...domainGyroState, ...patch };
      domainGyroCtrl?.setState(domainGyroState);
    },
  };

  function ensureDomains3D() {
    if (domainGyroStarted) return;
    domainGyroStarted = true;
    loadStage3d().then(({ initDomainGyroStage }) => {
      domainGyroCtrl = initDomainGyroStage('domainGyroCanvas');
      domainGyroCtrl.setState(domainGyroState);
    });
  }
  observeNearViewport(document.getElementById('domains'), ensureDomains3D, '520px 0px');

  let portraitCtrl = null;
  const portraitMorph = {
    setMode(mode) {
      portraitCtrl?.setMode(mode);
    },
    replayMorph() {
      portraitCtrl?.replayMorph();
    },
  };

  requestAnimationFrame(() => {
    const pWrapInit = document.getElementById('portraitCanvasWrap');
    const pCoordsInit = document.getElementById('portraitCoords');
    const isMobile = getIsCompactMobile();
    if (prefersReducedMotion || isMobile) {
      pWrapInit?.classList.add('is-fallback', 'is-ready', 'is-static-mode');
      if (pCoordsInit) {
        pCoordsInit.textContent = prefersReducedMotion ? 'REDUCED_MOTION // STATIC' : 'MOBILE // STUDIO STATIC';
      }
    }
  });

  let lenis = null;
  let scrollTriggerRef = null;
  let heroVisualsStarted = false;

  const initMotion = () => {
    if (prefersReducedMotion || getIsCompactMobile() || lenis) return;
    loadMotionLibs().then(({ gsap, ScrollTrigger, Lenis }) => {
      scrollTriggerRef = ScrollTrigger;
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
        lenis?.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    });
  };

  const initHeroVisuals = () => {
    if (heroVisualsStarted) return;
    heroVisualsStarted = true;

    const startBackdrop = () => {
      loadStage3d().then(({ initBackdropStage }) => {
        backdropCtrl = initBackdropStage();
        backdropCtrl.setScrollProgress(backdropScrollRatio);
      });
    };

    if (prefersReducedMotion || getIsCompactMobile()) {
      startBackdrop();
      return;
    }

    import('./portraitMorph.js').then(({ initPortraitMorph }) => {
      portraitCtrl = initPortraitMorph({
        canvasId: 'portraitMorphCanvas',
        wrapId: 'portraitCanvasWrap',
        imgId: 'portraitStudioImg',
        coordsId: 'portraitCoords',
      });
      window.setTimeout(startBackdrop, 140);
    });
    initMotion();
  };

  const wakeHeroVisuals = () => {
    ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'].forEach((evt) => {
      window.removeEventListener(evt, wakeHeroVisuals);
    });
    initHeroVisuals();
  };
  ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'].forEach((evt) => {
    window.addEventListener(evt, wakeHeroVisuals, { passive: true, once: true });
  });

  if (prefersReducedMotion) {
    requestAnimationFrame(() => initHeroVisuals());
  } else {
    const startAfterLoad = () => {
      window.setTimeout(wakeHeroVisuals, getIsCompactMobile() ? 6500 : 5200);
    };
    if (document.readyState === 'complete') startAfterLoad();
    else window.addEventListener('load', startAfterLoad, { once: true });
  }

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
  // 3. Scroll Progress Bar + Native Parallax (Lenis attaches lazily on desktop)
  // =========================================================================
  const progressBar = document.getElementById('scrollProgressBar');
  const bgGridEl = document.getElementById('bgTelemetryGrid');

  window.addEventListener(
    'scroll',
    () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      if (progressBar) progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
      backdropStage.setScrollProgress(ratio);
      if (bgGridEl && !prefersReducedMotion) {
        bgGridEl.style.transform = `translate3d(0, ${(-ratio * 90).toFixed(1)}px, 0)`;
      }
    },
    { passive: true }
  );

  let triggerArsenalLoad = () => {};

  function jumpToTarget(target) {
    soundEngine.playClick();
    if (target === '#domains') ensureDomains3D();
    if (target === '#arsenal' || target === '#training') triggerArsenalLoad();
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.05, easing: (x) => 1 - Math.pow(1 - x, 3) });
    } else if (typeof target === 'string') {
      document.querySelector(target)?.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    } else {
      window.scrollTo({ top: target, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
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

  // Minimal Non-Blocking Progressive Loader + Hero Entrance Choreography
  const preloader = document.getElementById('preloader');
  const preloaderPercent = document.getElementById('preloaderPercent');
  const preloaderFill = document.getElementById('preloaderBarFill');

  function runHeroEntrance() {
    if (prefersReducedMotion || getIsCompactMobile()) return;
    document.querySelectorAll('#heroSplitHeadline .split-line-inner').forEach((line, idx) => {
      line.animate(
        [{ transform: 'translate3d(0, 14px, 0)' }, { transform: 'translate3d(0, 0, 0)' }],
        { duration: 520, delay: idx * 55, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'both' }
      );
    });
  }

  let loaderFinished = false;
  function finishPreloader() {
    if (loaderFinished) return;
    loaderFinished = true;
    if (preloaderFill) preloaderFill.style.transform = 'scaleX(1)';
    if (preloaderPercent) preloaderPercent.textContent = '100%';
    if (preloader) preloader.classList.add('is-done');
    document.body.classList.remove('is-preloading');
    document.body.classList.add('is-ready');
  }

  document.body.classList.remove('is-preloading');
  document.body.classList.add('is-ready');
  runHeroEntrance();

  if (prefersReducedMotion) {
    finishPreloader();
  } else {
    const preStart = performance.now();
    const tickPre = (now) => {
      const ratio = Math.min(1, (now - preStart) / 260);
      const pct = Math.floor(ratio * 100);
      if (preloaderPercent) preloaderPercent.textContent = `${String(pct).padStart(2, '0')}%`;
      if (preloaderFill) preloaderFill.style.transform = `scaleX(${ratio.toFixed(3)})`;
      if (ratio < 1) requestAnimationFrame(tickPre);
      else finishPreloader();
    };
    requestAnimationFrame(tickPre);
    window.setTimeout(finishPreloader, 360);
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
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    requestAnimationFrame(() => {
      if (getIsCompactMobile()) return;
      const revealTargets = document.querySelectorAll('.clip-wipe, .reveal-card');
      revealTargets.forEach((el) => el.classList.add('reveal-pending'));

      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting && entry.boundingClientRect.top >= window.innerHeight) return;
            entry.target.classList.add('is-inview');
            entry.target.classList.remove('reveal-pending');
            revealObserver.unobserve(entry.target);
          });
        },
        { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
      );
      revealTargets.forEach((el) => revealObserver.observe(el));

      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const counterEl = entry.target;
            counterObserver.unobserve(counterEl);
            const targetVal = Number(counterEl.getAttribute('data-count-to') || 0);
            const pad = Number(counterEl.getAttribute('data-count-pad') || 2);
            const suffix = counterEl.getAttribute('data-count-suffix') || '';
            const startAt = performance.now();
            const stepCounter = (now) => {
              const p = Math.min(1, (now - startAt) / 900);
              const eased = 1 - Math.pow(1 - p, 3);
              const n = Math.round(targetVal * eased);
              counterEl.textContent = `${String(n).padStart(pad, '0')}${suffix}`;
              if (p < 1) requestAnimationFrame(stepCounter);
            };
            requestAnimationFrame(stepCounter);
          });
        },
        { threshold: 0.1 }
      );
      document.querySelectorAll('[data-count-to]').forEach((el) => counterObserver.observe(el));
    });
  }

  // Interactive 3D Vanilla-Tilt style pointer tilt + specular glare for cards & tool tiles
  function attachTilt(el, maxDeg = 4.5) {
    if (!isFinePointer || prefersReducedMotion) return;
    let glare = null;

    el.addEventListener('pointermove', (e) => {
      if (!glare) {
        glare = el.querySelector('.tilt-glare-layer');
        if (!glare) {
          glare = document.createElement('div');
          glare.className = 'tilt-glare-layer';
          el.appendChild(glare);
        }
      }
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 100;
      const py = ((e.clientY - r.top) / r.height) * 100;
      const nx = (px / 100) * 2 - 1;
      const ny = -((py / 100) * 2 - 1);
      el.style.transform = `perspective(840px) rotateX(${(ny * maxDeg).toFixed(2)}deg) rotateY(${(nx * maxDeg).toFixed(2)}deg) scale3d(1.015, 1.015, 1.015) translateY(-2px)`;
      glare.style.background = `radial-gradient(circle at ${px.toFixed(1)}% ${py.toFixed(1)}%, rgba(255, 255, 255, 0.16), rgba(var(--accent-rgb), 0.1) 36%, transparent 72%)`;
      glare.style.opacity = '1';
    });

    el.addEventListener('pointerleave', () => {
      el.style.transform = '';
      if (glare) glare.style.opacity = '0';
    });
  }

  document.querySelectorAll('.tilt-card').forEach((card) => attachTilt(card, 3.8));

  // Magnetic pull on interactive buttons & pills
  const MAGNET_SELECTOR = '.arch-btn, .chrome-btn, .tertiary-shell-btn, .mode-switch, .filter-tab, .brand-mark';
  let activeMagnetEl = null;

  if (isFinePointer && !prefersReducedMotion) {
    document.addEventListener(
      'pointermove',
      (e) => {
        const el = e.target instanceof HTMLElement ? e.target.closest(MAGNET_SELECTOR) : null;
        if (activeMagnetEl && activeMagnetEl !== el) {
          activeMagnetEl.style.transform = '';
          activeMagnetEl = null;
        }
        if (el) {
          activeMagnetEl = el;
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width * 0.5);
          const dy = e.clientY - (r.top + r.height * 0.5);
          el.style.transform = `translate3d(${(dx * 0.24).toFixed(1)}px, ${(dy * 0.24).toFixed(1)}px, 0)`;
        }
      },
      { passive: true }
    );
  }

  // =========================================================================
  // 6. Navigation Active Section Tracking & Magnetic Reticle Cursor
  // =========================================================================
  const chapterIds = ['hero', 'ops', 'domains', 'labs', 'arsenal', 'contact'];

  function setActiveNav(curId) {
    document.querySelectorAll('.site-nav__link').forEach((a) => {
      const match = a.getAttribute('data-chapter') === curId;
      a.classList.toggle('active', match);
      if (match) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
    document.querySelectorAll('.rail-pip').forEach((p) => {
      const match = p.getAttribute('data-rail-target') === curId;
      p.classList.toggle('is-active', match);
      if (match) p.setAttribute('aria-current', 'step');
      else p.removeAttribute('aria-current');
    });
  }

  /** Keep Tab/Shift+Tab focus cycling inside an active modal dialog. */
  function trapFocusInContainer(e, container) {
    if (e.key !== 'Tab' || !container || container.hasAttribute('hidden')) return;
    const focusables = Array.from(
      container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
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
  if (window.scrollY > 40) {
    requestAnimationFrame(updateActiveNavFromViewport);
  }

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

  // Reticle Cursor with Magnetic Snap
  const cursorLayer = document.getElementById('customCursorLayer');
  const cursorReticle = document.getElementById('cursorReticle');
  const cursorDiamond = document.getElementById('cursorDiamond');
  if (cursorLayer && cursorReticle && cursorDiamond && isFinePointer && !prefersReducedMotion) {
    const tgt = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const pos = { x: tgt.x, y: tgt.y };
    let prevX = tgt.x;
    let tilt = 0;
    let cursorRaf = null;

    const tickCursor = () => {
      pos.x += (tgt.x - pos.x) * 0.24;
      pos.y += (tgt.y - pos.y) * 0.24;
      const vx = pos.x - prevX;
      prevX = pos.x;
      tilt += (Math.max(-8, Math.min(8, vx * 0.42)) - tilt) * 0.18;
      cursorReticle.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      const settled =
        Math.abs(tgt.x - pos.x) < 0.15 &&
        Math.abs(tgt.y - pos.y) < 0.15 &&
        Math.abs(tilt) < 0.1;
      if (settled) {
        cursorRaf = null;
      } else {
        cursorRaf = requestAnimationFrame(tickCursor);
      }
    };

    const wakeCursor = () => {
      if (cursorRaf === null) cursorRaf = requestAnimationFrame(tickCursor);
    };

    window.addEventListener(
      'pointermove',
      (e) => {
        const el = e.target instanceof HTMLElement ? e.target.closest(MAGNET_SELECTOR) : null;
        if (el) {
          const r = el.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          tgt.x = e.clientX * 0.62 + cx * 0.38;
          tgt.y = e.clientY * 0.62 + cy * 0.38;
          cursorReticle.classList.add('is-magnetic');
        } else {
          tgt.x = e.clientX;
          tgt.y = e.clientY;
          cursorReticle.classList.remove('is-magnetic');
        }
        cursorLayer.classList.add('is-visible');
        cursorDiamond.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
        wakeCursor();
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
        cursorReticle.classList.remove('is-magnetic');
      }
    });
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
  const themeColorMeta = document.getElementById('themeColorMeta');
  function setTheme(next) {
    const resolved = next === 'light' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', resolved);
    if (themeToggleLabel) themeToggleLabel.textContent = resolved === 'light' ? 'DARK' : 'LIGHT';
    themeToggleBtn?.setAttribute('aria-pressed', String(resolved === 'light'));
    if (themeColorMeta) themeColorMeta.setAttribute('content', resolved === 'light' ? '#f6f7f5' : '#070707');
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
  const istFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const utcFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'UTC',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  function updateClocks() {
    const now = new Date();
    const ist = istFmt.format(now);
    const utc = utcFmt.format(now);
    if (navClock) navClock.textContent = `CBE ${ist}`;
    if (digitalClock) digitalClock.textContent = ist;
    if (utcClockBadge) utcClockBadge.textContent = `UTC ${utc}`;
  }
  requestAnimationFrame(() => updateClocks());
  window.setInterval(updateClocks, 1000);

  // =========================================================================
  // 8. Act 02: Live Simulated SOC Triage Stream
  // =========================================================================
  const socFeedList = document.getElementById('socFeedList');
  const socVerdictText = document.getElementById('socVerdictText');
  const socVerdictMitre = document.getElementById('socVerdictMitre');
  const socStreamToggle = document.getElementById('socStreamToggle');
  const socStreamToggleLabel = document.getElementById('socStreamToggleLabel');
  let socStreamLive = true;
  let socOffset = 0;

  function renderSocFeed(animateTop = false) {
    if (!socFeedList) return;
    socFeedList.innerHTML = '';
    for (let i = 0; i < 4; i++) {
      const ev = SOC_EVENTS[(socOffset + i) % SOC_EVENTS.length];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `soc-event soc-event--${ev.cls} hoverable${animateTop && i === 0 ? ' is-entering' : ''}`;
      btn.innerHTML = `<span class="soc-sev soc-sev--${ev.cls}"></span><span class="soc-mitre-tag"></span><span class="soc-msg"></span><span class="soc-time"></span>`;
      btn.children[0].textContent = ev.sev;
      btn.children[1].textContent = ev.mitre;
      btn.children[2].textContent = `${ev.source}: ${ev.msg}`;
      btn.children[3].textContent = ev.time;
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        socFeedList.querySelectorAll('.soc-event').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        if (socVerdictMitre) socVerdictMitre.textContent = `${ev.mitre} · ${ev.sev}`;
        if (socVerdictText) socVerdictText.textContent = ev.verdict;
      });
      socFeedList.appendChild(btn);
    }
  }
  observeNearViewport(document.getElementById('ops'), () => renderSocFeed(false), '700px 0px');

  if (!prefersReducedMotion) {
    window.setInterval(() => {
      if (!socStreamLive || document.hidden) return;
      socOffset = (socOffset + 1) % SOC_EVENTS.length;
      renderSocFeed(true);
    }, 4200);
  } else {
    socStreamLive = false;
    socStreamToggle?.classList.remove('is-live');
    if (socStreamToggleLabel) socStreamToggleLabel.textContent = 'STATIC';
  }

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
  let domainJumpLockTarget = null;
  let domainJumpLockUntil = 0;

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
      const active = Number(row.getAttribute('data-domain-idx')) === idx;
      row.classList.toggle('is-active', active);
      row.setAttribute('aria-selected', String(active));
    });
    domainBlueprint?.setAttribute('aria-labelledby', `domainTab-${idx}`);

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
      applyFields();
      domainBlueprint.animate?.(
        [{ opacity: 0.45, transform: 'translate3d(0, 8px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
        { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
      );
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

  // Lazy ScrollTrigger Pinned Storytelling for Desktop
  observeNearViewport(
    document.getElementById('domains'),
    () => {
      if (prefersReducedMotion || getIsCompactMobile()) return;
      loadMotionLibs().then(({ gsap, ScrollTrigger }) => {
        scrollTriggerRef = ScrollTrigger;
        const mm = gsap.matchMedia();
        mm.add('(min-width: 960px)', () => {
          const pinEl = document.getElementById('domainsPinStage');
          if (!pinEl) return;

          domainsTrigger = ScrollTrigger.create({
            trigger: pinEl,
            start: 'top 76px',
            end: '+=1900',
            pin: true,
            refreshPriority: 1,
            scrub: 0.45,
            anticipatePin: 1,
            onUpdate: (self) => {
              const p = self.progress;
              const targetIdx = Math.min(DOMAINS_DETAIL.length - 1, Math.floor(p * DOMAINS_DETAIL.length));
              if (domainJumpLockTarget !== null) {
                if (targetIdx === domainJumpLockTarget || performance.now() > domainJumpLockUntil) {
                  domainJumpLockTarget = null;
                } else {
                  return;
                }
              }
              domainGyro.setState({ idx: targetIdx, progress: p, perspective: activePersp });
              if (targetIdx !== activeDomainIdx) {
                activeDomainIdx = targetIdx;
                updateDomainContent(targetIdx, true);
              }
            },
          });

          document.querySelectorAll('#domains .clip-wipe, #domains .reveal-card').forEach((el) => {
            el.classList.add('is-inview');
            el.classList.remove('reveal-pending');
          });
          ScrollTrigger.sort();
          ScrollTrigger.refresh();

          return () => {
            domainsTrigger?.kill();
            domainsTrigger = null;
          };
        });
      });
    },
    '560px 0px'
  );

  const domainRows = Array.from(document.querySelectorAll('#domainsList .domain-row'));
  const activateDomainRow = (idx) => {
    soundEngine.playClick();
    if (domainsTrigger && domainsTrigger.end > domainsTrigger.start) {
      domainJumpLockTarget = idx;
      domainJumpLockUntil = performance.now() + 1250;
      selectDomain(idx, true);
      const targetY =
        domainsTrigger.start +
        ((idx + 0.12) / DOMAINS_DETAIL.length) * (domainsTrigger.end - domainsTrigger.start);
      jumpToTarget(targetY);
    } else {
      selectDomain(idx, true);
    }
  };

  domainRows.forEach((row) => {
    const idx = Number(row.getAttribute('data-domain-idx'));
    row.addEventListener('click', () => activateDomainRow(idx));
    row.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateDomainRow(idx);
        return;
      }
      let nextIdx = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIdx = (idx + 1) % domainRows.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') nextIdx = (idx - 1 + domainRows.length) % domainRows.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = domainRows.length - 1;
      if (nextIdx !== null) {
        e.preventDefault();
        domainRows[nextIdx]?.focus();
        activateDomainRow(nextIdx);
      }
    });
  });

  document.querySelectorAll('[data-persp]').forEach((btn) => {
    btn.addEventListener('click', () => {
      soundEngine.playClick();
      activePersp = btn.getAttribute('data-persp') || 'defender';
      document.querySelectorAll('[data-persp]').forEach((b) => {
        const isSel = b === btn;
        b.classList.toggle('is-active', isSel);
        b.setAttribute('aria-pressed', String(isSel));
      });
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
        <div class="lab-card__structured">
          <div class="lab-kv"><span class="lab-kv__k">PROBLEM</span><p class="lab-kv__v lab-prob"></p></div>
          <div class="lab-kv"><span class="lab-kv__k">APPROACH</span><p class="lab-kv__v lab-app"></p></div>
        </div>
        <div class="lab-card__result">
          <span class="lab-kv__k">KEY RESULT</span>
          <span class="lab-result-val"></span>
        </div>
        <div class="lab-card__stack"></div>
        <div class="lab-card__foot">
          <a class="chrome-btn lab-github-link hoverable" target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
          <button type="button" class="arch-btn lab-open-btn hoverable">
            <span class="arch-btn__body"><span class="scramble-wrap">ARCHITECTURE &amp; WRITE-UP</span></span>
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
      card.querySelector('.lab-prob').textContent = lab.problem;
      card.querySelector('.lab-app').textContent = lab.approach;
      card.querySelector('.lab-result-val').textContent = lab.result;

      const ghLink = card.querySelector('.lab-github-link');
      ghLink.href = lab.githubUrl;
      ghLink.addEventListener('click', (e) => {
        e.stopPropagation();
        soundEngine.playClick();
      });

      const stackEl = card.querySelector('.lab-card__stack');
      lab.stack.forEach((s) => {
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

  let labsPinnedActive = false;

  function setupHorizontalLabs() {
    if (labsCleanupFn) {
      labsCleanupFn();
      labsCleanupFn = null;
    }
    const pinWrap = document.getElementById('labsPinWrap');
    const viewport = document.getElementById('labsViewport');
    if (!pinWrap || !viewport || !labsTrack) return;

    labsTrack.style.transform = 'translate3d(0, 0, 0)';
    if (labsProgressFill) labsProgressFill.style.transform = 'scaleX(0)';

    if (prefersReducedMotion || getIsCompactMobile() || !labsPinnedActive) return;

    loadMotionLibs().then(({ gsap, ScrollTrigger }) => {
      scrollTriggerRef = ScrollTrigger;
      const mmLabs = gsap.matchMedia();
      mmLabs.add('(min-width: 960px)', () => {
        const getScrollDist = () => Math.max(0, labsTrack.scrollWidth - viewport.clientWidth);
        if (getScrollDist() <= 20) return;

        const tween = gsap.to(labsTrack, {
          x: () => -getScrollDist(),
          ease: 'none',
          scrollTrigger: {
            trigger: pinWrap,
            start: 'top 66px',
            end: () => `+=${Math.max(520, getScrollDist() + 260)}`,
            pin: true,
            refreshPriority: -1,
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
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });

      labsCleanupFn = () => {
        mmLabs.revert();
        labsScrollTrigger = null;
      };
    });
  }

  let labsRendered = false;
  const ensureLabsRendered = () => {
    if (labsRendered) return;
    labsRendered = true;
    renderLabsGallery('All');
    document.querySelectorAll('#labs .clip-wipe, #labs .reveal-card').forEach((el) => {
      el.classList.add('is-inview');
      el.classList.remove('reveal-pending');
    });
  };
  observeNearViewport(
    document.getElementById('labs'),
    () => {
      ensureLabsRendered();
      labsPinnedActive = true;
      setupHorizontalLabs();
    },
    '800px 0px'
  );
  window.setTimeout(ensureLabsRendered, 4500);

  document.querySelectorAll('#labFilterRow .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#labFilterRow .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      labsPinnedActive = true;
      renderLabsGallery(tab.getAttribute('data-filter') || 'All');
      window.setTimeout(() => scrollTriggerRef?.refresh(), 80);
    });
  });

  // Slide-Over Architectural Case Study / Field Note Dossier
  const dossierBackdrop = document.getElementById('detailModalBackdrop');
  const modalKicker = document.getElementById('modalKicker');
  const modalTitle = document.getElementById('modalTitle');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');

  let lastDossierFocusEl = null;

  function openDossierModal() {
    if (!dossierBackdrop) return;
    if (document.activeElement instanceof HTMLElement && !dossierBackdrop.contains(document.activeElement)) {
      lastDossierFocusEl = document.activeElement;
    }
    dossierBackdrop.removeAttribute('hidden');
    window.setTimeout(() => modalCloseBtn?.focus(), 30);
  }

  function closeDossier() {
    const wasOpen = dossierBackdrop && !dossierBackdrop.hasAttribute('hidden');
    dossierBackdrop?.setAttribute('hidden', '');
    lenis?.start();
    if (wasOpen && lastDossierFocusEl instanceof HTMLElement) {
      lastDossierFocusEl.focus();
      lastDossierFocusEl = null;
    }
  }

  function buildLabArchitectureSVG(lab) {
    const stages = lab.pipeline.slice(0, 4);
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 600 132');
    svg.setAttribute('class', 'arch-diagram-svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${lab.title} telemetry pipeline diagram`);

    const defs = document.createElementNS(svgNS, 'defs');
    defs.innerHTML = `<marker id="arrowTip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="#34d399"/></marker>`;
    svg.appendChild(defs);

    stages.forEach((label, idx) => {
      const x = 14 + idx * 148;
      const y = 32;
      const w = 128;
      const h = 68;

      const rect = document.createElementNS(svgNS, 'rect');
      rect.setAttribute('x', String(x));
      rect.setAttribute('y', String(y));
      rect.setAttribute('width', String(w));
      rect.setAttribute('height', String(h));
      rect.setAttribute('rx', '4');
      rect.setAttribute('fill', idx === stages.length - 1 ? 'rgba(52, 211, 153, 0.14)' : 'rgba(148, 163, 184, 0.08)');
      rect.setAttribute('stroke', idx === stages.length - 1 ? '#34d399' : '#64748b');
      rect.setAttribute('stroke-width', '1.2');
      svg.appendChild(rect);

      const stepTag = document.createElementNS(svgNS, 'text');
      stepTag.setAttribute('x', String(x + 10));
      stepTag.setAttribute('y', String(y + 20));
      stepTag.setAttribute('fill', '#94a3b8');
      stepTag.setAttribute('font-size', '9');
      stepTag.setAttribute('font-family', 'JetBrains Mono, monospace');
      stepTag.textContent = `STAGE 0${idx + 1}`;
      svg.appendChild(stepTag);

      const titleTxt = document.createElementNS(svgNS, 'text');
      titleTxt.setAttribute('x', String(x + 10));
      titleTxt.setAttribute('y', String(y + 44));
      titleTxt.setAttribute('fill', '#f0f2ef');
      titleTxt.setAttribute('font-size', '10.5');
      titleTxt.setAttribute('font-weight', '600');
      titleTxt.setAttribute('font-family', 'JetBrains Mono, monospace');
      titleTxt.textContent = label.length > 18 ? label.slice(0, 17) + '…' : label;
      svg.appendChild(titleTxt);

      if (idx < stages.length - 1) {
        const line = document.createElementNS(svgNS, 'line');
        line.setAttribute('x1', String(x + w + 2));
        line.setAttribute('y1', String(y + h / 2));
        line.setAttribute('x2', String(x + 145));
        line.setAttribute('y2', String(y + h / 2));
        line.setAttribute('stroke', '#34d399');
        line.setAttribute('stroke-width', '1.4');
        line.setAttribute('marker-end', 'url(#arrowTip)');
        svg.appendChild(line);
      }
    });

    return svg;
  }

  function openLabDossier(id) {
    const lab = LAB_PROJECTS.find((p) => p.id === id);
    if (!lab || !dossierBackdrop || !modalKicker || !modalTitle || !modalBody) return;
    soundEngine.playClick();
    lenis?.stop();
    modalKicker.textContent = `${lab.category.toUpperCase()} // ${lab.year} · ${lab.metric}`;
    modalTitle.textContent = lab.title;
    modalBody.innerHTML = '';

    const diagramWrap = document.createElement('div');
    diagramWrap.className = 'modal-diagram-frame';
    diagramWrap.appendChild(buildLabArchitectureSVG(lab));
    modalBody.appendChild(diagramWrap);

    const hProb = document.createElement('h4');
    hProb.textContent = 'PROBLEM & THREAT SCENARIO';
    modalBody.appendChild(hProb);
    const pProb = document.createElement('p');
    pProb.textContent = lab.problem;
    modalBody.appendChild(pProb);

    const hApp = document.createElement('h4');
    hApp.textContent = 'ENGINEERING APPROACH';
    modalBody.appendChild(hApp);
    const pApp = document.createElement('p');
    pApp.textContent = `${lab.approach} ${lab.summary}`;
    modalBody.appendChild(pApp);

    const hRes = document.createElement('h4');
    hRes.textContent = 'KEY RESULT / METRIC';
    modalBody.appendChild(hRes);
    const resBox = document.createElement('div');
    resBox.className = 'modal-code-box';
    resBox.textContent = `${lab.metric} — ${lab.result}`;
    modalBody.appendChild(resBox);

    const hKey = document.createElement('h4');
    hKey.textContent = 'IMPLEMENTATION HIGHLIGHTS';
    modalBody.appendChild(hKey);

    const ul = document.createElement('ul');
    lab.highlights.forEach((item) => {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    });
    modalBody.appendChild(ul);

    const hStack = document.createElement('h4');
    hStack.textContent = 'TOOLS USED';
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

    const linksRow = document.createElement('div');
    linksRow.className = 'modal-links-row';
    const ghA = document.createElement('a');
    ghA.href = lab.githubUrl;
    ghA.target = '_blank';
    ghA.rel = 'noopener noreferrer';
    ghA.className = 'chrome-btn hoverable';
    ghA.textContent = 'GITHUB PROFILE ↗';
    linksRow.appendChild(ghA);

    if (lab.writeupId) {
      const wuBtn = document.createElement('button');
      wuBtn.type = 'button';
      wuBtn.className = 'chrome-btn is-active hoverable';
      wuBtn.textContent = 'OPEN TECHNICAL WRITE-UP →';
      wuBtn.addEventListener('click', () => openDumpDossier(lab.writeupId));
      linksRow.appendChild(wuBtn);
    }
    modalBody.appendChild(linksRow);

    openDossierModal();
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

    openDossierModal();
  }

  modalCloseBtn?.addEventListener('click', closeDossier);
  dossierBackdrop?.addEventListener('click', (e) => {
    if (e.target === dossierBackdrop) closeDossier();
  });
  dossierBackdrop?.addEventListener('keydown', (e) => trapFocusInContainer(e, dossierBackdrop));

  // =========================================================================
  // 11. Act 05: Searchable 27-Tool 3D Orbiting Sphere + Matrix & Core Dumps
  // =========================================================================
  const arsenalToolsGrid = document.getElementById('arsenalToolsGrid');
  const arsenalGroupLabel = document.getElementById('arsenalGroupLabel');
  const arsenalHoverCaption = document.getElementById('arsenalHoverCaption');
  const arsenalSearchInput = document.getElementById('arsenalSearchInput');
  let activeZone = 'All';

  const allToolItems = [];
  SKILL_GROUPS.forEach((g) => {
    g.items.forEach((it) => allToolItems.push({ ...it, group: g.category }));
  });

  function inspectTool(item) {
    if (!arsenalHoverCaption || !arsenalGroupLabel) return;
    arsenalGroupLabel.textContent = `${item.group.toUpperCase()} // WORKFLOW ROLE`;
    arsenalHoverCaption.textContent = `${item.name} — ${item.role}`;
    arsenalToolsGrid?.querySelectorAll('.tool-tile').forEach((t) => {
      t.classList.toggle('is-active', t.getAttribute('data-tool-name') === item.name);
    });
    arsenalSphere.setActiveTool(item.name);
  }

  let arsenalFilterSet = null;
  let arsenalActiveName = '';
  let arsenalSphereCtrl = null;
  let arsenalSphereStarted = false;

  const arsenalSphere = {
    setFilter(set) {
      arsenalFilterSet = set;
      arsenalSphereCtrl?.setFilter(set);
    },
    setActiveTool(name) {
      arsenalActiveName = name;
      arsenalSphereCtrl?.setActiveTool(name);
    },
  };

  function ensureArsenal3D() {
    if (arsenalSphereStarted) return;
    arsenalSphereStarted = true;
    loadStage3d().then(({ initArsenalSphereStage }) => {
      arsenalSphereCtrl = initArsenalSphereStage({
        canvasId: 'arsenalSphereCanvas',
        overlayId: 'arsenalSphereOverlay',
        items: allToolItems,
        onInspect: (item) => {
          soundEngine.playHover();
          inspectTool(item);
        },
      });
      if (arsenalFilterSet) arsenalSphereCtrl.setFilter(arsenalFilterSet);
      if (arsenalActiveName) arsenalSphereCtrl.setActiveTool(arsenalActiveName);
    });
  }
  triggerArsenalLoad = ensureArsenal3D;
  observeNearViewport(document.getElementById('arsenal'), ensureArsenal3D, '540px 0px');

  function renderArsenal() {
    if (!arsenalToolsGrid || !arsenalGroupLabel || !arsenalHoverCaption) return;
    const query = (arsenalSearchInput?.value || '').trim().toLowerCase();
    arsenalToolsGrid.innerHTML = '';

    const items = allToolItems.filter((it) => {
      const zoneMatch = activeZone === 'All' || it.group === activeZone;
      const queryMatch =
        !query || it.name.toLowerCase().includes(query) || it.role.toLowerCase().includes(query);
      return zoneMatch && queryMatch;
    });

    arsenalSphere.setFilter(new Set(items.map((it) => it.name)));
    arsenalGroupLabel.textContent = `${activeZone.toUpperCase()} // ${items.length} TOOLS`;
    if (items.length === 0) {
      arsenalHoverCaption.textContent = `No tools matched "${query}".`;
      return;
    }

    items.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tool-tile hoverable';
      btn.setAttribute('data-tool-name', item.name);
      btn.innerHTML = `<span class="tool-tile__name"></span><span class="tool-tile__cat"></span>`;
      btn.children[0].textContent = item.name;
      btn.children[1].textContent = item.group;
      btn.addEventListener('mouseenter', () => {
        soundEngine.playHover();
        inspectTool(item);
      });
      btn.addEventListener('click', () => {
        soundEngine.playClick();
        inspectTool(item);
      });
      attachTilt(btn, 4.2);
      arsenalToolsGrid.appendChild(btn);
    });
  }
  document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      document.querySelectorAll('#arsenalZoneTabs .filter-tab').forEach((t) => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      activeZone = tab.getAttribute('data-zone') || 'All';
      ensureArsenal3D();
      renderArsenal();
    });
  });
  arsenalSearchInput?.addEventListener('input', () => {
    ensureArsenal3D();
    renderArsenal();
  });

  let secondaryRendered = false;
  const renderSecondaryOnce = () => {
    if (secondaryRendered) return;
    secondaryRendered = true;
    renderArsenal();

    const trainingGrid = document.getElementById('trainingGrid');
    if (trainingGrid && Array.isArray(TRAINING_PLATFORMS) && trainingGrid.children.length === 0) {
      TRAINING_PLATFORMS.forEach((track) => {
        const card = document.createElement('article');
        card.className = 'training-card reveal-card tilt-card hoverable';
        card.innerHTML = `
          <div class="training-card__top">
            <span class="lab-card__code"></span>
            <span class="training-card__status"></span>
          </div>
          <h3 class="training-card__title"></h3>
          <p class="training-card__focus"></p>
          <div class="domain-tools-row"></div>
          <div class="training-card__foot">
            <a class="chrome-btn hoverable" target="_blank" rel="noopener noreferrer"></a>
          </div>
        `;
        card.querySelector('.lab-card__code').textContent = track.code;
        card.querySelector('.training-card__status').textContent = track.status;
        card.querySelector('.training-card__title').textContent = track.platform;
        card.querySelector('.training-card__focus').textContent = track.focus;
        const chipRow = card.querySelector('.domain-tools-row');
        (track.skills || []).forEach((s) => {
          const span = document.createElement('span');
          span.className = 'tool-cell';
          span.textContent = s;
          chipRow.appendChild(span);
        });
        const link = card.querySelector('a.chrome-btn');
        link.href = track.url;
        link.textContent = track.badgeLabel;
        link.addEventListener('click', () => soundEngine.playClick());
        card.addEventListener('mouseenter', () => soundEngine.playHover());
        attachTilt(card, 3.5);
        trainingGrid.appendChild(card);
      });
    }

    const coreDumpList = document.getElementById('coreDumpList');
    if (coreDumpList && coreDumpList.children.length === 0) {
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
  };
  observeNearViewport(document.getElementById('arsenal'), renderSecondaryOnce, '900px 0px');
  window.setTimeout(renderSecondaryOnce, 4800);

  // =========================================================================
  // 12. Interactive Shell (Ops Terminal + Slide-Up Drawer)
  // =========================================================================
  const terminalOutput = document.getElementById('terminalOutput');
  const terminalInput = document.getElementById('terminalInput');
  const terminalSubmitBtn = document.getElementById('terminalSubmitBtn');

  function getShellOutput(cmd) {
    const low = cmd.trim().toLowerCase();
    if (low === 'help') {
      return [
        { kind: 'accent', text: '┌── KALI HYPRLAND SHELL // COMMAND INDEX ─────────┐' },
        { kind: 'out',    text: '  whoami            :: Analyst bio & dual-boot specs' },
        { kind: 'out',    text: '  nmap              :: Simulated service port scan' },
        { kind: 'out',    text: '  uname -a          :: Kernel & Wayland host info' },
        { kind: 'out',    text: '  netstat           :: Direct reachability uplinks' },
        { kind: 'out',    text: '  cat skills.txt    :: Dump 27-tool security matrix' },
        { kind: 'out',    text: '  cat projects.json :: Dump 4 security lab pipelines' },
        { kind: 'out',    text: '  theme light|dark  :: Toggle Obsidian / Light theme' },
        { kind: 'out',    text: '  clear | exit      :: Clear buffer or close drawer' },
        { kind: 'accent', text: '└──────────────────────────────────────────────────┘' },
      ];
    }
    if (low === 'whoami' || low === 'profile') {
      return [
        { kind: 'accent', text: `[IDENTITY] : ${PROFILE.name} (@${PROFILE.handle})` },
        { kind: 'out', text: `[COLLEGE]  : ${PROFILE.institution}` },
        { kind: 'out', text: '[FOCUS]    : SOC Triage · Network Forensics · VAPT · DFIR · AppSec' },
        { kind: 'out', text: `[OS_SETUP] : ${PROFILE.osPrimary} + ${PROFILE.osSecondary}` },
        { kind: 'out', text: `[LOCATION] : ${PROFILE.location} (${PROFILE.timezone})` },
      ];
    }
    if (low.startsWith('nmap')) {
      return [
        { kind: 'accent', text: 'Starting Nmap 7.95 scan against ebenezer-paul.sec (127.0.0.1)' },
        { kind: 'out', text: 'PORT     STATE  SERVICE         FOCUS_AREA' },
        { kind: 'out', text: '22/tcp   open   ssh-hardening   Kali Hyprland & Dual-Boot Ops' },
        { kind: 'out', text: '80/tcp   open   appsec-http     OWASP Top-10 / Burp Suite / FFUF' },
        { kind: 'out', text: '443/tcp  open   net-sec-tls     Wireshark / tshark / Wi-Fi Audit' },
        { kind: 'out', text: '514/udp  open   soc-syslog      Splunk / Wazuh / Sysmon Triage' },
        { kind: 'out', text: '8080/tcp open   dfir-forensics  Autopsy / Volatility / Memory Lab' },
      ];
    }
    if (low === 'netstat' || low === 'contact') {
      return [
        { kind: 'accent', text: 'Active Security Analyst Uplinks (ESTABLISHED)' },
        { kind: 'out', text: `  > Email    : ${PROFILE.email}` },
        { kind: 'out', text: `  > GitHub   : ${PROFILE.github}` },
        { kind: 'out', text: `  > LinkedIn : ${PROFILE.linkedin}` },
        { kind: 'out', text: '  > Dispatch : Use Contact Form in #contact (phone redacted)' },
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
    if (low === 'uname -a' || low === 'telemetry') {
      return [{ kind: 'ok', text: 'Linux kali-hyprland 6.11.2-kali-amd64 #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux (Dual-Boot: Windows 11)' }];
    }
    if (low === 'theme light' || low === 'theme dark') {
      const t = setTheme(low.endsWith('light') ? 'light' : 'dark');
      return [{ kind: 'accent', text: `Theme set to ${t}.` }];
    }
    return [{ kind: 'error', text: `zsh: command not found: ${cmd}. Run 'help' for available commands.` }];
  }

  let inlineTypingTimer = 0;

  function streamTerminalCommand(container, rawCmd, animateTyping = true, isDrawer = false) {
    const cmd = rawCmd.trim();
    if (!cmd || !container) return;

    if (cmd.toLowerCase() === 'clear') {
      container.innerHTML = '';
      return;
    }
    if (isDrawer && cmd.toLowerCase() === 'exit') {
      setDrawerOpen(false);
      return;
    }

    const line = document.createElement(isDrawer ? 'pre' : 'div');
    line.className = 'term-line is-cmd';
    line.innerHTML = `<span class="term-prompt">ebenezer@kali:~$</span> <span class="term-cmd"></span><span class="term-typing-caret"></span>`;
    const cmdSpan = line.querySelector('.term-cmd');
    const caret = line.querySelector('.term-typing-caret');
    container.appendChild(line);
    container.scrollTop = container.scrollHeight;

    const appendOutput = () => {
      caret?.remove();
      const resp = document.createElement(isDrawer ? 'div' : 'div');
      resp.className = 'term-response';
      getShellOutput(cmd).forEach((e, idx) => {
        const d = document.createElement(isDrawer ? 'pre' : 'div');
        if (isDrawer) d.className = `term-line is-${e.kind}`;
        else {
          if (e.kind === 'accent') d.className = 'text-gold';
          else if (e.kind === 'ok') d.className = 'text-ok';
          else if (e.kind === 'error') d.style.color = '#f87171';
        }
        d.textContent = e.text;
        d.style.opacity = prefersReducedMotion ? '1' : '0';
        resp.appendChild(d);
        if (!prefersReducedMotion) {
          window.setTimeout(() => {
            d.style.transition = 'opacity 0.16s ease';
            d.style.opacity = '1';
          }, idx * 28);
        }
      });
      container.appendChild(resp);
      container.scrollTop = container.scrollHeight;
    };

    if (!animateTyping || prefersReducedMotion) {
      cmdSpan.textContent = cmd;
      appendOutput();
      return;
    }

    let cIdx = 0;
    const stepChar = () => {
      cIdx++;
      cmdSpan.textContent = cmd.slice(0, cIdx);
      container.scrollTop = container.scrollHeight;
      if (cIdx < cmd.length) {
        inlineTypingTimer = window.setTimeout(stepChar, 22);
      } else {
        inlineTypingTimer = window.setTimeout(appendOutput, 80);
      }
    };
    inlineTypingTimer = window.setTimeout(stepChar, 20);
  }

  const SHELL_AUTOCOMPLETE = [
    'whoami',
    'nmap',
    'uname -a',
    'netstat',
    'cat skills.txt',
    'cat projects.json',
    'cat resume.pdf',
    'theme dark',
    'theme light',
    'help',
    'clear',
    'exit',
  ];

  function bindShellInput(inputEl, onSubmit) {
    if (!inputEl) return;
    const history = [];
    let hIndex = -1;
    inputEl.addEventListener('keydown', (e) => {
      soundEngine.playKeystroke();
      if (e.key === 'Enter') {
        const val = inputEl.value.trim();
        if (val) history.unshift(val);
        hIndex = -1;
        onSubmit(inputEl.value);
        inputEl.value = '';
      } else if (e.key === 'ArrowUp' && history.length) {
        e.preventDefault();
        hIndex = Math.min(hIndex + 1, history.length - 1);
        inputEl.value = history[hIndex];
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hIndex > 0) {
          hIndex--;
          inputEl.value = history[hIndex];
        } else {
          hIndex = -1;
          inputEl.value = '';
        }
      } else if (e.key === 'Tab') {
        const prefix = inputEl.value.trim().toLowerCase();
        if (!prefix) return;
        const match = SHELL_AUTOCOMPLETE.find((c) => c.startsWith(prefix));
        if (match) {
          e.preventDefault();
          inputEl.value = match;
        }
      }
    });
  }

  document.querySelectorAll('.tab-cmd').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundEngine.playClick();
      if (inlineTypingTimer) window.clearTimeout(inlineTypingTimer);
      document.querySelectorAll('.tab-cmd').forEach((t) => {
        const isSel = t === tab;
        t.classList.toggle('is-active', isSel);
        t.setAttribute('aria-pressed', String(isSel));
      });
      const cmd = tab.getAttribute('data-tab') || 'whoami';
      if (terminalOutput) {
        terminalOutput.innerHTML = '';
        streamTerminalCommand(terminalOutput, cmd, true, false);
      }
    });
  });

  function runInlineCmd(raw) {
    streamTerminalCommand(terminalOutput, raw, false, false);
  }

  bindShellInput(terminalInput, runInlineCmd);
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
  let lastDrawerTrigger = null;

  function setDrawerOpen(open) {
    if (!terminalDrawer || !drawerToggleBtn) return;
    soundEngine.playClick();
    drawerToggleBtn.setAttribute('aria-expanded', String(Boolean(open)));
    if (open) {
      if (document.activeElement instanceof HTMLElement && !terminalDrawer.contains(document.activeElement)) {
        lastDrawerTrigger = document.activeElement;
      }
      terminalDrawer.removeAttribute('hidden');
      drawerToggleBtn.classList.add('is-active');
      window.setTimeout(() => drawerTerminalInput?.focus(), 50);
    } else {
      const hadFocus = terminalDrawer.contains(document.activeElement);
      terminalDrawer.setAttribute('hidden', '');
      drawerToggleBtn.classList.remove('is-active');
      if (hadFocus && lastDrawerTrigger instanceof HTMLElement) {
        lastDrawerTrigger.focus();
        lastDrawerTrigger = null;
      }
    }
  }

  function runDrawerCmd(raw, animateTyping = false) {
    const cmd = raw.trim();
    if (!cmd) return;
    streamTerminalCommand(drawerTerminalBody, cmd, animateTyping, true);
  }

  drawerToggleBtn?.addEventListener('click', () => setDrawerOpen(Boolean(terminalDrawer?.hasAttribute('hidden'))));
  drawerCloseBtn?.addEventListener('click', () => setDrawerOpen(false));
  openDrawerHeroBtn?.addEventListener('click', () => setDrawerOpen(true));
  document.querySelectorAll('[data-drawer-cmd]').forEach((c) => {
    c.addEventListener('click', () => {
      const cmd = c.getAttribute('data-drawer-cmd');
      if (cmd) runDrawerCmd(cmd, true);
    });
  });

  bindShellInput(drawerTerminalInput, (cmd) => runDrawerCmd(cmd));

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
    jazzToggleBtn?.setAttribute('aria-pressed', String(soundEngine.jazzEnabled));
    if (jazzToggleLabel) jazzToggleLabel.textContent = soundEngine.jazzEnabled ? 'AMBIENT: ON' : 'AMBIENT: OFF';
    if (jazzWaveform) {
      if (soundEngine.jazzEnabled) jazzWaveform.removeAttribute('hidden');
      else jazzWaveform.setAttribute('hidden', '');
    }
    sfxToggleBtn?.classList.toggle('is-active', soundEngine.sfxEnabled);
    sfxToggleBtn?.setAttribute('aria-pressed', String(soundEngine.sfxEnabled));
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

  const contactForm = document.getElementById('contactForm');
  const contactFormStatus = document.getElementById('contactFormStatus');
  const contactSubmitBtn = document.getElementById('contactSubmitBtn');
  contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!contactForm.reportValidity()) return;
    soundEngine.playClick();
    const data = new FormData(contactForm);
    if (String(data.get('_gotcha') || '').trim()) return;

    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const topic = String(data.get('topic') || 'Portfolio Inquiry').trim();
    const message = String(data.get('message') || '').trim();
    const endpoint = (contactForm.getAttribute('data-formspree-endpoint') || '').trim();

    if (endpoint && /^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/.test(endpoint)) {
      if (contactSubmitBtn) contactSubmitBtn.setAttribute('disabled', 'true');
      if (contactFormStatus) contactFormStatus.textContent = 'Transmitting via Formspree...';
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: data,
        });
        if (res.ok) {
          contactForm.reset();
          if (contactFormStatus) contactFormStatus.textContent = 'Dispatched cleanly. Expect a reply soon.';
          triggerToast('Message sent');
        } else {
          if (contactFormStatus) contactFormStatus.textContent = 'Relay error — please use direct email.';
        }
      } catch {
        if (contactFormStatus) contactFormStatus.textContent = 'Network blocked — please use direct email.';
      } finally {
        contactSubmitBtn?.removeAttribute('disabled');
      }
      return;
    }

    const subj = `[Portfolio // ${topic}] from ${name}`;
    const body = `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`;
    try {
      await navigator.clipboard.writeText(`To: ${PROFILE.email}\nSubject: ${subj}\n\n${body}`);
    } catch {}
    if (contactFormStatus) {
      contactFormStatus.textContent = `Draft copied & ready for ${PROFILE.email} (set data-formspree-endpoint for live POST).`;
    }
    triggerToast('Dispatch copied to clipboard');
    const mailUrl = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    const link = document.createElement('a');
    link.href = mailUrl;
    link.click();
  });

  const cmdBackdrop = document.getElementById('cmdPaletteBackdrop');
  const cmdSearchInput = document.getElementById('cmdSearchInput');
  const cmdResults = document.getElementById('cmdResults');
  const CMD_ITEMS = [
    { label: '01 · Overview & 3D Morph', tag: 'ACT', action: () => jumpToTarget('#hero') },
    { label: '02 · About, Karunya Timeline & Target Roles', tag: 'ACT', action: () => jumpToTarget('#about') },
    { label: '02 · Daily Ops & SOC Stream', tag: 'ACT', action: () => jumpToTarget('#ops') },
    { label: '03 · Five Security Domains', tag: 'ACT', action: () => jumpToTarget('#domains') },
    { label: '04 · Case Studies Horizontal Gallery', tag: 'ACT', action: () => jumpToTarget('#labs') },
    { label: '05 · 27-Tool Arsenal & Field Notes', tag: 'ACT', action: () => jumpToTarget('#arsenal') },
    { label: '05 · Certifications & Training Platforms', tag: 'ACT', action: () => jumpToTarget('#training') },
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
  let lastCmdTrigger = null;

  function syncCmdOptionSelection() {
    cmdResults?.querySelectorAll('.cmd-item').forEach((el, i) => {
      const sel = i === cmdIdx;
      el.classList.toggle('is-active', sel);
      el.setAttribute('aria-selected', String(sel));
    });
  }

  function closeCmd(restoreFocus = true) {
    const wasOpen = cmdBackdrop && !cmdBackdrop.hasAttribute('hidden');
    cmdBackdrop?.setAttribute('hidden', '');
    lenis?.start();
    if (wasOpen && restoreFocus && lastCmdTrigger instanceof HTMLElement) {
      lastCmdTrigger.focus();
      lastCmdTrigger = null;
    }
  }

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
      b.role = 'option';
      b.setAttribute('aria-selected', String(idx === 0));
      b.className = `cmd-item hoverable ${idx === 0 ? 'is-active' : ''}`;
      b.innerHTML = `<span></span><span class="cmd-item-tag"></span>`;
      b.children[0].textContent = it.label;
      b.children[1].textContent = it.tag;
      b.addEventListener('click', () => {
        closeCmd(false);
        it.action();
      });
      cmdResults.appendChild(b);
    });
  }

  const openCmd = () => {
    if (!cmdBackdrop || !cmdSearchInput) return;
    if (document.activeElement instanceof HTMLElement && !cmdBackdrop.contains(document.activeElement)) {
      lastCmdTrigger = document.activeElement;
    }
    soundEngine.playClick();
    lenis?.stop();
    cmdBackdrop.removeAttribute('hidden');
    cmdSearchInput.value = '';
    renderCmd('');
    window.setTimeout(() => cmdSearchInput.focus(), 40);
  };
  document.getElementById('cmdPaletteBtn')?.addEventListener('click', openCmd);
  document.getElementById('cmdCloseBtn')?.addEventListener('click', () => closeCmd(true));
  cmdBackdrop?.addEventListener('click', (e) => {
    if (e.target === cmdBackdrop) closeCmd(true);
  });
  cmdBackdrop?.addEventListener('keydown', (e) => trapFocusInContainer(e, cmdBackdrop));
  cmdSearchInput?.addEventListener('input', () => renderCmd(cmdSearchInput.value));
  cmdSearchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx + 1) % cmdFiltered.length;
      syncCmdOptionSelection();
    } else if (e.key === 'ArrowUp' && cmdFiltered.length) {
      e.preventDefault();
      cmdIdx = (cmdIdx - 1 + cmdFiltered.length) % cmdFiltered.length;
      syncCmdOptionSelection();
    } else if (e.key === 'Enter' && cmdFiltered[cmdIdx]) {
      e.preventDefault();
      const act = cmdFiltered[cmdIdx].action;
      closeCmd(false);
      act();
    }
  });

  window.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (cmdBackdrop?.hasAttribute('hidden')) openCmd();
      else closeCmd(true);
      return;
    }
    if (e.key === 'Escape') {
      closeCmd(true);
      closeDossier();
      if (terminalDrawer && !terminalDrawer.hasAttribute('hidden')) setDrawerOpen(false);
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
