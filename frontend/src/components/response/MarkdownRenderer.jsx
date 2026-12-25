import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import MermaidDiagram from './MermaidDiagram';

export default function MarkdownRenderer({ content }) {
  if (!content) return null;
  const isDark = document.body.dataset.theme !== 'light';

  const components = {
    code({ node, inline, className, children, ...props }) {
      const match = /language-(\w+)/.exec(className || '');
      const lang = match ? match[1] : '';
      const codeString = String(children).replace(/\n$/, '');

      if (!inline && lang === 'mermaid') {
        return <MermaidDiagram content={codeString} />;
      }

      if (!inline && lang) {
        return (
          <div className="code-block-wrapper">
            <div className="code-block-header">
              <span className="code-lang-label">{lang}</span>
              <CopyButton text={codeString} />
            </div>
            <SyntaxHighlighter
              style={isDark ? vscDarkPlus : vs}
              language={lang}
              PreTag="div"
              {...props}
            >
              {codeString}
            </SyntaxHighlighter>
          </div>
        );
      }

      return <code className={className} {...props}>{children}</code>;
    },
    h1: ({ children }) => <h1 className="md-h1">{children}</h1>,
    h2: ({ children }) => <h2 className="md-h2">{children}</h2>,
    h3: ({ children }) => <h3 className="md-h3">{children}</h3>,
    table: ({ children }) => <div className="md-table-wrapper"><table className="md-table">{children}</table></div>,
    blockquote: ({ children }) => <blockquote className="md-blockquote">{children}</blockquote>,
    a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  };

  return (
    <div className="markdown-body">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };
  return (
    <button className="copy-btn" onClick={handleCopy}>
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  );
}
