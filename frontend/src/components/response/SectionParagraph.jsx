import React from 'react';
import ReactMarkdown from 'react-markdown';
export default function SectionParagraph({ content }) {
  return <div className="section-paragraph"><ReactMarkdown>{content || ''}</ReactMarkdown></div>;
}
