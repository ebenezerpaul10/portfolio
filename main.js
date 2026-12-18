import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  PROFILE,
  ABOUT_PILLARS,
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
  const pct = document.getElementById('cyberLoaderPct');
  if (!loader) return;

  if (REDUCED_MOTION) {
    loader.classList.add('is-done');
    return;
  }

  let progress = 18;
  const tick = () => {
    progress = Math.min(100, progress + 28);
    if (fill) fill.style.width = `${progress}%`;
    if (pct) pct.textContent = `${String(progress).padStart(2, '0')}%`;
    if (progress < 100) {
      setTimeout(tick, 65);
    } else {
      setTimeout(() => loader.classList.add('is-done'), 90);
    }
  };
  tick();
}

function initCustomCursor() {
  if (REDUCED_MOTION || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const reticle = document.getElementById('cursorReticle');
  const dot = document.getElementById('cursorDot');
  if (!reticle || !dot) return;

  window.addEventListener(
    'pointermove',
    (e) => {
      reticle.style.left = `${e.clientX}px`;
      reticle.style.top = `${e.clientY}px`;
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      const interactive = e.target?.closest?.('a, button, input');
      reticle.classList.toggle('is-hovering', Boolean(interactive));
    },
    { passive: true },
  );
}

function renderAboutPillars() {
  const grid = document.getElementById('aboutPillarsGrid');
  if (!grid) return;
  grid.replaceChildren(
    ...ABOUT_PILLARS.map((p) => {
      const card = document.createElement('div');
      card.className = 'pillar-item';
      const code = document.createElement('span');
      code.className = 'pillar-code';
      code.textContent = p.code;
      const h3 = document.createElement('h3');
      h3.textContent = p.title;
      const desc = document.createElement('p');
      desc.textContent = p.description;
      card.append(code, h3, desc);
      return card;
    }),
  );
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
      step.textContent = `MILESTONE ${m.step}`;
      const tag = document.createElement('span');
      tag.className = 'journey-tag';
      tag.textContent = m.tag;
      top.append(step, tag);

      const h3 = document.createElement('h3');
      h3.textContent = m.title;
      const meta = document.createElement('p');
      meta.className = 'journey-meta';
      meta.textContent = m.meta;
      const desc = document.createElement('p');
      desc.textContent = m.description;

      li.append(top, h3, meta, desc);
      return li;
    }),
  );
}

