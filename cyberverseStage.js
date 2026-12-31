import * as THREE from 'three';
import { SKILL_ORBITS, JOURNEY_MILESTONES } from './portfolioData.js';
import {
  CYBER_COLORS,
  createGlowTexture,
  createStarTexture,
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

function getViewportSize() {
  const vv = window.visualViewport;
  const w = Math.max(320, vv ? vv.width : window.innerWidth);
  const h = Math.max(320, vv ? vv.height : window.innerHeight);
  return { w, h, aspect: w / h };
}

function getResponsiveFov(w, h) {
  const aspect = w / Math.max(h, 1);
  if (aspect >= 1.25) return 48;
  return THREE.MathUtils.clamp(48 + (1.25 - aspect) * 20, 48, 62);
}

/**
 * Computes minimum distance from a bounding sphere of `radius` so it fits comfortably
 * inside both the vertical and horizontal frustum for any aspect ratio.
 */
function fitDistance(radius, fovDeg, aspect, fillRatio = 0.78) {
  const vFov = THREE.MathUtils.degToRad(fovDeg);
  const halfTanV = Math.tan(vFov / 2);
  const halfTanH = halfTanV * Math.max(aspect, 0.35);
  const distV = radius / (halfTanV * fillRatio);
  const distH = radius / (halfTanH * fillRatio);
  return Math.max(distV, distH);
}

/**
 * Computes camera pose along the Z-axis narrative for any viewport size and aspect ratio.
 */
function getWaypointPose(progress, metrics, worldFocusX, projectOrbit, activeJourneyIdx) {
  const { isCompact, fov, aspect } = metrics;

  // Hero framing: right-offset on wide screens, upper-stage centered on portrait/compact
  const heroDist = isCompact
    ? fitDistance(5.2, fov, aspect, 0.78)
    : Math.max(13.8, fitDistance(5.4, fov, aspect, 0.74));
  const heroCamX = isCompact ? 0 : 0.45;
  const heroCamY = isCompact ? 0.55 : 0.4;
  const heroLookX = isCompact ? 0 : 1.95;
  const heroLookY = isCompact ? -0.35 : -0.05;

  // About / Identity framing: left-offset on wide screens so right panel never clips the diamond
  const aboutDist = isCompact
    ? fitDistance(4.2, fov, aspect, 0.76)
    : Math.max(11.6, fitDistance(4.4, fov, aspect, 0.65));
  const aboutCamX = isCompact ? 0 : 1.9;
  const aboutLookX = isCompact ? 0 : -1.45;
  const aboutLookY = isCompact ? -0.3 : 0.0;

  // Skills framing: fits all 3 orbital rings cleanly inside open viewport space
  const skillsDist = isCompact
    ? fitDistance(6.15, fov, aspect, 0.86)
    : Math.max(14.8, fitDistance(6.05, fov, aspect, 0.74));
  const skillsLookY = isCompact ? -0.95 : -0.3;

  // Projects framing: auto-fits active 3D diorama cleanly between tabs and HUD deck
  const projDist = isCompact
    ? fitDistance(4.2, fov, aspect, 0.82)
    : Math.max(9.6, fitDistance(4.1, fov, aspect, 0.76));
  const scrollGlideYaw =
    progress >= 0.54 && progress <= 0.74
      ? ((progress - 0.54) / 0.2 - 0.5) * (isCompact ? 0.24 : 0.34)
      : 0;
  const totalYaw = projectOrbit.yaw + scrollGlideYaw;
  const projLookY = isCompact ? -0.65 : -0.55;

  // Journey framing: subtly glides along the S-curve towards active milestone beacon
  const jt = THREE.MathUtils.clamp((progress - 0.81) / 0.095, 0, 1);
  const journeyZ = lerp(-170.5, -184.5, jt);
  const journeyDistPad = isCompact ? fitDistance(3.6, fov, aspect, 0.82) - 9.0 : 0;
  const journeyFocusX = activeJourneyIdx >= 0 ? (activeJourneyIdx % 2 === 0 ? -0.5 : 0.5) : 0;
  const journeyLookY = isCompact ? -0.55 : 0.05;

  // Contact Portal framing: guarantees full stargate rings remain completely visible on EVERY device
  const portalDist = fitDistance(7.8, fov, aspect, isCompact ? 0.9 : 0.88);
  const portalCamZ = -242 + Math.max(13.5, portalDist);

  const waypoints = [
    {
      p: 0.0,
      cam: [heroCamX, heroCamY, heroDist],
      look: [heroLookX, heroLookY, 0],
    },
    {
      p: 0.16,
      cam: [0, 0.05, -24],
      look: [0, 0, -46],
    },
    {
      p: 0.3,
      cam: [aboutCamX, isCompact ? 0.45 : 0.15, -58 + aboutDist],
      look: [aboutLookX, aboutLookY, -58],
    },
    {
      p: 0.45,
      cam: [0, isCompact ? 0.85 : 0.95, -102 + skillsDist],
      look: [0, skillsLookY, -102],
    },
    {
      p: 0.55,
      cam: [
        worldFocusX + totalYaw * 4.5,
        (isCompact ? 0.6 : 0.3) + projectOrbit.pitch * 3.0,
        -152 + projDist + projectOrbit.zoom,
      ],
      look: [worldFocusX, projLookY, -152],
    },
    {
      p: 0.73,
      cam: [
        worldFocusX + totalYaw * 4.5,
        (isCompact ? 0.6 : 0.3) + projectOrbit.pitch * 3.0,
        -152 + projDist + projectOrbit.zoom,
      ],
      look: [worldFocusX, projLookY, -152],
    },
    {
      p: 0.84,
      cam: [journeyFocusX * 0.4, isCompact ? 0.8 : 0.65, journeyZ + journeyDistPad],
      look: [journeyFocusX * 0.25, journeyLookY, -197],
    },
    {
      p: 1.0,
      cam: [0, 0.2, portalCamZ],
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
 * Initializes the single unified Cyberverse WebGL canvas and manages adaptive camera framing,
 * raycasting, HUD skill projection, fog/lighting choreography, and clean disposal.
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

  const initVP = getViewportSize();
  const initCompact = initVP.w < 900 || initVP.aspect < 0.98;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    onWebGLUnavailable?.();
    return null;
  }

  let currentDprCap = initCompact ? 1.5 : 1.85;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
  renderer.setSize(initVP.w, initVP.h, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const baseBgColor = new THREE.Color(CYBER_COLORS.bg);
  scene.background = baseBgColor.clone();
  scene.fog = new THREE.FogExp2(CYBER_COLORS.bg, initCompact ? 0.015 : 0.014);

  const camera = new THREE.PerspectiveCamera(
    getResponsiveFov(initVP.w, initVP.h),
    initVP.aspect,
    0.1,
    220,
  );

  // Atmospheric volumetric lighting
  const ambient = new THREE.AmbientLight(0x213e74, 1.4);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(CYBER_COLORS.cyan, 1.55);
  keyLight.position.set(8, 14, 16);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(CYBER_COLORS.violet, 1.15);
  rimLight.position.set(-10, -8, -12);
  scene.add(rimLight);

  const followLight = new THREE.PointLight(CYBER_COLORS.cyan, 2.4, 46);
  scene.add(followLight);

  const glowTex = createGlowTexture();
  const starTex = createStarTexture();

  // Build all 7 interconnected 3D environments along -Z
  const hero = buildHeroCitadel({ isMobile: initCompact, glowTex, starTex });
  const tunnel = buildDigitalTunnel({ isMobile: initCompact });
  const identity = buildIdentityChamber({ isMobile: initCompact, glowTex });
  const skills = buildSkillsOrbital(SKILL_ORBITS, { isMobile: initCompact, glowTex });
  const projects = buildProjectsShowcase({ isMobile: initCompact, glowTex });
  const journey = buildJourneyPath(JOURNEY_MILESTONES, { isMobile: initCompact, glowTex });
  const portal = buildContactPortal({ isMobile: initCompact, glowTex, starTex });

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

  let metrics = {
    w: initVP.w,
    h: initVP.h,
    aspect: initVP.aspect,
    fov: camera.fov,
    isCompact: initCompact,
  };

  function applyWorldPlacement() {
    const c = metrics.isCompact;
    hero.group.position.set(c ? 0 : 3.65, c ? 1.55 : -0.1, 0);
    hero.group.scale.setScalar(c ? 0.88 : 1.0);
    identity.group.position.set(c ? 0 : -4.15, c ? 1.35 : -0.05, -58);
    identity.group.scale.setScalar(c ? 0.88 : 1.0);
    skills.group.position.set(0, c ? 0.25 : -0.22, -102);
    skills.group.scale.setScalar(c ? 0.92 : 1.0);
    journey.group.position.set(0, c ? 0.55 : 0.0, 0);
  }
  applyWorldPlacement();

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
  let lastEmittedSkillsActive = false;

  const pointer = { x: 0, y: 0, ndcX: 0, ndcY: 0, active: false };
  const pointerSmooth = { x: 0, y: 0 };
  const dustUniforms = hero.universeDust.material.uniforms;
  dustUniforms.uHeight.value = initVP.h;
  const projectOrbit = { yaw: 0, pitch: 0, zoom: 0 };
  const targetOrbit = { yaw: 0, pitch: 0, zoom: 0 };
  const lookCurrent = new THREE.Vector3(0, 0, 0);
  const projectAccentColors = [
    new THREE.Color(CYBER_COLORS.cyan),
    new THREE.Color(CYBER_COLORS.blue),
    new THREE.Color(CYBER_COLORS.violet),
    new THREE.Color(CYBER_COLORS.amber),
  ];
  const baseCyanColor = new THREE.Color(CYBER_COLORS.cyan);
  const targetFollowColor = new THREE.Color(CYBER_COLORS.cyan);
  const fogColors = {
    default: new THREE.Color(0x03050a),
    skills: new THREE.Color(0x040712),
    project0: new THREE.Color(0x030812),
    project1: new THREE.Color(0x040816),
    project2: new THREE.Color(0x090517),
    project3: new THREE.Color(0x0b0812),
    portal: new THREE.Color(0x040614),
  };
  const targetFogColor = fogColors.default.clone();

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const projVec = new THREE.Vector3();

  let rafId = 0;
  let disposed = false;
  const startTime = performance.now();
  let prevTime = startTime;
  let slowFrameCount = 0;
  let tapStart = null;

  function handleResize() {
    if (disposed) return;
    const vp = getViewportSize();
    const isCompact = vp.w < 900 || vp.aspect < 0.98;
    currentDprCap = isCompact ? 1.5 : 1.85;
    camera.fov = getResponsiveFov(vp.w, vp.h);
    camera.aspect = vp.aspect;
    camera.updateProjectionMatrix();
    metrics = { w: vp.w, h: vp.h, aspect: vp.aspect, fov: camera.fov, isCompact };

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
    renderer.setSize(vp.w, vp.h, false);
    dustUniforms.uHeight.value = vp.h;
    scene.fog.density = isCompact ? 0.015 : 0.014;
    applyWorldPlacement();
    if (reducedMotion) stepFrame(performance.now());
  }

  function handlePointerMove(e) {
    if (e.pointerType === 'touch') return;
    const { w, h } = metrics;
    pointer.x = (e.clientX / w - 0.5) * 2;
    pointer.y = (e.clientY / h - 0.5) * 2;
    pointer.ndcX = (e.clientX / w) * 2 - 1;
    pointer.ndcY = -(e.clientY / h) * 2 + 1;
    pointer.active = true;

    if (currentScroll > 0.36 && currentScroll < 0.55) {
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

  function pickSkillAt(clientX, clientY) {
    if (currentScroll <= 0.36 || currentScroll >= 0.55) return;
    const { w, h } = metrics;
    pointerNdc.set((clientX / w) * 2 - 1, -(clientY / h) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(skills.interactiveMeshes, false);
    if (hits.length > 0) {
      const data = hits[0].object.userData;
      selectedSkillName = data.name;
      onSkillSelect?.(data);
    }
  }

  function handlePointerDown(e) {
    tapStart = { x: e.clientX, y: e.clientY, t: performance.now() };
  }

  function handlePointerUp(e) {
    if (!tapStart) return;
    const dist = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
    const elapsed = performance.now() - tapStart.t;
    tapStart = null;
    if (dist < 10 && elapsed < 380) {
      pickSkillAt(e.clientX, e.clientY);
    }
  }

  function stepFrame(now) {
    if (disposed) return;

    const elapsed = Math.max(0, (now - startTime) * 0.001);
    const rawDt = Math.max(0.004, (now - prevTime) * 0.001);
    const dt = Math.min(0.1, rawDt);
    prevTime = now;

    // Gentle adaptive DPR downgrade only on sustained very slow frames (keeps ALL 3D intact)
    if (!reducedMotion && rawDt > 0.048 && currentDprCap > 1.0) {
      slowFrameCount++;
      if (slowFrameCount > 24) {
        currentDprCap = Math.max(1.0, currentDprCap - 0.25);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, currentDprCap));
        slowFrameCount = 0;
      }
    } else if (rawDt < 0.024) {
      slowFrameCount = 0;
    }

    const smoothFactor = reducedMotion ? 1 : 1 - Math.exp(-8.8 * dt);
    currentScroll = lerp(currentScroll, targetScroll, smoothFactor);

    const targetWorldX = projects.positionsX[activeProjectIdx] ?? projects.positionsX[0];
    worldFocusX = lerp(worldFocusX, targetWorldX, smoothFactor);

    projectOrbit.yaw = lerp(projectOrbit.yaw, targetOrbit.yaw, smoothFactor);
    projectOrbit.pitch = lerp(projectOrbit.pitch, targetOrbit.pitch, smoothFactor);
    projectOrbit.zoom = lerp(projectOrbit.zoom, targetOrbit.zoom, smoothFactor);

    const pose = getWaypointPose(currentScroll, metrics, worldFocusX, projectOrbit, activeJourneyIdx);
    const pointerSmoothFactor = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);
    pointerSmooth.x = lerp(pointerSmooth.x, pointer.x, pointerSmoothFactor);
    pointerSmooth.y = lerp(pointerSmooth.y, pointer.y, pointerSmoothFactor);
    const swayX = reducedMotion ? 0 : Math.sin(elapsed * 0.32) * (metrics.isCompact ? 0.06 : 0.14);
    const swayY = reducedMotion ? 0 : Math.cos(elapsed * 0.27) * (metrics.isCompact ? 0.05 : 0.11);
    const parallaxX =
      (reducedMotion ? 0 : pointerSmooth.x * (metrics.isCompact ? 0.16 : 0.68)) + swayX;
    const parallaxY =
      (reducedMotion ? 0 : -pointerSmooth.y * (metrics.isCompact ? 0.12 : 0.42)) + swayY;

    camera.position.set(pose.cx + parallaxX, pose.cy + parallaxY, pose.cz);
    lookCurrent.set(pose.lx, pose.ly, pose.lz);
    camera.lookAt(lookCurrent);
    followLight.position.set(camera.position.x, camera.position.y + 1.5, camera.position.z - 8);

    // Subtle atmospheric light breathing (kept static under reduced motion)
    keyLight.intensity = 1.55 + (reducedMotion ? 0 : Math.sin(elapsed * 0.7) * 0.08);
    rimLight.intensity = 1.15 + (reducedMotion ? 0 : Math.sin(elapsed * 0.55 + 1.2) * 0.1);
    ambient.intensity = 1.4 + (reducedMotion ? 0 : Math.sin(elapsed * 0.45) * 0.06);
    followLight.intensity = 2.4 + (reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.22);

    // Dynamic zone lighting accent & subtle atmospheric fog tint
    if (currentScroll >= 0.49 && currentScroll <= 0.8) {
      targetFollowColor.copy(projectAccentColors[activeProjectIdx] || baseCyanColor);
      targetFogColor.copy(fogColors[`project${activeProjectIdx}`] || fogColors.default);
    } else if (currentScroll >= 0.37 && currentScroll < 0.49) {
      targetFollowColor.copy(baseCyanColor);
      targetFogColor.copy(fogColors.skills);
    } else if (currentScroll > 0.88) {
      targetFollowColor.copy(baseCyanColor);
      targetFogColor.copy(fogColors.portal);
    } else {
      targetFollowColor.copy(baseCyanColor);
      targetFogColor.copy(fogColors.default);
    }
    followLight.color.lerp(targetFollowColor, Math.min(1, smoothFactor * 0.65));
    scene.fog.color.lerp(targetFogColor, Math.min(1, smoothFactor * 0.55));
    scene.background.lerp(targetFogColor, Math.min(1, smoothFactor * 0.55));

    // Proximity culling so scenes stay clean and fast
    hero.group.visible = currentScroll < 0.25;
    tunnel.group.visible = currentScroll > 0.04 && currentScroll < 0.34;
    identity.group.visible = currentScroll > 0.14 && currentScroll < 0.44;
    skills.group.visible = currentScroll > 0.34 && currentScroll < 0.56;
    projects.group.visible = currentScroll > 0.48 && currentScroll < 0.81;
    journey.group.visible = currentScroll > 0.74 && currentScroll < 0.96;
    portal.group.visible = currentScroll > 0.86;

    const animTime = reducedMotion ? 0.4 : elapsed;
    hero.updateDust(animTime);
    if (hero.group.visible) hero.update(animTime);
    if (tunnel.group.visible) tunnel.update(animTime);
    if (identity.group.visible) identity.update(animTime);
    if (skills.group.visible) {
      skills.update(animTime, hoveredSkillName || selectedSkillName, activeSkillFilter);
    }
    if (projects.group.visible) projects.update(animTime, activeProjectIdx);
    if (journey.group.visible) journey.update(animTime, activeJourneyIdx);
    if (portal.group.visible) portal.update(animTime, portalBoost);

    renderer.render(scene, camera);
    onCameraFrame?.(currentScroll, animTime);

    // Emit 2D projected coordinates for Skills pills — ALWAYS send false when leaving so pills never get stuck
    if (onSkillProjections) {
      const inSkillsZone = currentScroll > 0.39 && currentScroll < 0.525;
      if (inSkillsZone) {
        const { w, h } = metrics;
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
        onSkillProjections(projected, true);
        lastEmittedSkillsActive = true;
      } else if (lastEmittedSkillsActive) {
        onSkillProjections([], false);
        lastEmittedSkillsActive = false;
      }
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
      prevTime = performance.now();
      startLoop();
    }
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', handleResize);
  window.visualViewport?.addEventListener('resize', handleResize);
  window.addEventListener('pointermove', handlePointerMove, { passive: true });
  window.addEventListener('pointerdown', handlePointerDown, { passive: true });
  window.addEventListener('pointerup', handlePointerUp, { passive: true });
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // Initial render (especially critical if reducedMotion is enabled)
  stepFrame(performance.now());
  if (!reducedMotion) {
    startLoop();
  }

  return {
    setScrollProgress(p, snap = false) {
      targetScroll = Math.max(0, Math.min(1, p));
      if (snap || reducedMotion) {
        currentScroll = targetScroll;
        stepFrame(performance.now());
      }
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
      targetOrbit.yaw = Math.max(-0.95, Math.min(0.95, targetOrbit.yaw + dx));
      targetOrbit.pitch = Math.max(-0.52, Math.min(0.52, targetOrbit.pitch + dy));
      targetOrbit.zoom = Math.max(-3.2, Math.min(2.8, targetOrbit.zoom + dz));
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
      window.removeEventListener('orientationchange', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      disposeObject3D(scene);
      glowTex.dispose();
      starTex.dispose();
      renderer.dispose();
    },
  };
}
