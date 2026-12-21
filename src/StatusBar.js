import React from 'react';
import { GitBranch, TerminalSquare } from 'lucide-react';
import { agentForSection } from './agents';
import { themes } from './themes';
import './StatusBar.css';

function StatusBar({ active, theme, setTheme }) {
  const agent = agentForSection(active);
  return (
    <div className="status-bar" role="region" aria-label="Status bar">
      <a href="https://github.com/VivanRajath/React-Portfolio" target="_blank" rel="noopener noreferrer">
        <GitBranch size={14} aria-hidden="true" />
        master
      </a>
      <span className="status-agent" style={{ '--agent': `var(--${agent.color})` }}>{agent.name} agent active</span>
      <button type="button" onClick={() => window.dispatchEvent(new Event('show-terminal'))}>
        <TerminalSquare size={14} aria-hidden="true" />
        Terminal
        <kbd>Ctrl `</kbd>
      </button>
      <label>
        <span className="status-theme-label">Theme</span>
        <select value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Theme">
          {themes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>
    </div>
  );
}

export default StatusBar;
