import React, { useEffect, useRef, useState } from 'react';
import mermaid from 'mermaid';

let mermaidInitialized = false;

function sanitizeMermaid(raw) {
  return raw
    .split('\n')
    // Remove %% comment lines
    .filter(line => !line.trim().startsWith('%%'))
    // Remove inline %% comments
    .map(line => line.includes('%%') ? line.slice(0, line.indexOf('%%')).trimEnd() : line)
    .join('\n')
    // Replace -->|label| with -- label -->
    .replace(/-->\|([^|]+)\|/g, '-- $1 -->')
    // Quote any node label [...] that contains special chars: ( ) % & | < > ; , / \
    .replace(/\[([^\]]+)\]/g, (match, inner) => {
      if (/[()%&|<>;,\/\\]/.test(inner) && !inner.startsWith('"')) {
        return `["${inner.replace(/"/g, "'")}"]`;
      }
      return match;
    })
    .trim();
}

export default function MermaidDiagram({ content }) {
  const ref = useRef(null);
  const [error, setError] = useState(false);
  const [rawContent, setRawContent] = useState('');

  useEffect(() => {
    setError(false);
    setRawContent(content || '');

    const isDark = document.body.dataset.theme !== 'light';
    if (!mermaidInitialized) {
      mermaid.initialize({
        startOnLoad: false,
        theme: isDark ? 'dark' : 'default',
        securityLevel: 'loose',
        flowchart: { htmlLabels: true, curve: 'basis' },
      });
      mermaidInitialized = true;
    }
    if (!ref.current || !content) return;

    const cleaned = sanitizeMermaid(content);
    const id = 'mermaid-' + Math.random().toString(36).slice(2);
    ref.current.innerHTML = `<div class="mermaid" id="${id}">${cleaned}</div>`;

    mermaid.run({ nodes: [ref.current.querySelector('.mermaid')] })
      .catch(() => setError(true));
  }, [content]);

  if (error) {
    return (
      <div className="mermaid-fallback">
        <div className="mermaid-fallback-icon">⬡</div>
        <div className="mermaid-fallback-text">
          Diagram could not render — the AI generated an unsupported syntax.
        </div>
      </div>
    );
  }

  return <div className="mermaid-wrapper" ref={ref} />;
}
