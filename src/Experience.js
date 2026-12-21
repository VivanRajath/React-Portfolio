import React from 'react';
import { education, experience } from './data';
import AgentSection from './AgentSection';
import './Experience.css';

function Timeline({ items }) {
  return (
    <ol className="timeline">
      {items.map((item) => (
        <li key={item.title}>
          <p className="timeline-date">
            {item.date}
            {item.date.endsWith('Present') && <span className="timeline-running">Running</span>}
          </p>
          <div>
            <h4>{item.title}</h4>
            <p className="timeline-place">{item.place}</p>
            {item.points && (
              <ul className="prose">
                {item.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function History() {
  return (
    <>
      <Timeline items={experience} />
      <h3 className="timeline-heading">Education</h3>
      <Timeline items={education} />
    </>
  );
}

function Experience() {
  return (
    <AgentSection id="experience" agent="career" title="Experience">
      <History />
    </AgentSection>
  );
}

export default Experience;
