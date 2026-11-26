import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import Lenis from 'lenis';
import { motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { Preloader } from './components/Preloader';
import { WebGLScene } from './components/WebGLScene';
import { MagneticCursor } from './components/MagneticCursor';
import { CommandPalette } from './components/CommandPalette';
import { Navbar } from './components/Navbar';
import { FloatingDock, PAGES } from './components/FloatingDock';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ExperienceSection } from './components/ExperienceSection';
import { ProjectsSection } from './components/ProjectsSection';
import { AchievementsSection } from './components/AchievementsSection';
import { ContactSection } from './components/ContactSection';

function ScrollSection({ id, children }: { id: string; children: ReactNode }) {
  return (
    <motion.div
      id={id}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="scroll-mt-24"
    >
      {children}
    </motion.div>
  );
}

export function App() {
  const lenisRef = useRef<Lenis | null>(null);
  const [activePage, setActivePage] = useState('hero');
  const [paletteOpen, setPaletteOpen] = useState(false);

  const activeIndex = Math.max(
    0,
    PAGES.findIndex((p) => p.id === activePage),
  );

  // Smooth inertia scrolling with Lenis
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll-spy to sync Navbar & FloatingDock as user scrolls
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActivePage(entry.target.id);
          }
        }
      },
      { rootMargin: '-38% 0px -45% 0px' },
    );

    for (const page of PAGES) {
      const el = document.getElementById(page.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const scrollToSection = useCallback((pageId: string) => {
    setActivePage(pageId);
    const el = document.getElementById(pageId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -72, duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const goPrev = useCallback(() => {
    const prevIdx = (activeIndex - 1 + PAGES.length) % PAGES.length;
    scrollToSection(PAGES[prevIdx].id);
  }, [activeIndex, scrollToSection]);

  const goNext = useCallback(() => {
    const nextIdx = (activeIndex + 1) % PAGES.length;
    scrollToSection(PAGES[nextIdx].id);
  }, [activeIndex, scrollToSection]);

  return (
    <div className="relative min-h-screen bg-[#050a0e] pb-28 text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(7, 16, 22, 0.92)',
            border: '1px solid rgba(52, 211, 153, 0.35)',
            color: '#ffffff',
            backdropFilter: 'blur(16px)',
          },
        }}
      />
      <Preloader />
      <WebGLScene activePageIndex={activeIndex} />
      <MagneticCursor />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onSelectPage={scrollToSection}
      />
      <Navbar
        activePage={activePage}
        onSelectPage={scrollToSection}
        onOpenPalette={() => setPaletteOpen(true)}
      />

      <main className="relative z-10 space-y-12 pt-20 sm:space-y-20">
        <div id="hero" className="flex min-h-[calc(100vh-5rem)] items-center">
          <Hero onSelectPage={scrollToSection} />
        </div>

        <ScrollSection id="about">
          <AboutSection />
        </ScrollSection>

        <ScrollSection id="skills">
          <SkillsSection />
        </ScrollSection>

        <ScrollSection id="experience">
          <ExperienceSection />
        </ScrollSection>

        <ScrollSection id="projects">
          <ProjectsSection />
        </ScrollSection>

        <ScrollSection id="achievements">
          <AchievementsSection />
        </ScrollSection>

        <ScrollSection id="contact">
          <ContactSection />
        </ScrollSection>
      </main>

      <FloatingDock
        activePage={activePage}
        onSelectPage={scrollToSection}
        onPrev={goPrev}
        onNext={goNext}
      />
    </div>
  );
}

export default App;
