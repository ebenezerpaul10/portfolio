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
 * Generates an in-memory radial glow texture for volumetric sprites and halos.
 */
export function createGlowTexture() {
  const size = 96;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.18, 'rgba(0, 240, 255, 0.78)');
    grad.addColorStop(0.48, 'rgba(59, 130, 246, 0.24)');
    grad.addColorStop(0.78, 'rgba(139, 92, 246, 0.06)');
    grad.addColorStop(1, 'rgba(3, 5, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft circular star texture so particle systems render cleanly instead of squares.
 */
export function createStarTexture() {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.32, 'rgba(235, 250, 255, 0.85)');
    grad.addColorStop(0.7, 'rgba(140, 220, 255, 0.2)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Luminous Fresnel holographic shader material for energy cores and beacons.
 */
function createFresnelCoreMaterial(innerHex, rimHex, opacity = 0.88) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uInnerColor: { value: new THREE.Color(innerHex) },
      uRimColor: { value: new THREE.Color(rimHex) },
      uOpacity: { value: opacity },
      uPulse: { value: 0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      uniform float uTime;
      uniform float uOpacity;
      uniform float uPulse;
      uniform vec3 uInnerColor;
      uniform vec3 uRimColor;
      void main() {
        float ndotv = clamp(abs(dot(vNormal, vViewDir)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.15);
        float shimmer = 0.9 + 0.1 * sin(uTime * 2.8 + fresnel * 6.0);
        vec3 col = mix(uInnerColor, uRimColor, fresnel) * (shimmer + uPulse * 0.45);
        float alpha = clamp((0.36 + fresnel * 0.64) * uOpacity, 0.0, 1.0);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: true,
  });
}

function makeGlowSprite(glowTex, colorHex, scale, opacity = 0.72) {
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

function createStarfield({ count, spreadX, spreadY, minZ, maxZ, size, opacity, starTex }) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const phases = new Float32Array(count);
  const sizes = new Float32Array(count);
  const palette = [
    new THREE.Color(CYBER_COLORS.cyan),
    new THREE.Color(CYBER_COLORS.blue),
    new THREE.Color(CYBER_COLORS.violet),
    new THREE.Color(0xdbeafe),
  ];

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * spreadX;
    positions[i * 3 + 1] = (Math.random() - 0.5) * spreadY;
    positions[i * 3 + 2] = minZ + Math.random() * (maxZ - minZ);
    phases[i] = Math.random();
    sizes[i] = 0.65 + Math.random() * 0.7;
    const c = palette[i % palette.length];
    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uHeight: { value: typeof window !== 'undefined' ? window.innerHeight : 800 },
      uSize: { value: size },
      uOpacity: { value: opacity },
      uMap: { value: starTex },
    },
    vertexShader: `
      attribute float aPhase;
      attribute float aSize;
      uniform float uTime;
      uniform float uHeight;
      uniform float uSize;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec3 p = position;
        float drift = uTime * 0.22 + aPhase * 6.2831;
        p.x += sin(drift) * 0.55;
        p.y += cos(drift * 0.78 + aPhase * 5.0) * 0.42;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vTwinkle = 0.62 + 0.38 * sin(uTime * (0.75 + fract(aPhase * 7.0) * 1.35) + aPhase * 21.0);
        vColor = color;
        float pxSize = uSize * aSize * (uHeight * 0.5) / max(-mv.z, 1.0);
        gl_PointSize = clamp(pxSize, 0.8, 8.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uOpacity;
      varying vec3 vColor;
      varying float vTwinkle;
      void main() {
        vec4 tex = texture2D(uMap, gl_PointCoord);
        float alpha = tex.a * uOpacity * vTwinkle;
        if (alpha < 0.015) discard;
        gl_FragColor = vec4(vColor * (0.82 + vTwinkle * 0.38), alpha);
      }
    `,
    vertexColors: true,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Generates a subtle radial-fading holographic floor grid shader.
 */
function createRadialGridMaterial(colorHex, accentHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(colorHex) },
      uAccent: { value: new THREE.Color(accentHex) },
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
      uniform vec3 uColor;
      uniform vec3 uAccent;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);
        vec2 grid = abs(fract(vUv * 24.0 - 0.5) - 0.5) / fwidth(vUv * 24.0);
        float line = 1.0 - min(min(grid.x, grid.y), 1.0);
        float pulse = 0.5 + 0.5 * sin(dist * 10.0 - uTime * 1.4);
        float fade = smoothstep(0.95, 0.14, dist);
        vec3 col = mix(uColor, uAccent, pulse * 0.45);
        float alpha = line * fade * (0.24 + 0.1 * pulse);
        if (alpha < 0.01) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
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
    const steps = 48;
    const sweepAngle = Math.PI * 0.48;
    for (let i = 0; i < steps; i++) {
      const a0 = -(i / steps) * sweepAngle;
      const a1 = -((i + 1) / steps) * sweepAngle;
      const alpha = Math.pow(1 - i / steps, 1.35) * 0.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, a1, a0);
      ctx.closePath();
      ctx.fillStyle = `rgba(0, 240, 255, ${alpha.toFixed(3)})`;
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(130, 248, 255, 0.85)';
    ctx.lineWidth = 2.5;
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
    bg.addColorStop(0, 'rgba(6, 15, 34, 0.9)');
    bg.addColorStop(1, 'rgba(3, 6, 14, 0.96)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(56, 217, 245, 0.04)';
    for (let y = 0; y < h; y += 5) {
      ctx.fillRect(0, y, w, 1);
    }

    ctx.fillStyle = variant === 1 ? 'rgba(0, 240, 255, 0.24)' : 'rgba(59, 130, 246, 0.22)';
    ctx.fillRect(14, 16, w - 28, 20);
    ctx.fillStyle = variant === 1 ? '#00f0ff' : '#3b82f6';
    ctx.fillRect(14, 16, 4, 20);

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = '#cbeeff';
    ctx.fillText(variant === 0 ? 'SYSMON TELEMETRY' : variant === 1 ? 'MITRE CORRELATION' : 'AUTH.LOG STREAM', 26, 30);

    if (variant === 0) {
      for (let i = 0; i < 9; i++) {
        const y = 56 + i * 24;
        const barW = 72 + ((i * 47) % 130);
        const isAlert = i === 2 || i === 6;
        ctx.fillStyle = isAlert ? 'rgba(245, 158, 11, 0.8)' : 'rgba(56, 217, 245, 0.4)';
        ctx.fillRect(18, y, barW, 6);
        ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
        ctx.fillRect(18, y + 10, 44 + ((i * 23) % 60), 3);
      }
    } else if (variant === 1) {
      const cx = w / 2;
      const cy = 118;
      [22, 42, 62].forEach((r) => {
        ctx.strokeStyle = 'rgba(0, 240, 255, 0.38)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.strokeStyle = 'rgba(0, 240, 255, 0.24)';
      ctx.beginPath();
      ctx.moveTo(cx - 72, cy);
      ctx.lineTo(cx + 72, cy);
      ctx.moveTo(cx, cy - 72);
      ctx.lineTo(cx, cy + 72);
      ctx.stroke();

      ctx.fillStyle = 'rgba(244, 63, 94, 0.9)';
      ctx.beginPath();
      ctx.arc(cx + 26, cy - 18, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.9)';
      ctx.beginPath();
      ctx.arc(cx - 32, cy + 20, 4, 0, Math.PI * 2);
      ctx.fill();

      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 6; c++) {
          const hot = (r === 1 && c === 3) || (r === 2 && c === 1);
          const med = (r + c) % 4 === 0;
          ctx.fillStyle = hot
            ? 'rgba(244, 63, 94, 0.78)'
            : med
              ? 'rgba(245, 158, 11, 0.54)'
              : 'rgba(56, 217, 245, 0.18)';
          ctx.fillRect(20 + c * 36, 202 + r * 24, 30, 16);
        }
      }
    } else {
      ctx.strokeStyle = '#38d9f5';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 18; x <= w - 18; x += 5) {
        const phase = (x - 18) * 0.08;
        const spike = x > 140 && x < 176 ? -46 : 0;
        const y = 148 + Math.sin(phase) * 18 + Math.cos(phase * 2.3) * 12 + spike;
        if (x === 18) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      ctx.strokeStyle = 'rgba(244, 63, 94, 0.6)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(18, 108);
      ctx.lineTo(w - 18, 108);
      ctx.stroke();
      ctx.setLineDash([]);

      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = i === 1 ? 'rgba(244, 63, 94, 0.62)' : 'rgba(59, 130, 246, 0.32)';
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
      uBlue: { value: new THREE.Color(CYBER_COLORS.blue) },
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
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float dist = length(p);
        if (dist > 1.0) discard;
        float angle = atan(p.y, p.x);
        float wave = 0.5 + 0.5 * sin(dist * 20.0 - uTime * (2.3 + uBoost * 1.5));
        float spiralA = 0.5 + 0.5 * sin(angle * 3.0 + dist * 9.5 - uTime * 1.35);
        float spiralB = 0.5 + 0.5 * sin(angle * 5.0 - dist * 7.0 + uTime * 0.9);
        float rim = smoothstep(0.45, 0.94, dist) * (1.0 - smoothstep(0.94, 1.0, dist));
        float innerMist = (1.0 - smoothstep(0.0, 0.72, dist)) * 0.24;
        vec3 swirlCol = mix(uCyan, uViolet, 0.28 + 0.52 * spiralA);
        swirlCol = mix(swirlCol, uBlue, 0.25 * spiralB);
        vec3 darkCenter = vec3(0.01, 0.016, 0.038);
        vec3 outCol = mix(darkCenter, swirlCol, smoothstep(0.24, 0.88, dist));
        float alpha = (rim * (0.34 + 0.2 * uBoost)) + (wave * 0.065 * smoothstep(0.18, 0.9, dist)) + innerMist;
        gl_FragColor = vec4(outCol, clamp(alpha, 0.0, 0.56));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

/**
 * Hero Citadel (z = 0): holographic cyber core, Fresnel inner crystal, arcs, and radial floor grid.
 */
export function buildHeroCitadel({ isMobile, glowTex, starTex }) {
  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : 3.5, isMobile ? 1.5 : -0.1, 0);

  const outerCage = new THREE.Mesh(
    new THREE.IcosahedronGeometry(3.35, isMobile ? 1 : 2),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.22,
    }),
  );
  group.add(outerCage);

  const midPoly = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.15, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.blue,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    }),
  );
  group.add(midPoly);

  const coreMat = createFresnelCoreMaterial(0x07264d, CYBER_COLORS.cyan, 0.94);
  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.02, 2), coreMat);
  group.add(core);

  const coreShell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.26, 0),
    new THREE.MeshBasicMaterial({
      color: 0xbffbff,
      wireframe: true,
      transparent: true,
      opacity: 0.45,
    }),
  );
  group.add(coreShell);

  const glowMain = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 8.0, 0.62);
  const glowViolet = makeGlowSprite(glowTex, CYBER_COLORS.violet, 5.2, 0.34);
  group.add(glowMain, glowViolet);

  const ringA = new THREE.Mesh(
    new THREE.TorusGeometry(4.25, 0.026, 10, isMobile ? 56 : 96),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.62 }),
  );
  ringA.rotation.x = Math.PI * 0.38;
  group.add(ringA);

  const ringB = new THREE.Mesh(
    new THREE.TorusGeometry(4.92, 0.02, 10, isMobile ? 56 : 96),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet, transparent: true, opacity: 0.42 }),
  );
  ringB.rotation.set(Math.PI * 0.62, Math.PI * 0.22, 0);
  group.add(ringB);

  const ringC = new THREE.Mesh(
    new THREE.TorusGeometry(3.7, 0.014, 8, isMobile ? 48 : 80, Math.PI * 1.45),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.55 }),
  );
  ringC.rotation.set(Math.PI * 0.25, -Math.PI * 0.3, 0);
  group.add(ringC);

  // Orbiting network relay nodes + animated vector arcs
  const arcPackets = [];
  const relayNodes = [];
  const relayCount = isMobile ? 7 : 10;
  for (let i = 0; i < relayCount; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / relayCount);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    const r = 4.0 + (i % 2) * 0.78;
    const pos = new THREE.Vector3(
      r * Math.sin(phi) * Math.cos(theta),
      r * Math.cos(phi) * 0.72,
      r * Math.sin(phi) * Math.sin(theta),
    );
    const node = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    node.position.copy(pos);
    group.add(node);
    relayNodes.push(node);

    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0, 0),
      pos.clone().multiplyScalar(0.55).add(new THREE.Vector3(0, 1.05, 0)),
      pos,
    );
    const arcGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(20));
    group.add(
      new THREE.Line(
        arcGeo,
        new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
          transparent: true,
          opacity: 0.32,
        }),
      ),
    );

    const packet = new THREE.Mesh(
      new THREE.SphereGeometry(0.068, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    group.add(packet);
    arcPackets.push({ curve, mesh: packet, speed: 0.34 + (i % 4) * 0.08, offset: i / relayCount });
  }

  // Smooth radial-fading shader floor grid
  const gridMat = createRadialGridMaterial(CYBER_COLORS.blue, CYBER_COLORS.cyan);
  const grid = new THREE.Mesh(new THREE.PlaneGeometry(36, 36), gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.set(0, -4.6, -1.5);
  group.add(grid);

  const universeDust = createStarfield({
    count: isMobile ? 420 : 820,
    spreadX: 52,
    spreadY: 34,
    minZ: -270,
    maxZ: 24,
    size: isMobile ? 0.24 : 0.2,
    opacity: 0.85,
    starTex,
  });

  function update(t) {
    outerCage.rotation.y = t * 0.16;
    outerCage.rotation.x = Math.sin(t * 0.2) * 0.12;
    outerCage.rotation.z = Math.sin(t * 0.17 + 0.6) * 0.08;
    midPoly.rotation.y = -t * 0.28;
    midPoly.rotation.z = t * 0.14;
    midPoly.rotation.x = Math.sin(t * 0.31) * 0.1;
    core.rotation.y = t * 0.45;
    core.rotation.x = Math.sin(t * 0.38) * 0.12;
    coreShell.rotation.y = -t * 0.35;
    coreShell.rotation.x = t * 0.22;
    coreShell.rotation.z = Math.sin(t * 0.5) * 0.18;
    coreMat.uniforms.uTime.value = t;
    coreMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2.1);
    ringA.rotation.z = t * 0.24;
    ringA.rotation.x = Math.PI * 0.38 + Math.sin(t * 0.33) * 0.06;
    ringB.rotation.z = -t * 0.19;
    ringC.rotation.z = t * 0.36;
    glowMain.scale.setScalar(7.8 + Math.sin(t * 1.9) * 0.45);
    glowMain.material.opacity = 0.56 + 0.1 * Math.sin(t * 1.7);
    glowViolet.scale.setScalar(5.2 + Math.sin(t * 1.3 + 1.4) * 0.35);
    glowViolet.material.opacity = 0.28 + 0.09 * Math.sin(t * 1.5 + 0.8);
    gridMat.uniforms.uTime.value = t;
    relayNodes.forEach((n, i) => {
      const s = 0.88 + 0.24 * Math.sin(t * 3.0 + i * 1.1);
      n.scale.setScalar(s);
    });
    for (const p of arcPackets) {
      const u = (((t * p.speed + p.offset) % 1) + 1) % 1;
      p.mesh.position.copy(p.curve.getPoint(u));
    }
  }

  function updateDust(t) {
    universeDust.rotation.z = Math.sin(t * 0.045) * 0.025;
    universeDust.material.uniforms.uTime.value = t;
  }

  return { group, universeDust, update, updateDust };
}

