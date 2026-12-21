import React, { useCallback, useEffect, useMemo, useState } from 'react';

import Navbar from './Navbar';
import Hero from './Hero';
import Project from './Project';
import About from './About';
import Experience from './Experience';
import Publication from './Publication';
import Credentials from './Credentials';
import Contact from './Contact';
import Footer from './Footer';
import Chatbot from './Chatbot';
import CommandPalette from './CommandPalette';
import StatusBar from './StatusBar';
import Playground from './Playground';
import { ActiveSection } from './AgentSection';
import { findProject, projects, sections } from './data';
import { applyTheme, currentTheme } from './themes';

const isNarrow = () => Boolean(window.matchMedia?.('(max-width: 899px)').matches);
const goTo = (id) => document.getElementById(id)?.scrollIntoView();

// A project can be linked to directly, as in #projects/gitbot.
const projectFromHash = () => {
  const id = window.location.hash.match(/^#projects\/(.+)$/)?.[1];
  return (id && findProject(id)?.id) || null;
};

function App() {
  const [theme, setThemeId] = useState(currentTheme);
  const [selectedId, setSelectedId] = useState(() => projectFromHash() || projects[0].id);
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  // The site opens on the playground, unless a link points somewhere else.
  const [playing, setPlaying] = useState(() => ['', '#playground'].includes(window.location.hash));
  // Goes up each time the page should scroll to the selected project.
  const [jump, setJump] = useState(0);

  const setTheme = useCallback((id) => {
    applyTheme(id);
    setThemeId(id);
  }, []);

  // On small screens the detail opens under its row, so scroll to the row.
  useEffect(() => {
    if (!jump) return;
    const row = isNarrow() && document.querySelector('.project-row[aria-current]');
    if (row) row.scrollIntoView();
    else goTo('projects');
  }, [jump]);

  const selectProject = useCallback((id) => {
    setSelectedId(id);
    window.history.replaceState(null, '', `#projects/${id}`);
  }, []);

  // Opening from the terminal or palette clears filters that could hide the project.
  const openProject = useCallback(
    (id) => {
      setCategory('All');
      setQuery('');
      selectProject(id);
      setJump((n) => n + 1);
    },
    [selectProject]
  );

  const showTech = useCallback((tech) => {
    setCategory('All');
    setQuery(`tech:${tech}`);
    goTo('projects');
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const id = projectFromHash();
      if (id) openProject(id);
    };
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPlaying(false);
        setPaletteOpen((open) => !open);
      }
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [openProject]);

  // The section in view marks its tab in the header and shows in the status bar.
  const [activeSection, setActiveSection] = useState('home');
  useEffect(() => {
    if (!window.IntersectionObserver) return undefined;
    const observer = new IntersectionObserver(
      (seen) => seen.forEach((s) => s.isIntersecting && setActiveSection(s.target.id)),
      { rootMargin: '-35% 0px -64% 0px' }
    );
    ['home', ...sections.map((s) => s.id)].forEach((id) => observer.observe(document.getElementById(id)));
    return () => observer.disconnect();
  }, []);

  const openChat = useCallback(() => setChatOpen(true), []);
  const openPlayground = useCallback(() => setPlaying(true), []);
  const actions = useMemo(
    () => ({ openProject, goTo, setTheme, openChat, openPlayground }),
    [openProject, setTheme, openChat, openPlayground]
  );

  return (
    <ActiveSection.Provider value={activeSection}>
      <div inert={playing}>
      <a className="skip-link" href="#projects">Skip to work</a>
      <Navbar
        active={activeSection}
        openPalette={() => setPaletteOpen(true)}
        openChat={openChat}
        openPlayground={openPlayground}
      />
      <main>
        <Hero actions={actions} theme={theme} ready={!playing} />
        <Project
          selectedId={selectedId}
          selectProject={(id) => {
            selectProject(id);
            // The detail that closes above can push the new row off screen.
            if (isNarrow()) setJump((n) => n + 1);
          }}
          jump={jump}
          category={category}
          setCategory={setCategory}
          query={query}
          setQuery={setQuery}
          showTech={showTech}
        />
        <About showTech={showTech} />
        <Experience />
        <Publication />
        <Credentials />
        <Contact openChat={openChat} />
      </main>
      <Footer />
      <StatusBar active={activeSection} theme={theme} setTheme={setTheme} />
      <Chatbot isOpen={chatOpen} setIsOpen={setChatOpen} />
      {paletteOpen && <CommandPalette actions={actions} close={() => setPaletteOpen(false)} />}
      </div>
      {playing && <Playground onSkip={() => setPlaying(false)} />}
    </ActiveSection.Provider>
  );
}

export default App;
