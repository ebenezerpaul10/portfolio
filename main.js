import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  PROFILE,
  SKILL_ORBITS,
  PROJECT_WORLDS,
  JOURNEY_MILESTONES,
  SOC_EVENTS,
} from './portfolioData.js';
import { initCyberverseStage } from './cyberverseStage.js';

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const SoundEngine = {
  enabled: false,
  ctx: null,
  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled && !this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.enabled) this.blip(680, 0.05);
    return this.enabled;
  },
  blip(freq = 560, duration = 0.04) {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.035, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Ignore audio blocks
    }
  },
};

function runBootLoader() {
  const loader = document.getElementById('cyberLoader');
  const fill = document.getElementById('cyberLoaderFill');
  if (!loader) return;

  if (REDUCED_MOTION) {
    loader.classList.add('is-done');
    return;
  }

  let progress = 30;
  const tick = () => {
    progress = Math.min(100, progress + 35);
    if (fill) fill.style.width = `${progress}%`;
    if (progress < 100) {
      setTimeout(tick, 55);
    } else {
      setTimeout(() => loader.classList.add('is-done'), 80);
    }
  };
  tick();
}

function renderJourneyMilestones() {
  const list = document.getElementById('journeyTimelineList');
  if (!list) return;
  list.replaceChildren(
    ...JOURNEY_MILESTONES.map((m) => {
      const li = document.createElement('li');
      li.className = 'journey-card reveal-block';

      const top = document.createElement('div');
      top.className = 'journey-card__top';
      const step = document.createElement('span');
      step.className = 'journey-step';
      step.textContent = m.step;
      const date = document.createElement('span');
      date.className = 'journey-tag';
      date.textContent = m.date;
      top.append(step, date);

      const h3 = document.createElement('h3');
      h3.textContent = m.title;
      const desc = document.createElement('p');
      desc.textContent = m.description;

      li.append(top, h3, desc);
      return li;
    }),
  );
}

