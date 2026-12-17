import * as THREE from 'three';

const getCappedDpr = (maxDpr = 2) => Math.min(window.devicePixelRatio || 1, maxDpr);

/**
 * Shared render-loop controller:
 * - Pauses requestAnimationFrame when observeEl leaves viewport or document is hidden
 * - Renders once without spinning a continuous RAF loop when prefers-reduced-motion is set
 */
function createVisibilityLoop({ observeEl, canvas, onFrame, prefersReducedMotion, minFrameMs = 0 }) {
  let rafId = null;
  let isVisible = true;
  let lastRender = 0;
  const startTime = performance.now();

  if (prefersReducedMotion) {
    canvas.dataset.renderState = 'static';
    onFrame(0);
    return {
      trigger() {
        onFrame((performance.now() - startTime) * 0.001);
      },
      destroy() {},
    };
  }

  function tick(now) {
    if (!isVisible || document.hidden) {
      rafId = null;
      canvas.dataset.renderState = 'paused';
      return;
    }
    canvas.dataset.renderState = 'active';
    if (!minFrameMs || lastRender === 0 || now - lastRender >= minFrameMs) {
      lastRender = now;
      onFrame((now - startTime) * 0.001);
    }
    rafId = requestAnimationFrame(tick);
  }

  function start() {
    if (rafId !== null || !isVisible || document.hidden) return;
    canvas.dataset.renderState = 'active';
    rafId = requestAnimationFrame(tick);
  }

  function stop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    canvas.dataset.renderState = 'paused';
  }

  if (observeEl && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible && !document.hidden) start();
        else stop();
      },
      { rootMargin: '140px 0px', threshold: 0.01 }
    );
    io.observe(observeEl);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isVisible) start();
    else stop();
  });

  start();
  return {
    trigger() {
      onFrame((performance.now() - startTime) * 0.001);
    },
    destroy: stop,
  };
}

/**
 * Hero Full-Viewport Three.js Scene:
 * Rotating Threat-Telemetry Wireframe Globe, Glowing Nodes,
 * Animated Attack-Path Splines & Mouse-Reactive Particle Network.
 * Automatically scales down geometry & starfield count on compact mobile viewports.
 */
