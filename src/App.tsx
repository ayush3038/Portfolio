import { useCallback, useEffect, useRef, useState } from 'react';
import { CustomCursor } from './components/CustomCursor';
import { Footer } from './components/Footer';
import { Marquee } from './components/Marquee';
import { Navbar } from './components/Navbar';
import { useScrollAnimations } from './hooks/useScrollAnimations';
import { useSectionEngagement } from './hooks/useSectionEngagement';
import { useThreeBackground } from './hooks/useThreeBackground';
import type { ThreeMotionState } from './hooks/useThreeBackground';
import { isAnalyticsEnabled } from './lib/analytics';
import {
  detectDeviceCapabilities,
  getProfileSettings,
  resolvePerformanceProfile,
} from './lib/performanceProfile';
import { About } from './sections/About';
import { Contact } from './sections/Contact';
import { Education } from './sections/Education';
import { Hero } from './sections/Hero';
import { Leadership } from './sections/Leadership';
import { Projects } from './sections/Projects';
import { Skills } from './sections/Skills';

function createInitialMotionState(): ThreeMotionState {
  const capabilities = detectDeviceCapabilities();
  const profile = resolvePerformanceProfile(capabilities);
  return {
    sec: 0,
    vel: 0,
    mx: 0,
    my: 0,
    profile,
    settings: getProfileSettings(profile, capabilities),
    capabilities,
  };
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const motionRef = useRef<ThreeMotionState>(createInitialMotionState());
  const threeRenderRef = useRef<((ts: number) => void) | null>(null);
  const [activeSectionIndex, setActiveSectionIndex] = useState(0);

  useEffect(() => {
    document.documentElement.dataset.perf = motionRef.current.profile;
  }, []);

  const handleActiveSectionChange = useCallback((index: number) => {
    setActiveSectionIndex(index);
  }, []);

  useThreeBackground(canvasRef, motionRef, threeRenderRef);
  useScrollAnimations(motionRef, threeRenderRef, handleActiveSectionChange);
  useSectionEngagement(isAnalyticsEnabled());

  return (
    <>
      <CustomCursor motionRef={motionRef} />
      <canvas id="gl" ref={canvasRef} aria-hidden="true" />
      <Navbar activeSectionIndex={activeSectionIndex} />
      <main>
        <Hero />
        <Marquee direction={-1} className="band" ariaHidden>
          <span>FULL-STACK DEVELOPER</span>
          <span>✦</span>
          <span>TPO COORDINATOR</span>
          <span>✦</span>
          <span>COMPUTER ENGINEERING</span>
          <span>✦</span>
          <span>QUASAR 5.0</span>
          <span>✦</span>
        </Marquee>
        <About />
        <Skills />
        <Projects />
        <Marquee
          direction={1}
          className="band"
          ariaHidden
          style={{ transform: 'rotate(1.4deg)' }}
        >
          <span>TPO CONNECT</span>
          <span>✦</span>
          <span>RMOS</span>
          <span>✦</span>
          <span>REACT</span>
          <span>✦</span>
          <span>SPRING BOOT</span>
          <span>✦</span>
          <span>SUPABASE</span>
          <span>✦</span>
        </Marquee>
        <Leadership />
        <Education />
        <Contact />
      </main>
      <Footer />
    </>
  );
}

export default App;
