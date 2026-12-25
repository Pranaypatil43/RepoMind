import React, { useState } from 'react';

export default function ResponseCard({ badge = 'Public GitHub data', children }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    // copy visible text from the card body
    const text = document.querySelector('.response-card-body')?.innerText || '';
    navigator.clipboard.writeText(text).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="response-card">
      <div className="response-card-header">
        <div className="response-card-icon">&lt;/&gt;</div>
        <span className="response-card-title">RepoMind</span>
        <span className="response-card-badge">{badge}</span>
        <div className="response-card-actions">
          <button className="response-card-action-btn" title="Raw">{'{}'}</button>
          <button className="response-card-action-btn" title="Copy" onClick={handleCopy}>
            {copied ? '✓' : '⎘'}
          </button>
        </div>
      </div>
      <div className="response-card-subtitle">Repository answer</div>
      <div className="response-card-divider" />
      <div className="response-card-body">
        {children}
      </div>
    </div>
  );
}
