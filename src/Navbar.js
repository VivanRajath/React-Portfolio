import React, { useState } from 'react';
import { Menu, MessageSquare, Search, Workflow, X } from 'lucide-react';
import { agentForSection } from './agents';
import { profile, sections } from './data';
import './Navbar.css';

const isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');

function Navbar({ active, openPalette, openChat, openPlayground }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const MenuIcon = menuOpen ? X : Menu;

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <a href="#home" className="navbar-name">{profile.name}</a>

        <nav id="site-nav" className={`navbar-links ${menuOpen ? 'open' : ''}`} aria-label="Sections">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              style={{ '--agent': `var(--${agentForSection(s.id).color})` }}
              aria-current={active === s.id ? 'true' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {s.label}
            </a>
          ))}
        </nav>

        <div className="navbar-tools">
          <button type="button" className="navbar-search" onClick={openPalette} aria-label="Search and commands">
            <Search size={16} aria-hidden="true" />
            <span className="navbar-search-text">Search</span>
            <kbd>{isMac ? '⌘ K' : 'Ctrl K'}</kbd>
          </button>
          <button type="button" className="navbar-assistant" onClick={openPlayground} aria-label="Agent Playground">
            <Workflow size={16} aria-hidden="true" />
            <span className="navbar-search-text">Playground</span>
          </button>
          <button type="button" className="navbar-assistant" onClick={openChat} aria-label="Ask the assistant">
            <MessageSquare size={16} aria-hidden="true" />
            <span className="navbar-search-text">Assistant</span>
          </button>
          <button
            type="button"
            className="icon-button navbar-menu"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            <MenuIcon size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
