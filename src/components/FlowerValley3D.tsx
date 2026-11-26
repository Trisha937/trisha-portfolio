import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';

interface FlowerValley3DProps {
  hoverDisperse: boolean;
  onLoaded: () => void;
  onIntroDone: () => void;
}

const FLOWER_VERT = `
  attribute float aSize;
  attribute float aType;
  attribute float aSeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uTravel;
  uniform float uDisperse;
  uniform vec2 uMouseNDC;
  uniform float uAspect;

  varying vec3 vColor;
  varying float vType;
  varying float vAlpha;
  varying float vGlow;
  varying float vSeed;

  void main() {
    vColor = aColor;
    vType = aType;
    vSeed = aSeed;

    // Loop z seamlessly in a 140-unit valley tunnel
    vec3 pos = position;
    float span = 140.0;
    pos.z = mod(pos.z + uTravel, span) - span + 8.0;

    // Gentle breeze sway
    pos.x += sin(uTime * 0.9 + aSeed * 12.0 + pos.z * 0.15) * 0.22;
    pos.y += cos(uTime * 0.7 + aSeed * 9.0) * 0.12;

    // Hover dispersion outward into floating glowing particles
    vec3 dirOut = normalize(vec3(pos.x, pos.y + 1.5, 0.2));
    pos += dirOut * uDisperse * (4.5 + aSeed * 8.0);
    pos.y += uDisperse * (sin(aSeed * 20.0 + uTime) * 2.2 + 1.8);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vec4 clipPos = projectionMatrix * mvPos;
    vec2 ndc = clipPos.xy / max(clipPos.w, 0.0001);

    // Screen-space mouse push & proximity glow
    vec2 diff = ndc - uMouseNDC;
    diff.x *= uAspect;
    float mDist = length(diff);
    float push = exp(-mDist * mDist * 14.0);
    vec2 pushDir = mDist > 0.001 ? normalize(diff) : vec2(0.0);

    clipPos.xy += pushDir * push * 0.14 * clipPos.w;
    vGlow = push;

    // Flowers bloom from small to full size as they approach camera
    float dist = -mvPos.z;
    float approach = smoothstep(125.0, 12.0, dist);
    float nearFade = smoothstep(1.2, 5.5, dist);
    vAlpha = approach * nearFade * (1.0 - uDisperse * 0.25);

    float bloomScale = mix(0.25, 1.0, approach) * (1.0 + push * 0.55);
    gl_PointSize = clamp((aSize * bloomScale * 260.0) / max(dist, 1.0), 1.5, 68.0);
    gl_Position = clipPos;
  }
`;

const FLOWER_FRAG = `
  varying vec3 vColor;
  varying float vType;
  varying float vAlpha;
  varying float vGlow;
  varying float vSeed;

  void main() {
    if (vAlpha <= 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float r = length(uv) * 2.0;
    if (r > 1.0) discard;

    float angle = atan(uv.y, uv.x) + vSeed * 6.283;
    float shape = 0.0;
    vec3 col = vColor;

    if (vType < 0.62) {
      // 5-petal glowing night flower
      float petals = 0.55 + 0.45 * cos(angle * 5.0);
      float petalMask = smoothstep(petals * 0.95, petals * 0.25, r);
      float core = exp(-r * r * 14.0);
      shape = max(petalMask * 0.85, core);
      col = mix(vColor, vec3(0.98, 0.95, 0.86), core * 0.85);
    } else if (vType < 0.9) {
      // Soft botanical leaf
      float leaf = 0.48 + 0.38 * cos(angle * 2.0);
      shape = smoothstep(leaf, leaf * 0.2, r) * 0.68;
    } else {
      // Floating glowing dust / pollen mote
      shape = exp(-r * r * 6.0) * 0.9;
    }

    // Brighten near cursor
    col += vec3(0.96, 0.93, 0.85) * vGlow * 0.65;
    gl_FragColor = vec4(col, shape * vAlpha);
  }
`;

/**
 * Interactive 3D Night Flower Valley built with Three.js + UnrealBloomPass.
 */
