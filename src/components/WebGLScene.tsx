import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface WebGLSceneProps {
  activePageIndex: number;
}

const QUAD_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Pass 1: Ping-pong fluid smudge trail buffer (decays naturally over ~2.5-3s)
const TRAIL_FRAGMENT = `
  uniform sampler2D uPrevTrail;
  uniform vec2 uTexelSize;
  uniform vec2 uMouse;
  uniform vec2 uPrevMouse;
  uniform vec2 uMouseVel;
  uniform float uAspect;
  uniform float uMoved;
  varying vec2 vUv;

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.00001), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    // 5-tap soft diffusion so the smudge relaxes naturally
    vec4 c  = texture2D(uPrevTrail, vUv);
    vec4 l  = texture2D(uPrevTrail, vUv - vec2(uTexelSize.x * 1.4, 0.0));
    vec4 r  = texture2D(uPrevTrail, vUv + vec2(uTexelSize.x * 1.4, 0.0));
    vec4 d  = texture2D(uPrevTrail, vUv - vec2(0.0, uTexelSize.y * 1.4));
    vec4 u  = texture2D(uPrevTrail, vUv + vec2(0.0, uTexelSize.y * 1.4));
    vec4 diffused = (c * 0.52 + (l + r + d + u) * 0.12);

    vec2 vel = (diffused.rg - 0.5) * 2.0;
    float intensity = diffused.b;

    // Natural ~2.5-3 second fade back to normal
    vel *= 0.968;
    intensity *= 0.974;

    // Stamp compact brush stroke along cursor movement segment
    if (uMoved > 0.01) {
      vec2 p = vec2(vUv.x * uAspect, vUv.y);
      vec2 a = vec2(uPrevMouse.x * uAspect, uPrevMouse.y);
      vec2 b = vec2(uMouse.x * uAspect, uMouse.y);

      float dist = distToSegment(p, a, b);
      float brush = exp(-dist * dist * 1600.0) * uMoved; // tight, narrow trail

      vel = mix(vel, clamp(uMouseVel, -1.0, 1.0), clamp(brush * 0.85, 0.0, 1.0));
      intensity = clamp(intensity + brush * 0.72, 0.0, 1.0);
    }

    gl_FragColor = vec4(clamp(vel * 0.5 + 0.5, 0.0, 1.0), intensity, 1.0);
  }
`;

