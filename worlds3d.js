import * as THREE from 'three';

export const CYBER_COLORS = {
  bg: 0x03050a,
  navy: 0x060d1f,
  cyan: 0x00f0ff,
  blue: 0x3b82f6,
  violet: 0x8b5cf6,
  emerald: 0x10b981,
  amber: 0xf59e0b,
  crimson: 0xf43f5e,
};

/**
 * Generates an in-memory radial glow texture for volumetric sprites and particles.
 */
export function createGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.22, 'rgba(0, 240, 255, 0.72)');
    grad.addColorStop(0.55, 'rgba(59, 130, 246, 0.22)');
    grad.addColorStop(1, 'rgba(3, 5, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function makeGlowSprite(glowTex, colorHex, scale, opacity = 0.75) {
  const mat = new THREE.SpriteMaterial({
    map: glowTex,
    color: colorHex,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale, 1);
  return sprite;
}

function createStarfield({ count, spreadX, spreadY, minZ, maxZ, size, opacity }) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [
    new THREE.Color(CYBER_COLORS.cyan),
    new THREE.Color(CYBER_COLORS.blue),
    new THREE.Color(CYBER_COLORS.violet),
  ];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
    positions[i * 3 + 2] = minZ + Math.random() * (maxZ - minZ);
    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size,
    vertexColors: true,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Generates a conical volumetric radar sweep texture for PacketPulse.
 */
function createRadarSweepTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const r = size / 2 - 4;
    const steps = 42;
    const sweepAngle = Math.PI * 0.45;
    for (let i = 0; i < steps; i++) {
      const a0 = -(i / steps) * sweepAngle;
      const a1 = -((i + 1) / steps) * sweepAngle;
      const alpha = (1 - i / steps) * 0.36;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a1, a0);
      ctx.closePath();
      ctx.fillStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + r, cy);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp dark glass HUD panel textures for ThreatHunt triptych displays.
 */
function createSocDisplayTexture(variant) {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, 'rgba(6, 15, 34, 0.88)');
    bg.addColorStop(1, 'rgba(3, 6, 14, 0.94)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle scanlines
    ctx.fillStyle = 'rgba(56, 217, 245, 0.035)';
    for (let y = 0; y < h; y += 6) {
      ctx.fillRect(0, y, w, 1);
    }

    // Header bar
    ctx.fillStyle = variant === 1 ? 'rgba(0, 240, 255, 0.22)' : 'rgba(59, 130, 246, 0.2)';
    ctx.fillRect(14, 16, w - 28, 18);
    ctx.fillStyle = variant === 1 ? '#00f0ff' : '#3b82f6';
    ctx.fillRect(14, 16, 4, 18);

    if (variant === 0) {
      // Event telemetry waveform + log bars
      for (let i = 0; i < 9; i++) {
        const y = 52 + i * 24;
        const barW = 70 + ((i * 47) % 130);
        const isAlert = i === 2 || i === 6;
        ctx.fillStyle = isAlert ? 'rgba(245, 158, 11, 0.72)' : 'rgba(56, 217, 245, 0.35)';
        ctx.fillRect(18, y, barW, 6);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
        ctx.fillRect(18, y + 10, 44 + ((i * 23) % 60), 3);
      }
    } else if (variant === 1) {
      // Center correlation radar reticle + MITRE cells
      const cx = w / 2;
      const cy = 112;
      [22, 42, 62].forEach((r) => {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.22)';
      ctx.beginPath();
      ctx.moveTo(cx - 72, cy);
      ctx.lineTo(cx + 72, cy);
      ctx.moveTo(cx, cy - 72);
      ctx.lineTo(cx, cy + 72);
      ctx.stroke();

      // Matrix grid below radar
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const hot = (r === 1 && c === 3) || (r === 2 && c === 1);
          const med = (r + c) % 4 === 0;
          ctx.fillStyle = hot
            ? 'rgba(244, 63, 94, 0.75)'
            : med
              ? 'rgba(245, 158, 11, 0.5)'
              : 'rgba(56, 217, 245, 0.16)';
          ctx.fillRect(20 + c * 36, 198 + r * 24, 30, 16);
        }
      }
    } else {
      // auth.log signal trace waveform
      ctx.strokeStyle = '#38d9f5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 18; x <= w - 18; x += 6) {
        const phase = (x - 18) * 0.08;
        const spike = x > 140 && x < 176 ? -44 : 0;
        const y = 148 + Math.sin(phase) * 18 + Math.cos(phase * 2.3) * 12 + spike;
        if (x === 18) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 1 ? 'rgba(244, 63, 94, 0.55)' : 'rgba(59, 130, 246, 0.28)';
        ctx.fillRect(20, 212 + i * 20, 195 - i * 22, 8);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Custom animated ripple Event Horizon shader for the Contact Portal.
 */
function createPortalHorizonMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uBoost: { value: 0 },
      uCyan: { value: new THREE.Color(CYBER_COLORS.cyan) },
      uViolet: { value: new THREE.Color(CYBER_COLORS.violet) },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      uniform float uTime;
      uniform float uBoost;
      uniform vec3 uCyan;
      uniform vec3 uViolet;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);
        if (dist > 1.0) discard;
        float angle = atan(p.y, p.x);
        float wave = 0.5 + 0.5 * sin(dist * 18.0 - uTime * (2.2 + uBoost * 1.4));
        float spiral = 0.5 + 0.5 * sin(angle * 3.0 + dist * 9.0 - uTime * 1.4);
        float rim = smoothstep(0.38, 0.95, dist) * (1.0 - smoothstep(0.95, 1.0, dist));
        float centerVeil = (1.0 - smoothstep(0.0, 0.78, dist)) * 0.28;
        vec3 col = mix(uCyan, uViolet, 0.35 + 0.45 * spiral);
        vec3 darkCenter = vec3(0.012, 0.02, 0.045);
        vec3 outCol = mix(darkCenter, col, smoothstep(0.18, 0.82, dist));
        float alpha = (rim * (0.28 + 0.16 * uBoost)) + (wave * 0.07 * (1.0 - dist)) + centerVeil;
        gl_FragColor = vec4(outCol, clamp(alpha, 0.0, 0.52));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Hero Citadel (z = 0): massive cyber core, animated network arcs, holographic grid & starfield.
 */
