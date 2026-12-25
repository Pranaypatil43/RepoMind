import React from 'react';
import { FileCode } from 'lucide-react';
export default function FileReference({ path, description }) {
  return (
    <div className="file-ref">
      <FileCode size={15} style={{flexShrink: 0, color: 'var(--accent)'}} />
      <span className="file-ref-path">{path}</span>
      {description && <span className="file-ref-desc">{description}</span>}
    </div>
  );
}
