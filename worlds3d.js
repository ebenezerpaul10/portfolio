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
 * Skills Interactive Orbital System (z = -102).
 * Builds 3 inclined orbital rings + 18 clickable/hoverable skill nodes.
 */
export function buildSkillsOrbital(orbits, { isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, -0.1, -102);

  const hub = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.15, 1),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.navy,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 0.75,
      wireframe: true,
    }),
  );
  group.add(hub);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.8, 0.56));

  const skillItems = [];
  const interactiveMeshes = [];

  orbits.forEach((orbit, orbitIdx) => {
    const orbitGroup = new THREE.Group();
    orbitGroup.rotation.set(orbit.tiltX, 0, orbit.tiltZ);
    group.add(orbitGroup);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius, 0.022, 8, isMobile ? 48 : 84),
      new THREE.MeshBasicMaterial({
        color: orbit.colorInt,
        transparent: true,
        opacity: 0.48,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    orbitGroup.add(ring);

    orbit.skills.forEach((skill, skillIdx) => {
      const baseAngle = (skillIdx / orbit.skills.length) * Math.PI * 2;
      const node = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.24, 0),
        new THREE.MeshStandardMaterial({
          color: orbit.colorInt,
          emissive: orbit.colorInt,
          emissiveIntensity: 0.9,
          metalness: 0.35,
          roughness: 0.2,
        }),
      );

      // Larger invisible hit target for easy hovering & clicking
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.62, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      node.add(hitMesh);

      const halo = makeGlowSprite(glowTex, orbit.colorInt, 1.3, 0.55);
      node.add(halo);

      hitMesh.userData = {
        kind: 'skill',
        orbitId: orbit.id,
        categoryLabel: orbit.label,
        colorHex: orbit.colorHex,
        name: skill.name,
        role: skill.role,
        orbitIdx,
        skillIdx,
      };
      interactiveMeshes.push(hitMesh);

      orbitGroup.add(node);
      skillItems.push({
        orbitGroup,
        ring,
        node,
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

  function update(t, selectedName) {
    hub.rotation.y = t * 0.35;
    hub.rotation.x = Math.sin(t * 0.3) * 0.14;

    for (const item of skillItems) {
      const angle = item.baseAngle + t * item.speed;
      item.node.position.set(
        Math.cos(angle) * item.radius,
        Math.sin(angle * 2 + t) * 0.16,
        Math.sin(angle) * item.radius,
      );
      item.node.rotation.y = t * 0.9;
      const isSelected = selectedName === item.skill.name;
      const targetScale = isSelected ? 1.55 : 1.0;
      item.node.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      item.halo.material.opacity = isSelected ? 0.95 : 0.48;
      item.node.getWorldPosition(item.worldPos);
    }
  }

  return { group, skillItems, interactiveMeshes, update };
}

/**
 * Projects Showcase: 4 distinct interactive 3D worlds staged side-by-side at z = -152.
 */
export function buildProjectsShowcase({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0, -152);
  const positionsX = [-51, -17, 17, 51];

  // --- WORLD 0: PACKETPULSE (Network Topology + Packet Streams) ---
  const w0 = new THREE.Group();
  w0.position.set(positionsX[0], 0.1, 0);
  const routerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.85, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.0,
      wireframe: true,
    }),
  );
  w0.add(routerCore);
  w0.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.4, 0.55));

  const ppRing = new THREE.Mesh(
    new THREE.RingGeometry(3.2, 3.28, 48),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, side: THREE.DoubleSide, transparent: true, opacity: 0.32 }),
  );
  ppRing.rotation.x = Math.PI / 2;
  w0.add(ppRing);

  const sweepLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(3.25, 0, 0),
  ]);
  const ppSweep = new THREE.Line(
    sweepLineGeo,
    new THREE.LineBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.85 }),
  );
  w0.add(ppSweep);

  const ppPackets = [];
  const hostCount = 6;
  for (let i = 0; i < hostCount; i++) {
    const a = (i / hostCount) * Math.PI * 2;
    const isAnomaly = i === 2 || i === 4;
    const hostPos = new THREE.Vector3(Math.cos(a) * 3.1, ((i % 2) - 0.5) * 0.9, Math.sin(a) * 3.1);
    const host = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 0.45),
      new THREE.MeshStandardMaterial({
        color: isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.blue,
        emissive: isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.cyan,
        emissiveIntensity: 0.9,
      }),
    );
    host.position.copy(hostPos);
    w0.add(host);

    const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), hostPos);
    w0.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), hostPos]),
        new THREE.LineBasicMaterial({
          color: isAnomaly ? CYBER_COLORS.amber : CYBER_COLORS.cyan,
          transparent: true,
          opacity: 0.45,
        }),
      ),
    );

    const pkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 8, 8),
      new THREE.MeshBasicMaterial({ color: isAnomaly ? CYBER_COLORS.amber : 0xffffff }),
    );
    w0.add(pkt);
    ppPackets.push({ curve, mesh: pkt, speed: 0.65 + (i % 3) * 0.25, offset: i * 0.17 });
  }
  group.add(w0);

  // --- WORLD 1: SYSHARDENER (Linux Server Racks + Security Shield + Audit Laser) ---
  const w1 = new THREE.Group();
  w1.position.set(positionsX[1], 0.0, 0);
  const rackXOffsets = [-1.6, 0, 1.6];
  const ledBars = [];
  rackXOffsets.forEach((rx, rIdx) => {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 3.3, 1.05),
      new THREE.MeshStandardMaterial({
        color: 0x09162e,
        emissive: CYBER_COLORS.blue,
        emissiveIntensity: 0.24,
        metalness: 0.6,
        roughness: 0.3,
      }),
    );
    rack.position.set(rx, -0.1, rIdx === 1 ? -0.6 : 0.2);
    w1.add(rack);

    const rackEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.08, 3.32, 1.08)),
      new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.72 }),
    );
    rackEdges.position.copy(rack.position);
    w1.add(rackEdges);

    for (let s = 0; s < 5; s++) {
      const led = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.07, 0.04),
        new THREE.MeshBasicMaterial({ color: s === 1 && rIdx === 2 ? CYBER_COLORS.amber : CYBER_COLORS.emerald }),
      );
      led.position.set(rx, -1.1 + s * 0.55, rack.position.z + 0.54);
      w1.add(led);
      ledBars.push(led);
    }
  });

  const shieldCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.05, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.blue,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    }),
  );
  w1.add(shieldCage);

  const auditLaser = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 2.48, 36),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, side: THREE.DoubleSide, transparent: true, opacity: 0.68 }),
  );
  auditLaser.rotation.x = Math.PI / 2;
  w1.add(auditLaser);
  w1.add(makeGlowSprite(glowTex, CYBER_COLORS.blue, 5.2, 0.45));
  group.add(w1);

  // --- WORLD 2: CIPHERLOCK (Vault Rings + Encrypted Octahedron Core + Key Shards) ---
  const w2 = new THREE.Group();
  w2.position.set(positionsX[2], 0.1, 0);
  const vaultCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.1, 0),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.violet,
      emissive: CYBER_COLORS.violet,
      emissiveIntensity: 1.0,
      metalness: 0.5,
      roughness: 0.15,
    }),
  );
  w2.add(vaultCore);
  w2.add(makeGlowSprite(glowTex, CYBER_COLORS.violet, 5.4, 0.65));

  const vaultRings = [0, 1, 2].map((i) => {
    const color = [CYBER_COLORS.violet, CYBER_COLORS.cyan, CYBER_COLORS.blue][i];
    const vr = new THREE.Mesh(
      new THREE.TorusGeometry(1.9 + i * 0.65, 0.055, 8, isMobile ? 36 : 64),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.7,
        wireframe: i === 2,
      }),
    );
    vr.rotation.set(i * 0.7, i * 0.5, 0);
    w2.add(vr);
    return vr;
  });

  const keyShards = [];
  for (let i = 0; i < 6; i++) {
    const shard = new THREE.Mesh(
      new THREE.TetrahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    w2.add(shard);
    keyShards.push({ mesh: shard, angle: (i / 6) * Math.PI * 2 });
  }
  group.add(w2);

  // --- WORLD 3: THREATHUNT (Curved SOC Wall + Equalizer Telemetry + Incident Correlation Hub) ---
  const w3 = new THREE.Group();
  w3.position.set(positionsX[3], 0.0, 0);
  const socPanels = [];
  [-1.1, 0, 1.1].forEach((offset, idx) => {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(1.75, 2.35),
      new THREE.MeshBasicMaterial({
        color: idx === 1 ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        wireframe: true,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
      }),
    );
    const a = offset * 0.55;
    panel.position.set(Math.sin(a) * 2.8, 0.2, -Math.cos(a) * 1.4);
    panel.rotation.y = -a;
    w3.add(panel);
    socPanels.push(panel);
  });

  const socBars = [];
  for (let i = 0; i < 12; i++) {
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 1.0, 0.18),
      new THREE.MeshBasicMaterial({
        color: i % 5 === 0 ? CYBER_COLORS.crimson : i % 3 === 0 ? CYBER_COLORS.amber : CYBER_COLORS.cyan,
      }),
    );
    bar.position.set(-2.2 + i * 0.4, -1.45, 0.65);
    w3.add(bar);
    socBars.push(bar);
  }

  const threatHub = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.75, 1),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.amber,
      emissiveIntensity: 0.85,
      wireframe: true,
    }),
  );
  threatHub.position.set(0, 0.45, 0.5);
  w3.add(threatHub);
  w3.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.6, 0.52));
  group.add(w3);

  const worlds = [w0, w1, w2, w3];

  function update(t, activeIdx) {
    // Subtle idle animation for all worlds; active world animates dynamically
    routerCore.rotation.y = t * 0.55;
    ppSweep.rotation.y = -t * 1.4;
    for (const p of ppPackets) {
      const u = (((t * p.speed + p.offset) % 1) + 1) % 1;
      p.mesh.position.copy(p.curve.getPoint(u));
    }

    shieldCage.rotation.y = t * 0.22;
    auditLaser.position.y = Math.sin(t * 1.5) * 1.55;
    ledBars.forEach((led, idx) => {
      led.visible = Math.sin(t * 4 + idx) > -0.65;
    });

    vaultCore.rotation.y = t * 0.5;
    vaultCore.rotation.x = Math.sin(t * 0.7) * 0.35;
    vaultRings[0].rotation.x = t * 0.55;
    vaultRings[1].rotation.y = -t * 0.42;
    vaultRings[2].rotation.z = t * 0.32;
    keyShards.forEach((ks, idx) => {
      const a = ks.angle + t * 0.85;
      ks.mesh.position.set(Math.cos(a) * 3.3, Math.sin(a * 2) * 0.65, Math.sin(a) * 3.3);
      ks.mesh.rotation.x = t + idx;
    });

    threatHub.rotation.y = -t * 0.45;
    socBars.forEach((bar, idx) => {
      const h = 0.4 + Math.abs(Math.sin(t * 2.6 + idx * 0.55)) * 1.4;
      bar.scale.y = h;
      bar.position.y = -1.6 + h * 0.5;
    });

    worlds.forEach((w, idx) => {
      const targetScale = idx === activeIdx ? 1.06 : 0.86;
      w.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
    });
  }

  return { group, worlds, positionsX, update };
}

