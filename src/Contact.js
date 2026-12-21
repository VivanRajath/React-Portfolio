import React from 'react';
import CopyButton from './CopyButton';
import { profile } from './data';
import AgentSection from './AgentSection';
import './Contact.css';

export function ContactDetails() {
  return (
    <>
      <div className="contact-email">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <CopyButton text={profile.email} label="email address" />
      </div>
      <p className="contact-details">
        <a href={`tel:${profile.phone.replace(/\s/g, '')}`}>{profile.phone}</a>
        <span>{profile.location}</span>
      </p>
    </>
  );
}

function Contact({ openChat }) {
  return (
    <AgentSection id="contact" agent="contact" title="Contact">
      <p className="section-intro prose">
        This is where the agents stop and a person takes over. Vivan is available for
        opportunities. For quick questions, the AI assistant answers any time.
      </p>
      <ContactDetails />
      <button type="button" className="button" onClick={openChat}>Ask the assistant</button>
    </AgentSection>
  );
}

export default Contact;