/**
 * Digital Warp Tunnel (z = -14 to -44): glowing hyper-conduit with moving light streaks.
 */
export function buildDigitalTunnel({ isMobile }) {
  const group = new THREE.Group();
  const ringCount = isMobile ? 10 : 14;
  const rings = [];

  for (let i = 0; i < ringCount; i++) {
    const color =
      i % 3 === 0 ? CYBER_COLORS.cyan : i % 3 === 1 ? CYBER_COLORS.blue : CYBER_COLORS.violet;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.036, 8, i % 2 === 0 ? 8 : 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.38 }),
    );
    ring.position.set(0, 0, -14 - i * 2.2);
    ring.rotation.z = (i * Math.PI) / 10;
    group.add(ring);
    rings.push(ring);
  }

  // Longitudinal fiber guide lines + fast data streaks
  const railCount = isMobile ? 6 : 8;
  const streaks = [];
  for (let i = 0; i < railCount; i++) {
    const angle = (i / railCount) * Math.PI * 2;
    const x = Math.cos(angle) * 6.8;
    const y = Math.sin(angle) * 6.8;
    const geo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x, y, -12),
      new THREE.Vector3(x, y, -46),
    ]);
    const col = i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet;
    group.add(
      new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.24 }),
      ),
    );

    const streak = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.035, 2.8, 6),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0xa5f9ff : 0xc4b5fd, transparent: true, opacity: 0.8 }),
    );
    streak.rotation.x = Math.PI / 2;
    streak.position.set(x * 0.96, y * 0.96, -14);
    group.add(streak);
    streaks.push({ mesh: streak, speed: 0.45 + (i % 3) * 0.14, offset: i / railCount });
  }

  function update(t) {
    rings.forEach((ring, idx) => {
      const dir = idx % 2 === 0 ? 1 : -1;
      ring.rotation.z = (idx * Math.PI) / 10 + t * dir * 0.18;
      ring.rotation.x = Math.sin(t * 0.42 + idx * 0.35) * 0.08;
      const breath = 1 + Math.sin(t * 1.7 + idx * 0.55) * 0.025;
      ring.scale.setScalar(breath);
      ring.material.opacity = 0.24 + 0.19 * Math.sin(t * 2.4 + idx * 0.65);
    });
    for (const s of streaks) {
      const u = (((t * s.speed + s.offset) % 1) + 1) % 1;
      s.mesh.position.z = -12 - u * 34;
      s.mesh.material.opacity = 0.68 + 0.25 * Math.sin(t * 4.0 + s.offset * 9.0);
    }
  }

  return { group, update };
}