export function buildHeroCitadel({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : 3.4, isMobile ? 0.6 : -0.2, 0);

  const outerCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.4, isMobile ? 1 : 2),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    }),
  );
  group.add(outerCage);

  const midPoly = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.15, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.blue,
      wireframe: true,
      transparent: true,
      opacity: 0.48,
    }),
  );
  group.add(midPoly);

  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.4,
      metalness: 0.35,
      roughness: 0.2,
      wireframe: true,
    }),
  );
  group.add(core);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 8.2, 0.72));
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.violet, 5.2, 0.38));

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(4.45, 0.025, 10, isMobile ? 48 : 84),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.6 }),
  );
  ringA.rotation.x = Math.PI * 0.38;
  group.add(ringA);

  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(5.15, 0.02, 10, isMobile ? 48 : 84),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet, transparent: true, opacity: 0.45 }),
  );
  ringB.rotation.set(Math.PI * 0.62, Math.PI * 0.22, 0);
  group.add(ringB);

  // Orbiting network relay nodes + animated vector arcs
  const arcPackets = [];
  const relayCount = isMobile ? 6 : 10;
  const relays = [];
  for (let i = 0; i < relayCount; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / relayCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 4.2 + (i % 2) * 0.85;
    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.75,
      r * Math.sin(phi) * Math.sin(theta),
    );
    relays.push(pos);
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    node.position.copy(pos);
    group.add(node);

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      pos.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 1.1, 0)),
      pos,
    );
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(18));
    const arcLine = new THREE.Line(
      arcGeo,
      new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        transparent: true,
        opacity: 0.34,
      }),
    );
    group.add(arcLine);

    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    group.add(packet);
    arcPackets.push({ curve, mesh: packet, speed: 0.32 + (i % 4) * 0.09, offset: i / relayCount });
  }

  // Holographic floor grid centered under the citadel
  const grid = new THREE.GridHelper(34, isMobile ? 18 : 28, CYBER_COLORS.cyan, 0x0d2144);
  grid.position.set(isMobile ? 0 : -3.4, -4.4, -2);
  grid.material.transparent = true;
  grid.material.opacity = 0.24;
  group.add(grid);

  const universeDust = createStarfield({
    count: isMobile ? 280 : 680,
    spreadX: 46,
    spreadY: 28,
    minZ: -265,
    maxZ: 18,
    size: isMobile ? 0.14 : 0.11,
    opacity: 0.72,
  });

  function update(t) {
    outerCage.rotation.y = t * 0.16;
    outerCage.rotation.x = Math.sin(t * 0.2) * 0.12;
    midPoly.rotation.y = -t * 0.28;
    midPoly.rotation.z = t * 0.14;
    core.rotation.y = t * 0.45;
    ringA.rotation.z = t * 0.22;
    ringB.rotation.z = -t * 0.18;
    for (const p of arcPackets) {
      const u = (((t * p.speed + p.offset) % 1) + 1) % 1;
      p.mesh.position.copy(p.curve.getPoint(u));
    }
  }

  return { group, universeDust, update };
}

/**
 * Digital Warp Tunnel (z = -16 to -42): links Hero to About during scroll flight.
 */
export function buildDigitalTunnel({ isMobile }) {
  const group = new THREE.Group();
  const ringCount = isMobile ? 7 : 12;
  const rings = [];

  for (let i = 0; i < ringCount; i++) {
    const color =
      i % 3 === 0 ? CYBER_COLORS.cyan : i % 3 === 1 ? CYBER_COLORS.blue : CYBER_COLORS.violet;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.032, 6, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.36 }),
    );
    ring.position.set(0, 0, -15 - i * 2.4);
    ring.rotation.z = (i * Math.PI) / 10;
    group.add(ring);
    rings.push(ring);
  }

  // Longitudinal fiber guide lines
  const railCount = isMobile ? 4 : 8;
  for (let i = 0; i < railCount; i++) {
    const angle = (i / railCount) * Math.PI * 2;
    const x = Math.cos(angle) * 6.8;
    const y = Math.sin(angle) * 6.8;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, y, -14),
      new THREE.Vector3(x, y, -43),
    ]);
    group.add(
      new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet,
          transparent: true,
          opacity: 0.22,
        }),
      ),
    );
  }

  function update(t) {
    rings.forEach((ring, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      ring.rotation.z += dir * 0.0025;
      ring.material.opacity = 0.24 + 0.16 * Math.sin(t * 2.2 + idx * 0.65);
    });
  }

  return { group, update };
}

/**
 * About Holographic Identity Chamber (z = -58).
 */