function setupSkillsController(stageRef) {
  const chipMatrix = document.getElementById('skillsChipMatrix');
  const overlay = document.getElementById('skillsOrbitOverlay');
  const badge = document.getElementById('inspectorCatBadge');
  const nameEl = document.getElementById('inspectorSkillName');
  const filterBtns = Array.from(document.querySelectorAll('[data-orbit-filter]'));

  const allSkills = SKILL_ORBITS.flatMap((orbit) =>
    orbit.skills.map((s) => ({
      name: s.name,
      categoryId: orbit.id,
      categoryLabel: orbit.label,
      colorHex: orbit.colorHex,
    })),
  );

  let selectedSkill = allSkills[0].name;
  let activeFilter = 'all';
  const pillMap = new Map();

  function selectSkill(skill) {
    if (!skill) return;
    selectedSkill = skill.name;
    if (badge) badge.textContent = skill.categoryLabel;
    if (nameEl) nameEl.textContent = skill.name;
    stageRef.current?.setSelectedSkill(skill.name);

    chipMatrix?.querySelectorAll('.skill-chip').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.skill === skill.name);
    });
    pillMap.forEach((pill, key) => {
      pill.classList.toggle('is-selected', key === skill.name);
    });
    SoundEngine.blip(640, 0.04);
  }

  function applyFilter(catId) {
    activeFilter = catId;
    filterBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.orbitFilter === catId));
    chipMatrix?.querySelectorAll('.skill-group').forEach((groupEl) => {
      const hidden = catId !== 'all' && groupEl.dataset.cat !== catId;
      groupEl.classList.toggle('is-dimmed', hidden);
    });
    const firstMatch =
      catId === 'all' ? allSkills[0] : allSkills.find((s) => s.categoryId === catId) || allSkills[0];
    selectSkill(firstMatch);
  }

  if (chipMatrix) {
    chipMatrix.replaceChildren(
      ...SKILL_ORBITS.map((orbit) => {
        const groupEl = document.createElement('div');
        groupEl.className = 'skill-group';
        groupEl.dataset.cat = orbit.id;

        const title = document.createElement('span');
        title.className = 'skill-group__title';
        title.textContent = orbit.label;

        const row = document.createElement('div');
        row.className = 'skill-group__row';

        orbit.skills.forEach((sk) => {
          const skillData = {
            name: sk.name,
            categoryId: orbit.id,
            categoryLabel: orbit.label,
            colorHex: orbit.colorHex,
          };
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `skill-chip ${sk.name === selectedSkill ? 'is-selected' : ''}`;
          btn.dataset.skill = sk.name;
          btn.dataset.cat = orbit.id;
          btn.textContent = sk.name;
          btn.addEventListener('mouseenter', () => selectSkill(skillData));
          btn.addEventListener('click', () => selectSkill(skillData));
          row.appendChild(btn);
        });

        groupEl.append(title, row);
        return groupEl;
      }),
    );
  }

  if (overlay) {
    allSkills.forEach((sk) => {
      const pill = document.createElement('button');
      pill.type = 'button';
      pill.className = `orbit-node-pill ${sk.name === selectedSkill ? 'is-selected' : ''}`;
      pill.textContent = sk.name;
      pill.style.borderColor = sk.colorHex;
      pill.addEventListener('mouseenter', () => selectSkill(sk));
      pill.addEventListener('click', () => selectSkill(sk));
      overlay.appendChild(pill);
      pillMap.set(sk.name, pill);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.orbitFilter || 'all'));
  });

  return {
    onSkillHover(data) {
      if (data) selectSkill(data);
    },
    onSkillSelect(data) {
      if (data) selectSkill(data);
    },
    updateProjections(projected, scrollRatio) {
      if (!overlay) return;
      const inZone = scrollRatio > 0.37 && scrollRatio < 0.6 && window.innerWidth > 760;
      overlay.classList.toggle('is-active', inZone);
      if (!inZone) return;

      for (const item of projected) {
        const pill = pillMap.get(item.name);
        if (!pill) continue;
        const dim = activeFilter !== 'all' && item.categoryId !== activeFilter;
        const insideView =
          item.visible &&
          item.x > 60 &&
          item.x < window.innerWidth - 60 &&
          item.y > 195 &&
          item.y < window.innerHeight - 220;
        pill.style.opacity = insideView ? (dim ? '0.2' : '1') : '0';
        pill.style.pointerEvents = insideView ? 'auto' : 'none';
        if (insideView) {
          pill.style.left = `${item.x.toFixed(1)}px`;
          pill.style.top = `${item.y.toFixed(1)}px`;
        }
      }
    },
  };
}