export function initBackdropStage() {
  const canvas = document.getElementById('webglStage');
  if (!canvas) return { setScrollProgress: () => {} };

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isCompactMobile =
    window.innerWidth <= 767 || (window.matchMedia?.('(max-width: 767px)').matches ?? false);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: true,
      powerPreference: isCompactMobile ? 'low-power' : 'high-performance',
    });
  } catch {
    return { setScrollProgress: () => {} };
  }

  renderer.setPixelRatio(getCappedDpr(isCompactMobile ? 1 : 1.5));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 160);
  camera.position.set(0, 0, 11.5);

  const state = {
    mouseX: 0,
    mouseY: 0,
    smoothX: 0,
    smoothY: 0,
    scrollRatio: 0,
    smoothScroll: 0,
  };

  if (!isCompactMobile && !prefersReducedMotion) {
    window.addEventListener(
      'pointermove',
      (e) => {
        state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        state.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
      },
      { passive: true }
    );
  }

  // --- Hero Rotating Wireframe Globe + Attack Path Arcs ---
  const heroGlobeGroup = new THREE.Group();
  heroGlobeGroup.position.set(isCompactMobile ? 0.6 : 2.35, -0.15, -1.5);
  scene.add(heroGlobeGroup);

  const GLOBE_RADIUS = isCompactMobile ? 2.65 : 3.55;

  const wireGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(GLOBE_RADIUS, isCompactMobile ? 1 : 2),
    new THREE.MeshBasicMaterial({
      color: 0x26d0a8,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    })
  );
  heroGlobeGroup.add(wireGlobe);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(isCompactMobile ? 1.3 : 1.75, 1),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    })
  );
  heroGlobeGroup.add(innerCore);

  const ringSpecs = [
    { r: GLOBE_RADIUS * 1.12, tiltX: Math.PI / 2.2, tiltZ: 0.18, color: 0x64748b, op: 0.22 },
    { r: GLOBE_RADIUS * 1.24, tiltX: Math.PI / 3.1, tiltZ: -0.42, color: 0x34d399, op: 0.18 },
  ];
  ringSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r, 0.011, 6, isCompactMobile ? 48 : 112),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: spec.op })
    );
    ring.rotation.set(spec.tiltX, 0, spec.tiltZ);
    heroGlobeGroup.add(ring);
  });

  const nodePositions = [];
  const NODE_COUNT = isCompactMobile ? 10 : 26;
  const nodeGeo = new THREE.SphereGeometry(0.055, isCompactMobile ? 6 : 10, isCompactMobile ? 6 : 10);
  for (let i = 0; i < NODE_COUNT; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / NODE_COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const p = new THREE.Vector3(
      GLOBE_RADIUS * Math.sin(phi) * Math.cos(theta),
      GLOBE_RADIUS * Math.sin(phi) * Math.sin(theta),
      GLOBE_RADIUS * Math.cos(phi)
    );
    nodePositions.push(p);

    const isThreat = i % 5 === 0;
    const nodeMat = new THREE.MeshBasicMaterial({
      color: isThreat ? 0xe25d49 : i % 2 === 0 ? 0x34d399 : 0x94a3b8,
      transparent: true,
      opacity: 0.88,
    });
    const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
    nodeMesh.position.copy(p);
    heroGlobeGroup.add(nodeMesh);
  }

  const attackPulses = [];
  const allPairs = [
    [0, 7], [2, 9], [4, 6], [5, 1],
    [8, 3], [10, 3], [12, 24], [14, 1],
    [16, 6], [18, 9], [20, 13], [21, 4],
  ];
  const arcPairs = isCompactMobile ? allPairs.slice(0, 4) : allPairs;
  const packetGeo = new THREE.SphereGeometry(0.044, 8, 8);

  arcPairs.forEach(([aIdx, bIdx], idx) => {
    const a = nodePositions[aIdx % NODE_COUNT];
    const b = nodePositions[bIdx % NODE_COUNT];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(GLOBE_RADIUS * (1.28 + (idx % 3) * 0.1));

    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts = curve.getPoints(isCompactMobile ? 18 : 32);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const isAttack = idx % 3 === 0;
    const arcMat = new THREE.LineBasicMaterial({
      color: isAttack ? 0xe25d49 : idx % 2 === 0 ? 0x34d399 : 0x64748b,
      transparent: true,
      opacity: isAttack ? 0.34 : 0.24,
    });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    heroGlobeGroup.add(arcLine);

    const packetMat = new THREE.MeshBasicMaterial({
      color: isAttack ? 0xff7b66 : 0x6ee7b7,
      transparent: true,
      opacity: 0.95,
    });
    const packet = new THREE.Mesh(packetGeo, packetMat);
    heroGlobeGroup.add(packet);
    attackPulses.push({
      mesh: packet,
      curve,
      speed: 0.18 + (idx % 4) * 0.055,
      offset: idx * 0.19,
    });
  });

  // Ambient Point-Cloud Network Field across entire Scroll Journey
  const FIELD_COUNT = isCompactMobile ? 120 : 520;
  const fieldPositions = new Float32Array(FIELD_COUNT * 3);
  const fieldColors = new Float32Array(FIELD_COUNT * 3);
  const paletteCols = [
    new THREE.Color(0x34d399),
    new THREE.Color(0x6ee7b7),
    new THREE.Color(0x94a3b8),
    new THREE.Color(0xc8d2dc),
  ];

  for (let i = 0; i < FIELD_COUNT; i++) {
    fieldPositions[i * 3] = (Math.random() - 0.5) * 26;
    fieldPositions[i * 3 + 1] = (Math.random() - 0.5) * 20;
    fieldPositions[i * 3 + 2] = (Math.random() - 0.5) * 16 - 4;
    const c = paletteCols[i % paletteCols.length];
    fieldColors[i * 3] = c.r;
    fieldColors[i * 3 + 1] = c.g;
    fieldColors[i * 3 + 2] = c.b;
  }

  const fieldGeo = new THREE.BufferGeometry();
  fieldGeo.setAttribute('position', new THREE.BufferAttribute(fieldPositions, 3));
  fieldGeo.setAttribute('color', new THREE.BufferAttribute(fieldColors, 3));

  const fieldPoints = new THREE.Points(
    fieldGeo,
    new THREE.PointsMaterial({
      size: 0.042,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    })
  );
  scene.add(fieldPoints);

  function renderFrame(t) {
    state.smoothX += (state.mouseX - state.smoothX) * 0.055;
    state.smoothY += (state.mouseY - state.smoothY) * 0.055;
    state.smoothScroll += (state.scrollRatio - state.smoothScroll) * 0.08;

    const heroFade = Math.max(0, 1 - state.smoothScroll * 4.2);
    heroGlobeGroup.visible = heroFade > 0.01;
    heroGlobeGroup.position.x = (isCompactMobile ? 0.6 : 2.45) + state.smoothX * 0.42;
    heroGlobeGroup.position.y = -0.1 + state.smoothScroll * 4.5 + state.smoothY * 0.25;
    heroGlobeGroup.position.z = -1.4 - state.smoothScroll * 8.5;
    heroGlobeGroup.scale.setScalar(0.88 + heroFade * 0.14);

    if (!prefersReducedMotion) {
      heroGlobeGroup.rotation.y = t * 0.09 + state.smoothX * 0.34;
      heroGlobeGroup.rotation.x = 0.2 + state.smoothY * 0.2;
      innerCore.rotation.y = -t * 0.22;

      attackPulses.forEach((p) => {
        const u = (t * p.speed + p.offset) % 1;
        p.mesh.position.copy(p.curve.getPointAt(u));
      });
    }

    wireGlobe.material.opacity = 0.16 * heroFade;
    innerCore.material.opacity = 0.18 * heroFade;

    camera.position.x = state.smoothX * 0.55;
    camera.position.y = state.smoothY * 0.35 - state.smoothScroll * 2.2;
    camera.lookAt(0, -state.smoothScroll * 2.2, -2);

    fieldPoints.rotation.y = t * 0.014 + state.smoothX * 0.08;
    fieldPoints.rotation.x = state.smoothY * 0.05;

    renderer.render(scene, camera);
  }

  const loop = createVisibilityLoop({
    observeEl: canvas,
    canvas,
    onFrame: renderFrame,
    prefersReducedMotion,
    minFrameMs: isCompactMobile ? 55 : 32,
  });

  window.addEventListener(
    'resize',
    () => {
      renderer.setPixelRatio(getCappedDpr(isCompactMobile ? 1 : 1.5));
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      if (prefersReducedMotion) loop.trigger();
    },
    { passive: true }
  );

  return {
    setScrollProgress(ratio) {
      state.scrollRatio = Math.max(0, Math.min(1, ratio));
      if (prefersReducedMotion) loop.trigger();
    },
  };
}

