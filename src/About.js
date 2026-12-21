import React from 'react';
import profileImage from './images/passport-vivan.jpg';
import { matchesQuery, profile, projects, skillGroups } from './data';
import AgentSection from './AgentSection';
import './About.css';

const projectCount = (skill) => projects.filter((p) => matchesQuery(p, `tech:${skill}`)).length;

function Skill({ name, showTech }) {
  const count = projectCount(name);
  if (!count) return <span className="tag tag-static">{name}</span>;
  return (
    <button
      type="button"
      className="tag"
      onClick={() => showTech(name)}
      aria-label={`${name}, ${count} ${count === 1 ? 'project' : 'projects'}`}
    >
      {name} <span className="tag-count">{count}</span>
    </button>
  );
}

export function Skills({ showTech }) {
  return (
    <dl className="skills">
      {skillGroups.map((group) => (
        <div key={group.label}>
          <dt>{group.label}</dt>
          <dd>
            <ul className="tag-list">
              {group.items.map((skill) => (
                <li key={skill}><Skill name={skill} showTech={showTech} /></li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function About({ showTech }) {
  return (
    <AgentSection id="about" agent="profile" title="About">
      <div className="about">
        <img src={profileImage} alt={profile.fullName} className="about-photo" loading="lazy" />
        <div className="about-text prose">
          <p>
            I&apos;m {profile.fullName}, an AI engineer in Bengaluru who builds prompt-to-app and
            coding-agent platforms end to end.
          </p>
          <p>
            I built Monarch, a self-hosted cloud IDE that runs any GitHub repository in a
            resource-capped Docker sandbox while a multi-agent team edits it in place. I also wrote
            jr-arch, an open-source coding-agent CLI with multi-provider model routing and
            guardrails enforced in code, and I contribute to Lyzr&apos;s open-gitagent.
          </p>
          <p>
            At Lens and Layers I am the sole engineer on an ERP used across 5 distribution sectors
            and an offline point-of-sale app used by 3 retail shops.
          </p>
        </div>
      </div>

      <h3 id="skills" className="about-skills-title">Skills and tools</h3>
      <p className="about-skills-intro">
        A number shows how many projects here use it. Select one to see them.
      </p>
      <Skills showTech={showTech} />
    </AgentSection>
  );
}

export default About;