function setupProjectsController(stageRef) {
  let activeIdx = 0;
  let zoomed = false;

  const tabs = Array.from(document.querySelectorAll('.world-tab'));
  const projCode = document.getElementById('projCode');
  const projTitle = document.getElementById('projTitle');
  const projDesc = document.getElementById('projDesc');
  const projStack = document.getElementById('projStack');
  const projGithubLink = document.getElementById('projGithubLink');
  const hudDeck = document.getElementById('projectHudDeck');
  let hasRendered = false;
  let switchTimer = 0;

  function applyWorldContent(w) {
    if (projCode) projCode.textContent = w.code;
    if (projTitle) projTitle.textContent = w.title;
    if (projDesc) projDesc.textContent = w.description;
    if (projGithubLink) projGithubLink.href = w.githubUrl;

    if (projStack) {
      projStack.replaceChildren(
        ...w.stack.map((tech) => {
          const span = document.createElement('span');
          span.className = 'stack-tag';
          span.textContent = tech;
          return span;
        }),
      );
    }
  }

  function renderWorld(idx) {
    const prevIdx = activeIdx;
    if (hasRendered && idx === prevIdx) return;
    activeIdx = idx;
    const w = PROJECT_WORLDS[idx] || PROJECT_WORLDS[0];
    stageRef.current?.setActiveProjectWorld(idx);
    zoomed = false;

    tabs.forEach((t) => {
      const match = Number(t.dataset.worldIdx) === idx;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });

    if (!hasRendered || REDUCED_MOTION || !hudDeck) {
      hasRendered = true;
      applyWorldContent(w);
      return;
    }

    clearTimeout(switchTimer);
    hudDeck.classList.remove('is-switching-next', 'is-switching-prev');
    const dirClass = idx >= prevIdx ? 'is-switching-next' : 'is-switching-prev';
    hudDeck.classList.add(dirClass);
    switchTimer = setTimeout(() => {
      applyWorldContent(w);
      hudDeck.classList.remove('is-switching-next', 'is-switching-prev');
    }, 145);
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      renderWorld(Number(tab.dataset.worldIdx || 0));
      SoundEngine.blip(600, 0.045);
    });
  });

  // Drag-to-orbit on 3D project viewport
  const dragArea = document.getElementById('projectViewportDrag');
  if (dragArea) {
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    dragArea.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = (e.clientX - lastX) * 0.005;
      const dy = (e.clientY - lastY) * 0.005;
      lastX = e.clientX;
      lastY = e.clientY;
      stageRef.current?.adjustProjectOrbit(dx, -dy, 0);
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
    });
  }

  document.getElementById('vpOrbitLeft')?.addEventListener('click', () => {
    stageRef.current?.adjustProjectOrbit(-0.28, 0, 0);
  });
  document.getElementById('vpOrbitRight')?.addEventListener('click', () => {
    stageRef.current?.adjustProjectOrbit(0.28, 0, 0);
  });
  document.getElementById('vpOrbitZoom')?.addEventListener('click', () => {
    zoomed = !zoomed;
    stageRef.current?.adjustProjectOrbit(0, 0, zoomed ? -2.2 : 2.2);
  });
  document.getElementById('vpOrbitReset')?.addEventListener('click', () => {
    zoomed = false;
    stageRef.current?.resetProjectOrbit();
  });

  // Minimal Project Overview Modal
  const modal = document.getElementById('projectModal');
  const openModalBtn = document.getElementById('projOpenModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalDoneBtn = document.getElementById('modalDoneBtn');

  function openModal() {
    if (!modal) return;
    const w = PROJECT_WORLDS[activeIdx] || PROJECT_WORLDS[0];
    document.getElementById('modalCode').textContent = w.code;
    document.getElementById('modalTitle').textContent = w.title;
    document.getElementById('modalDesc').textContent = w.description;
    document.getElementById('modalOverview').textContent = w.detailOverview;
    document.getElementById('modalGithub').href = w.githubUrl;
    document.getElementById('modalStack').replaceChildren(
      ...w.stack.map((tech) => {
        const span = document.createElement('span');
        span.className = 'stack-tag';
        span.textContent = tech;
        return span;
      }),
    );
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    closeModalBtn?.focus();
  }

  function closeModal() {
    modal?.classList.remove('is-open');
    modal?.setAttribute('aria-hidden', 'true');
  }

  openModalBtn?.addEventListener('click', openModal);
  closeModalBtn?.addEventListener('click', closeModal);
  modalDoneBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  renderWorld(0);

  return { closeModal, renderWorld };
}

