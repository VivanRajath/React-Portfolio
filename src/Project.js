import React, { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import CopyButton from './CopyButton';
import { categories, matchesQuery, projects, realLinks, slug } from './data';
import ProjectArt from './ProjectArt';
import './Project.css';

const WIDE = '(min-width: 900px)';

function useIsWide() {
  const [wide, setWide] = useState(() => !window.matchMedia || window.matchMedia(WIDE).matches);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const media = window.matchMedia(WIDE);
    const update = () => setWide(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return wide;
}

function commandFor(project) {
  if (project.install) return project.install;
  const repo = project.links.find((l) => l.url.startsWith('https://github.com/'));
  return repo ? `git clone ${repo.url}.git` : null;
}

function ProjectDetail({ project, showTech }) {
  const links = realLinks(project.links);
  const command = commandFor(project);
  return (
    <article className="project-detail" aria-label={project.title}>
      {project.imageUrl ? (
        <img src={project.imageUrl} alt={`Results from ${project.title}`} className="project-plot" />
      ) : (
        <ProjectArt id={project.id} />
      )}
      <div className="project-body">
        <h3>{project.title}</h3>
        {project.tagline && <p className="project-tagline">{project.tagline}</p>}
        <p className="project-description prose">{project.description}</p>
        {project.points && (
          <ul className="project-points prose">
            {project.points.map((point) => <li key={point}>{point}</li>)}
          </ul>
        )}

        <ul className="tag-list" aria-label="Built with">
          {project.technologies.map((tech) => (
            <li key={tech}>
              <button type="button" className="tag" onClick={() => showTech(tech)} title={`Show projects that use ${tech}`}>
                {tech}
              </button>
            </li>
          ))}
        </ul>

        {command && (
          <div className="command">
            <code>{command}</code>
            <CopyButton text={command} label="command" />
          </div>
        )}

        {links.length > 0 && (
          <div className="button-row">
            {links.map((link) => (
              <a key={link.url} href={link.url} className="button" target="_blank" rel="noopener noreferrer">
                {link.label}
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

function Projects({ selectedId, selectProject, jump, category, setCategory, query, setQuery, showTech }) {
  const wide = useIsWide();
  // On small screens the detail opens under its row, so it can also be closed.
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setCollapsed(false), [selectedId, jump]);

  const searched = projects.filter((p) => matchesQuery(p, query));
  const visible = searched.filter((p) => category === 'All' || p.category === category);
  const selected = visible.find((p) => p.id === selectedId) || visible[0];

  const choose = (project) => {
    if (project === selected && !wide) {
      setCollapsed(!collapsed);
    } else {
      setCollapsed(false);
      selectProject(project.id);
    }
  };

  const clear = () => {
    setQuery('');
    setCategory('All');
  };

  return (
    <section id="projects" className="section">
      <h2>Work</h2>
      <p className="section-intro prose">
        Coding agents, developer tools, RAG applications and ML research. Select a
        technology to see everything built with it.
      </p>

      <div className="project-controls">
        <div className="project-search">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter, or try tech:go"
            aria-label="Filter projects"
            autoComplete="off"
            spellCheck="false"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} aria-label="Clear filter">
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="project-categories" role="group" aria-label="Category">
          {['All', ...categories].map((c) => (
            <button
              key={c}
              type="button"
              className={`category cat-${slug(c)}`}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}{' '}
              <span className="category-count">
                {c === 'All' ? searched.length : searched.filter((p) => p.category === c).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <div className="explorer">
          <ul className="project-list">
            {visible.map((p) => {
              const active = p === selected;
              const open = active && !collapsed;
              return (
                <li key={p.id} className={`cat-${slug(p.category)}`}>
                  <button
                    type="button"
                    className="project-row"
                    aria-current={active || undefined}
                    aria-expanded={wide ? undefined : open}
                    onClick={() => choose(p)}
                  >
                    <span>{p.title}</span>
                    <span className="project-row-category">{p.category}</span>
                  </button>
                  {!wide && open && <ProjectDetail project={p} showTech={showTech} />}
                </li>
              );
            })}
          </ul>
          {wide && <ProjectDetail key={selected.id} project={selected} showTech={showTech} />}
        </div>
      ) : (
        <div className="project-empty">
          <p>No projects match this filter.</p>
          <button type="button" className="button" onClick={clear}>Show all projects</button>
        </div>
      )}
    </section>
  );
}

export default Projects;