/**
 * Pinned Domains Three.js Storytelling Sculpture:
 * Orbital Gyroscope + Core Geodesic Defense Shield + 5 Domain Network Nodes
 * Changes rotation, shield state & attack vector focus across Domains 01..05.
 */
export function initDomainGyroStage(canvasId = 'domainGyroCanvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return { setState: () => {} };

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setState: () => {} };
  }

  const wrap = canvas.parentElement;
  const initW = wrap?.clientWidth || 420;
  const initH = wrap?.clientHeight || 420;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(initW, initH, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, initW / Math.max(1, initH), 0.1, 60);
  camera.position.set(0, 0, 8.8);

  const root = new THREE.Group();
  scene.add(root);

  const DOMAIN_COLORS = [0x34d399, 0x6ee7b7, 0x94a3b8, 0x6ee7b7, 0x34d399];

  // Center Geodesic Defense Shield Mesh
  const shieldCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.22, 1),
    new THREE.MeshBasicMaterial({
      color: DOMAIN_COLORS[0],
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    })
  );
  const innerLattice = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.74, 0),
    new THREE.MeshBasicMaterial({
      color: 0xeae6dd,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    })
  );
  root.add(shieldCore, innerLattice);

  // 5 Tilted Gyroscope Gimbal Rings + Domain Nodes
  const rings = [];
  const domainNodes = [];
  const attackLines = [];

  for (let i = 0; i < 5; i++) {
    const r = 1.68 + i * 0.28;
    const ringMat = new THREE.MeshBasicMaterial({
      color: DOMAIN_COLORS[i],
      transparent: true,
      opacity: i === 0 ? 0.72 : 0.18,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.015, 8, 96), ringMat);
    ring.rotation.x = 0.48 + i * 0.32;
    ring.rotation.y = i * 0.46;

    // Satellite node mounted on this ring
    const node = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.11, 0),
      new THREE.MeshBasicMaterial({ color: DOMAIN_COLORS[i], transparent: true, opacity: 0.9 })
    );
    node.position.set(r, 0, 0);
    ring.add(node);

    // Attack path line from core to satellite (visible in Attacker Trace)
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(r * 0.4, 0.35, 0.25),
      new THREE.Vector3(r, 0, 0),
    ]);
    const atkLine = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: 0xe25d49, transparent: true, opacity: 0.0 })
    );
    ring.add(atkLine);

    root.add(ring);
    rings.push(ring);
    domainNodes.push(node);
    attackLines.push(atkLine);
  }

  let domainIdx = 0;
  let scrollProgress = 0;
  let persp = 'defender';
  const targetColor = new THREE.Color(DOMAIN_COLORS[0]);

  function handleResize() {
    if (!wrap) return;
    const w = wrap.clientWidth || 420;
    const h = wrap.clientHeight || 420;
    renderer.setPixelRatio(getCappedDpr(2));
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (prefersReducedMotion) loop?.trigger();
  }
  window.addEventListener('resize', handleResize, { passive: true });

  function renderFrame(t) {
    const isAttacker = persp === 'attacker';

    targetColor.setHex(isAttacker ? 0xe25d49 : DOMAIN_COLORS[domainIdx] ?? DOMAIN_COLORS[0]);
    if (prefersReducedMotion) {
      shieldCore.material.color.copy(targetColor);
      shieldCore.material.opacity = isAttacker ? 0.24 : 0.46;
    } else {
      shieldCore.material.color.lerp(targetColor, 0.08);
      shieldCore.material.opacity += ((isAttacker ? 0.24 : 0.46) - shieldCore.material.opacity) * 0.08;
    }

    const targetRootRotY = scrollProgress * Math.PI * 1.45 + domainIdx * 0.52;
    const targetRootRotX = Math.sin(domainIdx * 1.1) * 0.28 + 0.16;

    if (!prefersReducedMotion) {
      root.rotation.y += (targetRootRotY + t * 0.12 - root.rotation.y) * 0.07;
      root.rotation.x += (targetRootRotX - root.rotation.x) * 0.07;
      shieldCore.rotation.y -= 0.008;
      innerLattice.rotation.x += 0.012;
      innerLattice.rotation.y -= 0.009;
    } else {
      root.rotation.y = targetRootRotY;
      root.rotation.x = targetRootRotX;
    }

    rings.forEach((ring, idx) => {
      const active = idx === domainIdx;
      const desiredOp = active ? 0.88 : 0.16;
      ring.material.opacity = prefersReducedMotion ? desiredOp : ring.material.opacity + (desiredOp - ring.material.opacity) * 0.09;
      if (!prefersReducedMotion) {
        ring.rotation.z += active ? (isAttacker ? 0.019 : 0.01) : 0.0025;
      }
      const nodeScale = active ? (prefersReducedMotion ? 1.45 : 1.45 + Math.sin(t * 4.5) * 0.18) : 0.72;
      domainNodes[idx].scale.setScalar(nodeScale);

      const lineOp = isAttacker && active ? 0.82 : isAttacker ? 0.22 : 0.0;
      attackLines[idx].material.opacity = prefersReducedMotion ? lineOp : attackLines[idx].material.opacity + (lineOp - attackLines[idx].material.opacity) * 0.12;
    });

    renderer.render(scene, camera);
  }

  const loop = createVisibilityLoop({
    observeEl: wrap || canvas,
    canvas,
    onFrame: renderFrame,
    prefersReducedMotion,
  });

  return {
    setState({ idx, progress, perspective }) {
      if (typeof idx === 'number') domainIdx = idx;
      if (typeof progress === 'number') scrollProgress = progress;
      if (perspective) persp = perspective;
      if (prefersReducedMotion) loop.trigger();
    },
  };
}

