import * as THREE from 'three';
import { SKILL_ORBITS, JOURNEY_MILESTONES } from './portfolioData.js';
import {
  CYBER_COLORS,
  createGlowTexture,
  buildHeroCitadel,
  buildDigitalTunnel,
  buildIdentityChamber,
  buildSkillsOrbital,
  buildProjectsShowcase,
  buildJourneyPath,
  buildContactPortal,
  disposeObject3D,
} from './worlds3d.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getWaypointPose(progress, isMobile, worldFocusX, projectOrbit) {
  const waypoints = [
    {
      p: 0.0,
      cam: [0, 0.45, 13.8],
      look: [isMobile ? 0 : 1.7, 0.0, 0],
    },
    {
      p: 0.16,
      cam: [0, 0.05, -24],
      look: [0, 0, -45],
    },
    {
      p: 0.3,
      cam: [isMobile ? 0 : 2.1, 0.15, -50.5],
      look: [isMobile ? 0 : -2.2, 0, -58],
    },
    {
      p: 0.45,
      cam: [0, 0.9, -89.2],
      look: [0, -0.2, -102],
    },
    {
      p: 0.55,
      cam: [
        worldFocusX + projectOrbit.yaw * 4.5,
        0.15 + projectOrbit.pitch * 3.0,
        -143.0 + projectOrbit.zoom,
      ],
      look: [worldFocusX, -0.85, -152],
    },
    {
      p: 0.73,
      cam: [
        worldFocusX + projectOrbit.yaw * 4.5,
        0.15 + projectOrbit.pitch * 3.0,
        -143.0 + projectOrbit.zoom,
      ],
      look: [worldFocusX, -0.85, -152],
    },
    {
      p: 0.85,
      cam: [0, 0.75, -172.5],
      look: [0, 0.1, -197],
    },
    {
      p: 1.0,
      cam: [0, 0.2, -231.0],
      look: [0, 0.2, -242],
    },
  ];

  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = 0; i < waypoints.length - 1; i++) {
    const a = waypoints[i];
    const b = waypoints[i + 1];
    if (clamped >= a.p && clamped <= b.p) {
      const span = b.p - a.p || 1;
      const localT = (clamped - a.p) / span;
      // Smoothstep easing between segments
      const e = localT * localT * (3 - 2 * localT);
      return {
        cx: lerp(a.cam[0], b.cam[0], e),
        cy: lerp(a.cam[1], b.cam[1], e),
        cz: lerp(a.cam[2], b.cam[2], e),
        lx: lerp(a.look[0], b.look[0], e),
        ly: lerp(a.look[1], b.look[1], e),
        lz: lerp(a.look[2], b.look[2], e),
      };
    }
  }
  const last = waypoints[waypoints.length - 1];
  return {
    cx: last.cam[0],
    cy: last.cam[1],
    cz: last.cam[2],
    lx: last.look[0],
    ly: last.look[1],
    lz: last.look[2],
  };
}

/**
 * Initializes the single unified Cyberverse WebGL canvas and manages camera flight,
 * raycasting, HUD skill projection, adaptive quality, and disposal.
 */
