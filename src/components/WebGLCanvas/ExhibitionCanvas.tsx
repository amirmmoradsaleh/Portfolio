import { useEffect, useRef, useState } from 'react';
import type { MutableRefObject } from 'react';
import styles from './ExhibitionCanvas.module.css';

interface ExhibitionCanvasProps {
  scrollProgressRef: MutableRefObject<number>;
  scrollVelocityRef: MutableRefObject<number>;
}

const VERTEX_SHADER = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uVelocity;
  uniform vec2 uPointer;
  uniform vec2 uResolution;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float val = 0.0;
    float amp = 0.5;
    mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      val += amp * noise(p);
      p = rot * p * 2.03;
      amp *= 0.5;
    }
    return val;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5);

    // Quiet architectural drift following horizontal exhibition progress and pointer
    vec2 drift = vec2(
      uProgress * 1.1 + uTime * 0.018 + uPointer.x * 0.06,
      uTime * 0.01 - uPointer.y * 0.04
    );

    float veil = fbm(p * 1.45 + drift);
    float secondary = fbm(p * 2.5 - drift * 0.5 + veil * 0.4);

    // Obsidian gallery wall (#0C0C0C) with understated warm champagne light wash (#B8A68B)
    vec3 obsidian = vec3(0.047, 0.047, 0.047);
    vec3 charcoal = vec3(0.088, 0.085, 0.080);
    vec3 brass = vec3(0.722, 0.651, 0.545);

    float beamCenter = mix(0.36, -0.34, uProgress) + uPointer.x * 0.12;
    float beam = exp(-pow((p.x - beamCenter + p.y * 0.34) * 1.9, 2.0));
    float energy = smoothstep(0.28, 0.88, veil * 0.65 + secondary * 0.35);

    vec3 col = mix(obsidian, charcoal, energy * 0.64);
    float warmMask = beam * (0.062 + min(abs(uVelocity) * 0.04, 0.045)) * (0.62 + secondary * 0.52);
    col += brass * warmMask;

    // Gentle gallery vignette preserving crisp edges
    float vig = 1.0 - smoothstep(0.42, 1.32, length(p * vec2(0.84, 1.12)));
    col *= mix(0.8, 1.04, vig);

    // Tactile monochrome film grain
    float grain = (hash(uv * uResolution + fract(uTime * 0.1) * 100.0) - 0.5) * 0.022;
    col += vec3(grain);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function ExhibitionCanvas({
  scrollProgressRef,
  scrollVelocityRef,
}: ExhibitionCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;
    let cleanup: (() => void) | null = null;

    // Lazy-import Three.js so initial main-bundle JS stays lean and fast
    import('three')
      .then((THREE) => {
        if (disposed || !mountRef.current) return;

        let isSoftwareGl = false;
        try {
          const probe = document.createElement('canvas');
          const gl = probe.getContext('webgl2') || probe.getContext('webgl');
          if (!gl) {
            setWebglFailed(true);
            return;
          }
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
          const gpu = String(gl.getParameter(param));
          gl.getExtension('WEBGL_lose_context')?.loseContext();
          isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          setWebglFailed(true);
          return;
        }

        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || window.innerHeight;

        let renderer: InstanceType<typeof THREE.WebGLRenderer>;
        try {
          renderer = new THREE.WebGLRenderer({
            antialias: false,
            powerPreference: 'low-power',
            alpha: false,
          });
        } catch {
          setWebglFailed(true);
          return;
        }

        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
        renderer.setSize(width, height);
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

        const uniforms = {
          uTime: { value: 0 },
          uProgress: { value: scrollProgressRef.current },
          uVelocity: { value: 0 },
          uPointer: { value: new THREE.Vector2(0, 0) },
          uResolution: { value: new THREE.Vector2(width, height) },
        };

        const geo = new THREE.PlaneGeometry(2, 2);
        const mat = new THREE.ShaderMaterial({
          uniforms,
          vertexShader: VERTEX_SHADER,
          fragmentShader: FRAGMENT_SHADER,
          depthWrite: false,
          depthTest: false,
        });
        scene.add(new THREE.Mesh(geo, mat));

        let targetPointerX = 0;
        let targetPointerY = 0;
        let smoothPointerX = 0;
        let smoothPointerY = 0;
        let lastRenderTime = performance.now();
        const startTime = lastRenderTime;
        let frameId = 0;

        const renderOnce = (now: number) => {
          const delta = Math.min((now - lastRenderTime) / 1000, 0.05);
          lastRenderTime = now;
          const elapsed = (now - startTime) / 1000;

          smoothPointerX = THREE.MathUtils.damp(smoothPointerX, targetPointerX, 3.0, delta);
          smoothPointerY = THREE.MathUtils.damp(smoothPointerY, targetPointerY, 3.0, delta);

          uniforms.uTime.value = prefersReduced ? 0 : elapsed;
          uniforms.uProgress.value = scrollProgressRef.current;
          uniforms.uVelocity.value = scrollVelocityRef.current;
          uniforms.uPointer.value.set(smoothPointerX, smoothPointerY);

          renderer.render(scene, camera);
        };

        const onPointerMove = (e: PointerEvent) => {
          targetPointerX = (e.clientX / window.innerWidth) * 2 - 1;
          targetPointerY = -(e.clientY / window.innerHeight) * 2 + 1;
          if (prefersReduced) renderOnce(performance.now());
        };
        window.addEventListener('pointermove', onPointerMove, { passive: true });

        const onResize = () => {
          const w = container.clientWidth || window.innerWidth;
          const h = container.clientHeight || window.innerHeight;
          renderer.setSize(w, h);
          uniforms.uResolution.value.set(w, h);
          if (prefersReduced) renderOnce(performance.now());
        };
        window.addEventListener('resize', onResize);

        if (prefersReduced) {
          renderOnce(performance.now());
        } else {
          let lastProg = -1;
          const tick = (now: number) => {
            if (disposed) return;

            // Avoid burning software WebGL CPU when viewport is stationary or hidden
            const progChanged = Math.abs(scrollProgressRef.current - lastProg) > 0.0005;
            if (!document.hidden && (!isSoftwareGl || progChanged || Math.abs(scrollVelocityRef.current) > 0.01)) {
              lastProg = scrollProgressRef.current;
              renderOnce(now);
            }

            if (isSoftwareGl) {
              frameId = window.setTimeout(() => tick(performance.now()), 120);
            } else {
              frameId = requestAnimationFrame(tick);
            }
          };
          renderOnce(performance.now());
          frameId = isSoftwareGl
            ? window.setTimeout(() => tick(performance.now()), 120)
            : requestAnimationFrame(tick);
        }

        cleanup = () => {
          cancelAnimationFrame(frameId);
          clearTimeout(frameId);
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('resize', onResize);
          geo.dispose();
          mat.dispose();
          renderer.dispose();
          if (renderer.domElement.parentElement === container) {
            container.removeChild(renderer.domElement);
          }
        };
      })
      .catch(() => {
        if (!disposed) setWebglFailed(true);
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [scrollProgressRef, scrollVelocityRef]);

  return (
    <div className={styles.wrapper} aria-hidden="true">
      {webglFailed ? <div className={styles.fallback} /> : <div ref={mountRef} className={styles.mount} />}
    </div>
  );
}
