import * as THREE from 'three';

/**
 * Hero Full-Viewport Three.js Scene:
 * Rotating Threat-Telemetry Wireframe Globe, Glowing Nodes,
 * Animated Attack-Path Splines & Mouse-Reactive Particle Network.
 */
export function initBackdropStage() {
  const canvas = document.getElementById('webglStage');
  if (!canvas) return { setScrollProgress: () => {} };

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
    return { setScrollProgress: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 160);
  camera.position.set(0, 0, 11.5);

  const state = {
    mouseX: 0,
    mouseY: 0,
    smoothX: 0,
    smoothY: 0,
    scrollRatio: 0,
    smoothScroll: 0,
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  // --- Hero Rotating Wireframe Globe + Attack Path Arcs ---
  const heroGlobeGroup = new THREE.Group();
  heroGlobeGroup.position.set(2.35, -0.15, -1.5);
  scene.add(heroGlobeGroup);

  const GLOBE_RADIUS = 3.55;

  // Outer Wireframe Icosahedron Globe
  const wireGlobe = new THREE.Mesh(
    new THREE.IcosahedronGeometry(GLOBE_RADIUS, 2),
    new THREE.MeshBasicMaterial({
      color: 0x26d0a8,
      wireframe: true,
      transparent: true,
      opacity: 0.14,
    })
  );
  heroGlobeGroup.add(wireGlobe);

  // Subtle Inner Geodesic Core
  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.75, 1),
    new THREE.MeshBasicMaterial({
      color: 0xd4a853,
      wireframe: true,
      transparent: true,
      opacity: 0.16,
    })
  );
  heroGlobeGroup.add(innerCore);

  // Equatorial & Inclined Telemetry Rings
  const ringSpecs = [
    { r: GLOBE_RADIUS * 1.12, tiltX: Math.PI / 2.2, tiltZ: 0.18, color: 0x38bdf8, op: 0.2 },
    { r: GLOBE_RADIUS * 1.24, tiltX: Math.PI / 3.1, tiltZ: -0.42, color: 0xd4a853, op: 0.18 },
  ];
  ringSpecs.forEach((spec) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(spec.r, 0.011, 8, 128),
      new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: spec.op })
    );
    ring.rotation.set(spec.tiltX, 0, spec.tiltZ);
    heroGlobeGroup.add(ring);
  });

  // Glowing Network Nodes on Globe Surface
  const nodePositions = [];
  const NODE_COUNT = 26;
  const nodeGeo = new THREE.SphereGeometry(0.055, 10, 10);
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
      color: isThreat ? 0xe25d49 : i % 2 === 0 ? 0x34d399 : 0x38bdf8,
      transparent: true,
      opacity: 0.88,
    });
    const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
    nodeMesh.position.copy(p);
    heroGlobeGroup.add(nodeMesh);
  }

  // Connecting Curved "Attack Path" Lines + Traveling Telemetry Packets
  const attackPulses = [];
  const arcPairs = [
    [0, 7],
    [2, 11],
    [4, 15],
    [5, 19],
    [8, 22],
    [10, 3],
    [12, 24],
    [14, 1],
    [16, 6],
    [18, 9],
    [20, 13],
    [21, 4],
  ];
  const packetGeo = new THREE.SphereGeometry(0.044, 8, 8);

  arcPairs.forEach(([aIdx, bIdx], idx) => {
    const a = nodePositions[aIdx];
    const b = nodePositions[bIdx];
    const mid = a.clone().add(b).multiplyScalar(0.5);
    mid.normalize().multiplyScalar(GLOBE_RADIUS * (1.28 + (idx % 3) * 0.1));

    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const pts = curve.getPoints(36);
    const arcGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const isAttack = idx % 3 === 0;
    const arcMat = new THREE.LineBasicMaterial({
      color: isAttack ? 0xe25d49 : idx % 2 === 0 ? 0xd4a853 : 0x38bdf8,
      transparent: true,
      opacity: isAttack ? 0.34 : 0.24,
    });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    heroGlobeGroup.add(arcLine);

    const packetMat = new THREE.MeshBasicMaterial({
      color: isAttack ? 0xff7b66 : 0x67e8f9,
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
  const FIELD_COUNT = 1100;
  const fieldPositions = new Float32Array(FIELD_COUNT * 3);
  const fieldColors = new Float32Array(FIELD_COUNT * 3);
  const paletteCols = [
    new THREE.Color(0x34d399),
    new THREE.Color(0x38bdf8),
    new THREE.Color(0xd4a853),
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

  window.addEventListener(
    'resize',
    () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    },
    { passive: true }
  );

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    state.smoothX += (state.mouseX - state.smoothX) * 0.055;
    state.smoothY += (state.mouseY - state.smoothY) * 0.055;
    state.smoothScroll += (state.scrollRatio - state.smoothScroll) * 0.08;

    // Globe stays prominent in Hero and recedes gracefully as visitor descends into lower sections
    const heroFade = Math.max(0, 1 - state.smoothScroll * 4.2);
    heroGlobeGroup.visible = heroFade > 0.01;
    heroGlobeGroup.position.x = 2.45 + state.smoothX * 0.42;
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
  animate();

  return {
    setScrollProgress(ratio) {
      state.scrollRatio = Math.max(0, Math.min(1, ratio));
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

  const DOMAIN_COLORS = [0x34d399, 0x38bdf8, 0xeab308, 0xc084fc, 0xd4a853];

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
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  window.addEventListener('resize', handleResize, { passive: true });

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const isAttacker = persp === 'attacker';

    targetColor.setHex(isAttacker ? 0xe25d49 : DOMAIN_COLORS[domainIdx] ?? DOMAIN_COLORS[0]);
    shieldCore.material.color.lerp(targetColor, 0.08);
    shieldCore.material.opacity += ((isAttacker ? 0.24 : 0.46) - shieldCore.material.opacity) * 0.08;

    const targetRootRotY = scrollProgress * Math.PI * 1.45 + domainIdx * 0.52;
    const targetRootRotX = Math.sin(domainIdx * 1.1) * 0.28 + 0.16;

    if (!prefersReducedMotion) {
      root.rotation.y += (targetRootRotY + t * 0.12 - root.rotation.y) * 0.07;
      root.rotation.x += (targetRootRotX - root.rotation.x) * 0.07;
      shieldCore.rotation.y -= 0.008;
      innerLattice.rotation.x += 0.012;
      innerLattice.rotation.y -= 0.009;
    }

    rings.forEach((ring, idx) => {
      const active = idx === domainIdx;
      const desiredOp = active ? 0.88 : 0.16;
      ring.material.opacity += (desiredOp - ring.material.opacity) * 0.09;
      if (!prefersReducedMotion) {
        ring.rotation.z += active ? (isAttacker ? 0.019 : 0.01) : 0.0025;
      }
      const nodeScale = active ? 1.45 + Math.sin(t * 4.5) * 0.18 : 0.72;
      domainNodes[idx].scale.setScalar(nodeScale);

      const lineOp = isAttacker && active ? 0.82 : isAttacker ? 0.22 : 0.0;
      attackLines[idx].material.opacity += (lineOp - attackLines[idx].material.opacity) * 0.12;
    });

    renderer.render(scene, camera);
  }
  animate();

  return {
    setState({ idx, progress, perspective }) {
      if (typeof idx === 'number') domainIdx = idx;
      if (typeof progress === 'number') scrollProgress = progress;
      if (perspective) persp = perspective;
    },
  };
}
