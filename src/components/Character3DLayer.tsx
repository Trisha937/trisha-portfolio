import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Real-time articulated Three.js 3D character of Trisha (hoodie, long hair,
 * sneakers, silver laptop, and 3D desk/ledge) that responds to cursor movement
 * and transitions poses smoothly as you scroll through the website.
 */
export function Character3DLayer() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 1.2, 10.5);

    // Studio 3-point lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.95);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 1.8);
    keyLight.position.set(5, 8, 7);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x34d399, 2.4, 20);
    rimLight.position.set(-5, 3, -3);
    scene.add(rimLight);

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.55 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1514, roughness: 0.65 });
    const hoodieMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const laptopMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.25 });
    const screenGlowMat = new THREE.MeshBasicMaterial({ color: 0x6ee7b7 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.92, flatShading: true });
    const deskMat = new THREE.MeshStandardMaterial({ color: 0xd6b084, roughness: 0.6 });

    // Character Root
    const root = new THREE.Group();
    scene.add(root);

    // 3D Stone Ledge (visible in Hero)
    const ledgeGeo = new THREE.DodecahedronGeometry(1.35, 1);
    ledgeGeo.scale(1.4, 0.42, 1.0);
    const ledge = new THREE.Mesh(ledgeGeo, rockMat);
    ledge.position.set(0, -1.25, 0);
    root.add(ledge);

    // 3D Floating Desk (visible in Scroll Story)
    const deskGroup = new THREE.Group();
    const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 1.1), deskMat);
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.68, 0.06), pantsMat);
    monitor.position.set(0.25, 0.55, -0.15);
    const monitorScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.58), screenGlowMat);
    monitorScreen.position.set(0.25, 0.55, -0.11);
    deskGroup.add(deskTop, monitor, monitorScreen);
    deskGroup.position.set(0.95, -0.25, 0.2);
    deskGroup.visible = false;
    root.add(deskGroup);

    // Articulated Character Body
    const body = new THREE.Group();
    root.add(body);

    // Torso (hoodie)
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.68, 8, 16), hoodieMat);
    torso.position.set(0, 0.1, 0);
    body.add(torso);

    // Head + Hair
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.88, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 24), skinMat);
    const hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairTop.rotation.x = -0.2;
    const hairBack = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.48, 8, 14), hairMat);
    hairBack.position.set(0, -0.16, -0.14);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), pantsMat);
    eyeL.position.set(-0.1, 0.02, 0.29);
    const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 12), pantsMat);
    eyeR.position.set(0.1, 0.02, 0.29);
    headGroup.add(head, hairTop, hairBack, eyeL, eyeR);
    body.add(headGroup);

    // Arms
    const armGeo = new THREE.CapsuleGeometry(0.11, 0.55, 6, 12);
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.48, 0.35, 0.05);
    const leftArmMesh = new THREE.Mesh(armGeo, hoodieMat);
    leftArmMesh.position.set(0, -0.25, 0.18);
    leftArmMesh.rotation.x = -0.9;
    leftArm.add(leftArmMesh);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.48, 0.35, 0.05);
    const rightArmMesh = new THREE.Mesh(armGeo, hoodieMat);
    rightArmMesh.position.set(0, -0.25, 0.18);
    rightArmMesh.rotation.x = -0.9;
    rightArm.add(rightArmMesh);
    body.add(leftArm, rightArm);

    // Legs + Sneakers
    const legGeo = new THREE.CapsuleGeometry(0.14, 0.62, 6, 12);
    const shoeGeo = new THREE.BoxGeometry(0.24, 0.16, 0.44);

    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.2, -0.38, 0.12);
    const lLegMesh = new THREE.Mesh(legGeo, pantsMat);
    lLegMesh.position.set(0, -0.32, 0.25);
    lLegMesh.rotation.x = -1.15;
    const lShoe = new THREE.Mesh(shoeGeo, shoeMat);
    lShoe.position.set(0, -0.68, 0.45);
    leftLeg.add(lLegMesh, lShoe);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.2, -0.38, 0.12);
    const rLegMesh = new THREE.Mesh(legGeo, pantsMat);
    rLegMesh.position.set(0, -0.32, 0.25);
    rLegMesh.rotation.x = -1.15;
    const rShoe = new THREE.Mesh(shoeGeo, shoeMat);
    rShoe.position.set(0, -0.68, 0.45);
    rightLeg.add(rLegMesh, rShoe);
    body.add(leftLeg, rightLeg);

    // Silver Laptop on lap (Hero)
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0, -0.28, 0.62);
    const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.04, 0.54), laptopMat);
    const laptopLid = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.52, 0.03), laptopMat);
    laptopLid.position.set(0, 0.26, 0.24);
    laptopLid.rotation.x = -0.25;
    laptopGroup.add(laptopBase, laptopLid);
    body.add(laptopGroup);

    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollProgress = 0;

    const onMouseMove = (e: MouseEvent) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / max));
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      const t = clock.getElapsedTime();
      mouse.x = lerp(mouse.x, mouse.targetX, 0.08);
      mouse.y = lerp(mouse.y, mouse.targetY, 0.08);

      const isMobile = window.innerWidth < 768;

      // Smoothly transition 3D character across scroll milestones:
      // 0.00 - 0.14: Hero (seated on rock ledge on bottom-left)
      // 0.14 - 0.34: Scroll Story (pushing floating desk across)
      // 0.34 - 0.65: Work / Projects (floating & gesturing on side)
      // 0.65 - 1.00: Gently exits / hides above footer
      let targetX = isMobile ? -0.9 : -2.6;
      let targetY = -0.75 + Math.sin(t * 2.0) * 0.06;
      let targetRotY = 0.42 + mouse.x * 0.28;
      let targetScale = isMobile ? 0.72 : 1.0;
      let targetOpacity = 1;

      if (scrollProgress < 0.14) {
        ledge.visible = true;
        deskGroup.visible = false;
        laptopGroup.visible = true;
        body.rotation.z = 0;
        leftArm.rotation.x = Math.sin(t * 7) * 0.04;
        rightArm.rotation.x = Math.cos(t * 7) * 0.04;
      } else if (scrollProgress < 0.34) {
        const p = (scrollProgress - 0.14) / 0.2;
        ledge.visible = false;
        deskGroup.visible = true;
        laptopGroup.visible = false;
        targetX = lerp(-3.5, 2.2, p);
        targetY = -0.1 + Math.sin(p * Math.PI) * 0.25;
        targetRotY = 1.15;
        body.rotation.z = -0.22; // leaning forward pushing desk
        leftArm.rotation.x = -0.5;
        rightArm.rotation.x = -0.5;
      } else if (scrollProgress < 0.78) {
        const p = (scrollProgress - 0.34) / 0.44;
        ledge.visible = false;
        deskGroup.visible = false;
        laptopGroup.visible = false;
        targetX = isMobile ? 1.2 : 3.8;
        targetY = 0.2 + Math.sin(t * 1.8) * 0.12;
        targetRotY = -0.45 + Math.sin(p * Math.PI * 2) * 0.35 + mouse.x * 0.3;
        body.rotation.z = 0;
        leftArm.rotation.x = Math.sin(t * 2.2) * 0.25;
        rightArm.rotation.x = -Math.sin(t * 2.2) * 0.25;
        targetScale = isMobile ? 0.6 : 0.85;
      } else {
        targetOpacity = 0;
        targetY = 4.5;
      }

      root.position.x = lerp(root.position.x, targetX, 0.08);
      root.position.y = lerp(root.position.y, targetY, 0.08);
      root.rotation.y = lerp(root.rotation.y, targetRotY, 0.08);
      root.scale.setScalar(lerp(root.scale.x, targetScale, 0.08));
      root.visible = targetOpacity > 0.05;

      headGroup.rotation.y = mouse.x * 0.35;
      headGroup.rotation.x = -mouse.y * 0.2;

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="pointer-events-none fixed inset-0 z-30" />;
}