/**
 * Interactive 3D Orbiting Tool Sphere for Arsenal (Act 05)
 * Displays all 27 tools on a rotatable Fibonacci sphere + inner geodesic lattice.
 * Hovering or clicking any node highlights the tool and updates the Workflow Inspector.
 */
export function initArsenalSphereStage({
  canvasId = 'arsenalSphereCanvas',
  overlayId = 'arsenalSphereOverlay',
  items = [],
  onInspect,
} = {}) {
  const canvas = document.getElementById(canvasId);
  const overlay = document.getElementById(overlayId);
  if (!canvas || !overlay || !items.length) {
    return { setFilter: () => {}, setActiveTool: () => {} };
  }

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const wrap = canvas.parentElement;
  const width = wrap?.clientWidth || 380;
  const height = wrap?.clientHeight || 380;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    return { setFilter: () => {}, setActiveTool: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, width / Math.max(1, height), 0.1, 40);
  camera.position.set(0, 0, 8.4);

  const root = new THREE.Group();
  scene.add(root);

  // Subtle central geodesic wire core + equatorial ring
  const coreWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.38, 1),
    new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    })
  );
  const eqRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.42, 0.01, 8, 96),
    new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      opacity: 0.24,
    })
  );
  eqRing.rotation.x = Math.PI / 2.3;
  root.add(coreWire, eqRing);

  const CATEGORY_COLORS = {
    'Network & Recon': 0x94a3b8,
    'SOC, Blue Team & DFIR': 0x34d399,
    'Offensive & Web AppSec': 0x6ee7b7,
    'Systems & Scripting': 0x64748b,
  };

  const RADIUS = 2.15;
  const n = items.length;
  const entries = [];
  const positions = [];

  overlay.innerHTML = '';

  items.forEach((item, i) => {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const pos = new THREE.Vector3(
      RADIUS * Math.sin(phi) * Math.cos(theta),
      RADIUS * Math.sin(phi) * Math.sin(theta),
      RADIUS * Math.cos(phi)
    );
    positions.push(pos);

    const colHex = CATEGORY_COLORS[item.group] ?? 0x34d399;
    const dot = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.068, 0),
      new THREE.MeshBasicMaterial({ color: colHex, transparent: true, opacity: 0.9 })
    );
    dot.position.copy(pos);
    root.add(dot);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sphere-tool-node hoverable';
    btn.setAttribute('data-tool-name', item.name);
    btn.textContent = item.name;
    btn.style.setProperty('--node-color', `#${colHex.toString(16).padStart(6, '0')}`);

    const triggerInspect = () => {
      onInspect?.(item);
    };
    btn.addEventListener('pointerenter', () => {
      isPausedHover = true;
      triggerInspect();
    });
    btn.addEventListener('pointerleave', () => {
      isPausedHover = false;
    });
    btn.addEventListener('click', triggerInspect);

    overlay.appendChild(btn);
    entries.push({ item, pos, dot, btn, world: new THREE.Vector3(), matched: true });
  });

  // Connect nearby tools cleanly with faint graph filaments
  const segPts = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (positions[i].distanceTo(positions[j]) < 1.38) {
        segPts.push(positions[i], positions[j]);
      }
    }
  }
  if (segPts.length) {
    const segGeo = new THREE.BufferGeometry().setFromPoints(segPts);
    const segLine = new THREE.LineSegments(
      segGeo,
      new THREE.LineBasicMaterial({ color: 0xeae6dd, transparent: true, opacity: 0.09 })
    );
    root.add(segLine);
  }

  let rotX = 0.2;
  let rotY = 0;
  let velX = 0;
  let velY = 0.0042;
  let dragging = false;
  let lastPx = 0;
  let lastPy = 0;
  let isPausedHover = false;
  let activeToolName = '';

  wrap?.addEventListener('pointerdown', (e) => {
    if (e.target instanceof HTMLElement && e.target.closest('.sphere-tool-node')) return;
    dragging = true;
    lastPx = e.clientX;
    lastPy = e.clientY;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - lastPx;
    const dy = e.clientY - lastPy;
    lastPx = e.clientX;
    lastPy = e.clientY;
    velY = dx * 0.0045;
    velX = dy * 0.0045;
    rotY += velY;
    rotX = Math.max(-0.95, Math.min(0.95, rotX + velX));
    if (prefersReducedMotion) loop?.trigger();
  }, { passive: true });
  window.addEventListener('pointerup', () => {
    dragging = false;
  });

  function resize() {
    if (!wrap) return;
    const w = wrap.clientWidth || 380;
    const h = wrap.clientHeight || 380;
    renderer.setPixelRatio(getCappedDpr(2));
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (prefersReducedMotion) loop?.trigger();
  }
  window.addEventListener('resize', resize, { passive: true });

  function renderFrame() {
    if (!dragging && !isPausedHover && !prefersReducedMotion) {
      rotY += velY;
      rotX += velX;
      velY = velY * 0.94 + 0.0036 * 0.06;
      velX *= 0.92;
      rotX = Math.max(-0.85, Math.min(0.85, rotX));
    }

    root.rotation.set(rotX, rotY, 0);
    if (!prefersReducedMotion) coreWire.rotation.y -= 0.004;
    root.updateMatrixWorld();

    const w = wrap?.clientWidth || 380;
    const h = wrap?.clientHeight || 380;

    entries.forEach((entry) => {
      entry.world.copy(entry.pos).applyMatrix4(root.matrixWorld);
      const isSelected = entry.item.name === activeToolName;
      const zNorm = (entry.world.z + RADIUS) / (2 * RADIUS);

      const proj = entry.world.clone().project(camera);
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;

      const scale = 0.72 + zNorm * 0.34 + (isSelected ? 0.14 : 0);
      const alphaBase = entry.matched ? 0.28 + zNorm * 0.72 : 0.14;
      const alpha = isSelected ? 1 : alphaBase;

      entry.btn.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      entry.btn.style.opacity = alpha.toFixed(3);
      entry.btn.style.zIndex = String(isSelected ? 30 : Math.round(zNorm * 20));
      entry.btn.classList.toggle('is-active', isSelected);
      entry.btn.classList.toggle('is-dimmed', !entry.matched);

      entry.dot.scale.setScalar(isSelected ? 1.85 : entry.matched ? 1.0 : 0.5);
      entry.dot.material.opacity = isSelected ? 1.0 : entry.matched ? 0.85 : 0.2;
    });

    renderer.render(scene, camera);
  }

  const loop = createVisibilityLoop({
    observeEl: wrap || canvas,
    canvas,
    onFrame: renderFrame,
    prefersReducedMotion,
  });

  return {
    setFilter(matchingSet) {
      entries.forEach((entry) => {
        entry.matched = !matchingSet || matchingSet.has(entry.item.name);
      });
      if (prefersReducedMotion) loop.trigger();
    },
    setActiveTool(toolName) {
      activeToolName = toolName || '';
      if (prefersReducedMotion) loop.trigger();
    },
  };
}

