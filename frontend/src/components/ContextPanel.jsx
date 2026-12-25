import React, { useMemo } from 'react';
import { useRepo } from '../context/RepoContext';

function parseTOC(text) {
  if (!text || typeof text !== 'string') return [];
  const lines = text.split('\n');
  const headings = [];
  for (const line of lines) {
    const m = line.match(/^(#{1,3})\s+(.+)/);
    if (m) {
      headings.push({ level: m[1].length, text: m[2].trim() });
    }
  }
  return headings.slice(0, 10);
}

export default function ContextPanel({ responseText, sourceRefs, badge }) {
  const { repoData } = useRepo();

  const toc = useMemo(() => {
    if (typeof responseText === 'string') return parseTOC(responseText);
    if (Array.isArray(responseText)) {
      const combined = responseText.map(s => (typeof s === 'string' ? s : s?.content || s?.text || '')).join('\n');
      return parseTOC(combined);
    }
    return [];
  }, [responseText]);

  if (!repoData) return null;
  if (toc.length === 0 && (!sourceRefs || sourceRefs.length === 0)) return null;

  return (
    <aside className="page-sidebar">
      {toc.length > 0 && (
        <>
          <div className="context-panel-label">≡ On This Page</div>
          {toc.map((h, i) => (
            <span key={i} className="context-toc-item" style={{ paddingLeft: (h.level - 1) * 10 }}>
              {h.text}
            </span>
          ))}
        </>
      )}

      {sourceRefs && sourceRefs.length > 0 && (
        <>
          <div className="context-divider" />
          <div className="context-panel-label">Source References</div>
          {sourceRefs.map((ref, i) => (
            <div key={i} className="source-ref-item">{ref}</div>
          ))}
        </>
      )}
    </aside>
  );
}