export function buildIdentityChamber({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : -3.1, 0, -58);

  const shell = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.35, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    }),
  );
  group.add(shell);

  const prism = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.18, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.blue,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 0.9,
      metalness: 0.5,
      roughness: 0.2,
      transparent: true,
      opacity: 0.88,
    }),
  );
  group.add(prism);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 6.2, 0.58));

  const rings = [0, 1, 2].map((i) => {
    const color = [CYBER_COLORS.cyan, CYBER_COLORS.blue, CYBER_COLORS.violet][i];
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(3.0 + i * 0.55, 0.022, 8, isMobile ? 42 : 72),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 - i * 0.08 }),
    );
    r.rotation.set(Math.PI * (0.25 + i * 0.22), Math.PI * i * 0.18, 0);
    group.add(r);
    return r;
  });

  // 6 connected digital anchor satellites
  const satellites = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const pos = new THREE.Vector3(Math.cos(angle) * 3.8, Math.sin(angle * 2) * 0.8, Math.sin(angle) * 3.8);
    const sat = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    sat.position.copy(pos);
    group.add(sat);
    satellites.push(sat);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), pos]);
    group.add(
      new THREE.Line(
        lineGeo,
        new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.28 }),
      ),
    );
  }

  function update(t) {
    shell.rotation.y = t * 0.24;
    shell.rotation.z = Math.sin(t * 0.35) * 0.15;
    prism.rotation.y = -t * 0.42;
    rings[0].rotation.z = t * 0.3;
    rings[1].rotation.x += 0.004;
    rings[2].rotation.y -= 0.003;
    satellites.forEach((s, idx) => {
      s.rotation.y = t + idx;
    });
  }

  return { group, update };
}

/**
 * Skills Interactive Astrolabe System (z = -102).
 * Builds gyroscope core, dynamic synaptic lock beam, category dimming, and 15 interactive skill crystals.
 */
export function buildSkillsOrbital(orbits, { isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, -0.1, -102);

  // Nested geodesic astrolabe core + outer gimbal rings + compass tick collar
  const outerLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.38, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.38,
    }),
  );
  group.add(outerLattice);

  const hub = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.84, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.navy,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 0.95,
      metalness: 0.55,
      roughness: 0.2,
    }),
  );
  group.add(hub);

  const gimbalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.024, 8, isMobile ? 42 : 72),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.5 }),
  );
  gimbalRing.rotation.set(Math.PI * 0.42, 0.25, 0);
  group.add(gimbalRing);

  const compassGroup = new THREE.Group();
  const tickCount = isMobile ? 16 : 28;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.045 : 0.022, 0.022, isMajor ? 0.18 : 0.09),
      new THREE.MeshBasicMaterial({
        color: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        transparent: true,
        opacity: isMajor ? 0.72 : 0.35,
      }),
    );
    const r = 2.02;
    tick.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    tick.rotation.y = -a + Math.PI / 2;
    compassGroup.add(tick);
  }
  group.add(compassGroup);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 5.4, 0.58));

  // Dynamic synaptic lock tether + energy pulse + target reticle tracking selected crystal
  const synapsePositions = new Float32Array(6);
  const synapseGeo = new THREE.BufferGeometry();
  synapseGeo.setAttribute('position', new THREE.BufferAttribute(synapsePositions, 3));
  const synapseLine = new THREE.Line(
    synapseGeo,
    new THREE.LineBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.75 }),
  );
  group.add(synapseLine);

  const synapsePulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  group.add(synapsePulse);

  const targetReticle = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.02, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }),
  );
  group.add(targetReticle);

  const skillItems = [];
  const orbitTracks = [];
  const interactiveMeshes = [];

  orbits.forEach((orbit, orbitIdx) => {
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(orbit.tiltX, 0, orbit.tiltZ);
    group.add(orbitGroup);

    const ringMat = new THREE.MeshBasicMaterial({
      color: orbit.colorInt,
      transparent: true,
      opacity: 0.52,
    });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius, 0.024, 8, isMobile ? 48 : 84),
      ringMat,
    );
    ring.rotation.x = Math.PI / 2;
    orbitGroup.add(ring);

    const outerTrackMat = new THREE.MeshBasicMaterial({
      color: orbit.colorInt,
      transparent: true,
      opacity: 0.18,
    });
    const outerTrack = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius + 0.12, 0.008, 6, isMobile ? 40 : 72),
      outerTrackMat,
    );
    outerTrack.rotation.x = Math.PI / 2;
    orbitGroup.add(outerTrack);
    orbitTracks.push({ id: orbit.id, ringMat, outerTrackMat });

    orbit.skills.forEach((skill, skillIdx) => {
      const baseAngle = (skillIdx / orbit.skills.length) * Math.PI * 2;
      const nodeGroup = new THREE.Group();

      const nodeMat = new THREE.MeshStandardMaterial({
        color: orbit.colorInt,
        emissive: orbit.colorInt,
        emissiveIntensity: 0.95,
        metalness: 0.4,
        roughness: 0.18,
        transparent: true,
        opacity: 1,
      });
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.23, 0), nodeMat);
      nodeGroup.add(crystal);

      const cageMat = new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
      });
      const cage = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), cageMat);
      nodeGroup.add(cage);

      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.64, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      nodeGroup.add(hitMesh);

      const halo = makeGlowSprite(glowTex, orbit.colorInt, 1.38, 0.56);
      nodeGroup.add(halo);

      hitMesh.userData = {
        kind: 'skill',
        orbitId: orbit.id,
        categoryLabel: orbit.label,
        colorHex: orbit.colorHex,
        name: skill.name,
        role: skill.role,
        focus: skill.focus,
        orbitIdx,
        skillIdx,
      };
      interactiveMeshes.push(hitMesh);

      orbitGroup.add(nodeGroup);
      skillItems.push({
        orbitGroup,
        node: nodeGroup,
        crystal,
        cage,
        nodeMat,
        cageMat,
        hitMesh,
        halo,
        orbit,
        skill,
        baseAngle,
        speed: orbit.speed,
        radius: orbit.radius,
        worldPos: new THREE.Vector3(),
      });
    });
  });

  const localSelectedVec = new THREE.Vector3();
  const targetScaleVec = new THREE.Vector3();

  function update(t, selectedName, activeFilter = 'all') {
    outerLattice.rotation.y = -t * 0.22;
    outerLattice.rotation.z = Math.sin(t * 0.25) * 0.16;
    hub.rotation.y = t * 0.42;
    hub.rotation.x = Math.sin(t * 0.35) * 0.18;
    gimbalRing.rotation.z = t * 0.28;
    compassGroup.rotation.y = t * 0.14;

    orbitTracks.forEach((tr) => {
      const match = activeFilter === 'all' || tr.id === activeFilter;
      tr.ringMat.opacity += ((match ? 0.62 : 0.13) - tr.ringMat.opacity) * 0.1;
      tr.outerTrackMat.opacity += ((match ? 0.22 : 0.05) - tr.outerTrackMat.opacity) * 0.1;
    });

    let selectedItem = skillItems[0];
    for (const item of skillItems) {
      const angle = item.baseAngle + t * item.speed;
      item.node.position.set(
        Math.cos(angle) * item.radius,
        Math.sin(angle * 2 + t) * 0.16,
        Math.sin(angle) * item.radius,
      );
      item.crystal.rotation.y = t * 0.95;
      item.cage.rotation.y = -t * 0.65;

      const isSelected = selectedName === item.skill.name;
      if (isSelected) selectedItem = item;
      const filterMatch = activeFilter === 'all' || item.orbit.id === activeFilter;

      const s = isSelected ? 1.5 : filterMatch ? 1.0 : 0.78;
      targetScaleVec.set(s, s, s);
      item.node.scale.lerp(targetScaleVec, 0.12);
      item.nodeMat.opacity = filterMatch || isSelected ? 1 : 0.28;
      item.cageMat.opacity = isSelected ? 0.78 : filterMatch ? 0.38 : 0.12;
      item.halo.material.opacity = isSelected ? 0.95 : filterMatch ? 0.46 : 0.12;
      item.node.getWorldPosition(item.worldPos);
    }

    if (selectedItem) {
      localSelectedVec.copy(selectedItem.worldPos).sub(group.position);
      const posAttr = synapseGeo.attributes.position;
      posAttr.setXYZ(0, 0, 0, 0);
      posAttr.setXYZ(1, localSelectedVec.x, localSelectedVec.y, localSelectedVec.z);
      posAttr.needsUpdate = true;
      synapseLine.material.color.setHex(selectedItem.orbit.colorInt);

      const u = (((t * 1.45) % 1) + 1) % 1;
      synapsePulse.position.copy(localSelectedVec).multiplyScalar(u);
      targetReticle.position.copy(localSelectedVec);
      targetReticle.rotation.x = t * 1.2;
      targetReticle.rotation.y = t * 0.9;
      targetReticle.material.color.setHex(selectedItem.orbit.colorInt);
    }
  }

  return { group, skillItems, interactiveMeshes, update };
}

