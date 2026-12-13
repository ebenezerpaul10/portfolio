/**
 * Persistent 6-Act Three.js 3D Backdrop Stage
 * Synchronized with scroll chapters, mouse parallax, domain selection, and Hold-to-Focus compression.
 */

(async function init3DStage() {
  const canvas = document.getElementById('webglStage');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  if (prefersReducedMotion) return;

  let THREE;
  try {
    THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  } catch (err) {
    console.warn('Three.js CDN unavailable, 3D backdrop skipped:', err);
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    console.warn('WebGL unavailable for 3D backdrop:', err);
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.set(0, 0, 12);

  // Shared state updated from script.js
  const state = {
    mouseX: 0,
    mouseY: 0,
    smoothMouseX: 0,
    smoothMouseY: 0,
    scrollP: 0,
    smoothScrollP: 0,
    holdFactor: 0,
    activeDomain: 0,
  };

  window.addEventListener(
    'pointermove',
    (e) => {
      state.mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      state.mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  // =========================================================================
  // Act 01: NiceUnderground-Inspired 3D Point-Cloud Sculpture
  // =========================================================================
  const heroGroup = new THREE.Group();
  heroGroup.position.set(2.4, 0, -2.5);
  scene.add(heroGroup);

  const POINT_COUNT = 1200;
  const basePositions = new Float32Array(POINT_COUNT * 3);
  const currentPositions = new Float32Array(POINT_COUNT * 3);
  const colors = new Float32Array(POINT_COUNT * 3);

  const goldCol = new THREE.Color(0xd4a853);
  const boneCol = new THREE.Color(0xeae6dd);

  for (let i = 0; i < POINT_COUNT; i++) {
    // Fibonacci sphere + inner orbital ring
    const phi = Math.acos(1 - (2 * (i + 0.5)) / POINT_COUNT);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const shell = i % 2 === 0 ? 4.4 : 6.1;
    const x = shell * Math.sin(phi) * Math.cos(theta);
    const y = shell * Math.sin(phi) * Math.sin(theta);
    const z = shell * Math.cos(phi);

    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;

    currentPositions[i * 3] = x;
    currentPositions[i * 3 + 1] = y;
    currentPositions[i * 3 + 2] = z;

    const c = i % 4 === 0 ? goldCol : boneCol;
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute('position', new THREE.BufferAttribute(currentPositions, 3));
  pointGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pointMat = new THREE.PointsMaterial({
    size: 0.036,
    vertexColors: true,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const pointCloud = new THREE.Points(pointGeo, pointMat);
  heroGroup.add(pointCloud);

  // =========================================================================
  // Act 02: Rotating Telemetry Wireframe Polyhedron
  // =========================================================================
  const opsGroup = new THREE.Group();
  opsGroup.position.set(2.8, -14, -2);
  scene.add(opsGroup);

  const polyOuter = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.6, 1),
    new THREE.MeshBasicMaterial({
      color: 0xd4a853,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    })
  );
  const polyInner = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.4, 0),
    new THREE.MeshBasicMaterial({
      color: 0xeae6dd,
      wireframe: true,
      transparent: true,
      opacity: 0.3,
    })
  );
  opsGroup.add(polyOuter, polyInner);

  // =========================================================================
  // Act 03: 5-Ring Orbital Gyroscope (Synced to Domain Selection)
  // =========================================================================
  const gyroGroup = new THREE.Group();
  gyroGroup.position.set(-2.2, -28, -1.5);
  scene.add(gyroGroup);

  const gyroRings = [];
  for (let i = 0; i < 5; i++) {
    const ringGeo = new THREE.TorusGeometry(1.8 + i * 0.55, 0.015, 8, 96);
    const ringMat = new THREE.MeshBasicMaterial({
      color: i === 0 ? 0xd4a853 : 0xeae6dd,
      transparent: true,
      opacity: i === 0 ? 0.65 : 0.2,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = 0.55 + i * 0.28;
    ring.rotation.y = i * 0.42;
    gyroGroup.add(ring);
    gyroRings.push(ring);
  }

  // =========================================================================
  // Act 04: Viki-Studio Volumetric Layered Glass Slabs
  // =========================================================================
  const slabsGroup = new THREE.Group();
  slabsGroup.position.set(2.4, -42, -2);
  scene.add(slabsGroup);

  const slabs = [];
  for (let i = 0; i < 6; i++) {
    const slabGeo = new THREE.BoxGeometry(2.6, 1.7, 0.14);
    const edges = new THREE.EdgesGeometry(slabGeo);
    const lineMat = new THREE.LineBasicMaterial({
      color: i % 2 === 0 ? 0xd4a853 : 0xeae6dd,
      transparent: true,
      opacity: 0.34,
    });
    const slabWire = new THREE.LineSegments(edges, lineMat);
    slabWire.position.set(
      Math.cos(i * 1.1) * 1.6,
      (i - 2.5) * 0.65,
      Math.sin(i * 1.1) * 1.4
    );
    slabWire.rotation.set(i * 0.2, i * 0.4, 0.1);
    slabsGroup.add(slabWire);
    slabs.push(slabWire);
  }

  // =========================================================================
  // Act 05: 4-Cluster Defense Constellation
  // =========================================================================
  const constGroup = new THREE.Group();
  constGroup.position.set(0, -56, -2);
  scene.add(constGroup);

  const nodeGeo = new THREE.TetrahedronGeometry(0.45, 0);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: 0xd4a853,
    wireframe: true,
    transparent: true,
    opacity: 0.45,
  });
  const nodes = [];
  const offsets = [
    [-3.2, 1.4, 0],
    [3.2, 1.4, -1],
    [-2.4, -1.6, -0.5],
    [2.6, -1.5, 0.5],
  ];
  offsets.forEach(([x, y, z]) => {
    const m = new THREE.Mesh(nodeGeo, nodeMat);
    m.position.set(x, y, z);
    constGroup.add(m);
    nodes.push(m);
  });

  // =========================================================================
  // Act 06: Infinite Perspective Horizon Grid
  // =========================================================================
  const horizonGroup = new THREE.Group();
  horizonGroup.position.set(0, -71.5, -2);
  scene.add(horizonGroup);

  const gridHelper = new THREE.GridHelper(36, 36, 0xd4a853, 0x33302b);
  gridHelper.material.transparent = true;
  gridHelper.material.opacity = 0.28;
  horizonGroup.add(gridHelper);

  // Scroll & Chapter Progress Computation
  const sectionIds = ['hero', 'ops', 'domains', 'labs', 'arsenal', 'contact'];
  function updateScrollTarget() {
    const tops = sectionIds.map((id) => document.getElementById(id)?.offsetTop ?? 0);
    const y = window.scrollY;
    let p = 0;
    if (y >= tops[tops.length - 1]) {
      p = tops.length - 1;
    } else {
      for (let i = 0; i < tops.length - 1; i++) {
        if (y >= tops[i] && y <= tops[i + 1]) {
          p = i + (y - tops[i]) / Math.max(1, tops[i + 1] - tops[i]);
          break;
        }
      }
    }
    state.scrollP = p;
  }
  window.addEventListener('scroll', updateScrollTarget, { passive: true });
  updateScrollTarget();

  // Resize Handler
  window.addEventListener(
    'resize',
    () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight, false);
    },
    { passive: true }
  );

  // Theme Color Sync
  const syncThemePalette = () => {
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    pointMat.opacity = isLight ? 0.42 : 0.65;
    polyOuter.material.opacity = isLight ? 0.22 : 0.24;
    polyInner.material.color.setHex(isLight ? 0x222220 : 0xeae6dd);
  };
  const observer = new MutationObserver(syncThemePalette);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  syncThemePalette();

  // Animation Loop
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.06;
    state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.06;
    state.smoothScrollP += (state.scrollP - state.smoothScrollP) * 0.08;

    const targetHold = window.__epgHoldFocus ? 1 : 0;
    state.holdFactor += (targetHold - state.holdFactor) * 0.09;
    state.activeDomain = window.__epgActiveDomain ?? 0;

    // Move camera smoothly down the 6-Act vertical spine
    const camY = -state.smoothScrollP * 14;
    camera.position.x = state.smoothMouseX * 0.9;
    camera.position.y = camY + state.smoothMouseY * 0.45;
    camera.lookAt(state.smoothMouseX * 0.2, camY, -2);

    // Act 01 Point Cloud breathe + hold compression
    const posAttr = pointGeo.attributes.position;
    const arr = posAttr.array;
    const compression = 1 - state.holdFactor * 0.46;
    for (let i = 0; i < POINT_COUNT; i++) {
      const ix = i * 3;
      const wave = 1 + Math.sin(t * 0.9 + i * 0.03) * 0.045;
      arr[ix] = basePositions[ix] * compression * wave;
      arr[ix + 1] = basePositions[ix + 1] * compression * wave;
      arr[ix + 2] = basePositions[ix + 2] * compression * wave;
    }
    posAttr.needsUpdate = true;
    heroGroup.rotation.y = t * 0.06 + state.smoothMouseX * 0.35;
    heroGroup.rotation.x = state.smoothMouseY * 0.25;

    // Act 02 Telemetry Polyhedron
    polyOuter.rotation.y = t * 0.18;
    polyOuter.rotation.x = t * 0.11;
    polyInner.rotation.y = -t * 0.32;

    // Act 03 5-Ring Orbital Gyroscope
    gyroRings.forEach((ring, idx) => {
      const isSelected = idx === state.activeDomain;
      ring.rotation.z += isSelected ? 0.012 : 0.003;
      ring.rotation.x += (isSelected ? 0.25 : 0.55 + idx * 0.22 - ring.rotation.x) * 0.03;
      ring.material.color.setHex(isSelected ? 0xd4a853 : 0xeae6dd);
      ring.material.opacity += ((isSelected ? 0.72 : 0.18) - ring.material.opacity) * 0.08;
    });

    // Act 04 Viki Volumetric Glass Slabs
    slabs.forEach((slab, idx) => {
      slab.rotation.y = t * 0.14 + idx * 0.45 + state.smoothMouseX * 0.25;
      slab.rotation.x = Math.sin(t * 0.4 + idx) * 0.18 + state.smoothMouseY * 0.2;
    });

    // Act 05 Constellation Nodes
    nodes.forEach((node, idx) => {
      node.rotation.x = t * 0.35 + idx;
      node.rotation.y = t * 0.42 + idx;
    });

    // Act 06 Infinite Horizon Grid Drift
    gridHelper.position.z = (t * 0.8) % 1;

    renderer.render(scene, camera);
  }
  animate();
})();