/**
 * About Holographic Identity Chamber (z = -58): Fresnel diamond core, precision rings & satellites.
 */
export function buildIdentityChamber({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(isMobile ? 0 : -3.5, isMobile ? 1.4 : 0, -58);

  const shell = new THREE.Mesh(
    new THREE.OctahedronGeometry(2.35, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    }),
  );
  group.add(shell);

  const prismMat = createFresnelCoreMaterial(0x0c2d64, CYBER_COLORS.cyan, 0.95);
  const prism = new THREE.Mesh(new THREE.OctahedronGeometry(1.22, 0), prismMat);
  group.add(prism);

  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.54, 0),
    new THREE.MeshBasicMaterial({ color: 0xe0fbff, wireframe: true, transparent: true, opacity: 0.72 }),
  );
  group.add(innerCore);
  const chamberGlow = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 6.2, 0.56);
  group.add(chamberGlow);

  const rings = [0, 1, 2].map((i) => {
    const color = [CYBER_COLORS.cyan, CYBER_COLORS.blue, CYBER_COLORS.violet][i];
    const r = new THREE.Mesh(
      new THREE.TorusGeometry(2.85 + i * 0.5, 0.022, 8, isMobile ? 48 : 80),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.56 - i * 0.08 }),
    );
    r.rotation.set(Math.PI * (0.25 + i * 0.22), Math.PI * i * 0.18, 0);
    group.add(r);
    return r;
  });

  // 6 orbiting anchor satellites + data link tethers
  const satellites = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const basePos = new THREE.Vector3(Math.cos(angle) * 3.65, Math.sin(angle * 2) * 0.75, Math.sin(angle) * 3.65);
    const sat = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.16, 0),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet }),
    );
    sat.position.copy(basePos);
    group.add(sat);

    const lineGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), basePos]);
    const line = new THREE.Line(
      lineGeo,
      new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.28 }),
    );
    group.add(line);
    satellites.push({ mesh: sat, line, angle, baseY: basePos.y });
  }

  function update(t) {
    shell.rotation.y = t * 0.24;
    shell.rotation.z = Math.sin(t * 0.35) * 0.15;
    shell.rotation.x = Math.sin(t * 0.27 + 0.5) * 0.1;
    prism.rotation.y = -t * 0.42;
    prism.rotation.z = Math.sin(t * 0.52) * 0.16;
    prism.position.y = Math.sin(t * 1.4) * 0.08;
    innerCore.rotation.y = t * 0.75;
    innerCore.rotation.x = -t * 0.32;
    innerCore.position.y = prism.position.y;
    prismMat.uniforms.uTime.value = t;
    prismMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2.2);
    chamberGlow.scale.setScalar(6.0 + Math.sin(t * 1.7) * 0.45);
    chamberGlow.material.opacity = 0.5 + 0.12 * Math.sin(t * 1.9 + 0.4);
    rings[0].rotation.z = t * 0.3;
    rings[0].rotation.x = Math.sin(t * 0.4) * 0.1;
    rings[1].rotation.x = Math.PI * 0.47 + t * 0.2;
    rings[1].rotation.y = Math.sin(t * 0.31) * 0.18;
    rings[2].rotation.y = Math.PI * 0.36 - t * 0.16;
    rings[2].rotation.z = Math.sin(t * 0.44 + 1.0) * 0.14;
    satellites.forEach((s, idx) => {
      const a = s.angle + t * 0.22;
      const nx = Math.cos(a) * 3.65;
      const ny = s.baseY + Math.sin(t * 1.8 + idx) * 0.18;
      const nz = Math.sin(a) * 3.65;
      s.mesh.position.set(nx, ny, nz);
      s.mesh.rotation.y = t + idx;
      s.mesh.rotation.x = t * 0.6 + idx * 0.5;
      const attr = s.line.geometry.attributes.position;
      attr.setXYZ(1, nx, ny, nz);
      attr.needsUpdate = true;
    });
  }

  return { group, update };
}

