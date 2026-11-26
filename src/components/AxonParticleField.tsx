import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const FULLSCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

// Fluid Simulation Shaders
const SPLAT_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float uAspect;
  uniform vec2 uPoint;
  uniform vec2 uPrevPoint;
  uniform vec3 uColor;
  uniform float uRadius;

  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 pa = p - a;
    vec2 ba = b - a;
    float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
    return length(pa - ba * h);
  }

  void main() {
    vec2 p = vec2(vUv.x * uAspect, vUv.y);
    vec2 a = vec2(uPrevPoint.x * uAspect, uPrevPoint.y);
    vec2 b = vec2(uPoint.x * uAspect, uPoint.y);
    float d = distToSegment(p, a, b);
    float splat = exp(-d * d / max(uRadius, 1e-6));
    vec3 base = texture2D(uTarget, vUv).xyz;
    gl_FragColor = vec4(base + splat * uColor, 1.0);
  }
`;

const CURL_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  void main() {
    float L = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
    float R = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
    float T = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
    float vorticity = R - L - T + B;
    gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform vec2 uTexel;
  uniform float uCurlStrength;
  uniform float uDt;
  void main() {
    float L = texture2D(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uCurl, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uCurl, vUv - vec2(0.0, uTexel.y)).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
    force /= length(force) + 0.0001;
    force *= uCurlStrength * C;
    force.y *= -1.0;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    gl_FragColor = vec4(vel + force * uDt, 0.0, 1.0);
  }
`;