function setupTerminalDrawer({ onSelectProjectWorld, onScrollTo }) {
  const drawer = document.getElementById('terminalDrawer');
  const openBtn = document.getElementById('openTerminalBtn');
  const mobileOpenBtn = document.getElementById('mobileShellBtn');
  const closeBtn = document.getElementById('closeTerminalBtn');
  const output = document.getElementById('terminalOutput');
  const form = document.getElementById('terminalForm');
  const input = document.getElementById('terminalInput');

  const history = [];
  let histIdx = -1;

  function appendLine(text, cls = '') {
    if (!output) return;
    const div = document.createElement('div');
    div.className = `term-line ${cls}`.trim();
    div.textContent = text;
    output.appendChild(div);
    output.scrollTop = output.scrollHeight;
  }

  function printBanner() {
    if (!output || output.children.length > 0) return;
    appendLine('Ebenezer Paul · Interactive Shell', 'term-line--ok');
    appendLine("Type 'help' for commands.", '');
  }

  function openTerminal() {
    printBanner();
    drawer?.classList.add('is-open');
    drawer?.setAttribute('aria-hidden', 'false');
    setTimeout(() => input?.focus(), 40);
  }

  function closeTerminal() {
    drawer?.classList.remove('is-open');
    drawer?.setAttribute('aria-hidden', 'true');
  }

  const commandNames = [
    'help',
    'whoami',
    'skills',
    'projects',
    'packetpulse',
    'syshardener',
    'cipherlock',
    'threathunt',
    'triage',
    'contact',
    'clear',
    'exit',
  ];

  function handleCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    appendLine(`ebenezer@cyberverse:~$ ${raw}`, 'term-line--cmd');
    if (!cmd) return;

    switch (cmd) {
      case 'help':
        appendLine('Commands: whoami, skills, projects, packetpulse, syshardener, cipherlock, threathunt, triage, contact, clear, exit');
        break;
      case 'whoami':
        appendLine(`${PROFILE.fullName} · ${PROFILE.institution}`, 'term-line--ok');
        appendLine(PROFILE.heroIntro);
        break;
      case 'skills':
        SKILL_ORBITS.forEach((o) => {
          appendLine(`[${o.label}] ${o.skills.map((s) => s.name).join(' · ')}`, 'term-line--ok');
        });
        break;
      case 'projects':
        PROJECT_WORLDS.forEach((w) => appendLine(`${w.code} · ${w.title} — ${w.description}`));
        break;
      case 'packetpulse':
      case 'syshardener':
      case 'cipherlock':
      case 'threathunt': {
        const idx = PROJECT_WORLDS.findIndex((p) => p.id === cmd);
        if (idx >= 0) {
          onSelectProjectWorld(idx);
          onScrollTo('#projects');
          appendLine(`Focusing 3D scene on ${PROJECT_WORLDS[idx].title}...`, 'term-line--ok');
          closeTerminal();
        }
        break;
      }
      case 'triage':
        SOC_EVENTS.forEach((ev) => appendLine(`[${ev.sev}] ${ev.mitre} (${ev.source}) — ${ev.msg}`, 'term-line--warn'));
        break;
      case 'contact':
        appendLine(`Email: ${PROFILE.email} | WhatsApp: ${PROFILE.phone}`, 'term-line--ok');
        appendLine(`GitHub: ${PROFILE.github} | LinkedIn: ${PROFILE.linkedin}`);
        break;
      case 'clear':
        output?.replaceChildren();
        break;
      case 'exit':
      case 'quit':
        closeTerminal();
        break;
      default:
        appendLine(`Unknown command '${cmd}'. Type 'help' for valid commands.`, 'term-line--warn');
    }
  }

  openBtn?.addEventListener('click', openTerminal);
  mobileOpenBtn?.addEventListener('click', () => {
    document.getElementById('mobileNavDrawer')?.classList.remove('is-open');
    openTerminal();
  });
  closeBtn?.addEventListener('click', closeTerminal);
  drawer?.addEventListener('click', (e) => {
    if (e.target === drawer) closeTerminal();
  });

  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const val = input?.value || '';
    if (val.trim()) {
      history.unshift(val);
      histIdx = -1;
    }
    handleCommand(val);
    if (input) input.value = '';
  });

  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const partial = input.value.trim().toLowerCase();
      const match = commandNames.find((c) => c.startsWith(partial));
      if (match) input.value = match;
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (histIdx + 1 < history.length) {
        histIdx++;
        input.value = history[histIdx];
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx > 0) {
        histIdx--;
        input.value = history[histIdx];
      } else {
        histIdx = -1;
        input.value = '';
      }
    }
  });

  return { closeTerminal };
}