/**
 * Skills Interactive Astrolabe System (z = -102).
 * Builds Fresnel core, curved synaptic lock tether, category dimming, and 15 interactive skill crystals.
 */
export function buildSkillsOrbital(orbits, { isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, -0.22, -102);

  const outerLattice = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.36, 1),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.36,
    }),
  );
  group.add(outerLattice);

  const hubMat = createFresnelCoreMaterial(0x06193b, CYBER_COLORS.cyan, 0.96);
  const hub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.84, 0), hubMat);
  group.add(hub);

  const gimbalRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.024, 8, isMobile ? 48 : 76),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.52 }),
  );
  gimbalRing.rotation.set(Math.PI * 0.42, 0.25, 0);
  group.add(gimbalRing);

  const compassGroup = new THREE.Group();
  const tickCount = isMobile ? 20 : 32;
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2;
    const isMajor = i % 4 === 0;
    const tick = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.045 : 0.022, 0.022, isMajor ? 0.18 : 0.09),
      new THREE.MeshBasicMaterial({
        color: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        transparent: true,
        opacity: isMajor ? 0.78 : 0.35,
      }),
    );
    const r = 2.02;
    tick.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
    tick.rotation.y = -a + Math.PI / 2;
    compassGroup.add(tick);
  }
  group.add(compassGroup);
  group.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 5.4, 0.56));

  // Smooth curved synaptic lock tether + energy pulse + target reticle tracking selected crystal
  const tetherPts = new Array(21).fill(0).map(() => new THREE.Vector3());
  const synapseGeo = new THREE.BufferGeometry().setFromPoints(tetherPts);
  const synapseLine = new THREE.Line(
    synapseGeo,
    new THREE.LineBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.85 }),
  );
  group.add(synapseLine);

  const synapsePulse = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  group.add(synapsePulse);

  const targetReticle = new THREE.Mesh(
    new THREE.TorusGeometry(0.48, 0.022, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }),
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
      opacity: 0.54,
    });
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius, 0.026, 8, isMobile ? 56 : 88),
      ringMat,
    );
    ring.rotation.x = Math.PI / 2;
    orbitGroup.add(ring);

    const outerTrackMat = new THREE.MeshBasicMaterial({
      color: orbit.colorInt,
      transparent: true,
      opacity: 0.2,
    });
    const outerTrack = new THREE.Mesh(
      new THREE.TorusGeometry(orbit.radius + 0.14, 0.009, 6, isMobile ? 48 : 76),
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
        emissiveIntensity: 1.0,
        metalness: 0.35,
        roughness: 0.18,
        transparent: true,
        opacity: 1,
      });
      const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), nodeMat);
      nodeGroup.add(crystal);

      const cageMat = new THREE.MeshBasicMaterial({
        color: 0xe6f8ff,
        wireframe: true,
        transparent: true,
        opacity: 0.44,
      });
      const cage = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), cageMat);
      nodeGroup.add(cage);

      // Generous invisible touch hit sphere for mobile tapping
      const hitMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.82, 8, 8),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      nodeGroup.add(hitMesh);

      const halo = makeGlowSprite(glowTex, orbit.colorInt, 1.48, 0.56);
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
  const midCurveVec = new THREE.Vector3();
  const originVec = new THREE.Vector3(0, 0, 0);
  const synapseCurve = new THREE.QuadraticBezierCurve3(originVec, midCurveVec, localSelectedVec);
  const targetScaleVec = new THREE.Vector3();

  function update(t, selectedName, activeFilter = 'all') {
    outerLattice.rotation.y = -t * 0.22;
    outerLattice.rotation.z = Math.sin(t * 0.25) * 0.16;
    hub.rotation.y = t * 0.42;
    hub.rotation.x = Math.sin(t * 0.35) * 0.18;
    hubMat.uniforms.uTime.value = t;
    hubMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2.4);
    gimbalRing.rotation.z = t * 0.28;
    compassGroup.rotation.y = t * 0.14;

    orbitTracks.forEach((tr) => {
      const match = activeFilter === 'all' || tr.id === activeFilter;
      tr.ringMat.opacity += ((match ? 0.64 : 0.14) - tr.ringMat.opacity) * 0.1;
      tr.outerTrackMat.opacity += ((match ? 0.24 : 0.05) - tr.outerTrackMat.opacity) * 0.1;
    });

    let selectedItem = skillItems[0];
    for (const item of skillItems) {
      const angle = item.baseAngle + t * item.speed;
      item.node.position.set(
        Math.cos(angle) * item.radius,
        Math.sin(angle * 2 + t) * 0.18,
        Math.sin(angle) * item.radius,
      );
      item.crystal.rotation.y = t * 0.95;
      item.crystal.rotation.x = Math.sin(t * 0.62 + item.baseAngle) * 0.32;
      item.cage.rotation.y = -t * 0.65;
      item.cage.rotation.z = t * 0.28;

      const isSelected = selectedName === item.skill.name;
      if (isSelected) selectedItem = item;
      const filterMatch = activeFilter === 'all' || item.orbit.id === activeFilter;
      item.nodeMat.emissiveIntensity =
        (isSelected ? 1.35 : filterMatch ? 0.95 : 0.5) + 0.18 * Math.sin(t * 2.3 + item.baseAngle * 2.0);

      const s = isSelected ? 1.52 : filterMatch ? 1.02 : 0.78;
      targetScaleVec.set(s, s, s);
      item.node.scale.lerp(targetScaleVec, 0.12);
      item.nodeMat.opacity = filterMatch || isSelected ? 1 : 0.28;
      item.cageMat.opacity = isSelected ? 0.85 : filterMatch ? 0.38 : 0.12;
      item.halo.material.opacity = isSelected ? 0.98 : filterMatch ? 0.48 : 0.12;
      item.halo.scale.setScalar(1.48 + Math.sin(t * 2.1 + item.baseAngle) * 0.1);
      item.node.getWorldPosition(item.worldPos);
    }

    if (selectedItem) {
      localSelectedVec.copy(selectedItem.worldPos).sub(group.position);
      midCurveVec.copy(localSelectedVec).multiplyScalar(0.5);
      midCurveVec.y += 1.05;
      const curvePts = synapseCurve.getPoints(20);
      const posAttr = synapseGeo.attributes.position;
      for (let i = 0; i < curvePts.length; i++) {
        posAttr.setXYZ(i, curvePts[i].x, curvePts[i].y, curvePts[i].z);
      }
      posAttr.needsUpdate = true;
      synapseLine.material.color.setHex(selectedItem.orbit.colorInt);

      const u = (((t * 1.45) % 1) + 1) % 1;
      synapsePulse.position.copy(synapseCurve.getPoint(u));
      targetReticle.position.copy(localSelectedVec);
      targetReticle.rotation.x = t * 1.25;
      targetReticle.rotation.y = t * 0.95;
      targetReticle.material.color.setHex(selectedItem.orbit.colorInt);
    }
  }

  return { group, skillItems, interactiveMeshes, update };
}

