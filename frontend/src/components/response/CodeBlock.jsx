import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

export default function CodeBlock({ language, content, file }) {
  const [copied, setCopied] = useState(false);
  const isDark = !document.documentElement.hasAttribute('data-theme') || document.documentElement.getAttribute('data-theme') !== 'light';

  const handleCopy = () => {
    navigator.clipboard.writeText(content || '').then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="code-block-wrapper">
      {file && <div className="code-file-tab">{file}</div>}
      <div style={{position: 'relative'}}>
        <button className="copy-btn" onClick={handleCopy} title="Copy code">
          {copied ? <Check size={14} /> : <Copy size={14} />}
        </button>
        {language && <span className="code-lang-badge">{language}</span>}
        <SyntaxHighlighter
          language={language || 'text'}
          style={isDark ? vscDarkPlus : vs}
          customStyle={{margin: 0, borderRadius: file ? '0 0 8px 8px' : '8px', fontSize: 13, maxHeight: '500px', overflowY: 'auto'}}
          showLineNumbers
          wrapLongLines
        >
          {content || ''}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
