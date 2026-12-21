import React, { useEffect, useRef, useState } from 'react';
import { Skills } from './About';
import { askAssistant } from './assistant';
import { formatReply } from './Chatbot';
import { ContactDetails } from './Contact';
import { findProject, matchesQuery, profile, projects } from './data';
import { History } from './Experience';
import { ProjectDetail } from './Project';
import { Findings } from './Publication';

function ProjectPicks({ found, start }) {
  return (
    <ul className="jobs" aria-label="Projects found">
      {found.map((p) => (
        <li key={p.id}>
          <button type="button" onClick={() => start(`Open ${p.title}`)}>
            <strong>{p.title}</strong>
            <span className="job-text">{p.tagline || p.category}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Asks the live assistant once. chat keeps earlier turns, so follow-ups work.
function LiveAnswer({ question, chat }) {
  const [reply, setReply] = useState(null);
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    askAssistant(question, chat.current.slice(-8))
      .then((answer) => {
        chat.current.push({ sender: 'user', text: question }, { sender: 'bot', text: answer });
        setReply(answer);
      })
      .catch(() => setReply(`The assistant is not responding. Try again in a minute, or email ${profile.email}.`));
  }, [question, chat]);
  return <div className="run-reply">{reply === null ? 'Thinking...' : formatReply(reply)}</div>;
}

// The full result of a run, shown inside the playground.
function AgentOutput({ plan, start, chat }) {
  const { kind, value, label } = plan.action;
  const showTech = (tech) => start(`Projects using ${tech}`);

  if (plan.scope) {
    return (
      <div className="run-picks">
        {['Show me the AI agents he has built', 'Walk me through his experience', 'Put me in contact with him'].map((task) => (
          <button key={task} type="button" className="button" onClick={() => start(task)}>{task}</button>
        ))}
      </div>
    );
  }
  if (plan.blocked) {
    return <button type="button" className="button" onClick={() => start('Open jr-arch')}>See jr-arch, where these rules come from</button>;
  }
  if (kind === 'chat') return <LiveAnswer question={value} chat={chat} />;
  if (kind === 'link') {
    return <a className="button button-primary" href={value} target="_blank" rel="noopener noreferrer">{label}</a>;
  }
  if (kind === 'project') {
    return <div className="run-project"><ProjectDetail project={findProject(value)} showTech={showTech} /></div>;
  }
  if (kind === 'filter') return <ProjectPicks found={projects.filter((p) => matchesQuery(p, value))} start={start} />;
  if (kind === 'category') return <ProjectPicks found={projects.filter((p) => p.category === value)} start={start} />;
  if (value === 'projects') return <ProjectPicks found={projects} start={start} />;
  if (value === 'skills') return <Skills showTech={showTech} />;
  if (value === 'experience') return <History />;
  if (value === 'publications') return <Findings />;
  if (value === 'contact') return <ContactDetails />;
  return <p className="prose">{profile.summary}</p>;
}

export default AgentOutput;