/**
 * Projects Showcase: 4 detailed architectural 3D worlds staged side-by-side at z = -152.
 */
export function buildProjectsShowcase({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0, -152);
  const positionsX = [-51, -17, 17, 51];
  const radarSweepTex = createRadarSweepTexture();
  const socTextures = [0, 1, 2].map((v) => createSocDisplayTexture(v));

  // --- WORLD 0: PACKETPULSE (Radar Topology Table + Endpoint Towers + Curved Traffic Arcs) ---
  const w0 = new THREE.Group();
  w0.position.set(positionsX[0], -0.45, 0);

  const ppStage = new THREE.Group();
  ppStage.rotation.x = 0.22;
  w0.add(ppStage);

  [1.35, 2.35, 3.35].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + (idx === 2 ? 0.045 : 0.025), 56),
      new THREE.MeshBasicMaterial({
        color: idx === 2 ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 2 ? 0.42 : 0.24,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ppStage.add(ring);
  });

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(a) * 0.85, -0.02, Math.sin(a) * 0.85),
      new THREE.Vector3(Math.cos(a) * 3.35, -0.02, Math.sin(a) * 3.35),
    ]);
    ppStage.add(
      new THREE.Line(
        axisGeo,
        new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.16 }),
      ),
    );
  }

  const ppSweepDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.32, 48),
    new THREE.MeshBasicMaterial({
      map: radarSweepTex,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  ppSweepDisc.rotation.x = -Math.PI / 2;
  ppSweepDisc.position.y = 0.02;
  ppStage.add(ppSweepDisc);

  const ppPulseMat = new THREE.MeshBasicMaterial({
    color: CYBER_COLORS.cyan,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.65,
  });
  const ppPulseRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), ppPulseMat);
  ppPulseRing.rotation.x = Math.PI / 2;
  ppStage.add(ppPulseRing);

  // Gateway core assembly
  const routerOuter = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.86, 1),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, wireframe: true, transparent: true, opacity: 0.45 }),
  );
  routerOuter.position.y = 0.45;
  ppStage.add(routerOuter);

  const routerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.46, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.25,
      metalness: 0.45,
      roughness: 0.18,
    }),
  );
  routerCore.position.y = 0.45;
  ppStage.add(routerCore);
  const ppGlow = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.4, 0.56);
  ppGlow.position.y = 0.45;
  ppStage.add(ppGlow);

  // 6 Endpoint hex pillars + curved Bezier traffic arcs
  const ppPackets = [];
  const quarantineRings = [];
  const hostCount = 6;
  for (let i = 0; i < hostCount; i++) {
    const a = (i / hostCount) * Math.PI * 2 + 0.35;
    const isAnomaly = i === 2 || i === 4;
    const accentColor = isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.cyan;
    const hostPos = new THREE.Vector3(Math.cos(a) * 2.85, 0.18, Math.sin(a) * 2.85);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.48, 6),
      new THREE.MeshStandardMaterial({
        color: isAnomaly ? 0x2b0b18 : 0x0a1c36,
        emissive: accentColor,
        emissiveIntensity: isAnomaly ? 0.45 : 0.24,
        metalness: 0.6,
        roughness: 0.25,
      }),
    );
    pillar.position.copy(hostPos);
    ppStage.add(pillar);

    const pillarEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.23, 0.29, 0.5, 6)),
      new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.8 }),
    );
    pillarEdges.position.copy(hostPos);
    ppStage.add(pillarEdges);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.36, 6),
      new THREE.MeshBasicMaterial({ color: accentColor }),
    );
    spire.position.set(hostPos.x, hostPos.y + 0.42, hostPos.z);
    ppStage.add(spire);

    if (isAnomaly) {
      const qRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.46, 0.02, 6, 24),
        new THREE.MeshBasicMaterial({ color: CYBER_COLORS.amber, transparent: true, opacity: 0.85 }),
      );
      qRing.position.set(hostPos.x, hostPos.y + 0.05, hostPos.z);
      qRing.rotation.x = Math.PI / 2;
      ppStage.add(qRing);
      quarantineRings.push(qRing);
    }

    const mid = hostPos.clone().multiplyScalar(0.5);
    mid.y = isAnomaly ? 1.45 : 1.08;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.45, 0), mid, spire.position.clone());
    ppStage.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(22)),
        new THREE.LineBasicMaterial({
          color: isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.cyan,
          transparent: true,
          opacity: isAnomaly ? 0.62 : 0.34,
        }),
      ),
    );

    const pktCount = isAnomaly ? 2 : 1;
    for (let k = 0; k < pktCount; k++) {
      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(isAnomaly ? 0.085 : 0.072, 8, 8),
        new THREE.MeshBasicMaterial({ color: isAnomaly ? CYBER_COLORS.amber : 0xffffff }),
      );
      ppStage.add(pkt);
      ppPackets.push({ curve, mesh: pkt, speed: (isAnomaly ? 0.95 : 0.58) + i * 0.05, offset: i * 0.16 + k * 0.5 });
    }
  }
  group.add(w0);

  // --- WORLD 1: SYSHARDENER (Linux Server Blade Chassis + Curved Hex Shield + Dual Audit Lasers) ---
  const w1 = new THREE.Group();
  w1.position.set(positionsX[1], -0.42, 0);

  const sysFloor = new THREE.GridHelper(4.4, 12, CYBER_COLORS.blue, 0x0c1b36);
  sysFloor.position.y = -1.28;
  sysFloor.material.transparent = true;
  sysFloor.material.opacity = 0.28;
  w1.add(sysFloor);

  const rackXOffsets = [-1.45, 0, 1.45];
  const ledBars = [];
  rackXOffsets.forEach((rx, rIdx) => {
    const zPos = rIdx === 1 ? -0.35 : 0.18;
    const rackH = rIdx === 1 ? 2.35 : 2.1;
    const rackY = -1.25 + rackH * 0.5;

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, rackH, 0.88),
      new THREE.MeshStandardMaterial({
        color: 0x060f1e,
        emissive: 0x0b2244,
        emissiveIntensity: 0.35,
        metalness: 0.72,
        roughness: 0.24,
      }),
    );
    chassis.position.set(rx, rackY, zPos);
    w1.add(chassis);

    const chassisEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.85, rackH + 0.01, 0.89)),
      new THREE.LineBasicMaterial({ color: rIdx === 1 ? CYBER_COLORS.cyan : CYBER_COLORS.blue, transparent: true, opacity: 0.78 }),
    );
    chassisEdges.position.copy(chassis.position);
    w1.add(chassisEdges);

    // Individual recessed server blade slots + dual status LEDs
    const slotCount = 6;
    for (let s = 0; s < slotCount; s++) {
      const sy = -1.02 + s * (rackH / (slotCount + 0.6));
      const bezel = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.72, 0.18, 0.04)),
        new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.34 }),
      );
      bezel.position.set(rx, sy, zPos + 0.45);
      w1.add(bezel);

      const isAuditWarn = rIdx === 2 && s === 2;
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.042, 0.03),
        new THREE.MeshBasicMaterial({ color: isAuditWarn ? CYBER_COLORS.amber : CYBER_COLORS.emerald }),
      );
      led.position.set(rx - 0.12, sy, zPos + 0.47);
      w1.add(led);
      ledBars.push({ mesh: led, warn: isAuditWarn, idx: s + rIdx * 3 });
    }
  });

  // Curved Hexagonal Defensive Aegis Shield arc embracing the cluster
  const shieldArc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.65, 2.65, 2.35, 8, 2, true, -Math.PI * 0.42, Math.PI * 0.84),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    }),
  );
  shieldArc.rotation.y = Math.PI;
  shieldArc.position.set(0, -0.05, 0);
  w1.add(shieldArc);

  const scanRingA = new THREE.Mesh(
    new THREE.RingGeometry(2.22, 2.34, 48),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
  );
  scanRingA.rotation.x = Math.PI / 2;
  w1.add(scanRingA);

  const scanRingB = new THREE.Mesh(
    new THREE.RingGeometry(2.42, 2.46, 48),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.emerald, side: THREE.DoubleSide, transparent: true, opacity: 0.42 }),
  );
  scanRingB.rotation.x = Math.PI / 2;
  w1.add(scanRingB);
  w1.add(makeGlowSprite(glowTex, CYBER_COLORS.blue, 5.2, 0.42));
  group.add(w1);

  // --- WORLD 2: CIPHERLOCK (Iconic Full Gyroscope Vault Rings + Core Gem + Solid Key Shards) ---
  const w2 = new THREE.Group();
  w2.position.set(positionsX[2], -0.35, 0);

  const vaultCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.92, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.violet,
      emissive: CYBER_COLORS.violet,
      emissiveIntensity: 1.05,
      metalness: 0.52,
      roughness: 0.14,
    }),
  );
  w2.add(vaultCore);

  const hypercube = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.42, 1.42, 1.42)),
    new THREE.LineBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.58 }),
  );
  w2.add(hypercube);
  w2.add(makeGlowSprite(glowTex, CYBER_COLORS.violet, 5.0, 0.62));

  const vaultRings = [0, 1, 2].map((i) => {
    const color = [CYBER_COLORS.violet, CYBER_COLORS.cyan, CYBER_COLORS.blue][i];
    const r = 1.46 + i * 0.36;
    const tube = i === 2 ? 0.03 : 0.044;
    const vr = new THREE.Mesh(
      new THREE.TorusGeometry(r, tube, 10, isMobile ? 42 : 72),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.78,
        wireframe: i === 2,
      }),
    );
    vr.rotation.set(i * 0.72, i * 0.54, 0);
    w2.add(vr);
    return vr;
  });

  const keyShards = [];
  for (let i = 0; i < 6; i++) {
    const shard = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.21, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    w2.add(shard);
    keyShards.push({ mesh: shard, angle: (i / 6) * Math.PI * 2 });
  }
  group.add(w2);

  // --- WORLD 3: THREATHUNT (Unobstructed Curved Glass SOC Triptych + Console Deck + Incident Arcs) ---
  const w3 = new THREE.Group();
  w3.position.set(positionsX[3], -0.45, 0);

  [-1, 0, 1].forEach((offset, idx) => {
    const a = offset * 0.52;
    const panelGroup = new THREE.Group();
    panelGroup.position.set(Math.sin(a) * 2.75, 0.52, -Math.cos(a) * 1.15);
    panelGroup.rotation.y = -a;

    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.76, 1.98),
      new THREE.MeshBasicMaterial({
        map: socTextures[idx],
        transparent: true,
        opacity: 0.94,
        side: THREE.DoubleSide,
      }),
    );
    panelGroup.add(screenMesh);

    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.8, 2.02)),
      new THREE.LineBasicMaterial({ color: idx === 1 ? CYBER_COLORS.cyan : CYBER_COLORS.blue, transparent: true, opacity: 0.76 }),
    );
    panelGroup.add(frame);
    w3.add(panelGroup);
  });

  // Curved Console Arc Deck & Low-Profile Equalizer Meters below monitors
  const consoleDeck = new THREE.Mesh(
    new THREE.RingGeometry(1.65, 2.68, 48, 1, Math.PI * 0.12, Math.PI * 0.76),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.navy,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
    }),
  );
  consoleDeck.rotation.x = Math.PI * 0.44;
  consoleDeck.position.set(0, -1.28, -0.35);
  w3.add(consoleDeck);

  const consoleRim = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 2.69, 48, 1, Math.PI * 0.12, Math.PI * 0.76),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.48, side: THREE.DoubleSide }),
  );
  consoleRim.rotation.copy(consoleDeck.rotation);
  consoleRim.position.copy(consoleDeck.position);
  w3.add(consoleRim);

  const socBars = [];
  const socCaps = [];
  for (let i = 0; i < 15; i++) {
    const col = i % 5 === 0 ? CYBER_COLORS.crimson : i % 3 === 0 ? CYBER_COLORS.amber : CYBER_COLORS.cyan;
    const tArc = i / 14;
    const a = -0.92 + tArc * 1.84;
    const bx = Math.sin(a) * 2.28;
    const bz = Math.cos(a) * 1.15 - 0.55;

    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 1.0, 0.1),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.78 }),
    );
    bar.position.set(bx, -1.16, bz);
    w3.add(bar);
    socBars.push({ mesh: bar, bx, bz });

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.032, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.92 }),
    );
    cap.position.set(bx, -0.78, bz);
    w3.add(cap);
    socCaps.push(cap);
  }

  // Sleek Threat Correlation Hub positioned forward/below center display (zero screen occlusion)
  const threatHub = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.amber,
      emissiveIntensity: 0.9,
      wireframe: true,
    }),
  );
  threatHub.position.set(0, -0.62, 0.78);
  w3.add(threatHub);

  const hubReticle = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.55, 36),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.65, side: THREE.DoubleSide }),
  );
  hubReticle.position.copy(threatHub.position);
  hubReticle.rotation.x = Math.PI * 0.42;
  w3.add(hubReticle);

  const threatPackets = [];
  [-1.82, 0.0, 1.82].forEach((tx, idx) => {
    const startPt = new THREE.Vector3(tx, -1.12, idx === 1 ? 0.58 : 0.08);
    const endPt = threatHub.position.clone();
    const midPt = startPt.clone().lerp(endPt, 0.5);
    midPt.y += 0.36;
    const arcCurve = new THREE.QuadraticBezierCurve3(startPt, midPt, endPt);
    w3.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(arcCurve.getPoints(18)),
        new THREE.LineBasicMaterial({
          color: idx === 1 ? CYBER_COLORS.crimson : CYBER_COLORS.amber,
          transparent: true,
          opacity: 0.58,
        }),
      ),
    );
    const alertPkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.06, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? CYBER_COLORS.crimson : CYBER_COLORS.amber }),
    );
    w3.add(alertPkt);
    threatPackets.push({ curve: arcCurve, mesh: alertPkt, speed: 0.65 + idx * 0.14, offset: idx * 0.33 });
  });

  w3.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.4, 0.42));
  group.add(w3);

  const worlds = [w0, w1, w2, w3];
  const worldScaleTarget = new THREE.Vector3();

  function update(t, activeIdx) {
    // 01 PacketPulse
    routerCore.rotation.y = t * 0.65;
    routerOuter.rotation.y = -t * 0.25;
    ppSweepDisc.rotation.z = -t * 1.15;
    const pulseU = (t * 0.48) % 1;
    const pulseScale = 0.4 + pulseU * 3.1;
    ppPulseRing.scale.set(pulseScale, pulseScale, 1);
    ppPulseMat.opacity = (1 - pulseU) * 0.55;
    quarantineRings.forEach((qr, i) => {
      const s = 1 + 0.18 * Math.sin(t * 4.2 + i);
      qr.scale.set(s, s, 1);
    });
    for (const p of ppPackets) {
      const u = (((t * p.speed + p.offset) % 1) + 1) % 1;
      p.mesh.position.copy(p.curve.getPoint(u));
    }

    // 02 SysHardener
    shieldArc.rotation.y = Math.PI + Math.sin(t * 0.45) * 0.16;
    const scanY = -0.1 + Math.sin(t * 1.35) * 1.05;
    scanRingA.position.y = scanY;
    scanRingB.position.y = -0.1 - Math.sin(t * 1.35) * 0.85;
    ledBars.forEach((item) => {
      item.mesh.visible = item.warn ? Math.sin(t * 7.5 + item.idx) > -0.25 : Math.sin(t * 3.2 + item.idx) > -0.78;
    });

    // 03 CipherLock
    vaultCore.rotation.y = t * 0.5;
    vaultCore.rotation.x = Math.sin(t * 0.7) * 0.35;
    hypercube.rotation.y = -t * 0.32;
    hypercube.rotation.z = t * 0.2;
    vaultRings[0].rotation.x = t * 0.55;
    vaultRings[1].rotation.y = -t * 0.42;
    vaultRings[2].rotation.z = t * 0.32;
    keyShards.forEach((ks, idx) => {
      const a = ks.angle + t * 0.82;
      ks.mesh.position.set(Math.cos(a) * 2.75, Math.sin(a * 2) * 0.5, Math.sin(a) * 2.75);
      ks.mesh.rotation.x = t + idx;
    });

    // 04 ThreatHunt
    threatHub.rotation.y = -t * 0.55;
    hubReticle.rotation.z = t * 0.85;
    socBars.forEach((entry, idx) => {
      const h = 0.16 + Math.abs(Math.sin(t * 2.7 + idx * 0.55)) * 0.42;
      entry.mesh.scale.y = h;
      entry.mesh.position.y = -1.24 + h * 0.5;
      socCaps[idx].position.y = -1.24 + h + 0.05;
    });
    for (const tp of threatPackets) {
      const u = (((t * tp.speed + tp.offset) % 1) + 1) % 1;
      tp.mesh.position.copy(tp.curve.getPoint(u));
    }

    worlds.forEach((w, idx) => {
      const s = idx === activeIdx ? 1.05 : 0.86;
      worldScaleTarget.set(s, s, s);
      w.scale.lerp(worldScaleTarget, 0.08);
    });
  }

  return { group, worlds, positionsX, update };
}

