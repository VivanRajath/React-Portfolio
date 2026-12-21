import React from 'react';
import Terminal from './Terminal';
import { profile } from './data';
import './Hero.css';

function Hero({ actions, theme, ready }) {
  return (
    <section id="home" className="hero">
      <div className="hero-intro">
        <h1>{profile.name}</h1>
        <p className="hero-role">{profile.role}</p>
        <p className="hero-summary">{profile.summary}</p>
        <div className="button-row">
          <a href="#projects" className="button button-primary">See the work</a>
          <button type="button" className="button" onClick={actions.openPlayground}>Agent Playground</button>
          <a href={profile.resume} className="button" target="_blank" rel="noopener noreferrer">Open resume</a>
        </div>
        <p className="hero-links">
          <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href={`mailto:${profile.email}`}>Email</a>
        </p>
      </div>
      <Terminal actions={actions} theme={theme} ready={ready} />
    </section>
  );
}

export default Hero;
