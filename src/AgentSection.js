import React, { createContext, useContext } from 'react';
import { findAgent } from './agents';

// The id of the section in view.
export const ActiveSection = createContext('home');

// A page section run by one agent. Its heading is a node on the wire that runs
// down the page, and the node lights up while the section is in view.
function AgentSection({ id, agent: agentId, title, children }) {
  const active = useContext(ActiveSection) === id;
  const agent = findAgent(agentId);
  return (
    <section
      id={id}
      className={`section ${active ? 'section-active' : ''}`}
      style={{ '--agent': `var(--${agent.color})` }}
    >
      <h2>{title}</h2>
      <p className="section-agent"><strong>{agent.name} agent.</strong> {agent.role}</p>
      {children}
    </section>
  );
}

export default AgentSection;