/**
 * Professional Journey Twin-Strand Chronological Path (z = -182 to -209).
 */
export function buildJourneyPath(milestones, { isMobile, glowTex }) {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector3(-2.6, -0.7, -182),
    new THREE.Vector3(2.4, 0.45, -191),
    new THREE.Vector3(-2.4, 0.55, -200),
    new THREE.Vector3(2.2, 0.0, -209),
  ];

  const curve = new THREE.CatmullRomCurve3(points);
  const tubeSegs = isMobile ? 36 : 72;
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, tubeSegs, 0.052, 8, false),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.78 }),
  );
  group.add(tube);

  // Intertwined helical secondary strand along the S-curve
  const helixPts = [];
  const helixCount = isMobile ? 48 : 96;
  const tangent = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const side = new THREE.Vector3();
  for (let i = 0; i <= helixCount; i++) {
    const u = i / helixCount;
    const base = curve.getPoint(u);
    tangent.copy(curve.getTangent(u)).normalize();
    side.crossVectors(tangent, up).normalize();
    const angle = u * Math.PI * 10;
    const radial = side
      .clone()
      .multiplyScalar(Math.cos(angle) * 0.24)
      .add(up.clone().multiplyScalar(Math.sin(angle) * 0.24));
    helixPts.push(base.add(radial));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixStrand = new THREE.Mesh(
    new THREE.TubeGeometry(helixCurve, helixCount, 0.02, 6, false),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet, transparent: true, opacity: 0.46 }),
  );
  group.add(helixStrand);

  const pulseDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  pulseDot.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 2.5, 0.92));
  group.add(pulseDot);

  const echoDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 8, 8),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet }),
  );
  group.add(echoDot);

  // 4 Multi-Ring Astrolabe Milestone Beacons with subtle anchor ticks
  const beacons = [];
  const beaconScaleTarget = new THREE.Vector3();
  points.forEach((pt, idx) => {
    if (idx >= milestones.length) return;
    const color = idx % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet;
    const bGroup = new THREE.Group();
    bGroup.position.copy(pt);

    const outer = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        wireframe: true,
      }),
    );
    bGroup.add(outer);

    const inner = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.32, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 1.15,
        transparent: true,
        opacity: 0.85,
      }),
    );
    bGroup.add(inner);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.02, 8, 36),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.52 }),
    );
    orbitRing.rotation.set(Math.PI * 0.36, idx * 0.4, 0);
    bGroup.add(orbitRing);

    const dropGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.7, 0),
      new THREE.Vector3(0, -1.65, 0),
    ]);
    bGroup.add(
      new THREE.Line(
        dropGeo,
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.3 }),
      ),
    );

    const halo = makeGlowSprite(glowTex, color, 3.3, 0.58);
    bGroup.add(halo);
    group.add(bGroup);
    beacons.push({ group: bGroup, outer, inner, orbitRing, halo, baseY: pt.y });
  });

  function update(t, activeIdx = -1) {
    const u = (((t * 0.22) % 1) + 1) % 1;
    const uEcho = (((u - 0.06) % 1) + 1) % 1;
    pulseDot.position.copy(curve.getPoint(u));
    echoDot.position.copy(curve.getPoint(uEcho));

    beacons.forEach((b, i) => {
      b.outer.rotation.y = t * 0.58 + i;
      b.inner.rotation.y = -t * 0.85 - i;
      b.orbitRing.rotation.z = t * 0.65;
      b.group.position.y = b.baseY + Math.sin(t * 1.9 + i) * 0.14;
      const isCurrent = i === activeIdx;
      const s = isCurrent ? 1.24 : 0.96;
      beaconScaleTarget.set(s, s, s);
      b.group.scale.lerp(beaconScaleTarget, 0.1);
      b.halo.material.opacity = isCurrent ? 0.88 : 0.48;
    });
  }

  return { group, update };
}

