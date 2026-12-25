import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { STACK_LAYERS } from '../../data/portfolio';
import { PinnedSequence } from '../../engine/PinnedSequence';
import styles from './BeyondSurfaceScene.module.css';

// Custom GLSL shader for subtle vertical architectural data veil connecting layers when separated
const BEAM_VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const BEAM_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uSpread;
  varying vec2 vUv;

  void main() {
    float center = 1.0 - smoothstep(0.0, 0.45, abs(vUv.x - 0.5));
    float pulse = pow(max(0.0, sin((vUv.y * 10.0 - uTime * 2.1))), 8.0);
    float edgeFade = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
    float alpha = center * (0.14 + pulse * 0.46) * edgeFade * uSpread;

    vec3 col = mix(vec3(0.722, 0.651, 0.545), vec3(0.945, 0.941, 0.922), pulse * 0.6);
    gl_FragColor = vec4(col, alpha);
  }
`;

function SculptureSvgFallback() {
  return (
    <svg
      viewBox="0 0 560 360"
      className={styles.svgFallback}
      fill="none"
      role="img"
      aria-label="Architectural stacked layers: Experience, Interface, Frontend, API, Backend, and Database"
    >
      {STACK_LAYERS.map((layer, idx) => {
        const y = 48 + idx * 50;
        const isLight = idx === 0;
        const isBrass = idx === 3;
        const isRight = idx % 2 === 0;
        const anchorX = isRight ? 386 : 174;
        const lineEndX = isRight ? 426 : 134;
        const textX = isRight ? 434 : 126;
        return (
          <g key={layer.id}>
            <polygon
              points={`280,${y - 16} 386,${y} 280,${y + 16} 174,${y}`}
              fill={isLight ? '#F1F0EB' : isBrass ? '#B8A68B' : '#191917'}
              stroke={isBrass ? '#B8A68B' : '#F1F0EB'}
              strokeOpacity={isLight ? 0.8 : 0.38}
              strokeWidth="1"
            />
            <line
              x1={anchorX}
              y1={y}
              x2={lineEndX}
              y2={y}
              stroke="#B8A68B"
              strokeOpacity="0.72"
              strokeWidth="1"
            />
            <circle cx={anchorX} cy={y} r="2.5" fill="#B8A68B" />
            <text
              x={textX}
              y={y - 3}
              textAnchor={isRight ? 'start' : 'end'}
              fill="#B8A68B"
              fontFamily="IBM Plex Mono, monospace"
              fontSize="9"
              letterSpacing="0.08em"
            >
              {layer.index}
            </text>
            <text
              x={textX}
              y={y + 10}
              textAnchor={isRight ? 'start' : 'end'}
              fill="#F1F0EB"
              fontFamily="var(--font-sans)"
              fontSize="11.5"
              fontWeight="500"
            >
              {layer.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function BeyondSurfaceScene() {
  const stageRef = useRef<HTMLDivElement>(null);
  const mountRef = useRef<HTMLDivElement>(null);
  const spreadRef = useRef(0); // 0 = assembled, 1 = fully separated
  const lineRefs = useRef<(SVGPolylineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [useFallback, setUseFallback] = useState(false);
  const [webglReady, setWebglReady] = useState(false);
  const [shouldLoad3D, setShouldLoad3D] = useState(false);

  // Lazy-load Three.js only when user nears Scene 08 (avoids bloating initial bundle & GPU work)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setUseFallback(true);
      return;
    }

    const stage = stageRef.current;
    if (!stage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShouldLoad3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '1400px' }
    );
    observer.observe(stage);

    return () => observer.disconnect();
  }, []);

  // GSAP master timeline controls separation -> hold -> reassembly + label opacity
  const buildSequence = useCallback(
    (tl: gsap.core.Timeline, duration: number, sceneEl: HTMLElement) => {
      const labelRows = Array.from(sceneEl.querySelectorAll<HTMLElement>('[data-layer-row]'));
      const phaseObj = { spread: 0 };

      const syncSpread = () => {
        spreadRef.current = phaseObj.spread;
      };

      tl.fromTo(
        phaseObj,
        { spread: 0 },
        {
          spread: 1,
          duration: duration * 0.36,
          ease: 'power2.inOut',
          immediateRender: false,
          onUpdate: syncSpread,
        },
        duration * 0.08
      )
        .to(
          phaseObj,
          { spread: 1, duration: duration * 0.2, onUpdate: syncSpread },
          duration * 0.44
        )
        .to(
          phaseObj,
          {
            spread: 0,
            duration: duration * 0.3,
            ease: 'power2.inOut',
            onUpdate: syncSpread,
          },
          duration * 0.64
        );

      labelRows.forEach((row, idx) => {
        tl.fromTo(
          row,
          { opacity: 0.42, x: -6 },
          { opacity: 1, x: 0, duration: duration * 0.16, ease: 'power2.out', immediateRender: false },
          duration * (0.14 + idx * 0.032)
        );
        tl.to(
          row,
          { opacity: 0.58, duration: duration * 0.22, ease: 'power2.inOut' },
          duration * 0.72
        );
      });
    },
    []
  );

  // Dynamically import Three.js + RoomEnvironment and manage full disposal + visibility pause
  useEffect(() => {
    if (!shouldLoad3D || useFallback) return;
    const container = mountRef.current;
    const stage = stageRef.current;
    if (!container || !stage) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;

    Promise.all([
      import('three'),
      import('three/addons/environments/RoomEnvironment.js'),
    ])
      .then(([THREE, { RoomEnvironment }]) => {
        if (disposed || !mountRef.current) return;

        let isSoftwareGl = false;
        try {
          const probe = document.createElement('canvas');
          const gl = probe.getContext('webgl2') || probe.getContext('webgl');
          if (!gl) {
            setUseFallback(true);
            return;
          }
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          setUseFallback(true);
          return;
        }

        const width = container.clientWidth || 640;
        const height = container.clientHeight || 480;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: !isSoftwareGl,
            alpha: true,
            powerPreference: 'high-performance',
          });
        } catch {
          setUseFallback(true);
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = !isSoftwareGl;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
        scene.environment = envTarget.texture;
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 60);
        const applyCameraFraming = (w: number, h: number) => {
          const aspect = w / h;
          const isCompactStage = w < 560;
          if (isCompactStage) {
            // Pull back and shift rendered sculpture into the left ~56% of the stage
            // so all 6 callout names sit cleanly on a dedicated right-hand column.
            const distWidth = 13.2 / Math.max(aspect, 0.55);
            const distHeight = 11.4;
            const targetDist = Math.max(distWidth, distHeight);
            const pull = Math.min(2.15, Math.max(1.3, targetDist / 9.39));
            camera.aspect = aspect;
            camera.position.set(5.35 * pull, 3.35 * pull, 6.95 * pull);
            camera.lookAt(0, 0, 0);
            camera.setViewOffset(w, h, w * 0.19, 0, w, h);
            camera.updateProjectionMatrix();
          } else {
            const pull = aspect < 1 ? Math.min(1.52, 1.05 / Math.max(aspect, 0.65)) : 1;
            camera.aspect = aspect;
            camera.position.set(5.35 * pull, 3.35 * pull, 6.95 * pull);
            camera.lookAt(0, 0, 0);
            camera.clearViewOffset();
            camera.updateProjectionMatrix();
          }
        };
        applyCameraFraming(width, height);

        scene.add(new THREE.HemisphereLight('#d6d9e0', '#181715', 0.72));
        const keyLight = new THREE.DirectionalLight('#f4e8d3', 2.45);
        keyLight.position.set(4.8, 6.5, 4.2);
        keyLight.castShadow = !isSoftwareGl;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
        scene.add(keyLight);

        const rimLight = new THREE.DirectionalLight('#b8a68b', 1.35);
        rimLight.position.set(-5.0, 1.5, -3.5);
        scene.add(rimLight);

        const createSlabShape = (w: number, d: number, chamfer: number) => {
          const s = new THREE.Shape();
          s.moveTo(-w / 2 + chamfer, -d / 2);
          s.lineTo(w / 2 - chamfer, -d / 2);
          s.lineTo(w / 2, -d / 2 + chamfer);
          s.lineTo(w / 2, d / 2 - chamfer);
          s.lineTo(w / 2 - chamfer, d / 2);
          s.lineTo(-w / 2 + chamfer, d / 2);
          s.lineTo(-w / 2, d / 2 - chamfer);
          s.lineTo(-w / 2, -d / 2 + chamfer);
          s.closePath();
          return s;
        };

        const stackGroup = new THREE.Group();
        const slabShape = createSlabShape(2.55, 2.55, 0.24);
        const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
          depth: 0.12,
          bevelEnabled: true,
          bevelThickness: 0.018,
          bevelSize: 0.018,
          bevelSegments: 2,
        });
        slabGeo.rotateX(Math.PI / 2);
        slabGeo.center();

        const innerTrimGeo = new THREE.EdgesGeometry(slabGeo, 28);
        const ringGeo = new THREE.TorusGeometry(0.62, 0.015, 12, 48);
        ringGeo.rotateX(Math.PI / 2);

        const layerMaterials = [
          new THREE.MeshStandardMaterial({ color: '#ece9e1', roughness: 0.78, metalness: 0.04 }),
          new THREE.MeshStandardMaterial({ color: '#8f8e88', roughness: 0.36, metalness: 0.72 }),
          new THREE.MeshStandardMaterial({ color: '#33322f', roughness: 0.52, metalness: 0.36 }),
          new THREE.MeshPhysicalMaterial({
            color: '#b8a68b',
            roughness: 0.26,
            metalness: 0.9,
            clearcoat: 0.28,
          }),
          new THREE.MeshStandardMaterial({ color: '#1b1b1a', roughness: 0.65, metalness: 0.28 }),
          new THREE.MeshStandardMaterial({ color: '#121211', roughness: 0.85, metalness: 0.14 }),
        ];

        const edgeMatLight = new THREE.LineBasicMaterial({ color: '#b8a68b', transparent: true, opacity: 0.48 });
        const edgeMatMuted = new THREE.LineBasicMaterial({ color: '#f1f0eb', transparent: true, opacity: 0.2 });

        const layerMeshes: InstanceType<typeof THREE.Group>[] = [];
        for (let i = 0; i < 6; i++) {
          const layerWrap = new THREE.Group();
          const mesh = new THREE.Mesh(slabGeo, layerMaterials[i]);
          mesh.castShadow = !isSoftwareGl;
          mesh.receiveShadow = !isSoftwareGl;
          layerWrap.add(mesh);

          const trim = new THREE.LineSegments(innerTrimGeo, i === 3 || i === 0 ? edgeMatLight : edgeMatMuted);
          layerWrap.add(trim);

          if (i === 0 || i === 5) {
            const ring = new THREE.Mesh(ringGeo, layerMaterials[3]);
            ring.position.y = i === 0 ? 0.08 : 0.075;
            layerWrap.add(ring);
          }

          stackGroup.add(layerWrap);
          layerMeshes.push(layerWrap);
        }

        const beamUniforms = {
          uTime: { value: 0 },
          uSpread: { value: 0 },
        };
        const beamGeo = new THREE.PlaneGeometry(0.14, 3.6);
        const beamMat = new THREE.ShaderMaterial({
          uniforms: beamUniforms,
          vertexShader: BEAM_VERTEX_SHADER,
          fragmentShader: BEAM_FRAGMENT_SHADER,
          transparent: true,
          depthWrite: false,
          side: THREE.DoubleSide,
        });

        const beamOffsets: [number, number][] = [
          [-0.78, -0.78],
          [0.78, -0.78],
          [-0.78, 0.78],
          [0.78, 0.78],
        ];
        beamOffsets.forEach(([bx, bz]) => {
          const beam = new THREE.Mesh(beamGeo, beamMat);
          beam.position.set(bx, 0, bz);
          beam.rotation.y = Math.PI / 4;
          stackGroup.add(beam);
        });

        const beadGeo = new THREE.SphereGeometry(0.042, 16, 16);
        const beads: InstanceType<typeof THREE.Mesh>[] = [];
        beamOffsets.forEach(([bx, bz]) => {
          const bead = new THREE.Mesh(beadGeo, layerMaterials[3]);
          bead.position.set(bx, 0, bz);
          stackGroup.add(bead);
          beads.push(bead);
        });

        scene.add(stackGroup);

        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let targetYaw = 0;
        let smoothYaw = 0;

        const onDown = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const onMove = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          // Let vertical touch swipes scroll the page uninterrupted
          if (e.pointerType === 'touch' && Math.abs(dy) >= Math.abs(dx)) return;
          targetYaw += dx * 0.008;
        };
        const onUp = () => {
          dragging = false;
        };

        container.addEventListener('pointerdown', onDown);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);

        const onResize = () => {
          const w = container.clientWidth || 1;
          const h = container.clientHeight || 1;
          applyCameraFraming(w, h);
          renderer.setSize(w, h);
        };
        window.addEventListener('resize', onResize);

        const resizeObserver = new ResizeObserver(() => {
          onResize();
        });
        resizeObserver.observe(container);

        // Pre-allocate perimeter points & scratch vector for zero-GC 3D->2D callout projection
        const slabHalf = 1.275 + 0.018;
        const slabChamfer = 0.24;
        const slabPerimeter: [number, number][] = [
          [-slabHalf + slabChamfer, -slabHalf],
          [slabHalf - slabChamfer, -slabHalf],
          [slabHalf, -slabHalf + slabChamfer],
          [slabHalf, slabHalf - slabChamfer],
          [slabHalf - slabChamfer, slabHalf],
          [-slabHalf + slabChamfer, slabHalf],
          [-slabHalf, slabHalf - slabChamfer],
          [-slabHalf, -slabHalf + slabChamfer],
        ];
        const scratchVec = new THREE.Vector3();

        const updateCallouts = (spread: number) => {
          const w = container.clientWidth || 1;
          const h = container.clientHeight || 1;
          const isCompact = w < 560;
          const padX = isCompact ? 10 : 22;
          const labelW = isCompact ? Math.min(108, Math.max(88, Math.round(w * 0.3))) : 114;
          const lineGap = isCompact ? 8 : 12;
          const minSpacing = isCompact ? Math.max(36, Math.min(46, Math.floor((h - 90) / 6))) : 44;

          const leftAnchors: { idx: number; ax: number; ay: number; ly: number }[] = [];
          const rightAnchors: { idx: number; ax: number; ay: number; ly: number }[] = [];

          stackGroup.updateMatrixWorld(true);

          for (let i = 0; i < layerMeshes.length; i++) {
            const isRight = isCompact ? true : i % 2 === 0;
            const matWorld = layerMeshes[i].matrixWorld;
            let bestX = isRight ? -Infinity : Infinity;
            let bestY = h * 0.5;

            for (let p = 0; p < slabPerimeter.length; p++) {
              const [px, pz] = slabPerimeter[p];
              scratchVec.set(px, 0, pz).applyMatrix4(matWorld).project(camera);
              const sx = (scratchVec.x * 0.5 + 0.5) * w;
              const sy = (-scratchVec.y * 0.5 + 0.5) * h;

              if ((isRight && sx > bestX) || (!isRight && sx < bestX)) {
                bestX = sx;
                bestY = sy;
              }
            }

            const entry = { idx: i, ax: bestX, ay: bestY, ly: bestY };
            if (isRight) rightAnchors.push(entry);
            else leftAnchors.push(entry);
          }

          // Gentle vertical relaxation so callout labels never overlap on compact viewports
          const relax = (list: { idx: number; ax: number; ay: number; ly: number }[]) => {
            if (isCompact) {
              // Keep exact top-to-bottom stack order (01 Experience -> 06 Database) so leader lines never cross
              list.sort((a, b) => a.idx - b.idx);
            } else {
              list.sort((a, b) => a.ly - b.ly);
            }
            const minY = isCompact ? 28 : 34;
            const maxY = isCompact ? h - 46 : h - 54;
            for (let i = 1; i < list.length; i++) {
              if (list[i].ly - list[i - 1].ly < minSpacing) {
                list[i].ly = list[i - 1].ly + minSpacing;
              }
            }
            if (list.length > 0 && list[list.length - 1].ly > maxY) {
              list[list.length - 1].ly = maxY;
              for (let i = list.length - 2; i >= 0; i--) {
                if (list[i + 1].ly - list[i].ly < minSpacing) {
                  list[i].ly = list[i + 1].ly - minSpacing;
                }
              }
            }
            for (let i = 0; i < list.length; i++) {
              list[i].ly = Math.max(minY, Math.min(maxY, list[i].ly));
            }
          };

          relax(leftAnchors);
          relax(rightAnchors);

          const applyEntry = (
            entry: { idx: number; ax: number; ay: number; ly: number },
            isRight: boolean
          ) => {
            const { idx, ax, ay, ly } = entry;
            const lineEl = lineRefs.current[idx];
            const dotEl = dotRefs.current[idx];
            const labelEl = labelRefs.current[idx];

            // Stagger callout entrance smoothly as the layers open apart
            const revealStart = isCompact ? 0.04 + idx * 0.028 : 0.1 + idx * 0.045;
            const alpha = THREE.MathUtils.clamp((spread - revealStart) / (isCompact ? 0.22 : 0.28), 0, 1);

            const lineEndX = isRight ? w - padX - labelW - lineGap : padX + labelW + lineGap;
            const safeAx = isRight ? Math.min(ax, lineEndX - 10) : Math.max(ax, lineEndX + 10);
            const elbowX = isRight
              ? Math.max(safeAx, Math.min(lineEndX, safeAx + (lineEndX - safeAx) * 0.46))
              : Math.min(safeAx, Math.max(lineEndX, safeAx - (safeAx - lineEndX) * 0.42));

            if (lineEl) {
              lineEl.setAttribute(
                'points',
                `${safeAx.toFixed(1)},${ay.toFixed(1)} ${elbowX.toFixed(1)},${ly.toFixed(1)} ${lineEndX.toFixed(1)},${ly.toFixed(1)}`
              );
              lineEl.style.opacity = alpha.toFixed(3);
            }
            if (dotEl) {
              dotEl.setAttribute('cx', safeAx.toFixed(1));
              dotEl.setAttribute('cy', ay.toFixed(1));
              dotEl.style.opacity = alpha.toFixed(3);
            }
            if (labelEl) {
              const labelX = isRight ? w - padX - labelW : padX;
              const slideX = (1 - alpha) * (isRight ? -8 : 8);
              labelEl.style.width = `${labelW}px`;
              labelEl.style.textAlign = isCompact ? 'left' : '';
              labelEl.style.alignItems = isCompact ? 'flex-start' : '';
              labelEl.style.transform = `translate3d(${(labelX + slideX).toFixed(1)}px, ${ly.toFixed(1)}px, 0) translateY(-50%)`;
              labelEl.style.opacity = alpha.toFixed(3);
            }
          };

          leftAnchors.forEach((e) => applyEntry(e, false));
          rightAnchors.forEach((e) => applyEntry(e, true));
        };

        let frameId = 0;
        let smoothSpread = spreadRef.current;
        const startTime = performance.now();
        let lastTime = startTime;

        const tick = (now: number) => {
          if (disposed) return;

          const delta = Math.min((now - lastTime) / 1000, 0.05);
          lastTime = now;

          // Live bounding-box check stays 100% accurate inside sticky + Lenis mobile containers
          const rect = stage.getBoundingClientRect();
          const isVisible =
            !document.hidden &&
            rect.bottom > -200 &&
            rect.top < (window.innerHeight || 900) + 200;

          if (isVisible) {
            const elapsed = (now - startTime) / 1000;
            smoothSpread = THREE.MathUtils.damp(smoothSpread, spreadRef.current, 10.5, delta);
            smoothYaw = THREE.MathUtils.damp(smoothYaw, targetYaw, 6.2, delta);

            const gap = THREE.MathUtils.lerp(0.18, 0.72, smoothSpread);
            layerMeshes.forEach((layer, idx) => {
              const centeredIdx = 2.5 - idx;
              layer.position.y = centeredIdx * gap;
              layer.rotation.y = smoothSpread * (idx % 2 === 0 ? 0.06 : -0.06);
            });

            beamUniforms.uTime.value = elapsed;
            beamUniforms.uSpread.value = smoothSpread;

            beads.forEach((bead, idx) => {
              bead.position.y = Math.sin(elapsed * 1.4 + idx * 1.57) * (gap * 2.2);
              bead.visible = smoothSpread > 0.08;
              bead.scale.setScalar(smoothSpread);
            });

            stackGroup.rotation.y = elapsed * 0.14 + smoothYaw + smoothSpread * 0.45;
            renderer.render(scene, camera);
            updateCallouts(smoothSpread);
          }

          if (isSoftwareGl) {
            frameId = window.setTimeout(() => tick(performance.now()), 36);
          } else {
            frameId = requestAnimationFrame(tick);
          }
        };

        // Initial synchronous frame synced to current scroll progress before marking ready
        renderer.render(scene, camera);
        updateCallouts(smoothSpread);
        setWebglReady(true);
        tick(performance.now());

        cleanup = () => {
          resizeObserver.disconnect();
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          container.removeEventListener('pointerdown', onDown);
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          window.removeEventListener('resize', onResize);

          slabGeo.dispose();
          innerTrimGeo.dispose();
          ringGeo.dispose();
          beamGeo.dispose();
          beamMat.dispose();
          beadGeo.dispose();
          edgeMatLight.dispose();
          edgeMatMuted.dispose();
          layerMaterials.forEach((m) => m.dispose());
          envTarget.dispose();
          renderer.dispose();
          if (renderer.domElement.parentElement === container) {
            container.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        if (!disposed) setUseFallback(true);
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [shouldLoad3D, useFallback]);

  return (
    <PinnedSequence sceneId="surface" distanceFactor={2.5} buildTimeline={buildSequence}>
      <div className={styles.room}>
        <div className={styles.leftCol}>
          <div className={styles.kickerRow}>
            <span className={styles.kickerRule} aria-hidden="true" />
            <span className="type-mono-index">08 · Beyond the Surface</span>
          </div>

          <div className={styles.headerGroup}>
            <h2 className={styles.heading}>
              Six layers, <span className={styles.headingEm}>one object.</span>
            </h2>
            <p className={`type-body ${styles.lead}`}>
              A digital product reads as a single calm surface — yet underneath it rests an
              ordered stack of interface, frontend logic, contracts, services, and data.
            </p>
          </div>

          <div className={styles.layerIndexList} aria-label="Product architecture layers">
            {STACK_LAYERS.map((layer) => (
              <div key={layer.id} data-layer-row data-pin-animate className={styles.layerRow}>
                <span className="type-mono-index" style={{ color: 'var(--color-accent)' }}>
                  {layer.index}
                </span>
                <span className={styles.layerName}>{layer.name}</span>
                <span className={styles.layerRole}>{layer.role}</span>
              </div>
            ))}
          </div>
        </div>

        <div ref={stageRef} className={styles.sculptureStage}>
          {(!webglReady || useFallback) && <SculptureSvgFallback />}
          {!useFallback && (
            <>
              <div
                ref={mountRef}
                className={styles.canvasMount}
                style={{ opacity: webglReady ? 1 : 0, transition: 'opacity 420ms ease' }}
                aria-label="Interactive 3D architectural sculpture representing six product layers"
              />
              {/* Live 3D-projected architectural callout leaders & layer names */}
              <div
                className={styles.calloutLayer}
                style={{ opacity: webglReady ? 1 : 0, transition: 'opacity 420ms ease' }}
                aria-hidden="true"
              >
                <svg className={styles.calloutSvg} fill="none">
                  {STACK_LAYERS.map((layer, idx) => (
                    <g key={layer.id}>
                      <polyline
                        ref={(el) => {
                          lineRefs.current[idx] = el;
                        }}
                        stroke="#B8A68B"
                        strokeOpacity="0.72"
                        strokeWidth="1"
                        style={{ opacity: 0 }}
                      />
                      <circle
                        ref={(el) => {
                          dotRefs.current[idx] = el;
                        }}
                        r="2.6"
                        fill="#B8A68B"
                        style={{ opacity: 0 }}
                      />
                    </g>
                  ))}
                </svg>

                {STACK_LAYERS.map((layer, idx) => {
                  const isRight = idx % 2 === 0;
                  return (
                    <div
                      key={layer.id}
                      ref={(el) => {
                        labelRefs.current[idx] = el;
                      }}
                      className={`${styles.calloutItem} ${
                        isRight ? styles.calloutItemRight : styles.calloutItemLeft
                      }`}
                    >
                      <span className={styles.calloutIndex}>{layer.index}</span>
                      <span className={styles.calloutName}>{layer.name}</span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
          <div className={styles.stageCaption}>
            <span className="type-mono-index">
              {useFallback || !webglReady
                ? 'Static architectural diagram'
                : 'Drag horizontally to orbit · Scroll to separate'}
            </span>
            <span className="type-mono-index">Three.js · GLSL</span>
          </div>
        </div>
      </div>
    </PinnedSequence>
  );
}
