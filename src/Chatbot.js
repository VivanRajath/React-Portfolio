import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { askAssistant } from './assistant';
import { profile } from './data';
import './Chatbot.css';

const SUGGESTIONS = [
  'Show all projects',
  'What are his skills?',
  'What agentic AI has he built?',
  'Work experience',
  'Developer tools',
  'Publications',
  'Tell me about hackathons',
  'Contact',
];

const LINK_LABELS = [
  ['github.com', 'View code'],
  ['huggingface.co', 'Model weights'],
  ['npmjs.com', 'npm package'],
  ['pypi.org', 'PyPI package'],
  ['thegrenze.com', 'Read paper'],
  ['notion.so', 'Read write-up'],
  ['t.me', 'Try the bot'],
  ['colab', 'Open notebook'],
  ['render.com', 'Live demo'],
  ['drive.google.com', 'View file'],
  ['linkedin.com', 'LinkedIn'],
];

const linkLabel = (url) => LINK_LABELS.find(([host]) => url.includes(host))?.[1] || 'Open link';

// Bold, italics and links become React elements. Replies are never put in the
// page as raw HTML, so nothing in a reply can run as markup.
export function formatReply(text) {
  return text.split(/(https?:\/\/[^\s)\]>*]+|\*\*.+?\*\*|\*[^*\n]+\*)/g).map((part, i) => {
    if (/^https?:\/\//.test(part)) {
      const url = part.replace(/[.,;:!?]+$/, '');
      return (
        <React.Fragment key={i}>
          <a href={url} target="_blank" rel="noopener noreferrer">{linkLabel(url)}</a>
          {part.slice(url.length)}
        </React.Fragment>
      );
    }
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(part)) return <em key={i}>{part.slice(1, -1)}</em>;
    return part;
  });
}

// The backend lists projects as numbered lines after "Projects (18 total):".
const projectNames = (text) =>
  text.includes('Projects (') && text.includes('total):')
    ? text.split('\n').filter((l) => /^\d+\.\s/.test(l)).map((l) => l.replace(/^\d+\.\s/, '').trim())
    : [];

function Choices({ items, onChoose, label }) {
  return (
    <ul className="tag-list" aria-label={label}>
      {items.map((item) => (
        <li key={item}>
          <button type="button" className="tag" onClick={() => onChoose(item)}>{item}</button>
        </li>
      ))}
    </ul>
  );
}

function Chatbot({ isOpen, setIsOpen }) {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi, I'm Vivan's AI assistant. Ask me anything about his projects, skills, experience or research.",
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading, isOpen]);

  // Focus the question box on open, and give focus back on close.
  useEffect(() => {
    if (!isOpen) return undefined;
    const previous = document.activeElement;
    inputRef.current.focus({ preventScroll: true });
    return () => previous?.focus?.({ preventScroll: true });
  }, [isOpen]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || loading) return;
    // Recent turns let the backend handle follow-up questions.
    const history = messages.slice(-8);
    setMessages((prev) => [...prev, { sender: 'user', text: question }]);
    setInput('');
    setLoading(true);
    let reply;
    try {
      reply = await askAssistant(question, history);
    } catch (err) {
      console.error('Assistant request failed:', err);
      reply = `The assistant is not responding. Try again in a minute, or email ${profile.email}.`;
    }
    setMessages((prev) => [...prev, { sender: 'bot', text: reply }]);
    setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <aside className="chat" aria-label="AI assistant" onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}>
      <header className="chat-header">
        <h2>Vivan&apos;s AI assistant</h2>
        <button type="button" className="icon-button" onClick={() => setIsOpen(false)} aria-label="Close assistant">
          <X size={18} aria-hidden="true" />
        </button>
      </header>

      <div className="chat-messages" ref={scrollRef} role="log">
        {messages.map((msg, i) => {
          if (msg.sender === 'user') {
            return <div key={i} className="chat-message chat-user">{msg.text}</div>;
          }
          const names = projectNames(msg.text);
          return (
            <div key={i} className="chat-message">
              {names.length ? (
                <Choices items={names} label="Projects" onChoose={(name) => send(`Tell me about ${name} project`)} />
              ) : (
                formatReply(msg.text)
              )}
            </div>
          );
        })}
        {loading && <div className="chat-loading">Thinking...</div>}
        {messages.length === 1 && <Choices items={SUGGESTIONS} label="Questions to try" onChoose={send} />}
      </div>

      <form
        className="chat-form"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about projects or experience"
          aria-label="Your question"
        />
        <button type="submit" className="button button-primary" disabled={loading || !input.trim()}>Send</button>
      </form>
    </aside>
  );
}

export default Chatbot;
