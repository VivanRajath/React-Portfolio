import React from 'react';
import { openSource, publications } from './data';
import './Publication.css';

function Publication() {
  return (
    <section id="publications" className="section">
      <h2>Publications</h2>
      <ul className="publications">
        {publications.map((pub) => (
          <li key={pub.id}>
            <h3>
              <a href={pub.link} target="_blank" rel="noopener noreferrer">{pub.title}</a>
            </h3>
            <p>{pub.venue}, {pub.year}</p>
          </li>
        ))}
      </ul>

      <h3 className="publications-heading">Open source contributions</h3>
      <ul className="publications">
        {openSource.map((item) => (
          <li key={item.link}>
            <h4>
              <a href={item.link} target="_blank" rel="noopener noreferrer">{item.title}</a>
            </h4>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Publication;
