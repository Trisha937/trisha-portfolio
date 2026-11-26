import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  hueShift: number;
}

/**
 * Interactive 3D-depth neural/constellation canvas + scroll-reactive atmospheric glow.
 * Reacts smoothly to mouse movement (parallax + repulsion) and scroll progress.
 */
export function InteractiveBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;

    const mouse = {
      x: width * 0.5,
      y: height * 0.4,
      targetX: width * 0.5,
      targetY: height * 0.4,
      active: false,
    };

    let scrollProgress = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = Math.min(95, Math.max(45, Math.floor((width * height) / 18000)));
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.35 + Math.random() * 0.85,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      radius: 1 + Math.random() * 1.8,
      baseAlpha: 0.28 + Math.random() * 0.55,
      hueShift: Math.random(),
    }));

    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    const handleScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const render = (time: number) => {
      // Smoothly interpolate mouse position for fluid inertia
      mouse.x = lerp(mouse.x, mouse.targetX, 0.06);
      mouse.y = lerp(mouse.y, mouse.targetY, 0.06);

      // Update ambient cursor glow orb
      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${mouse.x - 320}px, ${mouse.y - 320}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      // Scroll-driven atmospheric color palette shift:
      // 0.0 (Hero): Cyan -> Indigo
      // 0.5 (Projects): Indigo -> Violet/Rose
      // 1.0 (Contact): Teal -> Cyan
      const primaryHue = 190 + Math.sin(scrollProgress * Math.PI) * 55; // 190 (cyan) -> 245 (indigo/violet)
      const secondaryHue = 265 + Math.cos(scrollProgress * Math.PI) * 35;

      const normMouseX = (mouse.x / width - 0.5) * 2;
      const normMouseY = (mouse.y / height - 0.5) * 2;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Gentle organic drift + wave
        p.x += p.vx * p.z + Math.sin(time * 0.0004 + p.hueShift * 6) * 0.12;
        p.y += p.vy * p.z + Math.cos(time * 0.00035 + p.hueShift * 6) * 0.12;

        // Wrap around edges
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;
        if (p.y < -30) p.y = height + 30;
        if (p.y > height + 30) p.y = -30;

        // 3D parallax offset from mouse
        const px = p.x - normMouseX * 26 * p.z;
        const py = p.y - normMouseY * 26 * p.z - scrollProgress * 60 * p.z;
        const wrappedY = ((py % height) + height) % height;

        // Mouse magnetic repulsion / ripple
        let drawX = px;
        let drawY = wrappedY;
        if (mouse.active) {
          const dx = drawX - mouse.x;
          const dy = drawY - mouse.y;
          const dist = Math.hypot(dx, dy);
          const influenceRadius = 170;
          if (dist < influenceRadius && dist > 0.1) {
            const force = (1 - dist / influenceRadius) * 28 * p.z;
            drawX += (dx / dist) * force;
            drawY += (dy / dist) * force;
          }
        }

        // Draw connections to nearby particles
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const qx = q.x - normMouseX * 26 * q.z;
          const qy = (((q.y - normMouseY * 26 * q.z - scrollProgress * 60 * q.z) % height) + height) % height;

          const dx = drawX - qx;
          const dy = drawY - qy;
          const dist = Math.hypot(dx, dy);
          const maxDist = 135;

          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.22 * Math.min(p.z, q.z);
            const hue = lerp(primaryHue, secondaryHue, p.hueShift);
            ctx.strokeStyle = `hsla(${hue}, 85%, 68%, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(qx, qy);
            ctx.stroke();
          }
        }

        // Draw particle node
        const nodeHue = lerp(primaryHue, secondaryHue, p.hueShift);
        ctx.fillStyle = `hsla(${nodeHue}, 90%, 74%, ${p.baseAlpha})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, p.radius * p.z, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* Subtle architectural dot grid */}
      <div className="bg-grid-pattern absolute inset-0 opacity-40" />

      {/* Atmospheric ambient aurora blobs */}
      <div
        className="absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full opacity-25 blur-[130px] transition-colors duration-1000"
        style={{ background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full opacity-20 blur-[140px]"
        style={{ background: 'radial-gradient(circle, #818cf8 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-48 left-1/3 h-[480px] w-[480px] rounded-full opacity-15 blur-[130px]"
        style={{ background: 'radial-gradient(circle, #f472b6 0%, transparent 70%)' }}
      />

      {/* Mouse-tracking soft spotlight */}
      <div
        ref={glowRef}
        className="absolute top-0 left-0 h-[640px] w-[640px] rounded-full opacity-20 blur-[110px] will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(34,211,238,0.45) 0%, rgba(129,140,248,0.2) 45%, transparent 72%)',
        }}
      />

      {/* Interactive 3D-depth particle constellation canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