/**
 * Projects Showcase: 4 upgraded architectural 3D worlds staged side-by-side at z = -152.
 */
export function buildProjectsShowcase({ isMobile, glowTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0, -152);
  const positionsX = [-51, -17, 17, 51];
  const radarSweepTex = createRadarSweepTexture();
  const socTextures = [0, 1, 2].map((v) => createSocDisplayTexture(v));

  // --- WORLD 0: PACKETPULSE (Precision Radar Table + Clean Gateway Core + Endpoint Towers) ---
  const w0 = new THREE.Group();
  w0.position.set(positionsX[0], -0.45, 0);

  const ppStage = new THREE.Group();
  ppStage.rotation.x = 0.28;
  w0.add(ppStage);

  [1.25, 2.35, 3.45].forEach((r, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(r, r + (idx === 2 ? 0.05 : 0.025), 64),
      new THREE.MeshBasicMaterial({
        color: idx === 2 ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: idx === 2 ? 0.5 : 0.26,
      }),
    );
    ring.rotation.x = Math.PI / 2;
    ppStage.add(ring);
  });

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const axisGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(Math.cos(a) * 0.78, -0.02, Math.sin(a) * 0.78),
      new THREE.Vector3(Math.cos(a) * 3.45, -0.02, Math.sin(a) * 3.45),
    ]);
    ppStage.add(
      new THREE.Line(
        axisGeo,
        new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.16 }),
      ),
    );
  }

  const ppSweepDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.42, 56),
    new THREE.MeshBasicMaterial({
      map: radarSweepTex,
      transparent: true,
      opacity: 0.85,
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
  const ppPulseRing = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 56), ppPulseMat);
  ppPulseRing.rotation.x = Math.PI / 2;
  ppStage.add(ppPulseRing);

  // Clean elevated gateway pylon (replaces cluttered wireframe sphere overlapping back pillars)
  const routerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.62, 0.34, 6),
    new THREE.MeshStandardMaterial({
      color: 0x0a1c36,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 0.35,
      metalness: 0.68,
      roughness: 0.22,
    }),
  );
  routerBase.position.y = 0.17;
  ppStage.add(routerBase);

  const routerCoreMat = createFresnelCoreMaterial(0x06254a, CYBER_COLORS.cyan, 0.95);
  const routerCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), routerCoreMat);
  routerCore.position.y = 0.88;
  ppStage.add(routerCore);

  const routerHaloRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.022, 8, 42),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.72 }),
  );
  routerHaloRing.rotation.x = Math.PI / 2;
  routerHaloRing.position.y = 0.88;
  ppStage.add(routerHaloRing);

  const ppGlow = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.0, 0.52);
  ppGlow.position.y = 0.72;
  ppStage.add(ppGlow);

  // 6 Endpoint hex pillars spaced evenly around outer ring + curved traffic arcs
  const ppPackets = [];
  const quarantineRings = [];
  const hostCount = 6;
  for (let i = 0; i < hostCount; i++) {
    // Rotate phase so no pillar sits directly behind the central gateway core
    const a = (i / hostCount) * Math.PI * 2 + Math.PI / 6;
    const isAnomaly = i === 1 || i === 4;
    const accentColor = isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.cyan;
    const hostPos = new THREE.Vector3(Math.cos(a) * 3.05, 0.2, Math.sin(a) * 3.05);

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.28, 0.52, 6),
      new THREE.MeshStandardMaterial({
        color: isAnomaly ? 0x2b0b18 : 0x0a1c36,
        emissive: accentColor,
        emissiveIntensity: isAnomaly ? 0.52 : 0.28,
        metalness: 0.62,
        roughness: 0.24,
      }),
    );
    pillar.position.copy(hostPos);
    ppStage.add(pillar);

    const pillarEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.CylinderGeometry(0.23, 0.29, 0.54, 6)),
      new THREE.LineBasicMaterial({ color: accentColor, transparent: true, opacity: 0.85 }),
    );
    pillarEdges.position.copy(hostPos);
    ppStage.add(pillarEdges);

    const spire = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6),
      new THREE.MeshBasicMaterial({ color: accentColor }),
    );
    spire.position.set(hostPos.x, hostPos.y + 0.44, hostPos.z);
    ppStage.add(spire);

    if (isAnomaly) {
      const qRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.48, 0.022, 6, 28),
        new THREE.MeshBasicMaterial({ color: CYBER_COLORS.amber, transparent: true, opacity: 0.88 }),
      );
      qRing.position.set(hostPos.x, hostPos.y + 0.04, hostPos.z);
      qRing.rotation.x = Math.PI / 2;
      ppStage.add(qRing);
      quarantineRings.push(qRing);
    }

    const mid = hostPos.clone().multiplyScalar(0.5);
    mid.y = isAnomaly ? 1.85 : 1.38;
    const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0.88, 0), mid, spire.position.clone());
    ppStage.add(
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(curve.getPoints(24)),
        new THREE.LineBasicMaterial({
          color: isAnomaly ? CYBER_COLORS.crimson : CYBER_COLORS.cyan,
          transparent: true,
          opacity: isAnomaly ? 0.65 : 0.38,
        }),
      ),
    );

    const pktCount = isAnomaly ? 2 : 1;
    for (let k = 0; k < pktCount; k++) {
      const pkt = new THREE.Mesh(
        new THREE.SphereGeometry(isAnomaly ? 0.09 : 0.075, 8, 8),
        new THREE.MeshBasicMaterial({ color: isAnomaly ? CYBER_COLORS.amber : 0xffffff }),
      );
      ppStage.add(pkt);
      ppPackets.push({ curve, mesh: pkt, speed: (isAnomaly ? 0.92 : 0.56) + i * 0.04, offset: i * 0.16 + k * 0.5 });
    }
  }
  group.add(w0);

  // --- WORLD 1: SYSHARDENER (Server Blades + Dual Audit Scan Rings + Aegis Shield) ---
  const w1 = new THREE.Group();
  w1.position.set(positionsX[1], -0.45, 0);

  const sysFloor = new THREE.GridHelper(4.8, 12, CYBER_COLORS.blue, 0x0c1b36);
  sysFloor.position.y = -1.28;
  sysFloor.material.transparent = true;
  sysFloor.material.opacity = 0.32;
  w1.add(sysFloor);

  const rackXOffsets = [-1.45, 0, 1.45];
  const ledBars = [];
  rackXOffsets.forEach((rx, rIdx) => {
    const zPos = rIdx === 1 ? -0.35 : 0.18;
    const rackH = rIdx === 1 ? 2.4 : 2.1;
    const rackY = -1.25 + rackH * 0.5;

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, rackH, 0.88),
      new THREE.MeshStandardMaterial({
        color: 0x060f1e,
        emissive: 0x0b2244,
        emissiveIntensity: 0.4,
        metalness: 0.72,
        roughness: 0.24,
      }),
    );
    chassis.position.set(rx, rackY, zPos);
    w1.add(chassis);

    const chassisEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.85, rackH + 0.01, 0.89)),
      new THREE.LineBasicMaterial({ color: rIdx === 1 ? CYBER_COLORS.cyan : CYBER_COLORS.blue, transparent: true, opacity: 0.82 }),
    );
    chassisEdges.position.copy(chassis.position);
    w1.add(chassisEdges);

    const slotCount = 6;
    for (let s = 0; s < slotCount; s++) {
      const sy = -1.02 + s * (rackH / (slotCount + 0.6));
      const bezel = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.72, 0.18, 0.04)),
        new THREE.LineBasicMaterial({ color: CYBER_COLORS.blue, transparent: true, opacity: 0.36 }),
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

  const shieldArc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.68, 2.68, 2.4, 8, 3, true, -Math.PI * 0.44, Math.PI * 0.88),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.cyan,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
    }),
  );
  shieldArc.rotation.y = Math.PI;
  shieldArc.position.set(0, -0.05, 0);
  w1.add(shieldArc);

  const scanRingA = new THREE.Mesh(
    new THREE.RingGeometry(2.22, 2.34, 52),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, side: THREE.DoubleSide, transparent: true, opacity: 0.78 }),
  );
  scanRingA.rotation.x = Math.PI / 2;
  w1.add(scanRingA);

  const scanRingB = new THREE.Mesh(
    new THREE.RingGeometry(2.42, 2.48, 52),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.emerald, side: THREE.DoubleSide, transparent: true, opacity: 0.48 }),
  );
  scanRingB.rotation.x = Math.PI / 2;
  w1.add(scanRingB);
  const w1Glow = makeGlowSprite(glowTex, CYBER_COLORS.blue, 5.4, 0.44);
  w1.add(w1Glow);
  group.add(w1);

  // --- WORLD 2: CIPHERLOCK (Vault Rings + Fresnel Encrypted Core + Key Shards) ---
  const w2 = new THREE.Group();
  w2.position.set(positionsX[2], -0.45, 0);
  const vaultCoreMat = createFresnelCoreMaterial(0x1e0e42, CYBER_COLORS.violet, 0.96);
  const vaultCore = new THREE.Mesh(new THREE.OctahedronGeometry(1.12, 1), vaultCoreMat);
  w2.add(vaultCore);
  const vaultGlow = makeGlowSprite(glowTex, CYBER_COLORS.violet, 5.6, 0.62);
  w2.add(vaultGlow);

  const vaultRings = [0, 1, 2].map((i) => {
    const color = [CYBER_COLORS.violet, CYBER_COLORS.cyan, CYBER_COLORS.blue][i];
    const vr = new THREE.Mesh(
      new THREE.TorusGeometry(1.88 + i * 0.62, 0.055, 8, isMobile ? 42 : 68),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.78,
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
    const tetherGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const tether = new THREE.Line(
      tetherGeo,
      new THREE.LineBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.22 }),
    );
    w2.add(tether);
    keyShards.push({ mesh: shard, tether, angle: (i / 6) * Math.PI * 2 });
  }
  group.add(w2);

  // --- WORLD 3: THREATHUNT (Curved Glass SOC Triptych + Console Deck + Incident Arcs) ---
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
        opacity: 0.96,
        side: THREE.DoubleSide,
      }),
    );
    panelGroup.add(screenMesh);

    const frame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.PlaneGeometry(1.8, 2.02)),
      new THREE.LineBasicMaterial({ color: idx === 1 ? CYBER_COLORS.cyan : CYBER_COLORS.blue, transparent: true, opacity: 0.8 }),
    );
    panelGroup.add(frame);
    w3.add(panelGroup);
  });

  const consoleDeck = new THREE.Mesh(
    new THREE.RingGeometry(1.65, 2.68, 48, 1, Math.PI * 0.12, Math.PI * 0.76),
    new THREE.MeshBasicMaterial({
      color: CYBER_COLORS.navy,
      transparent: true,
      opacity: 0.58,
      side: THREE.DoubleSide,
    }),
  );
  consoleDeck.rotation.x = Math.PI * 0.44;
  consoleDeck.position.set(0, -1.28, -0.35);
  w3.add(consoleDeck);

  const consoleRim = new THREE.Mesh(
    new THREE.RingGeometry(2.65, 2.69, 48, 1, Math.PI * 0.12, Math.PI * 0.76),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.52, side: THREE.DoubleSide }),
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
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8 }),
    );
    bar.position.set(bx, -1.16, bz);
    w3.add(bar);
    socBars.push({ mesh: bar, bx, bz });

    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.032, 0.12),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.94 }),
    );
    cap.position.set(bx, -0.78, bz);
    w3.add(cap);
    socCaps.push(cap);
  }

  const threatHub = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.36, 1),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.amber,
      emissiveIntensity: 0.95,
      wireframe: true,
    }),
  );
  threatHub.position.set(0, -0.62, 0.78);
  w3.add(threatHub);

  const hubReticle = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.55, 36),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.68, side: THREE.DoubleSide }),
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
          opacity: 0.62,
        }),
      ),
    );
    const alertPkt = new THREE.Mesh(
      new THREE.SphereGeometry(0.064, 8, 8),
      new THREE.MeshBasicMaterial({ color: idx === 1 ? CYBER_COLORS.crimson : CYBER_COLORS.amber }),
    );
    w3.add(alertPkt);
    threatPackets.push({ curve: arcCurve, mesh: alertPkt, speed: 0.65 + idx * 0.14, offset: idx * 0.33 });
  });

  const w3Glow = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 4.4, 0.42);
  w3.add(w3Glow);
  group.add(w3);

  const worlds = [w0, w1, w2, w3];
  const worldScaleTarget = new THREE.Vector3();

  function update(t, activeIdx) {
    // 01 PacketPulse
    routerCore.rotation.y = t * 0.72;
    routerCore.rotation.x = Math.sin(t * 0.58) * 0.24;
    routerCore.position.y = 0.88 + Math.sin(t * 2.1) * 0.08;
    routerCoreMat.uniforms.uTime.value = t;
    routerCoreMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2.6);
    routerHaloRing.rotation.z = t * 0.9;
    routerHaloRing.rotation.x = Math.PI / 2 + Math.sin(t * 0.45) * 0.14;
    routerBase.material.emissiveIntensity = 0.32 + 0.12 * Math.sin(t * 2.2);
    ppGlow.scale.setScalar(4.0 + Math.sin(t * 1.8) * 0.35);
    ppGlow.material.opacity = 0.46 + 0.1 * Math.sin(t * 2.0 + 0.5);
    ppSweepDisc.rotation.z = -t * 1.15;
    const pulseU = (t * 0.5) % 1;
    const pulseScale = 0.4 + pulseU * 3.15;
    ppPulseRing.scale.set(pulseScale, pulseScale, 1);
    ppPulseMat.opacity = (1 - pulseU) * 0.6;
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
    shieldArc.rotation.z = Math.sin(t * 0.3) * 0.05;
    shieldArc.material.opacity = 0.24 + 0.09 * Math.sin(t * 1.8);
    const scanY = -0.1 + Math.sin(t * 1.35) * 1.05;
    scanRingA.position.y = scanY;
    scanRingB.position.y = -0.1 - Math.sin(t * 1.35) * 0.85;
    scanRingA.material.opacity = 0.68 + 0.14 * Math.sin(t * 2.4);
    scanRingB.material.opacity = 0.42 + 0.12 * Math.sin(t * 2.4 + 1.2);
    w1Glow.scale.setScalar(5.4 + Math.sin(t * 1.5) * 0.4);
    w1Glow.material.opacity = 0.38 + 0.09 * Math.sin(t * 1.9 + 1.0);
    ledBars.forEach((item) => {
      item.mesh.visible = item.warn ? Math.sin(t * 7.5 + item.idx) > -0.25 : Math.sin(t * 3.2 + item.idx) > -0.78;
    });

    // 03 CipherLock
    vaultCore.rotation.y = t * 0.5;
    vaultCore.rotation.x = Math.sin(t * 0.7) * 0.35;
    vaultCore.rotation.z = Math.sin(t * 0.45 + 0.8) * 0.18;
    vaultCoreMat.uniforms.uTime.value = t;
    vaultCoreMat.uniforms.uPulse.value = 0.5 + 0.5 * Math.sin(t * 2.0);
    vaultGlow.scale.setScalar(5.6 + Math.sin(t * 1.6 + 0.4) * 0.45);
    vaultGlow.material.opacity = 0.54 + 0.12 * Math.sin(t * 1.8);
    vaultRings[0].rotation.x = t * 0.55;
    vaultRings[0].rotation.z = Math.sin(t * 0.38) * 0.14;
    vaultRings[1].rotation.y = -t * 0.42;
    vaultRings[1].rotation.x = Math.sin(t * 0.52 + 0.6) * 0.14;
    vaultRings[2].rotation.z = t * 0.32;
    vaultRings[2].rotation.y = Math.sin(t * 0.44 + 1.1) * 0.16;
    vaultRings.forEach((vr, idx) => {
      vr.material.emissiveIntensity = 0.72 + 0.16 * Math.sin(t * 2.0 + idx * 0.9);
    });
    keyShards.forEach((ks, idx) => {
      const a = ks.angle + t * 0.85;
      const sx = Math.cos(a) * 3.25;
      const sy = Math.sin(a * 2) * 0.65;
      const sz = Math.sin(a) * 3.25;
      ks.mesh.position.set(sx, sy, sz);
      ks.mesh.rotation.x = t + idx;
      const attr = ks.tether.geometry.attributes.position;
      attr.setXYZ(1, sx, sy, sz);
      attr.needsUpdate = true;
    });

    // 04 ThreatHunt
    threatHub.rotation.y = -t * 0.55;
    threatHub.rotation.x = Math.sin(t * 0.62) * 0.2;
    threatHub.material.emissiveIntensity = 0.82 + 0.22 * Math.sin(t * 2.7);
    hubReticle.rotation.z = t * 0.85;
    hubReticle.rotation.x = Math.PI * 0.42 + Math.sin(t * 0.55) * 0.12;
    w3Glow.scale.setScalar(4.4 + Math.sin(t * 1.7 + 0.9) * 0.35);
    w3Glow.material.opacity = 0.38 + 0.09 * Math.sin(t * 2.1 + 0.3);
    consoleRim.material.opacity = 0.46 + 0.12 * Math.sin(t * 2.0 + 0.6);
    socBars.forEach((entry, idx) => {
      const h = 0.16 + Math.abs(Math.sin(t * 2.7 + idx * 0.55)) * 0.44;
      entry.mesh.scale.y = h;
      entry.mesh.position.y = -1.24 + h * 0.5;
      socCaps[idx].position.y = -1.24 + h + 0.05;
    });
    for (const tp of threatPackets) {
      const u = (((t * tp.speed + tp.offset) % 1) + 1) % 1;
      tp.mesh.position.copy(tp.curve.getPoint(u));
    }

    const baseScales = [0.96, 1.12, 0.88, 1.14];
    worlds.forEach((w, idx) => {
      const s = (baseScales[idx] || 1) * (idx === activeIdx ? 1.04 : 0.84);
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
    new THREE.Vector3(-1.55, -0.45, -183),
    new THREE.Vector3(1.65, 0.35, -191.5),
    new THREE.Vector3(-1.55, 0.4, -200),
    new THREE.Vector3(1.55, -0.05, -208.5),
  ];

  const curve = new THREE.CatmullRomCurve3(points);
  const tubeSegs = isMobile ? 42 : 76;
  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(curve, tubeSegs, 0.056, 8, false),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.82 }),
  );
  group.add(tube);

  // Intertwined helical secondary strand along the S-curve
  const helixPts = [];
  const helixCount = isMobile ? 54 : 96;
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
      .multiplyScalar(Math.cos(angle) * 0.25)
      .add(up.clone().multiplyScalar(Math.sin(angle) * 0.25));
    helixPts.push(base.add(radial));
  }
  const helixCurve = new THREE.CatmullRomCurve3(helixPts);
  const helixStrand = new THREE.Mesh(
    new THREE.TubeGeometry(helixCurve, helixCount, 0.022, 6, false),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet, transparent: true, opacity: 0.52 }),
  );
  group.add(helixStrand);

  const pulseDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  pulseDot.add(makeGlowSprite(glowTex, CYBER_COLORS.cyan, 2.7, 0.94));
  group.add(pulseDot);

  const echoDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.1, 8, 8),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.violet }),
  );
  group.add(echoDot);

  const beacons = [];
  const beaconScaleTarget = new THREE.Vector3();
  points.forEach((pt, idx) => {
    if (idx >= milestones.length) return;
    const color = idx % 2 === 0 ? CYBER_COLORS.cyan : CYBER_COLORS.violet;
    const bGroup = new THREE.Group();
    bGroup.position.copy(pt);

    const outer = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.95,
        wireframe: true,
      }),
    );
    bGroup.add(outer);

    const innerMat = createFresnelCoreMaterial(0x091a3a, color, 0.94);
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), innerMat);
    bGroup.add(inner);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.022, 8, 38),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.58 }),
    );
    orbitRing.rotation.set(Math.PI * 0.36, idx * 0.4, 0);
    bGroup.add(orbitRing);

    const dropGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, -0.72, 0),
      new THREE.Vector3(0, -1.7, 0),
    ]);
    bGroup.add(
      new THREE.Line(
        dropGeo,
        new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.32 }),
      ),
    );

    const halo = makeGlowSprite(glowTex, color, 3.5, 0.58);
    bGroup.add(halo);
    group.add(bGroup);
    beacons.push({ group: bGroup, outer, inner, innerMat, orbitRing, halo, baseY: pt.y, point: pt });
  });

  function update(t, activeIdx = -1) {
    const u = (((t * 0.24) % 1) + 1) % 1;
    const uEcho = (((u - 0.06) % 1) + 1) % 1;
    pulseDot.position.copy(curve.getPoint(u));
    echoDot.position.copy(curve.getPoint(uEcho));

    tube.material.opacity = 0.76 + 0.08 * Math.sin(t * 1.7);
    pulseDot.scale.setScalar(1 + 0.12 * Math.sin(t * 3.2));
    beacons.forEach((b, i) => {
      b.outer.rotation.y = t * 0.58 + i;
      b.outer.rotation.x = Math.sin(t * 0.47 + i) * 0.22;
      b.inner.rotation.y = -t * 0.85 - i;
      b.inner.rotation.x = t * 0.34 + i * 0.4;
      b.innerMat.uniforms.uTime.value = t;
      b.innerMat.uniforms.uPulse.value = i === activeIdx ? 0.75 + 0.25 * Math.sin(t * 4.0) : 0.18 + 0.18 * Math.sin(t * 2.0 + i);
      b.orbitRing.rotation.z = t * 0.65;
      b.orbitRing.rotation.x = Math.PI * 0.36 + Math.sin(t * 0.5 + i * 0.7) * 0.16;
      b.group.position.y = b.baseY + Math.sin(t * 1.9 + i) * 0.14;
      const isCurrent = i === activeIdx;
      const s = isCurrent ? 1.32 : 0.94;
      beaconScaleTarget.set(s, s, s);
      b.group.scale.lerp(beaconScaleTarget, 0.12);
      b.halo.scale.setScalar(3.5 + Math.sin(t * 2.0 + i * 1.3) * 0.28);
      b.halo.material.opacity = isCurrent ? 0.96 : 0.44;
    });
  }

  return { group, points, update };
}