/**
 * Professional Journey Glowing Timeline Path (z = -182 to -210).
 */
export function buildJourneyPath(milestones, { isMobile, glowTex }) {
  const group = new THREE.Group();
  const points = [
    new THREE.Vector3(-2.6, -0.8, -182),
    new THREE.Vector3(2.4, 0.4, -191),
    new THREE.Vector3(-2.4, 0.6, -200),
    new THREE.Vector3(2.2, 0.0, -209),
  ];

  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, isMobile ? 32 : 64, 0.055, 8, false);
  const tube = new THREE.Mesh(
    tubeGeo,
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.72 }),
  );
  group.add(tube);

  const pulseDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  pulseDot.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 2.4, 0.9));
  group.add(pulseDot);

  const beacons = [];
  points.forEach((pt, idx) => {
    if (idx >= milestones.length) return;
    const color = idx % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet;
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.68, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        wireframe: true,
      }),
    );
    beacon.position.copy(pt);
    beacon.add(makeGlowSprite(glowTex, color, 3.2, 0.6));
    group.add(beacon);
    beacons.push(beacon);
  });

  function update(t) {
    const u = (((t * 0.22) % 1) + 1) % 1;
    pulseDot.position.copy(curve.getPoint(u));
    beacons.forEach((b, i) => {
      b.rotation.y = t * 0.65 + i;
      b.position.y += Math.sin(t * 2 + i) * 0.002;
    });
  }

  return { group, update };
}

/**
 * Contact Communication Portal (z = -242).
 */
export function buildContactPortal({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0.2, -242);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.8, 0.12, 10, isMobile ? 48 : 88),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.05,
    }),
  );
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.08, 8, isMobile ? 42 : 76),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.violet,
      emissive: CYBER_COLORS.violet,
      emissiveIntensity: 1.0,
    }),
  );
  group.add(innerRing);

  const horizon = new THREE.Mesh(
    new THREE.CircleGeometry(6.0, isMobile ? 32 : 56),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.blue,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  group.add(horizon);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 16.5, 0.52));
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.violet, 11.2, 0.44));

  // Swirling portal vortex particles
  const vortexCount = isMobile ? 120 : 280;
  const pos = new Float32Array(vortexCount * 3);
  for (let i = 0; i < vortexCount; i++) {
    const a = (i / vortexCount) * Math.PI * 10;
    const r = 1.0 + (i / vortexCount) * 6.5;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1.4;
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

  function update(t) {
    outerRing.rotation.z = t * 0.25;
    innerRing.rotation.z = -t * 0.42;
    innerRing.rotation.y = Math.sin(t * 0.5) * 0.16;
    vortex.rotation.z = t * 0.55;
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