export function initCyberverseStage({
  canvas,
  reducedMotion = false,
  onSkillHover,
  onSkillSelect,
  onSkillProjections,
  onCameraFrame,
  onWebGLUnavailable,
}) {
  if (!canvas) {
    onWebGLUnavailable?.();
    return null;
  }

  const getResponsiveFov = (w, h) => {
    const aspect = w / Math.max(h, 1);
    if (aspect >= 1.15) return 50;
    return THREE.MathUtils.clamp(52 + (1.15 - aspect) * 24, 52, 69);
  };

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: window.innerWidth >= 900,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    onWebGLUnavailable?.();
    return null;
  }

  const isMobile = window.innerWidth < 900;
  const maxDpr = isMobile ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(CYBER_COLORS.bg);
  scene.fog = new THREE.FogExp2(CYBER_COLORS.bg, isMobile ? 0.019 : 0.017);

  const camera = new THREE.PerspectiveCamera(
    getResponsiveFov(window.innerWidth, window.innerHeight),
    window.innerWidth / Math.max(window.innerHeight, 1),
    0.1,
    190,
  );
  camera.position.set(0, 0.45, 13.8);

  // Atmospheric volumetric lighting
  const ambient = new THREE.AmbientLight(0x1f3a6b, 1.35);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(CYBER_COLORS.cyan, 1.5);
  keyLight.position.set(8, 14, 16);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(CYBER_COLORS.violet, 1.1);
  rimLight.position.set(-10, -8, -12);
  scene.add(rimLight);

  const followLight = new THREE.PointLight(CYBER_COLORS.cyan, 2.2, 42);
  scene.add(followLight);

  const glowTex = createGlowTexture();

  // Build all 7 interconnected 3D environments along -Z
  const hero = buildHeroCitadel({ isMobile, glowTex });
  const tunnel = buildDigitalTunnel({ isMobile });
  const identity = buildIdentityChamber({ isMobile, glowTex });
  const skills = buildSkillsOrbital(SKILL_ORBITS, { isMobile, glowTex });
  const projects = buildProjectsShowcase({ isMobile, glowTex });
  const journey = buildJourneyPath(JOURNEY_MILESTONES, { isMobile, glowTex });
  const portal = buildContactPortal({ isMobile, glowTex });

  scene.add(
    hero.group,
    hero.universeDust,
    tunnel.group,
    identity.group,
    skills.group,
    projects.group,
    journey.group,
    portal.group,
  );

  // Runtime state
  let targetScroll = 0;
  let currentScroll = 0;
  let activeProjectIdx = 0;
  let worldFocusX = projects.positionsX[0];
  let selectedSkillName = SKILL_ORBITS[0].skills[0].name;
  let activeSkillFilter = 'all';
  let activeJourneyIdx = -1;
  let portalBoost = 0;
  let hoveredSkillName = null;
  const pointer = { x: 0, y: 0, ndcX: 0, ndcY: 0, active: false };
  const projectOrbit = { yaw: 0, pitch: 0, zoom: 0 };
  const targetOrbit = { yaw: 0, pitch: 0, zoom: 0 };
  const lookCurrent = new THREE.Vector3(isMobile ? 0 : 1.7, 0, 0);
  const projectAccentColors = [
    new THREE.Color(CYBER_COLORS.cyan),
    new THREE.Color(CYBER_COLORS.blue),
    new THREE.Color(CYBER_COLORS.violet),
    new THREE.Color(CYBER_COLORS.amber),
  ];
  const baseCyanColor = new THREE.Color(CYBER_COLORS.cyan);
  const targetFollowColor = new THREE.Color(CYBER_COLORS.cyan);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const projVec = new THREE.Vector3();

  let rafId = 0;
  let disposed = false;
  const startTime = performance.now();
  let prevTime = startTime;

  function handleResize() {
    if (disposed) return;
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const mobile = w < 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
    renderer.setSize(w, h, false);
    camera.fov = getResponsiveFov(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function handlePointerMove(e) {
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    pointer.x = (e.clientX / w - 0.5) * 2;
    pointer.y = (e.clientY / h - 0.5) * 2;
    pointer.ndcX = (e.clientX / w) * 2 - 1;
    pointer.ndcY = -(e.clientY / h) * 2 + 1;
    pointer.active = true;

    // Raycast skill nodes only when close to the Skills chamber
    if (currentScroll > 0.36 && currentScroll < 0.56) {
      pointerNdc.set(pointer.ndcX, pointer.ndcY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(skills.interactiveMeshes, false);
      const hitData = hits.length > 0 ? hits[0].object.userData : null;
      const nextHover = hitData ? hitData.name : null;
      if (nextHover !== hoveredSkillName) {
        hoveredSkillName = nextHover;
        canvas.style.cursor = nextHover ? 'pointer' : 'default';
        onSkillHover?.(hitData);
      }
    } else if (hoveredSkillName) {
      hoveredSkillName = null;
      canvas.style.cursor = 'default';
    }
  }

  function handleCanvasClick(e) {
    if (currentScroll <= 0.36 || currentScroll >= 0.56) return;
    const w = Math.max(window.innerWidth, 1);
    const h = Math.max(window.innerHeight, 1);
    pointerNdc.set((e.clientX / w) * 2 - 1, -(e.clientY / h) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(skills.interactiveMeshes, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      selectedSkillName = data.name;
      onSkillSelect?.(data);
    }
  }

  function stepFrame(now) {
    if (disposed) return;

    const elapsed = Math.max(0, (now - startTime) * 0.001);
    const dt = Math.min(0.1, Math.max(0.008, (now - prevTime) * 0.001));
    prevTime = now;
    const w = window.innerWidth;
    const h = Math.max(window.innerHeight, 1);
    const aspect = w / h;
    const mobile = w < 900;
    const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);

    currentScroll = lerp(currentScroll, targetScroll, smoothFactor);
    const targetWorldX = projects.positionsX[activeProjectIdx] ?? projects.positionsX[0];
    worldFocusX = lerp(worldFocusX, targetWorldX, smoothFactor);

    projectOrbit.yaw = lerp(projectOrbit.yaw, targetOrbit.yaw, smoothFactor);
    projectOrbit.pitch = lerp(projectOrbit.pitch, targetOrbit.pitch, smoothFactor);
    projectOrbit.zoom = lerp(projectOrbit.zoom, targetOrbit.zoom, smoothFactor);

    const pose = getWaypointPose(currentScroll, mobile, worldFocusX, projectOrbit);
    const portraitPullZ = mobile && aspect < 0.95 ? (0.95 - aspect) * 7.8 : 0;
    const parallaxX = reducedMotion ? 0 : pointer.x * (mobile ? 0.25 : 0.72);
    const parallaxY = reducedMotion ? 0 : -pointer.y * (mobile ? 0.18 : 0.45);

    camera.position.set(pose.cx + parallaxX, pose.cy + parallaxY, pose.cz + portraitPullZ);
    lookCurrent.set(pose.lx, pose.ly, pose.lz);
    camera.lookAt(lookCurrent);
    followLight.position.set(camera.position.x, camera.position.y + 1.5, camera.position.z - 8);

    // Dynamic zone lighting accent + clean proximity culling (no off-stage photobombing)
    if (currentScroll >= 0.49 && currentScroll <= 0.8) {
      targetFollowColor.copy(projectAccentColors[activeProjectIdx] || baseCyanColor);
    } else {
      targetFollowColor.copy(baseCyanColor);
    }
    followLight.color.lerp(targetFollowColor, Math.min(1, smoothFactor * 0.6));

    hero.group.visible = currentScroll < 0.25;
    tunnel.group.visible = currentScroll > 0.04 && currentScroll < 0.34;
    identity.group.visible = currentScroll > 0.14 && currentScroll < 0.44;
    skills.group.visible = currentScroll > 0.34 && currentScroll < 0.56;
    projects.group.visible = currentScroll > 0.49 && currentScroll < 0.81;
    journey.group.visible = currentScroll > 0.75 && currentScroll < 0.96;
    portal.group.visible = currentScroll > 0.87;

    const animTime = reducedMotion ? 0.4 : elapsed;
    if (hero.group.visible) hero.update(animTime);
    if (tunnel.group.visible) tunnel.update(animTime);
    if (identity.group.visible) identity.update(animTime);
    if (skills.group.visible) skills.update(animTime, hoveredSkillName || selectedSkillName, activeSkillFilter);
    if (projects.group.visible) projects.update(animTime, activeProjectIdx);
    if (journey.group.visible) journey.update(animTime, activeJourneyIdx);
    if (portal.group.visible) portal.update(animTime, portalBoost);

    renderer.render(scene, camera);
    onCameraFrame?.(currentScroll, animTime);

    // Emit 2D projected coordinates for interactive Skill HUD pills while in Skills zone
    if (onSkillProjections && currentScroll > 0.37 && currentScroll < 0.55) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const projected = skills.skillItems.map((item) => {
        projVec.copy(item.worldPos).project(camera);
        return {
          name: item.skill.name,
          categoryId: item.orbit.id,
          categoryLabel: item.orbit.label,
          colorHex: item.orbit.colorHex,
          role: item.skill.role,
          focus: item.skill.focus,
          x: (projVec.x * 0.5 + 0.5) * w,
          y: (-projVec.y * 0.5 + 0.5) * h,
          visible: projVec.z < 1 && projVec.z > -1,
        };
      });
      onSkillProjections(projected);
    }
  }

  function loop(now) {
    if (disposed || document.hidden || reducedMotion) {
      rafId = 0;
      return;
    }
    stepFrame(now);
    rafId = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (disposed || reducedMotion || document.hidden || rafId) return;
    rafId = requestAnimationFrame(loop);
  }

  function handleVisibilityChange() {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!reducedMotion) {
      startLoop();
    }
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  canvas.addEventListener('click', handleCanvasClick);
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Initial render (especially critical if reducedMotion is enabled)
  stepFrame(performance.now());
  if (!reducedMotion) {
    startLoop();
  }

  return {
    setScrollProgress(p) {
      targetScroll = Math.max(0, Math.min(1, p));
      if (reducedMotion) stepFrame(performance.now());
    },
    setActiveProjectWorld(idx) {
      activeProjectIdx = Math.max(0, Math.min(projects.positionsX.length - 1, idx));
      targetOrbit.yaw = 0;
      targetOrbit.pitch = 0;
      if (reducedMotion) stepFrame(performance.now());
    },
    setSelectedSkill(name) {
      selectedSkillName = name;
      if (reducedMotion) stepFrame(performance.now());
    },
    setActiveSkillFilter(filterId) {
      activeSkillFilter = filterId || 'all';
      if (reducedMotion) stepFrame(performance.now());
    },
    setActiveJourneyIdx(idx) {
      activeJourneyIdx = idx;
      if (reducedMotion) stepFrame(performance.now());
    },
    setPortalBoost(val) {
      portalBoost = Math.max(0, Math.min(1, val));
      if (reducedMotion) stepFrame(performance.now());
    },
    adjustProjectOrbit(dx, dy, dz = 0) {
      targetOrbit.yaw = Math.max(-0.85, Math.min(0.85, targetOrbit.yaw + dx));
      targetOrbit.pitch = Math.max(-0.5, Math.min(0.5, targetOrbit.pitch + dy));
      targetOrbit.zoom = Math.max(-3.5, Math.min(2.5, targetOrbit.zoom + dz));
      if (reducedMotion) stepFrame(performance.now());
    },
    resetProjectOrbit() {
      targetOrbit.yaw = 0;
      targetOrbit.pitch = 0;
      targetOrbit.zoom = 0;
      if (reducedMotion) stepFrame(performance.now());
    },
    renderOnce() {
      stepFrame(performance.now());
    },
    dispose() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      canvas.removeEventListener('click', handleCanvasClick);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      disposeObject3D(scene);
      glowTex.dispose();
      renderer.dispose();
    },
  };
}
