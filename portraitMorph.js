import * as THREE from 'three';

/**
 * Interactive 3D Three.js Portrait Point-Cloud Morph
 * - Assembles from scattered 3D swirling particles into Ebenezer's cleaned studio portrait on load
 * - Reacts to cursor movement with smooth Repel / Attract forces & subtle 3D tilt
 * - Coordinates smoothly with studio clarity underlay without chroma-keying teeth or eyes
 */
export function initPortraitMorph({
  canvasId = 'portraitMorphCanvas',
  wrapId = 'portraitCanvasWrap',
  imgId = 'portraitStudioImg',
  coordsId = 'portraitCoords',
} = {}) {
  const canvas = document.getElementById(canvasId);
  const wrap = document.getElementById(wrapId);
  const img = document.getElementById(imgId);
  const coordsEl = document.getElementById(coordsId);

  if (!canvas || !wrap || !img) {
    return { setMode: () => {}, replayMorph: () => {} };
  }

  const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const isCompactMobile = window.matchMedia?.('(max-width: 767px)').matches ?? false;

  if (prefersReducedMotion || isCompactMobile) {
    wrap.classList.add('is-fallback', 'is-ready', 'is-static-mode');
    canvas.dataset.renderState = 'static';
    if (coordsEl) {
      coordsEl.textContent = prefersReducedMotion ? 'REDUCED_MOTION // STATIC' : 'MOBILE // STUDIO STATIC';
    }
    return { setMode: () => {}, replayMorph: () => {} };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    wrap.classList.add('is-fallback', 'is-ready');
    canvas.dataset.renderState = 'fallback';
    return { setMode: () => {}, replayMorph: () => {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(wrap.clientWidth || 440, wrap.clientHeight || 440, false);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  camera.position.set(0, 0, 5.2);

  let interactionMode = 'repel'; // 'repel' | 'attract' | 'studio'
  let particleMesh = null;
  let material = null;
  let assembleStart = performance.now();
  let assembleProgress = prefersReducedMotion ? 1 : 0;

  const pointer = {
    x: 0,
    y: 0,
    smoothX: 0,
    smoothY: 0,
    hoverTarget: 0,
    hoverSmooth: 0,
  };

  function buildPointCloud(loadedImg) {
    const sampleSize = 86;
    const off = document.createElement('canvas');
    off.width = sampleSize;
    off.height = sampleSize;
    const ctx = off.getContext('2d', { willReadFrequently: true });
    ctx.clearRect(0, 0, sampleSize, sampleSize);
    ctx.drawImage(loadedImg, 0, 0, sampleSize, sampleSize);
    const { data } = ctx.getImageData(0, 0, sampleSize, sampleSize);

    const targets = [];
    const scatters = [];
    const colors = [];
    const seeds = [];
    const sizes = [];

    const planeScale = 3.05;
    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const idx = (y * sampleSize + x) * 4;
        const a = data[idx + 3];
        if (a < 130) continue;

        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const luma = 0.299 * r + 0.587 * g + 0.114 * b;

        const tx = (x / (sampleSize - 1) - 0.5) * planeScale;
        const ty = (0.5 - y / (sampleSize - 1)) * planeScale;
        const tz = (luma - 0.35) * 0.28;

        targets.push(tx, ty, tz);

        // Initial scattered 3D swirling sphere positions
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const radius = 1.9 + Math.random() * 2.6;
        scatters.push(
          Math.sin(phi) * Math.cos(theta) * radius,
          Math.sin(phi) * Math.sin(theta) * radius * 0.85,
          Math.cos(phi) * radius
        );

        colors.push(r, g, b);
        seeds.push(Math.random());
        sizes.push(0.85 + luma * 0.55);
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(targets, 3));
    geometry.setAttribute('aTarget', new THREE.Float32BufferAttribute(targets, 3));
    geometry.setAttribute('aScatter', new THREE.Float32BufferAttribute(scatters, 3));
    geometry.setAttribute('aColor', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('aSeed', new THREE.Float32BufferAttribute(seeds, 1));
    geometry.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes, 1));

    material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uAssemble: { value: assembleProgress },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uHover: { value: 0 },
        uForceSign: { value: 1 }, // +1 repel, -1 attract
        uDpr: { value: Math.min(window.devicePixelRatio || 1, 2) },
        uStudioMode: { value: 0 },
      },
      vertexShader: `
        attribute vec3 aTarget;
        attribute vec3 aScatter;
        attribute vec3 aColor;
        attribute float aSeed;
        attribute float aSize;

        uniform float uTime;
        uniform float uAssemble;
        uniform vec2 uMouse;
        uniform float uHover;
        uniform float uForceSign;
        uniform float uDpr;
        uniform float uStudioMode;

        varying vec3 vColor;
        varying float vAlpha;
        varying float vAccent;

        void main() {
          // Staggered smooth assembly curve per particle
          float localT = clamp((uAssemble - aSeed * 0.28) / 0.72, 0.0, 1.0);
          float ease = 1.0 - pow(1.0 - localT, 3.0);

          vec3 swirl = vec3(
            cos(uTime * 1.1 + aSeed * 12.56) * (1.0 - ease) * 0.55,
            sin(uTime * 0.9 + aSeed * 9.42) * (1.0 - ease) * 0.55,
            sin(uTime * 1.3 + aSeed * 6.28) * (1.0 - ease) * 0.75
          );

          vec3 pos = mix(aScatter + swirl, aTarget, ease);

          // Idle subtle holographic breath after assembly
          float breath = sin(uTime * 1.4 + aTarget.y * 2.4 + aTarget.x * 1.8) * 0.009 * ease;
          pos.z += breath;

          // Cursor Repel / Attract field in world coordinates
          vec2 mouseWorld = uMouse * 1.55;
          vec2 delta = pos.xy - mouseWorld;
          float dist = length(delta);
          float radius = 0.72;
          float falloff = smoothstep(radius, 0.0, dist) * uHover * ease;
          vec2 dir = dist > 0.001 ? normalize(delta) : vec2(0.0, 1.0);

          float disp = falloff * (0.34 - uStudioMode * 0.14);
          pos.xy += dir * disp * uForceSign;
          pos.z += falloff * 0.42 * uForceSign;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_Position = projectionMatrix * mvPosition;

          float basePx = mix(4.2, 4.9, 1.0 - uStudioMode * 0.32) * aSize * uDpr;
          gl_PointSize = basePx * (4.8 / max(1.2, -mvPosition.z)) * (0.72 + 0.28 * ease + falloff * 0.45);

          vColor = aColor;
          float studioRestAlpha = mix(0.06, 0.96, falloff);
          float baseAlpha = mix(0.96, studioRestAlpha, uStudioMode);
          vAlpha = smoothstep(0.04, 0.4, localT) * baseAlpha;
          vAccent = falloff + (1.0 - ease) * 0.75;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vAccent;

        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;

          float softEdge = smoothstep(0.5, 0.12, d);
          vec3 cyberGlow = vec3(0.22, 0.86, 0.72);
          vec3 col = mix(vColor, mix(vColor, cyberGlow, 0.45), clamp(vAccent * 0.5, 0.0, 0.65));

          gl_FragColor = vec4(col, softEdge * vAlpha);
        }
      `,
    });

    particleMesh = new THREE.Points(geometry, material);
    scene.add(particleMesh);
    assembleStart = performance.now();
  }

  const startBuild = () => {
    if (particleMesh) return;
    buildPointCloud(img);
    wrap.classList.add('is-ready');
  };

  if (img.complete && img.naturalWidth > 0) {
    startBuild();
  } else {
    img.addEventListener('load', startBuild);
    img.addEventListener('error', () => wrap.classList.add('is-fallback'));
  }

  wrap.addEventListener('pointermove', (e) => {
    const rect = wrap.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    pointer.hoverTarget = 1;
    if (coordsEl) {
      coordsEl.textContent = `X:${pointer.x.toFixed(2)} Y:${pointer.y.toFixed(2)}`;
    }
    if (!prefersReducedMotion) {
      wrap.style.transform = `perspective(960px) rotateX(${(pointer.y * 5.2).toFixed(2)}deg) rotateY(${(pointer.x * 5.2).toFixed(2)}deg)`;
    }
  });

  wrap.addEventListener('pointerleave', () => {
    pointer.hoverTarget = 0;
    wrap.style.transform = '';
  });

  let rafId = null;
  let isInView = true;

  function resize() {
    const w = wrap.clientWidth || 440;
    const h = wrap.clientHeight || 440;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    if (material?.uniforms?.uDpr) material.uniforms.uDpr.value = dpr;
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (particleMesh && !isInView) {
      renderer.render(scene, camera);
    }
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const startClock = performance.now();

  function renderFrame(now) {
    pointer.smoothX += (pointer.x - pointer.smoothX) * 0.11;
    pointer.smoothY += (pointer.y - pointer.smoothY) * 0.11;
    pointer.hoverSmooth += (pointer.hoverTarget - pointer.hoverSmooth) * 0.1;

    if (!document.body.classList.contains('is-preloading') && material) {
      const elapsed = (now - assembleStart) / 1650;
      assembleProgress = prefersReducedMotion ? 1 : Math.min(1, Math.max(assembleProgress, elapsed));
      material.uniforms.uAssemble.value = assembleProgress;
      material.uniforms.uTime.value = (now - startClock) * 0.001;
      material.uniforms.uMouse.value.set(pointer.smoothX, pointer.smoothY);
      material.uniforms.uHover.value = pointer.hoverSmooth;
      material.uniforms.uForceSign.value = interactionMode === 'attract' ? -1 : 1;
      material.uniforms.uStudioMode.value += ((interactionMode === 'studio' ? 1 : 0) - material.uniforms.uStudioMode.value) * 0.08;

      if (assembleProgress > 0.72) {
        wrap.classList.add('is-assembled');
      }
    }

    if (particleMesh) {
      particleMesh.rotation.y = pointer.smoothX * 0.08;
      particleMesh.rotation.x = -pointer.smoothY * 0.06;
    }

    renderer.render(scene, camera);
  }

  let lastFrameAt = 0;

  function animate(now) {
    if (!isInView || document.hidden) {
      rafId = null;
      canvas.dataset.renderState = 'paused';
      return;
    }
    canvas.dataset.renderState = 'active';
    const isResting = assembleProgress >= 1 && pointer.hoverTarget === 0 && pointer.hoverSmooth < 0.01;
    const minGap = isResting ? 64 : 16;
    if (lastFrameAt === 0 || now - lastFrameAt >= minGap) {
      lastFrameAt = now;
      renderFrame(now);
    }
    rafId = requestAnimationFrame(animate);
  }

  function startLoop() {
    if (rafId !== null || !isInView || document.hidden) return;
    lastFrameAt = 0;
    canvas.dataset.renderState = 'active';
    rafId = requestAnimationFrame(animate);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    canvas.dataset.renderState = 'paused';
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        isInView = Boolean(entries[0]?.isIntersecting);
        if (isInView && !document.hidden) startLoop();
        else stopLoop();
      },
      { rootMargin: '120px 0px', threshold: 0.01 }
    );
    io.observe(wrap);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && isInView) startLoop();
    else stopLoop();
  });

  startLoop();

  return {
    setMode(mode) {
      interactionMode = mode;
      wrap.classList.toggle('is-studio', mode === 'studio');
    },
    replayMorph() {
      assembleProgress = 0;
      assembleStart = performance.now();
      wrap.classList.remove('is-assembled');
      startLoop();
    },
  };
}
