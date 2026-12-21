import React from 'react';
import { awards } from './data';
import AgentSection from './AgentSection';
import './Credentials.css';

function Credentials() {
  return (
    <AgentSection id="credentials" agent="research" title="Awards">
      <ul className="credentials">
        {awards.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p className="credential-text">{item.text}</p>
          </li>
        ))}
      </ul>
    </AgentSection>
  );
}

export default Credentials;
