import React, { useEffect, useMemo, useRef, useState } from 'react';
import { matchesQuery, profile, projects, sections } from './data';
import { themes } from './themes';
import './CommandPalette.css';

const open = (url) => () => window.open(url, '_blank', 'noopener');

function CommandPalette({ actions, close }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const items = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/);
    const fixed = [
      ...sections.map((s) => ({ label: s.label, hint: 'Section', run: () => actions.goTo(s.id) })),
      { label: 'Agent Playground', hint: 'Action', run: actions.openPlayground },
      { label: 'Ask the assistant', hint: 'Action', run: actions.openChat },
      { label: 'Open resume', hint: 'Link', run: open(profile.resume) },
      { label: 'Open GitHub', hint: 'Link', run: open(profile.github) },
      { label: 'Open LinkedIn', hint: 'Link', run: open(profile.linkedin) },
      ...themes.map((t) => ({ label: t.name, hint: 'Theme', run: () => actions.setTheme(t.id) })),
    ].filter((item) => words.every((w) => `${item.label} ${item.hint}`.toLowerCase().includes(w)));
    const found = projects
      .filter((p) => matchesQuery(p, query))
      .map((p) => ({ label: p.title, hint: p.category, run: () => actions.openProject(p.id) }));
    return [...fixed, ...found];
  }, [query, actions]);

  // Focus the search on open, and give focus back on close.
  useEffect(() => {
    const previous = document.activeElement;
    inputRef.current.focus();
    return () => previous?.focus?.({ preventScroll: true });
  }, []);

  const move = (to) => {
    const next = Math.min(items.length - 1, Math.max(0, to));
    setActive(next);
    listRef.current.children[next]?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const choose = (item) => {
    close();
    // Run after the palette is gone, so focus and scrolling land on the page.
    setTimeout(item.run, 0);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowDown') move(active + 1);
    else if (e.key === 'ArrowUp') move(active - 1);
    else if (e.key === 'Enter') items[active] && choose(items[active]);
    else if (e.key !== 'Tab') return; // Tab stays inside: the input is the only stop.
    e.preventDefault();
  };

  return (
    <div className="palette-backdrop" onMouseDown={(e) => e.target === e.currentTarget && close()}>
      <div className="palette" role="dialog" aria-modal="true" aria-label="Search and commands">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search projects, sections and actions"
          role="combobox"
          aria-expanded="true"
          aria-controls="palette-list"
          aria-activedescendant={items[active] ? `palette-${active}` : undefined}
          aria-label="Search projects, sections and actions"
          autoComplete="off"
          spellCheck="false"
        />
        <ul id="palette-list" role="listbox" aria-label="Results" ref={listRef}>
          {items.map((item, i) => (
            <li
              key={`${item.hint}-${item.label}`}
              id={`palette-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseMove={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(item)}
            >
              <span>{item.label}</span>
              <span className="palette-hint">{item.hint}</span>
            </li>
          ))}
        </ul>
        {!items.length && (
          <p className="palette-empty">Nothing matches. Try a technology, such as Go or LangGraph.</p>
        )}
      </div>
    </div>
  );
}

export default CommandPalette;
