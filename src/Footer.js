import React from 'react';
import { profile } from './data';
import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <p>&copy; {new Date().getFullYear()} {profile.name}</p>
      <nav aria-label="Elsewhere">
        <a href={profile.github} target="_blank" rel="noopener noreferrer">GitHub</a>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
        <a href={profile.resume} target="_blank" rel="noopener noreferrer">Resume</a>
        <a href="https://github.com/VivanRajath/React-Portfolio" target="_blank" rel="noopener noreferrer">Source code</a>
      </nav>
    </footer>
  );
}

export default Footer;