function setupSkillsController(stageRef) {
  const chipMatrix = document.getElementById('skillsChipMatrix');
  const overlay = document.getElementById('skillsOrbitOverlay');
  const badge = document.getElementById('inspectorCatBadge');
  const nameEl = document.getElementById('inspectorSkillName');
  const roleEl = document.getElementById('inspectorSkillRole');
  const filterBtns = Array.from(document.querySelectorAll('[data-orbit-filter]'));

  const allSkills = SKILL_ORBITS.flatMap((orbit) =>
    orbit.skills.map((s) => ({
      name: s.name,
      role: s.role,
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
    if (badge) badge.textContent = skill.categoryLabel.toUpperCase();
    if (nameEl) nameEl.textContent = skill.name;
    if (roleEl) roleEl.textContent = skill.role;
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
    chipMatrix?.querySelectorAll('.skill-chip').forEach((btn) => {
      const hidden = catId !== 'all' && btn.dataset.cat !== catId;
      btn.classList.toggle('is-dimmed', hidden);
    });
    const firstMatch =
      catId === 'all' ? allSkills[0] : allSkills.find((s) => s.categoryId === catId) || allSkills[0];
    selectSkill(firstMatch);
  }

  if (chipMatrix) {
    chipMatrix.replaceChildren(
      ...allSkills.map((sk) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `skill-chip ${sk.name === selectedSkill ? 'is-selected' : ''}`;
        btn.dataset.skill = sk.name;
        btn.dataset.cat = sk.categoryId;
        btn.textContent = sk.name;
        btn.addEventListener('mouseenter', () => selectSkill(sk));
        btn.addEventListener('click', () => selectSkill(sk));
        return btn;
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
          item.y > 90 &&
          item.y < window.innerHeight - 170;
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
  const projTheme = document.getElementById('projTheme');
  const projTitle = document.getElementById('projTitle');
  const projDesc = document.getElementById('projDesc');
  const projHighlights = document.getElementById('projHighlights');
  const projStack = document.getElementById('projStack');
  const projCliCode = document.getElementById('projCliCode');
  const projGithubLink = document.getElementById('projGithubLink');
  const copyCliBtn = document.getElementById('copyCliBtn');

  // SOC interactive events panel
  const socList = document.getElementById('socEventsList');
  let selectedSocIdx = 0;

  function renderSocEvents() {
    if (!socList) return;
    socList.replaceChildren(
      ...SOC_EVENTS.map((ev, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `soc-event-btn ${idx === selectedSocIdx ? 'is-active' : ''}`;
        const sev = document.createElement('span');
        sev.className = `sev-pill sev-pill--${ev.sev}`;
        sev.textContent = ev.sev;
        const msg = document.createElement('span');
        msg.textContent = idx === selectedSocIdx ? `${ev.mitre} · ${ev.verdict}` : `${ev.mitre} — ${ev.msg}`;
        btn.append(sev, msg);
        btn.addEventListener('click', () => {
          selectedSocIdx = idx;
          renderSocEvents();
          SoundEngine.blip(720, 0.04);
        });
        return btn;
      }),
    );
  }

  function renderWorld(idx) {
    activeIdx = idx;
    const w = PROJECT_WORLDS[idx] || PROJECT_WORLDS[0];
    stageRef.current?.setActiveProjectWorld(idx);
    zoomed = false;

    tabs.forEach((t) => {
      const match = Number(t.dataset.worldIdx) === idx;
      t.classList.toggle('is-active', match);
      t.setAttribute('aria-selected', String(match));
    });

    if (projCode) projCode.textContent = w.code;
    if (projTheme) projTheme.textContent = w.theme;
    if (projTitle) projTitle.textContent = w.title;
    if (projDesc) projDesc.textContent = w.description;
    if (projCliCode) projCliCode.textContent = w.command;
    if (projGithubLink) projGithubLink.href = w.githubUrl;

    if (projHighlights) {
      projHighlights.replaceChildren(
        ...w.highlights.map((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          return li;
        }),
      );
    }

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

  if (copyCliBtn) {
    copyCliBtn.addEventListener('click', async () => {
      const text = projCliCode?.textContent || '';
      try {
        await navigator.clipboard.writeText(text);
        copyCliBtn.textContent = 'COPIED';
        setTimeout(() => {
          copyCliBtn.textContent = 'COPY CMD';
        }, 1500);
      } catch {
        copyCliBtn.textContent = 'READY';
      }
    });
  }

  // Architecture modal controller
  const modal = document.getElementById('projectModal');
  const openModalBtn = document.getElementById('projOpenModalBtn');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalDoneBtn = document.getElementById('modalDoneBtn');

  function openModal() {
    if (!modal) return;
    const w = PROJECT_WORLDS[activeIdx] || PROJECT_WORLDS[0];
    document.getElementById('modalCode').textContent = w.code;
    document.getElementById('modalTitle').textContent = w.title;
    document.getElementById('modalTheme').textContent = w.theme;
    document.getElementById('modalDesc').textContent = w.description;
    document.getElementById('modalCli').textContent = w.command;
    document.getElementById('modalGithub').href = w.githubUrl;
    document.getElementById('modalHighlights').replaceChildren(
      ...w.highlights.map((h) => {
        const li = document.createElement('li');
        li.textContent = h;
        return li;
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
  renderSocEvents();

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
    appendLine('CYBERVERSE SECURITY SHELL v2.6 // Ebenezer Paul G', 'term-line--ok');
    appendLine("Type 'help' to list defensive reconnaissance & portfolio commands.", '');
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
    'nmap',
    'clear',
    'exit',
  ];

  function handleCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    appendLine(`ebenezer@cyberverse:~$ ${raw}`, 'term-line--cmd');
    if (!cmd) return;

    switch (cmd) {
      case 'help':
        appendLine('Available commands: whoami, skills, projects, packetpulse, syshardener, cipherlock, threathunt, triage, contact, nmap, clear, exit');
        break;
      case 'whoami':
        appendLine(`${PROFILE.fullName} (@${PROFILE.handle}) · ${PROFILE.institution}`, 'term-line--ok');
        appendLine(`${PROFILE.heroTagline} (${PROFILE.osSetup})`);
        break;
      case 'skills':
        SKILL_ORBITS.forEach((o) => {
          appendLine(`[${o.label}] ${o.skills.map((s) => s.name).join(' · ')}`, 'term-line--ok');
        });
        break;
      case 'projects':
        PROJECT_WORLDS.forEach((w) => appendLine(`${w.code} · ${w.title} — ${w.theme}`));
        break;
      case 'packetpulse':
      case 'syshardener':
      case 'cipherlock':
      case 'threathunt': {
        const idx = PROJECT_WORLDS.findIndex((p) => p.id === cmd);
        if (idx >= 0) {
          onSelectProjectWorld(idx);
          onScrollTo('#projects');
          appendLine(`Focusing 3D viewport on ${PROJECT_WORLDS[idx].title}...`, 'term-line--ok');
          closeTerminal();
        }
        break;
      }
      case 'triage':
        SOC_EVENTS.forEach((ev) => appendLine(`[${ev.sev}] ${ev.mitre} (${ev.source}) -> ${ev.verdict}`, 'term-line--warn'));
        break;
      case 'nmap':
        appendLine('PORT    STATE  SERVICE     MODULE', 'term-line--ok');
        appendLine('22/tcp  hard   ssh         SysHardener CIS Key-Only');
        appendLine('443/tcp mon    https       PacketPulse TLS Inspector');
        appendLine('514/udp mon    syslog-ng   ThreatHunt SOC Correlator');
        break;
      case 'contact':
        appendLine(`Email: ${PROFILE.email} | Phone/WhatsApp: ${PROFILE.phone}`, 'term-line--ok');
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
  initCustomCursor();
  renderAboutPillars();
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

  // Navigation, Mobile Drawer, Sound & Copy Helpers
  const progressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileNavDrawer');

  let lenis = null;
  if (!REDUCED_MOTION) {
    try {
      lenis = new Lenis({ duration: 1.1, smoothWheel: true });
      gsap.registerPlugin(ScrollTrigger);
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    } catch {
      lenis = null;
    }
  }

  function scrollToTarget(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    mobileDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    if (lenis) {
      lenis.scrollTo(el, { offset: -20 });
    } else {
      el.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
    }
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
    if (soundText) soundText.textContent = on ? 'SFX: ON' : 'SFX: OFF';
  });

  const copyEmailBtn = document.getElementById('copyEmailBtn');
  copyEmailBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      copyEmailBtn.textContent = 'Email Copied!';
      setTimeout(() => {
        copyEmailBtn.textContent = 'Copy Email';
      }, 1600);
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

  // Synchronize scroll progress -> 3D camera + active nav indicator + progress bar
  function syncScrollState() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    stageRef.current?.setScrollProgress(scrollRatio);

    if (progressBar) {
      progressBar.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
    }
    backToTopBtn?.classList.toggle('is-visible', window.scrollY > 420);

    const midY = window.scrollY + window.innerHeight * 0.42;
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

  // Progressive GSAP ScrollTrigger card reveals (when motion is allowed)
  if (!REDUCED_MOTION) {
    try {
      gsap.from('.hero-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
      });
      document.querySelectorAll('.reveal-block').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.65,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
          },
        });
      });
    } catch {
      // Keep elements visible if GSAP fails
    }
  }

  window.addEventListener('pagehide', () => {
    stageRef.current?.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}
