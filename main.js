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
  const rail = document.getElementById('journeyMobileRail');
  if (list) {
    list.replaceChildren(
      ...JOURNEY_MILESTONES.map((m, idx) => {
        const li = document.createElement('li');
        li.className = `journey-card reveal-block${idx === 0 ? ' is-current' : ''}`;
        li.dataset.jIdx = String(idx);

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
  if (rail) {
    rail.replaceChildren(
      ...JOURNEY_MILESTONES.map((m, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.role = 'tab';
        btn.className = `journey-rail-btn${idx === 0 ? ' is-current' : ''}`;
        btn.dataset.jIdx = String(idx);
        btn.setAttribute('aria-selected', String(idx === 0));
        btn.textContent = m.step;
        return btn;
      }),
    );
  }
}

function setupSkillsController(stageRef) {
  const chipMatrix = document.getElementById('skillsChipMatrix');
  const overlay = document.getElementById('skillsOrbitOverlay');
  const badge = document.getElementById('inspectorCatBadge');
  const nameEl = document.getElementById('inspectorSkillName');
  const focusEl = document.getElementById('inspectorSkillFocus');
  const filterBtns = Array.from(document.querySelectorAll('[data-orbit-filter]'));

  const allSkills = SKILL_ORBITS.flatMap((orbit) =>
    orbit.skills.map((s) => ({
      name: s.name,
      role: s.role,
      focus: s.focus,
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
    if (focusEl) focusEl.textContent = skill.focus || '';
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
    stageRef.current?.setActiveSkillFilter(catId);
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
            focus: sk.focus,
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
    updateProjections(projected, inZone, scrollRatio) {
      if (!overlay) return;
      const active = Boolean(inZone && scrollRatio > 0.39 && scrollRatio < 0.525);
      overlay.classList.toggle('is-active', active);
      if (!active) {
        pillMap.forEach((pill) => {
          pill.style.opacity = '0';
          pill.style.pointerEvents = 'none';
        });
        return;
      }

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isCompact = vw < 900;
      const cx = vw * 0.5;
      const cy = vh * (isCompact ? 0.36 : 0.45);
      const coreAvoidR = isCompact ? 0 : 88;

      const sorted = [...projected].sort((a, b) => {
        if (a.name === selectedSkill) return -1;
        if (b.name === selectedSkill) return 1;
        return 0;
      });
      const placed = [];

      for (const item of sorted) {
        const pill = pillMap.get(item.name);
        if (!pill) continue;

        if (isCompact) {
          // On compact/mobile viewports, float only the selected crystal label so it stays crisp and uncluttered
          const showMobilePill =
            item.visible &&
            item.name === selectedSkill &&
            item.x > 46 &&
            item.x < vw - 46 &&
            item.y > 125 &&
            item.y < vh * 0.58;
          pill.style.opacity = showMobilePill ? '1' : '0';
          pill.style.pointerEvents = 'none';
          if (showMobilePill) {
            pill.style.left = `${item.x.toFixed(1)}px`;
            pill.style.top = `${item.y.toFixed(1)}px`;
          }
          continue;
        }

        const dim = activeFilter !== 'all' && item.categoryId !== activeFilter;
        const hitsHeader = item.x < 390 && item.y < 230;
        const hitsCore = Math.hypot(item.x - cx, item.y - cy) < coreAvoidR && item.name !== selectedSkill;
        const collides = placed.some(
          (prev) => Math.abs(item.x - prev.x) < 104 && Math.abs(item.y - prev.y) < 34,
        );
        const insideView =
          item.visible &&
          !hitsHeader &&
          !hitsCore &&
          !collides &&
          item.x > 72 &&
          item.x < vw - 72 &&
          item.y > 130 &&
          item.y < vh - 210;
        pill.style.opacity = insideView ? (dim ? '0.2' : '1') : '0';
        pill.style.pointerEvents = insideView ? 'auto' : 'none';
        if (insideView) {
          placed.push(item);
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

  tabs.forEach((tab, tabIdx) => {
    tab.addEventListener('click', () => {
      renderWorld(Number(tab.dataset.worldIdx || 0));
      SoundEngine.blip(600, 0.045);
    });
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (tabIdx + delta + tabs.length) % tabs.length;
        renderWorld(nextIdx);
        tabs[nextIdx]?.focus();
        SoundEngine.blip(600, 0.045);
      }
    });
  });

  // Drag-to-orbit on 3D project viewport (preserves vertical page touch scrolling)
  const dragArea = document.getElementById('projectViewportDrag');
  if (dragArea) {
    let dragging = false;
    let isTouchDrag = false;
    let axisLock = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    dragArea.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button')) return;
      dragging = true;
      isTouchDrag = e.pointerType === 'touch';
      axisLock = isTouchDrag ? null : 'x';
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
    });
    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (isTouchDrag && !axisLock) {
        const ax = Math.abs(e.clientX - startX);
        const ay = Math.abs(e.clientY - startY);
        if (ay > ax && ay > 6) {
          dragging = false;
          return;
        }
        if (ax >= 6) axisLock = 'x';
        else return;
      }
      const dx = (e.clientX - lastX) * 0.005;
      const dy = isTouchDrag ? 0 : (e.clientY - lastY) * 0.005;
      lastX = e.clientX;
      lastY = e.clientY;
      stageRef.current?.adjustProjectOrbit(dx, -dy, 0);
    });
    window.addEventListener('pointerup', () => {
      dragging = false;
      axisLock = null;
    });
    window.addEventListener('pointercancel', () => {
      dragging = false;
      axisLock = null;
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
  let cameraProgress = 0;
  let isZStage = false;

  const progressBar = document.getElementById('scrollProgressBar');
  const backToTopBtn = document.getElementById('backToTopBtn');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileNavDrawer');
  const journeyCards = Array.from(document.querySelectorAll('.journey-card'));

  const smoothstep = (t) => {
    const c = Math.max(0, Math.min(1, t));
    return c * c * (3 - 2 * c);
  };
  const lerpVal = (a, b, t) => a + (b - a) * t;

  const chamberMap = new Map();
  sections.forEach((sec) => {
    const id = sec.dataset.section || sec.id;
    const shell = sec.querySelector('.section-shell');
    if (shell && id !== 'tunnel') {
      chamberMap.set(id, { sec, shell, entered: id === 'hero' });
    }
  });

  // Chamber Z-flight envelopes aligned to cyberverseStage camera waypoints [0, 0.16, 0.30, 0.45, 0.61, 0.85, 1.00]
  const CHAMBER_SPECS = {
    hero: { inStart: -0.2, lockStart: 0.0, lockEnd: 0.055, outEnd: 0.155, dirX: 1, dirY: 0 },
    about: { inStart: 0.18, lockStart: 0.26, lockEnd: 0.33, outEnd: 0.385, dirX: 1, dirY: 0 },
    skills: { inStart: 0.395, lockStart: 0.435, lockEnd: 0.485, outEnd: 0.525, dirX: 0, dirY: 1 },
    projects: { inStart: 0.535, lockStart: 0.57, lockEnd: 0.74, outEnd: 0.78, dirX: 0, dirY: 1 },
    journey: { inStart: 0.79, lockStart: 0.825, lockEnd: 0.89, outEnd: 0.925, dirX: 0, dirY: 1 },
    contact: { inStart: 0.935, lockStart: 0.97, lockEnd: 1.2, outEnd: 1.3, dirX: 0, dirY: 0 },
  };

  function playChamberChildAccent(id) {
    if (REDUCED_MOTION) return;
    try {
      if (id === 'about') {
        gsap.fromTo(
          '.about-panel .about-bio, .about-actions',
          { y: 12, opacity: 0.2 },
          { y: 0, opacity: 1, stagger: 0.08, duration: 0.5, ease: 'power2.out', clearProps: 'transform,opacity' },
        );
      } else if (id === 'skills') {
        gsap.fromTo(
          '.skill-inspector, .skill-group',
          { y: 12, opacity: 0.2 },
          { y: 0, opacity: 1, stagger: 0.07, duration: 0.48, ease: 'power2.out', clearProps: 'transform,opacity' },
        );
      } else if (id === 'projects') {
        gsap.fromTo(
          '.world-tab',
          { y: 8, opacity: 0.3 },
          { y: 0, opacity: 1, stagger: 0.04, duration: 0.38, ease: 'power2.out', clearProps: 'transform,opacity' },
        );
      }
    } catch {
      // Ignore if GSAP unavailable
    }
  }

  const journeyRailBtns = Array.from(document.querySelectorAll('.journey-rail-btn'));
  let hoveredJourneyIdx = -1;
  let manualJourneyIdx = -1;

  function setJourneyHighlight(idx) {
    journeyCards.forEach((c, cIdx) => c.classList.toggle('is-current', cIdx === idx));
    journeyRailBtns.forEach((b, bIdx) => {
      const match = bIdx === idx;
      b.classList.toggle('is-current', match);
      b.setAttribute('aria-selected', String(match));
    });
    stageRef.current?.setActiveJourneyIdx(idx);
  }

  journeyCards.forEach((card, idx) => {
    card.setAttribute('tabindex', '0');
    const focusMilestone = () => {
      hoveredJourneyIdx = idx;
      setJourneyHighlight(idx);
    };
    const clearMilestone = () => {
      hoveredJourneyIdx = -1;
      syncZChambers(cameraProgress);
    };
    card.addEventListener('mouseenter', focusMilestone);
    card.addEventListener('mouseleave', clearMilestone);
    card.addEventListener('focusin', focusMilestone);
    card.addEventListener('focusout', clearMilestone);
  });

  journeyRailBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      manualJourneyIdx = idx;
      setJourneyHighlight(idx);
      SoundEngine.blip(620, 0.04);
    });
  });

  function syncZChambers(p) {
    cameraProgress = p;
    // Defensive guard: never leave floating Skills pills stuck outside the Skills zone
    if (p <= 0.39 || p >= 0.525) {
      skillsCtrl.updateProjections([], false, p);
    }
    if (!isZStage) return;

    chamberMap.forEach((entry, id) => {
      const spec = CHAMBER_SPECS[id];
      if (!spec) return;
      const { shell } = entry;

      let opacity = 0;
      let scale = 1;
      let blur = 0;
      let x = 0;
      let y = 0;

      if (p < spec.inStart) {
        opacity = 0;
        scale = 0.86;
        blur = 6;
        x = spec.dirX * 26;
        y = spec.dirY * 14;
      } else if (p < spec.lockStart) {
        const t = smoothstep((p - spec.inStart) / Math.max(0.001, spec.lockStart - spec.inStart));
        opacity = t;
        scale = lerpVal(0.86, 1, t);
        blur = lerpVal(6, 0, t);
        x = lerpVal(spec.dirX * 26, 0, t);
        y = lerpVal(spec.dirY * 14, 0, t);
      } else if (p <= spec.lockEnd) {
        opacity = 1;
        scale = 1;
        blur = 0;
        x = 0;
        y = 0;
      } else if (p < spec.outEnd) {
        const t = smoothstep((p - spec.lockEnd) / Math.max(0.001, spec.outEnd - spec.lockEnd));
        opacity = 1 - t;
        scale = lerpVal(1, 1.14, t);
        blur = lerpVal(0, 7, t);
        x = lerpVal(0, -spec.dirX * 28, t);
        y = lerpVal(0, -spec.dirY * 12, t);
      } else {
        opacity = 0;
        scale = 1.14;
        blur = 7;
      }

      shell.style.setProperty('--ch-opacity', opacity.toFixed(3));
      shell.style.setProperty('--ch-scale', scale.toFixed(4));
      shell.style.setProperty('--ch-blur', `${blur.toFixed(1)}px`);
      shell.style.setProperty('--ch-x', `${x.toFixed(1)}px`);
      shell.style.setProperty('--ch-y', `${y.toFixed(1)}px`);
      shell.classList.toggle('is-inert', opacity <= 0.02);

      if (opacity > 0.3 && !entry.entered) {
        entry.entered = true;
        playChamberChildAccent(id);
      }
    });

    // Progressive chronological milestone illumination starting cleanly at 01 on arrival
    if (journeyCards.length > 0 && p >= 0.78 && p <= 0.935) {
      const jt = Math.max(0, Math.min(1, (p - 0.846) / 0.058));
      const autoJIdx = Math.min(journeyCards.length - 1, Math.round(jt * (journeyCards.length - 1)));
      const activeJIdx =
        hoveredJourneyIdx >= 0
          ? hoveredJourneyIdx
          : manualJourneyIdx >= 0
            ? manualJourneyIdx
            : autoJIdx;
      setJourneyHighlight(activeJIdx);
    } else if (stageRef.current) {
      manualJourneyIdx = -1;
      stageRef.current.setActiveJourneyIdx(-1);
    }

    // Fade studio footer gracefully alongside Contact portal lock
    const footerOp = p >= 0.945 ? Math.min(1, (p - 0.945) / 0.04) : 0;
    document.documentElement.style.setProperty('--footer-op', footerOp.toFixed(2));
  }

  const skillsCtrl = setupSkillsController(stageRef);
  const projectsCtrl = setupProjectsController(stageRef);

  const canvas = document.getElementById('cyberverseStage');
  stageRef.current = initCyberverseStage({
    canvas,
    reducedMotion: REDUCED_MOTION,
    onSkillHover: skillsCtrl.onSkillHover,
    onSkillSelect: skillsCtrl.onSkillSelect,
    onSkillProjections: (projected, inZone) => skillsCtrl.updateProjections(projected, inZone, cameraProgress),
    onCameraFrame: (camP) => syncZChambers(camP),
    onWebGLUnavailable: () => {
      document.documentElement.classList.add('is-webgl-fallback');
    },
  });

  function updateZStageMode() {
    // Enable the full scroll-driven 3D Z-stage across ALL devices (phones, tablets, desktops)
    // Only fall back on ultra-short viewports (e.g. landscape phones), reduced-motion, or no WebGL
    const canZStage =
      window.innerHeight >= 520 &&
      !REDUCED_MOTION &&
      Boolean(stageRef.current) &&
      !document.documentElement.classList.contains('is-webgl-fallback');

    if (canZStage === isZStage) {
      if (isZStage) syncZChambers(cameraProgress);
      return;
    }
    isZStage = canZStage;
    document.documentElement.classList.toggle('is-z-stage', isZStage);

    if (isZStage) {
      syncZChambers(cameraProgress);
    } else {
      chamberMap.forEach(({ shell }) => {
        shell.classList.remove('is-inert');
        shell.style.removeProperty('--ch-opacity');
        shell.style.removeProperty('--ch-scale');
        shell.style.removeProperty('--ch-blur');
        shell.style.removeProperty('--ch-x');
        shell.style.removeProperty('--ch-y');
      });
      journeyCards.forEach((c) => c.classList.remove('is-current'));
      document.documentElement.style.removeProperty('--footer-op');
    }
  }

  if (!REDUCED_MOTION) {
    try {
      gsap.registerPlugin(ScrollTrigger);
    } catch {
      // Fallback safely if GSAP plugin registration fails
    }
  }

  const CHAPTERS = [
    { id: 'hero', label: 'Overview', ratio: 0.0 },
    { id: 'about', label: 'About', ratio: 0.295 },
    { id: 'skills', label: 'Skills', ratio: 0.455 },
    { id: 'projects', label: 'Projects', ratio: 0.625 },
    { id: 'journey', label: 'Journey', ratio: 0.845 },
    { id: 'contact', label: 'Contact', ratio: 1.0 },
  ];

  // Transition gaps where neither chamber is locked — gentle snap settles users cleanly onto a world
  const TRANSITION_GAPS = [
    { start: 0.075, end: 0.245, prev: 0.0, next: 0.295 },
    { start: 0.34, end: 0.42, prev: 0.295, next: 0.455 },
    { start: 0.495, end: 0.56, prev: 0.455, next: 0.625 },
    { start: 0.745, end: 0.81, prev: 0.625, next: 0.845 },
    { start: 0.9, end: 0.955, prev: 0.845, next: 1.0 },
  ];

  const Z_STAGE_ANCHORS = {
    hero: 0.0,
    tunnel: 0.295,
    about: 0.295,
    skills: 0.455,
    projects: 0.625,
    journey: 0.845,
    contact: 1.0,
  };

  const scrollHelperEl = document.getElementById('scrollHelper');
  const scrollPrevBtn = document.getElementById('scrollPrevBtn');
  const scrollNextBtn = document.getElementById('scrollNextBtn');
  const scrollHelperCount = document.getElementById('scrollHelperCount');
  const scrollHelperName = document.getElementById('scrollHelperName');
  const scrollHelperNext = document.getElementById('scrollHelperNext');
  const scrollHelperArrow = document.getElementById('scrollHelperArrow');
  const scrollHelperFill = document.getElementById('scrollHelperFill');
  const scrollRailEl = document.getElementById('scrollRail');
  const scrollRailDots = Array.from(document.querySelectorAll('.scroll-rail__dot'));

  let activeChapterIdx = 0;
  let flightRafId = 0;
  let snapTimerId = 0;
  let isProgrammaticScroll = false;

  function cancelAutoScroll() {
    if (flightRafId) {
      cancelAnimationFrame(flightRafId);
      flightRafId = 0;
    }
    if (snapTimerId) {
      clearTimeout(snapTimerId);
      snapTimerId = 0;
    }
    isProgrammaticScroll = false;
  }

  function animateScrollToRatio(targetRatio, durationMs = null, easing = 'inOut') {
    cancelAutoScroll();
    const vh = Math.max(window.innerHeight, 1);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    const clampedTarget = Math.max(0, Math.min(1, targetRatio));
    const startY = window.scrollY;
    const endY = Math.round(clampedTarget * maxScroll);
    const dist = Math.abs(endY - startY);

    if (dist < 2 || REDUCED_MOTION) {
      window.scrollTo({ top: endY, behavior: 'auto' });
      return;
    }

    const ratioDist = dist / maxScroll;
    const duration =
      durationMs ?? Math.round(Math.max(680, Math.min(1480, 620 + ratioDist * 1450)));
    const startTs = performance.now();
    isProgrammaticScroll = true;

    const easeFn =
      easing === 'out'
        ? (t) => 1 - Math.pow(1 - t, 3)
        : (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

    const step = (now) => {
      const t = Math.min(1, (now - startTs) / duration);
      const y = startY + (endY - startY) * easeFn(t);
      window.scrollTo({ top: y, behavior: 'auto' });
      if (t < 1 && isProgrammaticScroll) {
        flightRafId = requestAnimationFrame(step);
      } else {
        flightRafId = 0;
        isProgrammaticScroll = false;
      }
    };
    flightRafId = requestAnimationFrame(step);
  }

  function scheduleMagneticSnap() {
    if (!isZStage || REDUCED_MOTION || isProgrammaticScroll) return;
    if (snapTimerId) clearTimeout(snapTimerId);
    snapTimerId = setTimeout(() => {
      snapTimerId = 0;
      if (!isZStage || isProgrammaticScroll) return;
      const p = scrollRatio;
      const gap = TRANSITION_GAPS.find((g) => p > g.start && p < g.end);
      if (!gap) return;
      const mid = (gap.start + gap.end) * 0.5;
      const target = p >= mid ? gap.next : gap.prev;
      animateScrollToRatio(target, 480, 'out');
    }, 300);
  }

  function scrollToChapter(idx) {
    const clampedIdx = Math.max(0, Math.min(CHAPTERS.length - 1, idx));
    mobileDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');
    if (isZStage) {
      animateScrollToRatio(CHAPTERS[clampedIdx].ratio);
    } else {
      const el = document.getElementById(CHAPTERS[clampedIdx].id);
      el?.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
    }
    SoundEngine.blip(580 + clampedIdx * 24, 0.04);
  }

  function scrollToTarget(selector) {
    const id = selector.replace(/^#/, '');
    const el = document.querySelector(selector);
    if (!el) return;
    mobileDrawer?.classList.remove('is-open');
    mobileMenuBtn?.setAttribute('aria-expanded', 'false');

    if (isZStage && id in Z_STAGE_ANCHORS) {
      animateScrollToRatio(Z_STAGE_ANCHORS[id]);
      return;
    }
    el.scrollIntoView({ behavior: REDUCED_MOTION ? 'auto' : 'smooth', block: 'start' });
  }

  scrollPrevBtn?.addEventListener('click', () => {
    if (activeChapterIdx > 0) scrollToChapter(activeChapterIdx - 1);
  });

  scrollNextBtn?.addEventListener('click', () => {
    if (activeChapterIdx >= CHAPTERS.length - 1) {
      scrollToChapter(0);
    } else {
      scrollToChapter(activeChapterIdx + 1);
    }
  });

  scrollRailDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      scrollToChapter(Number(dot.dataset.chapterIdx || 0));
    });
  });

  // Immediately yield control back to the user on any manual scroll/touch gesture
  const onUserScrollGesture = (e) => {
    if (e.target && typeof e.target.closest === 'function') {
      if (e.target.closest('#scrollHelper, #scrollRail, .nav-link, .mobile-nav-link, [data-scroll-to]')) {
        return;
      }
    }
    cancelAutoScroll();
  };
  window.addEventListener('wheel', onUserScrollGesture, { passive: true });
  window.addEventListener('touchstart', onUserScrollGesture, { passive: true });
  window.addEventListener('pointerdown', onUserScrollGesture, { passive: true });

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

  document.querySelectorAll('.portal-primary-buttons a').forEach((btn) => {
    btn.addEventListener('mouseenter', () => stageRef.current?.setPortalBoost(1));
    btn.addEventListener('mouseleave', () => stageRef.current?.setPortalBoost(0));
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

  function updateScrollHelperUI(navKey) {
    const idx = Math.max(0, CHAPTERS.findIndex((c) => c.id === navKey));
    activeChapterIdx = idx;
    const ch = CHAPTERS[idx];
    const isLast = idx >= CHAPTERS.length - 1;
    const nextCh = isLast ? CHAPTERS[0] : CHAPTERS[idx + 1];

    if (scrollHelperCount) scrollHelperCount.textContent = `0${idx + 1}/0${CHAPTERS.length}`;
    if (scrollHelperName) scrollHelperName.textContent = ch.label;
    if (scrollHelperFill) scrollHelperFill.style.width = `${(scrollRatio * 100).toFixed(1)}%`;
    if (scrollPrevBtn) scrollPrevBtn.disabled = idx === 0;
    if (scrollNextBtn) {
      scrollNextBtn.setAttribute('aria-label', isLast ? 'Back to top' : `Scroll to ${nextCh.label}`);
    }
    if (scrollHelperNext) scrollHelperNext.textContent = isLast ? 'Top' : nextCh.label;
    if (scrollHelperArrow) scrollHelperArrow.innerHTML = isLast ? '&uarr;' : '&darr;';
    scrollHelperEl?.classList.toggle('is-at-end', scrollRatio >= 0.945);
    if (scrollRailEl) scrollRailEl.style.display = isZStage ? '' : 'none';
    if (scrollHelperEl) scrollHelperEl.style.display = isZStage ? '' : 'none';

    scrollRailDots.forEach((dot, dIdx) => {
      dot.classList.toggle('is-active', dIdx === idx);
    });
  }

  function syncScrollState() {
    const vh = Math.max(window.innerHeight, 1);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
    scrollRatio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    stageRef.current?.setScrollProgress(scrollRatio);

    if (progressBar) {
      progressBar.style.width = `${(scrollRatio * 100).toFixed(2)}%`;
    }
    const isCompactViewport = window.innerWidth < 900;
    const showBtt = isCompactViewport ? scrollRatio > 0.94 : isZStage ? window.scrollY > 420 : scrollRatio > 0.72;
    backToTopBtn?.classList.toggle('is-visible', showBtt);

    let navKey = 'hero';
    if (isZStage) {
      if (scrollRatio >= 0.935) navKey = 'contact';
      else if (scrollRatio >= 0.785) navKey = 'journey';
      else if (scrollRatio >= 0.53) navKey = 'projects';
      else if (scrollRatio >= 0.39) navKey = 'skills';
      else if (scrollRatio >= 0.18) navKey = 'about';
      else navKey = 'hero';
    } else {
      const midY = window.scrollY + vh * 0.42;
      let currentId = 'hero';
      for (const sec of sections) {
        if (sec.offsetTop <= midY) {
          currentId = sec.dataset.section || sec.id;
        }
      }
      navKey = currentId === 'tunnel' ? 'hero' : currentId;
    }

    updateScrollHelperUI(navKey);
    navLinks.forEach((l) => l.classList.toggle('is-active', l.dataset.nav === navKey));
    mobileDrawer?.querySelectorAll('.mobile-nav-link').forEach((l) => {
      const target = (l.getAttribute('href') || '').replace('#', '');
      l.classList.toggle('is-active', target === navKey);
    });

    scheduleMagneticSnap();
  }

  const handleViewportSync = () => {
    updateZStageMode();
    syncScrollState();
  };

  window.addEventListener('resize', handleViewportSync);
  window.addEventListener('orientationchange', handleViewportSync);
  window.visualViewport?.addEventListener('resize', handleViewportSync);
  window.addEventListener('scroll', syncScrollState, { passive: true });
  updateZStageMode();
  syncScrollState();

  if (!REDUCED_MOTION) {
    try {
      // Hero opening reveal synced immediately on load
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTl
        .from('.hero-identity-name span', {
          y: 20,
          opacity: 0,
          clipPath: 'inset(0 0 100% 0)',
          stagger: 0.08,
          duration: 0.56,
          clearProps: 'clipPath,transform',
        })
        .from('.hero-headline', { y: 12, opacity: 0, duration: 0.4, clearProps: 'transform' }, '-=0.34')
        .from(
          '.hero-tagline, .hero-intro',
          { y: 10, opacity: 0, stagger: 0.06, duration: 0.38, clearProps: 'transform' },
          '-=0.26',
        )
        .from('.hero-ctas, .scroll-cue', { y: 8, opacity: 0, stagger: 0.06, duration: 0.36, clearProps: 'transform' }, '-=0.22');

      // Fallback ScrollTrigger reveals when not in Z-stage mode
      if (!isZStage) {
        document.querySelectorAll('.reveal-block').forEach((el) => {
          gsap.from(el, {
            y: 18,
            opacity: 0,
            duration: 0.58,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          });
        });
      }
    } catch {
      // Keep elements visible if GSAP fails
    }
  }

  window.addEventListener('pagehide', () => {
    cancelAutoScroll();
    window.removeEventListener('wheel', onUserScrollGesture);
    window.removeEventListener('touchstart', onUserScrollGesture);
    window.removeEventListener('pointerdown', onUserScrollGesture);
    window.removeEventListener('pointermove', handleDepthPointer);
    window.removeEventListener('scroll', syncScrollState);
    window.removeEventListener('resize', handleViewportSync);
    window.removeEventListener('orientationchange', handleViewportSync);
    window.visualViewport?.removeEventListener('resize', handleViewportSync);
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
