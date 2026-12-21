import React, { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';

const TEXT = { idle: 'Copy', copied: 'Copied', failed: 'Select the text to copy it' };

function CopyButton({ text, label }) {
  const [state, setState] = useState('idle');

  useEffect(() => {
    if (state === 'idle') return undefined;
    const timer = setTimeout(() => setState('idle'), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
  };

  const Icon = state === 'copied' ? Check : Copy;
  return (
    <button type="button" className="copy-button" onClick={copy} title={`Copy ${label}`}>
      <Icon size={16} aria-hidden="true" />
      <span aria-live="polite">{TEXT[state]}</span>
    </button>
  );
}

export default CopyButton;
