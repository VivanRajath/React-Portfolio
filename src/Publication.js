import React from 'react';
import { openSource, publications } from './data';
import AgentSection from './AgentSection';
import './Publication.css';

export function Findings() {
  return (
    <>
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
    </>
  );
}

function Publication() {
  return (
    <AgentSection id="publications" agent="research" title="Publications">
      <Findings />
    </AgentSection>
  );
}

export default Publication;
