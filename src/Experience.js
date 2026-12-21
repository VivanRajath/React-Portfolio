import React from 'react';
import { education, experience } from './data';
import './Experience.css';

function Timeline({ items }) {
  return (
    <ol className="timeline">
      {items.map((item) => (
        <li key={item.title}>
          <p className="timeline-date">{item.date}</p>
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

function Experience() {
  return (
    <section id="experience" className="section">
      <h2>Experience</h2>
      <Timeline items={experience} />
      <h3 className="timeline-heading">Education</h3>
      <Timeline items={education} />
    </section>
  );
}

export default Experience;