const DIVERGENCE_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  void main() {
    float L = texture2D(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
    float B = texture2D(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const PRESSURE_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  uniform vec2 uTexel;
  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
    float div = texture2D(uDivergence, vUv).x;
    float p = (L + R + B + T - div) * 0.25;
    gl_FragColor = vec4(p, 0.0, 0.0, 1.0);
  }
`;

const GRAD_SUB_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  uniform vec2 uTexel;
  void main() {
    float L = texture2D(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
    float R = texture2D(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
    float T = texture2D(uPressure, vUv + vec2(0.0, uTexel.y)).x;
    float B = texture2D(uPressure, vUv - vec2(0.0, uTexel.y)).x;
    vec2 vel = texture2D(uVelocity, vUv).xy;
    vel.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(vel, 0.0, 1.0);
  }
`;

const ADVECT_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 uTexel;
  uniform float uDt;
  uniform float uDissipation;
  void main() {
    vec2 coord = vUv - uDt * texture2D(uVelocity, vUv).xy * uTexel;
    gl_FragColor = uDissipation * texture2D(uSource, coord);
  }
`;

const CLEAR_FRAG = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTexture;
  uniform float uValue;
  void main() {
    gl_FragColor = uValue * texture2D(uTexture, vUv);
  }
`;

// Particle Position Simulation Shader (SDF + Curl Noise + Fluid Flow)
const SIM_FRAG = `
  precision highp float;
  varying vec2 vUv;

  uniform sampler2D uPos;
  uniform sampler2D uOrigin;
  uniform sampler2D uFluidVel;
  uniform sampler2D uFluidDens;
  uniform float uTime;
  uniform float uHZ;
  uniform mat4 uProjView;
  uniform mat4 uModel;
  uniform mat3 uCamRot;

  vec3 rotateQuat(vec3 p, vec4 q) {
    return p + 2.0 * cross(q.xyz, cross(q.xyz, p) + q.w * p);
  }

  float sdfShape(vec3 p) {
    if (length(p) > 0.8) return length(p) - 0.7;
    vec3 q = p;
    q.z = sqrt(q.z * q.z + 0.0215) - sqrt(0.012);
    q = rotateQuat(q, normalize(vec4(0.5, 0.5, 0.5, 0.5)));

    // Twisted organic hollow ring / torus-like sculpted form
    float c = cos(q.y * 2.2);
    float s = sin(q.y * 2.2);
    vec3 twisted = vec3(c * q.x - s * q.z, q.y, s * q.x + c * q.z);
    vec2 t = vec2(length(twisted.xz) - 0.34, twisted.y);
    float ring = length(t) - 0.145;
    float lobes = 0.032 * sin(twisted.x * 6.0) * sin(twisted.y * 6.0) * sin(twisted.z * 6.0);
    return ring + lobes;
  }

  vec3 sdfNormal(vec3 p) {
    float e = 0.001;
    return normalize(vec3(
      sdfShape(p + vec3(e, 0.0, 0.0)) - sdfShape(p - vec3(e, 0.0, 0.0)),
      sdfShape(p + vec3(0.0, e, 0.0)) - sdfShape(p - vec3(0.0, e, 0.0)),
      sdfShape(p + vec3(0.0, 0.0, e)) - sdfShape(p - vec3(0.0, 0.0, e))
    ));
  }

  vec3 potential(vec3 p) {
    return vec3(
      sin(p.y * 2.1 + p.z * 1.7) + 0.5 * cos(p.y * 4.3 - p.x * 3.1),
      sin(p.z * 2.3 + p.x * 1.9) + 0.5 * cos(p.z * 4.1 - p.y * 2.9),
      sin(p.x * 2.5 + p.y * 1.5) + 0.5 * cos(p.x * 3.9 - p.z * 3.3)
    );
  }

  vec3 curlNoise(vec3 p) {
    float e = 0.01;
    vec3 px1 = potential(p + vec3(e, 0.0, 0.0));
    vec3 px0 = potential(p - vec3(e, 0.0, 0.0));
    vec3 py1 = potential(p + vec3(0.0, e, 0.0));
    vec3 py0 = potential(p - vec3(0.0, e, 0.0));
    vec3 pz1 = potential(p + vec3(0.0, 0.0, e));
    vec3 pz0 = potential(p - vec3(0.0, 0.0, e));

    float x = (py1.z - py0.z) - (pz1.y - pz0.y);
    float y = (pz1.x - pz0.x) - (px1.z - px0.z);
    float z = (px1.y - px0.y) - (py1.x - py0.x);
    return normalize(vec3(x, y, z) + 1e-6);
  }

  void main() {
    vec3 pos = texture2D(uPos, vUv).xyz;
    vec3 origin = texture2D(uOrigin, vUv).xyz;

    if (length(pos) > 0.7) pos /= 2.0;

    pos += curlNoise(pos * 0.1 + uTime * 0.05) * 1.0 * 0.0002 * uHZ;

    vec3 gradient = sdfNormal(pos);
    float sdf = sdfShape(pos);

    pos += cross(normalize(pos + 1e-6), gradient) * 0.0005;
    pos += -gradient * sdf * 0.5;
    pos += (origin - pos) * 0.0002 * uHZ;

    // Project to screen UV and apply mouse fluid flow
    vec4 worldPos = uModel * vec4(pos, 1.0);
    vec4 clipPos = uProjView * worldPos;
    vec2 screenUV = (clipPos.xy / max(clipPos.w, 1e-5)) * 0.5 + 0.5;

    if (screenUV.x >= 0.0 && screenUV.x <= 1.0 && screenUV.y >= 0.0 && screenUV.y <= 1.0) {
      vec2 vel2 = texture2D(uFluidVel, screenUV).xy;
      float dens = texture2D(uFluidDens, screenUV).r;
      vec3 flow = uCamRot * vec3(vel2, 0.0);
      pos += flow * 0.0001 * uHZ * 0.4 * dens;
    }

    gl_FragColor = vec4(pos, 1.0);
  }
`;

// Point Rendering Shaders
const POINTS_VERT = `
  attribute vec4 aRandom;
  uniform sampler2D uPosTex;
  uniform float uDpr;

  varying vec4 vRandom;
  varying float vScale;

  void main() {
    vRandom = aRandom;
    vec3 pos = texture2D(uPosTex, position.xy).xyz;
    pos *= mix(1.0, 1.5, pow(aRandom.y, 150.0));

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    float viewDist = max(-mvPosition.z, 0.1);
    float scale = smoothstep(3.0, 15.0, viewDist) * mix(0.5, 1.0, aRandom.z);
    vScale = scale;

    gl_PointSize = 0.03 * uDpr * 2.0 * scale * (1000.0 / viewDist);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const POINTS_FRAG = `
  precision highp float;
  uniform sampler2D uMatcap;
  uniform float uTime;

  varying vec4 vRandom;
  varying float vScale;

  vec3 blendSoftLight(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend + base * base * (1.0 - 2.0 * blend),
      sqrt(base) * (2.0 * blend - 1.0) + 2.0 * base * (1.0 - blend),
      step(0.5, blend)
    );
  }

  vec3 blendOverlay(vec3 base, vec3 blend) {
    return mix(
      2.0 * base * blend,
      1.0 - 2.0 * (1.0 - base) * (1.0 - blend),
      step(0.5, base)
    );
  }

  void main() {
    if (vScale < 0.1) discard;
    vec2 centered = gl_PointCoord - 0.5;
    if (length(centered) > 0.5) discard;

    float rot = sin(uTime + vRandom.z * 20.0) * 0.5 + 1.0;
    float c = cos(rot);
    float s = sin(rot);
    vec2 matUV = vec2(c * centered.x - s * centered.y, s * centered.x + c * centered.y) + 0.5;
    vec3 matcapCol = texture2D(uMatcap, clamp(matUV, 0.0, 1.0)).rgb;

    vec3 baseGrey = vec3(mix(0.0, 0.2, vRandom.x));
    vec3 lavender = vec3(0.6, 0.45, 1.0);
    vec3 col = mix(baseGrey, lavender, pow(vRandom.z, 100.0));

    float sparkle = 0.5 + (0.4 + sin(uTime * 4.0 + vRandom.y * 20.0)) * pow(vRandom.z, 10.0) * 2.5;
    col *= sparkle;

    col = mix(col, blendSoftLight(col, matcapCol), 0.8);
    col = mix(col, blendOverlay(col, matcapCol), 0.2);

    // Tone down additive intensity so foreground typography always stays dominant
    gl_FragColor = vec4(col * 0.36, 1.0);
  }
`;

const SPARKLE_VERT = `
  attribute float aLife;
  attribute float aSize;
  varying float vLife;
  void main() {
    vLife = aLife;
    gl_PointSize = aSize * aLife;
    gl_Position = vec4(position, 1.0);
  }
`;

const SPARKLE_FRAG = `
  precision highp float;
  varying float vLife;
  void main() {
    if (vLife <= 0.01) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float core = exp(-d * d * 26.0);
    float halo = exp(-d * d * 7.0) * 0.45;
    vec3 color = mix(vec3(0.72, 0.58, 1.0), vec3(1.0, 1.0, 1.0), core);
    gl_FragColor = vec4(color, (core + halo) * vLife * 0.9);
  }
`;

function createMatcapTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(22, 20, 2, 32, 32, 32);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, '#b8b8c2');
    grad.addColorStop(0.85, '#3a3a42');
    grad.addColorStop(1, '#101014');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

export function AxonParticleField() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.setClearColor(0x000000, 1);
    renderer.autoClear = false;

    const isMobile = window.innerWidth <= 760;
    const texSize = isMobile ? 128 : 512;
    const particleCount = texSize * texSize;

    // Capabilities check for Float vs HalfFloat
    const gl = renderer.getContext();
    const hasFloat = Boolean(gl.getExtension('EXT_color_buffer_float'));
    const hasHalfFloat = Boolean(gl.getExtension('EXT_color_buffer_half_float'));
    const posType = hasFloat ? THREE.FloatType : hasHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;
    const fluidType = hasHalfFloat ? THREE.HalfFloatType : hasFloat ? THREE.FloatType : THREE.UnsignedByteType;

    const makeRT = (w: number, h: number, type: THREE.TextureDataType, filter: THREE.MagnificationTextureFilter) =>
      new THREE.WebGLRenderTarget(w, h, {
        minFilter: filter,
        magFilter: filter,
        format: THREE.RGBAFormat,
        type,
        depthBuffer: false,
        stencilBuffer: false,
      });

    // Origin + Ping-pong Position FBOs
    const originData = new Float32Array(particleCount * 4);
    for (let i = 0; i < particleCount; i++) {
      originData[i * 4] = (Math.random() - 0.5) * 2;
      originData[i * 4 + 1] = (Math.random() - 0.5) * 2;
      originData[i * 4 + 2] = (Math.random() - 0.5) * 2;
      originData[i * 4 + 3] = 1;
    }
    const originTex = new THREE.DataTexture(originData, texSize, texSize, THREE.RGBAFormat, THREE.FloatType);
    originTex.needsUpdate = true;

    let posA = makeRT(texSize, texSize, THREE.FloatType, THREE.NearestFilter);
    let posB = makeRT(texSize, texSize, THREE.FloatType, THREE.NearestFilter);
    if (posType !== THREE.FloatType) {
      posA.dispose();
      posB.dispose();
      posA = makeRT(texSize, texSize, posType, THREE.NearestFilter);
      posB = makeRT(texSize, texSize, posType, THREE.NearestFilter);
    }

    // Seed posA with originTex
    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const copyMat = new THREE.MeshBasicMaterial({ map: originTex });
    const copyScene = new THREE.Scene();
    copyScene.add(new THREE.Mesh(quadGeo, copyMat));
    renderer.setRenderTarget(posA);
    renderer.render(copyScene, orthoCam);
    renderer.setRenderTarget(posB);
    renderer.render(copyScene, orthoCam);
    renderer.setRenderTarget(null);

    // Fluid FBOs
    const SIM_RES = 256;
    const DYE_RES = 512;
    let velA = makeRT(SIM_RES, SIM_RES, fluidType, THREE.LinearFilter);
    let velB = makeRT(SIM_RES, SIM_RES, fluidType, THREE.LinearFilter);
    let dyeA = makeRT(DYE_RES, DYE_RES, fluidType, THREE.LinearFilter);
    let dyeB = makeRT(DYE_RES, DYE_RES, fluidType, THREE.LinearFilter);
    const curlRT = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter);
    const divRT = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter);
    let pressA = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter);
    let pressB = makeRT(SIM_RES, SIM_RES, fluidType, THREE.NearestFilter);

    const passScene = new THREE.Scene();
    const passMesh = new THREE.Mesh<THREE.PlaneGeometry, THREE.Material>(
      quadGeo,
      new THREE.MeshBasicMaterial(),
    );
    passScene.add(passMesh);

    const runPass = (mat: THREE.ShaderMaterial, target: THREE.WebGLRenderTarget | null) => {
      passMesh.material = mat;
      renderer.setRenderTarget(target);
      renderer.render(passScene, orthoCam);
    };

    const simTexel = new THREE.Vector2(1 / SIM_RES, 1 / SIM_RES);
    const dyeTexel = new THREE.Vector2(1 / DYE_RES, 1 / DYE_RES);

    const splatMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: SPLAT_FRAG,
      uniforms: {
        uTarget: { value: null },
        uAspect: { value: window.innerWidth / Math.max(window.innerHeight, 1) },
        uPoint: { value: new THREE.Vector2(0.5, 0.5) },
        uPrevPoint: { value: new THREE.Vector2(0.5, 0.5) },
        uColor: { value: new THREE.Vector3() },
        uRadius: { value: 0.002 },
      },
    });

    const curlMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CURL_FRAG,
      uniforms: { uVelocity: { value: null }, uTexel: { value: simTexel } },
    });

    const vortMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: VORTICITY_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uCurl: { value: curlRT.texture },
        uTexel: { value: simTexel },
        uCurlStrength: { value: 30.0 },
        uDt: { value: 1 / 60 },
      },
    });

    const divMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: DIVERGENCE_FRAG,
      uniforms: { uVelocity: { value: null }, uTexel: { value: simTexel } },
    });

    const clearMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: CLEAR_FRAG,
      uniforms: { uTexture: { value: null }, uValue: { value: 0.95 } },
    });

    const pressMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: PRESSURE_FRAG,
      uniforms: {
        uPressure: { value: null },
        uDivergence: { value: divRT.texture },
        uTexel: { value: simTexel },
      },
    });

    const gradMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: GRAD_SUB_FRAG,
      uniforms: {
        uPressure: { value: null },
        uVelocity: { value: null },
        uTexel: { value: simTexel },
      },
    });

    const advectMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: ADVECT_FRAG,
      uniforms: {
        uVelocity: { value: null },
        uSource: { value: null },
        uTexel: { value: simTexel },
        uDt: { value: 1 / 60 },
        uDissipation: { value: 0.98 },
      },
    });

    // Main 3D Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      30,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      1000,
    );
    const baseCamPos = new THREE.Vector3(-1.17, 0, 6);
    camera.position.copy(baseCamPos);
    camera.lookAt(0, 0, 0);

    const pointsGroup = new THREE.Group();
    pointsGroup.position.set(0.343, 0.16, -1);
    pointsGroup.rotation.set(
      THREE.MathUtils.degToRad(-28.4),
      THREE.MathUtils.degToRad(390),
      THREE.MathUtils.degToRad(4.92),
    );
    pointsGroup.scale.set(5, 5, 6);
    scene.add(pointsGroup);

    // Points Geometry
    const ptsGeo = new THREE.BufferGeometry();
    const ptsPos = new Float32Array(particleCount * 3);
    const ptsRand = new Float32Array(particleCount * 4);
    for (let y = 0; y < texSize; y++) {
      for (let x = 0; x < texSize; x++) {
        const idx = y * texSize + x;
        ptsPos[idx * 3] = (x + 0.5) / texSize;
        ptsPos[idx * 3 + 1] = (y + 0.5) / texSize;
        ptsPos[idx * 3 + 2] = 0;

        ptsRand[idx * 4] = Math.random();
        ptsRand[idx * 4 + 1] = Math.random();
        ptsRand[idx * 4 + 2] = Math.random();
        ptsRand[idx * 4 + 3] = Math.random();
      }
    }
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(ptsPos, 3));
    ptsGeo.setAttribute('aRandom', new THREE.BufferAttribute(ptsRand, 4));

    const matcapTex = createMatcapTexture();
    const ptsMat = new THREE.ShaderMaterial({
      vertexShader: POINTS_VERT,
      fragmentShader: POINTS_FRAG,
      uniforms: {
        uPosTex: { value: posA.texture },
        uMatcap: { value: matcapTex },
        uDpr: { value: dpr },
        uTime: { value: 0 },
      },
      transparent: true,
      depthTest: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const pointsMesh = new THREE.Points(ptsGeo, ptsMat);
    pointsMesh.frustumCulled = false;
    pointsGroup.add(pointsMesh);

    // Cursor light sparkles overlay (NDC space)
    const sparkleScene = new THREE.Scene();
    const maxSparkles = 90;
    const spPos = new Float32Array(maxSparkles * 3);
    const spVel = new Float32Array(maxSparkles * 2);
    const spLife = new Float32Array(maxSparkles);
    const spSize = new Float32Array(maxSparkles);
    let spCursor = 0;

    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
    spGeo.setAttribute('aLife', new THREE.BufferAttribute(spLife, 1));
    spGeo.setAttribute('aSize', new THREE.BufferAttribute(spSize, 1));

    const spMat = new THREE.ShaderMaterial({
      vertexShader: SPARKLE_VERT,
      fragmentShader: SPARKLE_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
    });
    const spPoints = new THREE.Points(spGeo, spMat);
    spPoints.frustumCulled = false;
    sparkleScene.add(spPoints);

    const spawnSparkle = (cx: number, cy: number) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      const ndcX = (cx / w) * 2 - 1 + (Math.random() - 0.5) * 0.025;
      const ndcY = -(cy / h) * 2 + 1 + (Math.random() - 0.5) * 0.035;

      const idx = spCursor;
      spCursor = (spCursor + 1) % maxSparkles;
      spPos[idx * 3] = ndcX;
      spPos[idx * 3 + 1] = ndcY;
      spPos[idx * 3 + 2] = 0;
      spVel[idx * 2] = (Math.random() - 0.5) * 0.0028;
      spVel[idx * 2 + 1] = (Math.random() - 0.25) * 0.0035;
      spLife[idx] = 0.85 + Math.random() * 0.15;
      spSize[idx] = (10 + Math.random() * 14) * dpr;
    };

    const simMat = new THREE.ShaderMaterial({
      vertexShader: FULLSCREEN_VERT,
      fragmentShader: SIM_FRAG,
      uniforms: {
        uPos: { value: posA.texture },
        uOrigin: { value: originTex },
        uFluidVel: { value: velA.texture },
        uFluidDens: { value: dyeA.texture },
        uTime: { value: 0 },
        uHZ: { value: 1 },
        uProjView: { value: new THREE.Matrix4() },
        uModel: { value: new THREE.Matrix4() },
        uCamRot: { value: new THREE.Matrix3() },
      },
    });

    // Pointer tracking
    const pointer = {
      px: window.innerWidth * 0.5,
      py: window.innerHeight * 0.5,
      prevPx: window.innerWidth * 0.5,
      prevPy: window.innerHeight * 0.5,
      lastSplatTime: 0,
      dirty: false,
    };

    const updatePointer = (cx: number, cy: number) => {
      const now = performance.now();
      if (now - pointer.lastSplatTime > 50) {
        pointer.prevPx = cx;
        pointer.prevPy = cy;
      }
      pointer.px = cx;
      pointer.py = cy;
      pointer.dirty = true;
      spawnSparkle(cx, cy);
      spawnSparkle(cx, cy);
    };

    const onMouseMove = (e: MouseEvent) => updatePointer(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) {
        pointer.prevPx = t.clientX;
        pointer.prevPy = t.clientY;
        updatePointer(t.clientX, t.clientY);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) updatePointer(t.clientX, t.clientY);
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      camera.updateProjectionMatrix();
      splatMat.uniforms.uAspect.value = w / Math.max(h, 1);
      ptsMat.uniforms.uDpr.value = nextDpr;
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const sp = Math.min(1, Math.max(0, window.scrollY / max));
      pointsGroup.rotation.y = THREE.MathUtils.degToRad(390) + sp * Math.PI * 0.75;
      pointsGroup.rotation.x = THREE.MathUtils.degToRad(-28.4) + sp * 0.35;
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const projViewMat = new THREE.Matrix4();
    const camRotMat = new THREE.Matrix3();
    const camTarget = new THREE.Vector3();
    let frameId = 0;

    const clampMap = (v: number, inMax: number, outMax: number) =>
      Math.min(outMax, Math.max(0, (v / inMax) * outMax));

    const animate = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const hz = Math.min(2.5, dt * 60);
      const w = window.innerWidth;
      const h = Math.max(window.innerHeight, 1);

      // Gaze camera
      const nx = (pointer.px / w) * 2 - 1;
      const ny = (pointer.py / h) * 2 - 1;
      camTarget.set(baseCamPos.x - nx * 1.0, baseCamPos.y + ny * 2.0, baseCamPos.z);
      camera.position.lerp(camTarget, 0.05);
      camera.lookAt(0, 0, 0);
      camera.updateMatrixWorld();

      // Mouse fluid splat
      const dx = pointer.px - pointer.prevPx;
      const dy = pointer.py - pointer.prevPy;
      const len = Math.hypot(dx, dy);

      if (pointer.dirty && len > 0.01) {
        const radiusPx = clampMap(len, 5, 60) * 0.6 * (isMobile ? 0.8 : 1);
        const mult = clampMap(len, 15, 10);
        const radiusUV = Math.max(0.0005, radiusPx / 200);

        splatMat.uniforms.uPoint.value.set(pointer.px / w, 1 - pointer.py / h);
        splatMat.uniforms.uPrevPoint.value.set(pointer.prevPx / w, 1 - pointer.prevPy / h);
        splatMat.uniforms.uRadius.value = radiusUV * radiusUV;

        splatMat.uniforms.uTarget.value = velA.texture;
        splatMat.uniforms.uColor.value.set(dx * mult, -dy * mult, 1);
        runPass(splatMat, velB);
        [velA, velB] = [velB, velA];

        splatMat.uniforms.uTarget.value = dyeA.texture;
        splatMat.uniforms.uColor.value.set(1, 1, 1);
        runPass(splatMat, dyeB);
        [dyeA, dyeB] = [dyeB, dyeA];

        pointer.lastSplatTime = performance.now();
      }
      pointer.prevPx = pointer.px;
      pointer.prevPy = pointer.py;
      pointer.dirty = false;

      // GPU Fluid Simulation Step
      curlMat.uniforms.uVelocity.value = velA.texture;
      runPass(curlMat, curlRT);

      vortMat.uniforms.uVelocity.value = velA.texture;
      runPass(vortMat, velB);
      [velA, velB] = [velB, velA];

      divMat.uniforms.uVelocity.value = velA.texture;
      runPass(divMat, divRT);

      clearMat.uniforms.uTexture.value = pressA.texture;
      runPass(clearMat, pressB);
      [pressA, pressB] = [pressB, pressA];

      for (let i = 0; i < 5; i++) {
        pressMat.uniforms.uPressure.value = pressA.texture;
        runPass(pressMat, pressB);
        [pressA, pressB] = [pressB, pressA];
      }

      gradMat.uniforms.uPressure.value = pressA.texture;
      gradMat.uniforms.uVelocity.value = velA.texture;
      runPass(gradMat, velB);
      [velA, velB] = [velB, velA];

      advectMat.uniforms.uVelocity.value = velA.texture;
      advectMat.uniforms.uSource.value = velA.texture;
      advectMat.uniforms.uTexel.value.copy(simTexel);
      advectMat.uniforms.uDissipation.value = 0.98;
      runPass(advectMat, velB);
      [velA, velB] = [velB, velA];

      advectMat.uniforms.uVelocity.value = velA.texture;
      advectMat.uniforms.uSource.value = dyeA.texture;
      advectMat.uniforms.uTexel.value.copy(dyeTexel);
      advectMat.uniforms.uDissipation.value = 0.97;
      runPass(advectMat, dyeB);
      [dyeA, dyeB] = [dyeB, dyeA];

      // Particle Position Simulation Step
      pointsGroup.updateMatrixWorld();
      projViewMat.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      camRotMat.setFromMatrix4(camera.matrixWorld);

      simMat.uniforms.uPos.value = posA.texture;
      simMat.uniforms.uFluidVel.value = velA.texture;
      simMat.uniforms.uFluidDens.value = dyeA.texture;
      simMat.uniforms.uTime.value = elapsed;
      simMat.uniforms.uHZ.value = hz;
      simMat.uniforms.uProjView.value.copy(projViewMat);
      simMat.uniforms.uModel.value.copy(pointsGroup.matrixWorld);
      simMat.uniforms.uCamRot.value.copy(camRotMat);
      runPass(simMat, posB);
      [posA, posB] = [posB, posA];

      // Update cursor sparkles
      for (let i = 0; i < maxSparkles; i++) {
        if (spLife[i] > 0) {
          spPos[i * 3] += spVel[i * 2];
          spPos[i * 3 + 1] += spVel[i * 2 + 1];
          spLife[i] = Math.max(0, spLife[i] - 0.022);
        }
      }
      (spGeo.attributes.position as THREE.BufferAttribute).needsUpdate = true;
      (spGeo.attributes.aLife as THREE.BufferAttribute).needsUpdate = true;
      (spGeo.attributes.aSize as THREE.BufferAttribute).needsUpdate = true;

      // Render Particles + Sparkles to Screen
      ptsMat.uniforms.uPosTex.value = posA.texture;
      ptsMat.uniforms.uTime.value = elapsed;
      renderer.setRenderTarget(null);
      renderer.clear();
      renderer.render(scene, camera);
      renderer.render(sparkleScene, orthoCam);

      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      posA.dispose();
      posB.dispose();
      velA.dispose();
      velB.dispose();
      dyeA.dispose();
      dyeB.dispose();
      curlRT.dispose();
      divRT.dispose();
      pressA.dispose();
      pressB.dispose();
      originTex.dispose();
      matcapTex.dispose();
      ptsGeo.dispose();
      ptsMat.dispose();
      spGeo.dispose();
      spMat.dispose();
      quadGeo.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas id="bg" ref={canvasRef} />;
}