// Pass 2: Aurora Borealis Night Sky warped by the persistent smudge trail
const AURORA_FRAGMENT = `
  uniform float uTime;
  uniform vec2 uResolution;
  uniform sampler2D uTrailTex;
  uniform float uPageShift;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 5; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / uResolution.xy;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    // Sample the decaying smudge trail
    vec4 trail = texture2D(uTrailTex, uv);
    vec2 smudgeVel = (trail.rg - 0.5) * 2.0;
    float smudgeAmt = trail.b;

    // Smoky curl/mixing distortion inside the smudged trail
    float mistNoise = fbm(p * 6.5 + vec2(uTime * 0.45, -uTime * 0.35));
    vec2 mistOffset = vec2(mistNoise - 0.5, fbm(p * 6.5 + 4.2) - 0.5) * smudgeAmt * 0.24;
    vec2 warpedP = p - smudgeVel * smudgeAmt * 0.22 + mistOffset;

    // Deep cosmic night sky gradient
    vec3 skyBottom = vec3(0.02, 0.04, 0.07);
    vec3 skyTop = vec3(0.015, 0.08, 0.12);
    vec3 col = mix(skyBottom, skyTop, smoothstep(0.0, 1.0, uv.y));

    // Flowing Northern Lights (Aurora Borealis) curtains
    float t = uTime * 0.14 + uPageShift * 0.35;
    float n1 = fbm(vec2(warpedP.x * 1.4 + t * 0.6, warpedP.y * 0.9 - t * 0.3));
    float n2 = fbm(vec2(warpedP.x * 2.1 - t * 0.4, warpedP.y * 1.3 + n1 * 1.2));

    float curtain1 = smoothstep(0.32, 0.78, n1 * 0.7 + n2 * 0.55);
    float bandMask = smoothstep(-0.15, 0.55, uv.y) * smoothstep(1.08, 0.35, uv.y);

    vec3 emerald = vec3(0.06, 0.85, 0.56);
    vec3 teal = vec3(0.10, 0.72, 0.76);
    vec3 deepCyan = vec3(0.05, 0.32, 0.45);

    vec3 auroraColor = mix(deepCyan, emerald, smoothstep(0.35, 0.85, n2));
    auroraColor = mix(auroraColor, teal, smoothstep(0.45, 0.95, n1));

    float rays = 0.75 + 0.25 * sin(warpedP.x * 9.0 + n1 * 6.0 + uTime * 0.6);
    col += auroraColor * curtain1 * bandMask * rays * 0.82;

    // Subtle smoky mist blend along the smudged trail
    vec3 trailTint = mix(teal, emerald, mistNoise);
    col += trailTint * smudgeAmt * 0.22;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SPARKLE_VERTEX = `
  attribute float aLife;
  attribute float aSize;
  varying float vLife;
  void main() {
    vLife = aLife;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * aLife;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SPARKLE_FRAGMENT = `
  varying float vLife;
  void main() {
    if (vLife <= 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 26.0);
    float halo = exp(-d * d * 7.0) * 0.45;
    vec3 color = mix(vec3(0.35, 0.96, 0.78), vec3(1.0, 1.0, 1.0), core);
    gl_FragColor = vec4(color, (core + halo) * vLife * 0.85);
  }
`;

/**
 * Interactive Aurora Borealis Night Sky with a persistent fluid-smudge trail
 * and delicate light sparkles emitted along cursor movement.
 */
export function WebGLScene({ activePageIndex }: WebGLSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pageIndexRef = useRef(activePageIndex);

  useEffect(() => {
    pageIndexRef.current = activePageIndex;
  }, [activePageIndex]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.autoClear = false;
    container.appendChild(renderer.domElement);

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Ping-Pong FBOs for trailing smudge
    const fboSize = 384;
    const rtOptions: THREE.RenderTargetOptions = {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      depthBuffer: false,
      stencilBuffer: false,
    };
    let rtA = new THREE.WebGLRenderTarget(fboSize, fboSize, rtOptions);
    let rtB = new THREE.WebGLRenderTarget(fboSize, fboSize, rtOptions);

    // Clear both FBOs to neutral zero-velocity (0.5, 0.5, 0.0, 1.0)
    const clearColor = new THREE.Color(0.5, 0.5, 0.0);
    renderer.setClearColor(clearColor, 1.0);
    renderer.setRenderTarget(rtA);
    renderer.clear();
    renderer.setRenderTarget(rtB);
    renderer.clear();
    renderer.setRenderTarget(null);
    renderer.setClearColor(0x000000, 1.0);

    const trailUniforms = {
      uPrevTrail: { value: rtA.texture },
      uTexelSize: { value: new THREE.Vector2(1 / fboSize, 1 / fboSize) },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uPrevMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uMouseVel: { value: new THREE.Vector2(0, 0) },
      uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
      uMoved: { value: 0 },
    };

    const trailScene = new THREE.Scene();
    const trailGeo = new THREE.PlaneGeometry(2, 2);
    const trailMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: TRAIL_FRAGMENT,
      uniforms: trailUniforms,
      depthWrite: false,
    });
    trailScene.add(new THREE.Mesh(trailGeo, trailMat));

    // Main Aurora Scene
    const auroraUniforms = {
      uTime: { value: 0 },
      uResolution: { value: new THREE.Vector2(window.innerWidth * dpr, window.innerHeight * dpr) },
      uTrailTex: { value: rtB.texture },
      uPageShift: { value: 0 },
    };

    const auroraScene = new THREE.Scene();
    const auroraGeo = new THREE.PlaneGeometry(2, 2);
    const auroraMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERTEX,
      fragmentShader: AURORA_FRAGMENT,
      uniforms: auroraUniforms,
      depthWrite: false,
    });
    auroraScene.add(new THREE.Mesh(auroraGeo, auroraMat));

    // Crisp Starfield Overlay
    const starScene = new THREE.Scene();
    const starCam = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    starCam.position.z = 10;

    const starCount = 380;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 24;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xd1fae5,
      size: 0.06,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stars = new THREE.Points(starGeo, starMat);
    starScene.add(stars);

    // Light Sparkles emitted on cursor movement
    const maxSparkles = 90;
    const sparklePos = new Float32Array(maxSparkles * 3);
    const sparkleVel = new Float32Array(maxSparkles * 2);
    const sparkleLife = new Float32Array(maxSparkles);
    const sparkleSize = new Float32Array(maxSparkles);
    let sparkleCursor = 0;

    const sparkleGeo = new THREE.BufferGeometry();
    sparkleGeo.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3));
    sparkleGeo.setAttribute('aLife', new THREE.BufferAttribute(sparkleLife, 1));
    sparkleGeo.setAttribute('aSize', new THREE.BufferAttribute(sparkleSize, 1));

    const sparkleMat = new THREE.ShaderMaterial({
      vertexShader: SPARKLE_VERTEX,
      fragmentShader: SPARKLE_FRAGMENT,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparklePoints = new THREE.Points(sparkleGeo, sparkleMat);
    starScene.add(sparklePoints);

    const spawnSparkle = (nx: number, ny: number) => {
      // Convert normalized [0..1] screen coords to starCam world coords at z=0
      const halfH = Math.tan((55 * Math.PI) / 360) * 10;
      const halfW = halfH * (window.innerWidth / Math.max(window.innerHeight, 1));
      const wx = (nx - 0.5) * 2 * halfW + (Math.random() - 0.5) * 0.25;
      const wy = (ny - 0.5) * 2 * halfH + (Math.random() - 0.5) * 0.25;

      const idx = sparkleCursor;
      sparkleCursor = (sparkleCursor + 1) % maxSparkles;

      sparklePos[idx * 3] = wx;
      sparklePos[idx * 3 + 1] = wy;
      sparklePos[idx * 3 + 2] = 0;
      sparkleVel[idx * 2] = (Math.random() - 0.5) * 0.018;
      sparkleVel[idx * 2 + 1] = (Math.random() - 0.3) * 0.022;
      sparkleLife[idx] = 0.85 + Math.random() * 0.15;
      sparkleSize[idx] = (10 + Math.random() * 14) * dpr;
    };

    const mouse = {
      currX: 0.5,
      currY: 0.5,
      prevX: 0.5,
      prevY: 0.5,
      hasMoved: false,
      movedDecay: 0,
    };

    const onMouseMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth;
      const ny = 1.0 - e.clientY / window.innerHeight;
      if (!mouse.hasMoved) {
        mouse.prevX = nx;
        mouse.prevY = ny;
        mouse.hasMoved = true;
      }
      mouse.currX = nx;
      mouse.currY = ny;
      mouse.movedDecay = 1.0;

      // Spawn 2 delicate light sparkles per move event
      spawnSparkle(nx, ny);
      spawnSparkle(nx, ny);
    };

    const onResize = () => {
      const nextDpr = Math.min(window.devicePixelRatio, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      auroraUniforms.uResolution.value.set(window.innerWidth * nextDpr, window.innerHeight * nextDpr);
      trailUniforms.uAspect.value = window.innerWidth / Math.max(window.innerHeight, 1);
      starCam.aspect = window.innerWidth / window.innerHeight;
      starCam.updateProjectionMatrix();
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const animate = () => {
      const t = clock.getElapsedTime();
      auroraUniforms.uTime.value = t;
      auroraUniforms.uPageShift.value += (pageIndexRef.current - auroraUniforms.uPageShift.value) * 0.05;

      const vx = (mouse.currX - mouse.prevX) * 18.0;
      const vy = (mouse.currY - mouse.prevY) * 18.0;

      trailUniforms.uPrevTrail.value = rtA.texture;
      trailUniforms.uMouse.value.set(mouse.currX, mouse.currY);
      trailUniforms.uPrevMouse.value.set(mouse.prevX, mouse.prevY);
      trailUniforms.uMouseVel.value.set(vx, vy);
      trailUniforms.uMoved.value = mouse.movedDecay;

      mouse.prevX = mouse.currX;
      mouse.prevY = mouse.currY;
      mouse.movedDecay *= 0.55;

      // Update light sparkles
      for (let i = 0; i < maxSparkles; i++) {
        if (sparkleLife[i] > 0) {
          sparklePos[i * 3] += sparkleVel[i * 2];
          sparklePos[i * 3 + 1] += sparkleVel[i * 2 + 1];
          sparkleLife[i] = Math.max(0, sparkleLife[i] - 0.022);
        }
      }
      (sparkleGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (sparkleGeo.attributes.aLife as THREE.BufferAttribute).needsUpdate = true;
      (sparkleGeo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;

      // Render Trail Pass -> rtB
      renderer.setRenderTarget(rtB);
      renderer.render(trailScene, orthoCam);

      // Render Aurora Sky + Stars to Screen
      renderer.setRenderTarget(null);
      auroraUniforms.uTrailTex.value = rtB.texture;
      renderer.clear();
      renderer.render(auroraScene, orthoCam);
      renderer.clearDepth();
      stars.rotation.y = Math.sin(t * 0.04) * 0.03;
      renderer.render(starScene, starCam);

      // Swap ping-pong buffers
      const temp = rtA;
      rtA = rtB;
      rtB = temp;

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      rtA.dispose();
      rtB.dispose();
      trailGeo.dispose();
      trailMat.dispose();
      auroraGeo.dispose();
      auroraMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      sparkleGeo.dispose();
      sparkleMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none fixed inset-0 z-0" />;
}
