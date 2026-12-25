import React from 'react';
import ReactMarkdown from 'react-markdown';
import MarkdownRenderer from './MarkdownRenderer';
import SectionHeading from './SectionHeading';
import SectionParagraph from './SectionParagraph';
import SectionBulletList from './SectionBulletList';
import CodeBlock from './CodeBlock';
import MermaidDiagram from './MermaidDiagram';
import DataTable from './DataTable';
import ChartRenderer from './ChartRenderer';
import FileReference from './FileReference';
import KeyTakeaways from './KeyTakeaways';
import BadgeList from './BadgeList';

export default function ResponseRenderer({ sections }) {
  if (!sections) return null;
  if (typeof sections === 'string') {
    return <MarkdownRenderer content={sections} />;
  }
  if (!Array.isArray(sections)) {
    // Plain string fallback
    return <MarkdownRenderer content={String(sections)} />;
  }
  return (
    <div className="response-renderer">
      {sections.map((section, i) => {
        const key = i;
        switch (section.type) {
          case 'heading': return <SectionHeading key={key} content={section.content} />;
          case 'paragraph': return <SectionParagraph key={key} content={section.content} />;
          case 'bullet_list': return <SectionBulletList key={key} items={section.items} />;
          case 'code': return <CodeBlock key={key} language={section.language} content={section.content} file={section.file} />;
          case 'mermaid': return <MermaidDiagram key={key} content={section.content} />;
          case 'table': return <DataTable key={key} headers={section.headers} rows={section.rows} />;
          case 'chart': return <ChartRenderer key={key} chartType={section.chart_type} data={section.data} />;
          case 'file_reference': return <FileReference key={key} path={section.path} description={section.description} />;
          case 'key_takeaways': return <KeyTakeaways key={key} items={section.items} />;
          case 'badge_list': return <BadgeList key={key} items={section.items} />;
          default: return <SectionParagraph key={key} content={JSON.stringify(section)} />;
        }
      })}
    </div>
  );
}