/**
 * Contact Luminous Event-Horizon Stargate Portal (z = -242).
 */
export function buildContactPortal({ isMobile, glowTex, starTex }) {
  const group = new THREE.Group();
  group.position.set(0, 0.2, -242);

  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(7.2, 0.11, 10, isMobile ? 56 : 96),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.cyan,
      emissive: CYBER_COLORS.cyan,
      emissiveIntensity: 1.05,
    }),
  );
  group.add(outerRing);

  // 12 Illuminated Radial Stargate Chevron Lugs with chase pulse
  const chevronGroup = new THREE.Group();
  const chevronMats = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    const mat = new THREE.MeshStandardMaterial({
      color: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.blue,
      emissive: isMajor ? CYBER_COLORS.cyan : CYBER_COLORS.violet,
      emissiveIntensity: 1.0,
    });
    const lug = new THREE.Mesh(
      new THREE.BoxGeometry(isMajor ? 0.22 : 0.14, isMajor ? 0.52 : 0.32, 0.22),
      mat,
    );
    lug.position.set(Math.cos(a) * 7.2, Math.sin(a) * 7.2, 0);
    lug.rotation.z = a + Math.PI / 2;
    chevronGroup.add(lug);
    chevronMats.push(mat);
  }
  group.add(chevronGroup);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.8, 0.072, 8, isMobile ? 48 : 84),
    new THREE.MeshStandardMaterial({
      color: CYBER_COLORS.violet,
      emissive: CYBER_COLORS.violet,
      emissiveIntensity: 1.0,
    }),
  );
  group.add(innerRing);

  const dashedArc = new THREE.Mesh(
    new THREE.TorusGeometry(6.48, 0.025, 6, isMobile ? 40 : 68, Math.PI * 1.65),
    new THREE.MeshBasicMaterial({ color: CYBER_COLORS.cyan, transparent: true, opacity: 0.62 }),
  );
  group.add(dashedArc);

  const horizonMat = createPortalHorizonMaterial();
  const horizon = new THREE.Mesh(new THREE.CircleGeometry(5.65, isMobile ? 40 : 64), horizonMat);
  group.add(horizon);

  const portalGlowCyan = makeGlowSprite(glowTex, CYBER_COLORS.cyan, 15.2, 0.44);
  const portalGlowViolet = makeGlowSprite(glowTex, CYBER_COLORS.violet, 10.6, 0.38);
  group.add(portalGlowCyan, portalGlowViolet);

  const vortexCount = isMobile ? 160 : 320;
  const pos = new Float32Array(vortexCount * 3);
  for (let i = 0; i < vortexCount; i++) {
    const a = (i / vortexCount) * Math.PI * 10;
    const r = 1.2 + (i / vortexCount) * 5.9;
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
      map: starTex,
      alphaTest: 0.01,
      size: isMobile ? 0.2 : 0.16,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  group.add(vortex);

  let smoothBoost = 0;
  function update(t, targetBoost = 0) {
    smoothBoost += (targetBoost - smoothBoost) * 0.08;
    const speedMult = 1 + smoothBoost * 0.7;
    outerRing.rotation.z = t * 0.2 * speedMult;
    outerRing.rotation.x = Math.sin(t * 0.4) * 0.06;
    outerRing.material.emissiveIntensity = 0.95 + 0.18 * Math.sin(t * 2.1) + smoothBoost * 0.35;
    chevronGroup.rotation.z = t * 0.12;
    chevronGroup.rotation.x = Math.sin(t * 0.32 + 0.5) * 0.07;
    chevronMats.forEach((m, i) => {
      const wave = 0.5 + 0.5 * Math.sin(t * 2.8 - (i / 12) * Math.PI * 2);
      m.emissiveIntensity = 0.65 + wave * (1.0 + smoothBoost * 0.8);
    });
    innerRing.rotation.z = -t * 0.36 * speedMult;
    innerRing.rotation.y = Math.sin(t * 0.5) * 0.14;
    innerRing.material.emissiveIntensity = 0.9 + 0.16 * Math.sin(t * 1.9 + 1.2) + smoothBoost * 0.3;
    dashedArc.rotation.z = -t * 0.5;
    dashedArc.rotation.x = Math.sin(t * 0.36) * 0.08;
    dashedArc.material.opacity = 0.56 + 0.12 * Math.sin(t * 2.4 + 0.4);
    vortex.rotation.z = t * 0.48 * speedMult;
    vortex.rotation.x = Math.sin(t * 0.24) * 0.08;
    portalGlowCyan.scale.setScalar(15.2 + Math.sin(t * 1.3) * 0.9 + smoothBoost * 1.4);
    portalGlowCyan.material.opacity = 0.4 + 0.08 * Math.sin(t * 1.7) + smoothBoost * 0.12;
    portalGlowViolet.scale.setScalar(10.6 + Math.sin(t * 1.1 + 1.0) * 0.6 + smoothBoost * 1.0);
    portalGlowViolet.material.opacity = 0.34 + 0.07 * Math.sin(t * 1.5 + 0.8) + smoothBoost * 0.1;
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