export function FlowerValley3D({
  hoverDisperse,
  onLoaded,
  onIntroDone,
}: FlowerValley3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hoverRef = useRef(hoverDisperse);

  useEffect(() => {
    hoverRef.current = hoverDisperse;
  }, [hoverDisperse]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      onLoaded();
      onIntroDone();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x010305);
    scene.fog = new THREE.FogExp2(0x010408, 0.016);

    const camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      200,
    );
    camera.position.set(0, 3.2, 6);

    // Post-processing bloom
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.75,
      0.55,
      0.22,
    );
    composer.addPass(bloomPass);

    // Generate 5,500 glowing flowers, leaves, and dust particles over rolling valley terrain
    const count = 5500;
    const positions = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const types = new Float32Array(count);
    const seeds = new Float32Array(count);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#f5efe2'), // cream blossom
      new THREE.Color('#fde68a'), // warm moonlight gold
      new THREE.Color('#6ee7b7'), // bioluminescent mint
      new THREE.Color('#5eead4'), // night teal
      new THREE.Color('#c4b5fd'), // soft twilight violet
    ];
    const leafColor = new THREE.Color('#0f3d33');

    for (let i = 0; i < count; i++) {
      const z = -Math.random() * 140;
      const spreadX = (Math.random() - 0.5) * 62;
      // Valley shape: lower in the center path, rising hills on left and right
      const valleyFloor = Math.pow(Math.abs(spreadX) * 0.08, 1.55) - 2.4;
      const hills = Math.sin(spreadX * 0.18 + z * 0.08) * 1.1 + Math.cos(z * 0.12) * 0.6;

      const t = Math.random();
      types[i] = t;
      seeds[i] = Math.random();

      if (t > 0.9) {
        // Floating dust / pollen above the valley
        positions[i * 3] = spreadX * 0.7;
        positions[i * 3 + 1] = valleyFloor + 1.5 + Math.random() * 8.5;
        positions[i * 3 + 2] = z;
        sizes[i] = 0.45 + Math.random() * 0.65;
        colors[i * 3] = 0.96;
        colors[i * 3 + 1] = 0.94;
        colors[i * 3 + 2] = 0.88;
      } else if (t > 0.62) {
        // Foliage / leaves
        positions[i * 3] = spreadX;
        positions[i * 3 + 1] = valleyFloor + hills + Math.random() * 0.6;
        positions[i * 3 + 2] = z;
        sizes[i] = 0.9 + Math.random() * 1.2;
        colors[i * 3] = leafColor.r * (0.7 + Math.random() * 0.6);
        colors[i * 3 + 1] = leafColor.g * (0.8 + Math.random() * 0.5);
        colors[i * 3 + 2] = leafColor.b * (0.8 + Math.random() * 0.5);
      } else {
        // Glowing flowers
        positions[i * 3] = spreadX;
        positions[i * 3 + 1] = valleyFloor + hills + 0.35 + Math.random() * 0.9;
        positions[i * 3 + 2] = z;
        sizes[i] = 0.85 + Math.random() * 1.45;
        const c = palette[Math.floor(Math.random() * palette.length)];
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aType', new THREE.BufferAttribute(types, 1));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

    const uniforms = {
      uTime: { value: 0 },
      uTravel: { value: 0 },
      uDisperse: { value: 0 },
      uMouseNDC: { value: new THREE.Vector2(99, 99) },
      uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
    };

    const mat = new THREE.ShaderMaterial({
      vertexShader: FLOWER_VERT,
      fragmentShader: FLOWER_FRAG,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // Virtual scroller & mouse state
    let travel = 0;
    let scrollVelocity = 0;
    let disperse = 0;
    let touchY = 0;
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
      uniforms.uMouseNDC.value.set(mouse.targetX, mouse.targetY);
    };

    const onWheel = (e: WheelEvent) => {
      scrollVelocity += e.deltaY * 0.015;
    };

    const onTouchStart = (e: TouchEvent) => {
      touchY = e.touches[0]?.clientY ?? 0;
    };

    const onTouchMove = (e: TouchEvent) => {
      const cy = e.touches[0]?.clientY ?? touchY;
      scrollVelocity += (touchY - cy) * 0.12;
      touchY = cy;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
      uniforms.uAspect.value = w / Math.max(h, 1);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('resize', onResize);

    // Trigger loader fade-out & 1.6s UI reveal
    setTimeout(onLoaded, 450);
    setTimeout(onIntroDone, 750);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // Hover transition eases flight to a stop and disperses flowers
      const targetDisperse = hoverRef.current ? 1 : 0;
      disperse += (targetDisperse - disperse) * 0.055;
      uniforms.uDisperse.value = disperse;

      const idleDrift = 2.6 * (1 - disperse);
      travel += (idleDrift + scrollVelocity) * dt;
      scrollVelocity *= Math.exp(-dt * 4.5);

      uniforms.uTime.value = elapsed;
      uniforms.uTravel.value = travel;

      // Gentle curved camera path + mouse tilt
      camera.position.x = Math.sin(travel * 0.04) * 2.2 + mouse.x * 1.1;
      camera.position.y = 3.1 + Math.cos(travel * 0.03) * 0.45 + mouse.y * 0.55;
      camera.lookAt(Math.sin(travel * 0.04 + 0.3) * 1.5, 1.4, -18);

      composer.render();
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', onResize);
      geo.dispose();
      mat.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onLoaded, onIntroDone]);

  return <div id="valley" ref={containerRef} aria-hidden="true" />;
}
