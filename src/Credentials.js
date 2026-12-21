import React from 'react';
import { awards } from './data';
import './Credentials.css';

function Credentials() {
  return (
    <section id="credentials" className="section">
      <h2>Awards</h2>
      <ul className="credentials">
        {awards.map((item) => (
          <li key={item.title}>
            <h3>{item.title}</h3>
            <p className="credential-text">{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default Credentials;