/**
 * Contact Luminous Event-Horizon Stargate Portal (z = -242).
 */
export function buildContactPortal({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0.2, -242);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.8, 0.11, 10, isMobile ? 48 : 88),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.05,
    }),
  );
  group.add(outerRing);

  // 12 Illuminated Radial Stargate Chevron Lugs on outer aperture rim
  const chevronGroup = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const lug = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.22 : 0.14, isMajor ? 0.55 : 0.34, 0.22),
      new THREE.MeshStandardMaterial({
        color: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        emissive: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.violet,
        emissiveIntensity: 1.1,
      }),
    );
    lug.position.set(Math.cos(a) * 7.8, Math.sin(a) * 7.8, 0);
    lug.rotation.z = a + Math.PI / 2;
    chevronGroup.add(lug);
  }
  group.add(chevronGroup);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.075, 8, isMobile ? 42 : 76),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.violet,
      emissive: CYBER_COLORS.violet,
      emissiveIntensity: 1.0,
    }),
  );
  group.add(innerRing);

  const dashedArc = new THREE.Mesh(
    new THREE.TorusGeometry(6.95, 0.025, 6, isMobile ? 36 : 64, Math.PI * 1.65),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.58 }),
  );
  group.add(dashedArc);

  const horizonMat = createPortalHorizonMaterial();
  const horizon = new THREE.Mesh(new THREE.CircleGeometry(6.05, isMobile ? 32 : 56), horizonMat);
  group.add(horizon);

  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 16.5, 0.5));
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.violet, 11.2, 0.42));

  // Swirling portal vortex particles
  const vortexCount = isMobile ? 120 : 300;
  const pos = new Float32Array(vortexCount * 3);
  for (let i = 0; i < vortexCount; i++) {
    const a = (i / vortexCount) * Math.PI * 10;
    const r = 1.1 + (i / vortexCount) * 6.5;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
  }
  const vortexGeo = new THREE.BufferGeometry();
  vortexGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const vortex = new THREE.Points(
    vortexGeo,
    new THREE.PointsMaterial({
      color: CYBER_COLORS.cyan,
      size: 0.09,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  group.add(vortex);

  let smoothBoost = 0;
  function update(t, targetBoost = 0) {
    smoothBoost += (targetBoost - smoothBoost) * 0.08;
    const speedMult = 1 + smoothBoost * 0.65;
    outerRing.rotation.z = t * 0.22 * speedMult;
    chevronGroup.rotation.z = t * 0.14;
    innerRing.rotation.z = -t * 0.38 * speedMult;
    innerRing.rotation.y = Math.sin(t * 0.5) * 0.15;
    dashedArc.rotation.z = -t * 0.52;
    vortex.rotation.z = t * 0.52 * speedMult;
    horizonMat.uniforms.uTime.value = t;
    horizonMat.uniforms.uBoost.value = smoothBoost;
  }

  return { group, update };
}

/**
 * Recursively disposes geometries, materials, and textures on teardown.
 */
export function disposeObject3D(root) {
  root.traverse((obj) => {
    if (obj.geometry && typeof obj.geometry.dispose === 'function') {
      obj.geometry.dispose();
    }
    const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
    for (const m of mats) {
      if (!m) continue;
      if (m.map && typeof m.map.dispose === 'function') m.map.dispose();
      if (typeof m.dispose === 'function') m.dispose();
    }
  });
}
