import React from 'react';
import CopyButton from './CopyButton';
import { profile } from './data';
import './Contact.css';

function Contact({ openChat }) {
  return (
    <section id="contact" className="section">
      <h2>Contact</h2>
      <p className="section-intro prose">
        Available for opportunities. For quick questions about projects or experience, the AI
        assistant answers any time.
      </p>
      <div className="contact-email">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <CopyButton text={profile.email} label="email address" />
      </div>
      <p className="contact-details">
        <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
        <span>{profile.location}</span>
      </p>
      <button type="button" className="button" onClick={openChat}>Ask the assistant</button>
    </section>
  );
}

export default Contact;
