import React from 'react';
import { FloatingNav } from './components/FloatingNav';
import { ThemeProvider } from './context/ThemeContext';
import { AboutSection } from './sections/AboutSection';
import { CertificatesSection } from './sections/CertificatesSection';
import { ContactFooterSection } from './sections/ContactFooterSection';
import { ExperienceSection } from './sections/ExperienceSection';
import { HeroSection } from './sections/HeroSection';
import { LeadershipSection } from './sections/LeadershipSection';
import { LeadershipVolunteeringSection } from './sections/LeadershipVolunteeringSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { SkillsSection } from './sections/SkillsSection';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <div className="w-full min-h-screen overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-full focus:bg-ivory-card focus:text-emerald-dark focus:font-mono focus:text-mono-bar focus:shadow-lg"
        >
          Skip to main content
        </a>

        <FloatingNav />

        <main id="main-content">
          <HeroSection />
          <AboutSection />
          <ExperienceSection />
          <SkillsSection />
          <ProjectsSection />
          <LeadershipVolunteeringSection />
          <LeadershipSection />
          <CertificatesSection />
        </main>

        <ContactFooterSection />
      </div>
    </ThemeProvider>
  );
};

export default App;