function bootstrap() {
  runBootLoader();
  renderJourneyMilestones();

  const stageRef = { current: null };
  let scrollRatio = 0;

  const skillsCtrl = setupSkillsController(stageRef);
  const projectsCtrl = setupProjectsController(stageRef);

  const canvas = document.getElementById('cyberverseStage');
  stageRef.current = initCyberverseStage({
    canvas,
    reducedMotion: REDUCED_MOTION,
    onSkillHover: skillsCtrl.onSkillHover,
    onSkillSelect: skillsCtrl.onSkillSelect,
    onSkillProjections: (projected) => skillsCtrl.updateProjections(projected, scrollRatio),
    onWebGLUnavailable: () => {
      document.documentElement.classList.add('is-webgl-fallback');
    },
  });

  const progressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileNavDrawer');

  if (!REDUCED_MOTION) {
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch {
      // Fallback safely if GSAP plugin registration fails
    }
  }

  function scrollToTarget(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    mobileDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    el.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
  }

  document.querySelectorAll('[data-scroll-to], .nav-link, .mobile-nav-link').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href && href.startsWith('#')) {
        e.preventDefault();
        scrollToTarget(href);
        SoundEngine.blip(580, 0.04);
      }
    });
  });

  backToTopBtn?.addEventListener('click', () => scrollToTarget('#hero'));

  mobileMenuBtn?.addEventListener('click', () => {
    const next = !mobileDrawer?.classList.contains('is-open');
    mobileDrawer?.classList.toggle('is-open', next);
    mobileMenuBtn.setAttribute('aria-expanded', String(next));
  });

  const soundBtn = document.getElementById('soundToggleBtn');
  const soundText = document.getElementById('soundToggleText');
  soundBtn?.addEventListener('click', () => {
    const on = SoundEngine.toggle();
    soundBtn.setAttribute('aria-pressed', String(on));
    if (soundText) soundText.textContent = on ? 'Audio On' : 'Audio Off';
  });

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyEmailBtn.textContent = 'Copied';
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy Email';
      }, 1500);
    } catch {
      copyEmailBtn.textContent = PROFILE.email;
    }
  });

  const terminalCtrl = setupTerminalDrawer({
    onSelectProjectWorld: (idx) => projectsCtrl.renderWorld(idx),
    onScrollTo: scrollToTarget,
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      projectsCtrl.closeModal();
      terminalCtrl.closeTerminal();
      mobileDrawer?.classList.remove('is-open');
    }
  });

  const spatialShells = sections
    .map((sec) => ({ sec, shell: sec.querySelector('.section-shell') }))
    .filter((entry) => Boolean(entry.shell));

  spatialShells.forEach(({ shell }) => shell.classList.add('spatial-parallax'));

  const pointerDepthTargets = Array.from(
    document.querySelectorAll('.hero-card, .about-panel, .portal-panel'),
  );
  pointerDepthTargets.forEach((el) => el.classList.add('pointer-depth'));

  const handleDepthPointer = (e) => {
    if (e.pointerType === 'touch') return;
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    const ox = ((0.5 - e.clientX / w) * 10).toFixed(2);
    const oy = ((0.5 - e.clientY / h) * 6).toFixed(2);
    document.documentElement.style.setProperty('--ptr-x', `${ox}px`);
    document.documentElement.style.setProperty('--ptr-y', `${oy}px`);
  };

  if (!REDUCED_MOTION) {
    window.addEventListener('pointermove', handleDepthPointer, { passive: true });
  }

  function syncScrollState() {
    const vh = Math.max(window.innerHeight, 1);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    stageRef.current?.setScrollProgress(scrollRatio);

    if (progressBar) {
      progressBar.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
    }
    backToTopBtn?.classList.toggle('is-visible', window.scrollY > 420);

    const viewCenter = window.scrollY + vh * 0.5;
    if (!REDUCED_MOTION) {
      for (const { sec, shell } of spatialShells) {
        const secCenter = sec.offsetTop + sec.offsetHeight * 0.5;
        const norm = Math.max(-1, Math.min(1, (secCenter - viewCenter) / vh));
        const shiftY = (norm * -20).toFixed(1);
        const depthScale = (1 - Math.abs(norm) * 0.024).toFixed(4);
        const focusOpacity = Math.max(0.76, Math.min(1, 1 - Math.max(0, Math.abs(norm) - 0.65) * 0.65));
        shell.style.setProperty('--sec-y', `${shiftY}px`);
        shell.style.setProperty('--sec-scale', depthScale);
        shell.style.setProperty('--sec-opacity', focusOpacity.toFixed(3));
      }
    }

    const midY = window.scrollY + vh * 0.42;
    let currentId = 'hero';
    for (const sec of sections) {
      if (sec.offsetTop <= midY) {
        currentId = sec.dataset.section || sec.id;
      }
    }
    const navKey = currentId === 'tunnel' ? 'hero' : currentId;
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === navKey));
  }

  window.addEventListener('scroll', syncScrollState, { passive: true });
  syncScrollState();

  if (!REDUCED_MOTION) {
    try {
      // 01. Hero entrance: baseline mask wipe + tracking settle for EBENEZER PAUL
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .from('.hero-identity-name span', {
          y: 26,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          letterSpacing: '0.02em',
          stagger: 0.11,
          duration: 0.82,
          clearProps: 'clipPath,letterSpacing,transform',
        })
        .from('.hero-headline', { y: 16, opacity: 0, duration: 0.58, clearProps: 'transform' }, '-=0.44')
        .from(
          '.hero-tagline, .hero-intro',
          { y: 12, opacity: 0, stagger: 0.09, duration: 0.52, clearProps: 'transform' },
          '-=0.34',
        )
        .from('.hero-ctas, .scroll-cue', { y: 10, opacity: 0, stagger: 0.08, duration: 0.48, clearProps: 'transform' }, '-=0.28');

      // 02. About identity sequence synced to Identity Chamber approach
      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '#about', start: 'top 78%', once: true },
        })
        .from('.about-panel .holo-portrait, .about-panel .section-eyebrow', {
          y: 16,
          opacity: 0,
          scale: 0.96,
          stagger: 0.07,
          duration: 0.55,
          clearProps: 'transform',
        })
        .from(
          '.about-panel h2, .about-meta',
          { y: 16, opacity: 0, clipPath: 'inset(0 0 100% 0)', stagger: 0.08, duration: 0.62, clearProps: 'clipPath,transform' },
          '-=0.35',
        )
        .from('.about-bio, .about-actions', { y: 14, opacity: 0, stagger: 0.09, duration: 0.55, clearProps: 'transform' }, '-=0.35');

      // 03. Skills orbital section choreography
      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '#skills', start: 'top 78%', once: true },
        })
        .from('.skills-header .section-eyebrow, .skills-header h2, .skills-header .section-sub', {
          y: 18,
          opacity: 0,
          stagger: 0.08,
          duration: 0.58,
          clearProps: 'transform',
        })
        .from('.skill-inspector, .skill-group', { y: 16, opacity: 0, stagger: 0.09, duration: 0.55, clearProps: 'transform' }, '-=0.32');

      // 04. Projects 3D worlds choreography
      gsap
        .timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: { trigger: '#projects', start: 'top 78%', once: true },
        })
        .from('.projects-topbar .section-eyebrow, .projects-topbar h2', {
          y: 16,
          opacity: 0,
          stagger: 0.06,
          duration: 0.46,
          clearProps: 'transform',
        })
        .from('.world-tab', { y: 10, opacity: 0, stagger: 0.045, duration: 0.38, clearProps: 'transform' }, '-=0.32')
        .from('.project-hud-deck', { y: 16, opacity: 0, duration: 0.48, clearProps: 'transform' }, '-=0.34');

      // 05. Journey alternating milestones aligned left/right along the glowing curve
      gsap.from('.journey-header .section-eyebrow, .journey-header h2', {
        y: 18,
        opacity: 0,
        stagger: 0.08,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: { trigger: '#journey', start: 'top 80%', once: true },
      });

      document.querySelectorAll('.journey-card').forEach((card, idx) => {
        const fromX = idx % 2 === 0 ? -24 : 24;
        gsap.from(card, {
          x: fromX,
          y: 12,
          opacity: 0,
          duration: 0.68,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: { trigger: card, start: 'top 86%', once: true },
        });
      });

      // 06. Contact emergence out of the Stargate vortex center
      gsap
        .timeline({
          defaults: { ease: 'power3.out' },
          scrollTrigger: { trigger: '#contact', start: 'top 78%', once: true },
        })
        .from('.portal-panel .section-eyebrow, .portal-closing-statement', {
          y: 18,
          scale: 0.96,
          opacity: 0,
          stagger: 0.08,
          duration: 0.68,
          clearProps: 'transform',
        })
        .from(
          '.portal-subtitle, .portal-primary-buttons, .portal-social-strip',
          { y: 14, opacity: 0, stagger: 0.09, duration: 0.54, clearProps: 'transform' },
          '-=0.35',
        );
    } catch {
      // Keep elements visible if GSAP fails
    }
  }

  window.addEventListener('pagehide', () => {
    window.removeEventListener('pointermove', handleDepthPointer);
    window.removeEventListener('scroll', syncScrollState);
    try {
      ScrollTrigger.getAll().forEach((st) => st.kill());
    } catch {
      // Ignore cleanup errors if GSAP did not load
    }
    stageRef.current?.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
