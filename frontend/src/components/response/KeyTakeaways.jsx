import React from 'react';
import { Lightbulb } from 'lucide-react';
export default function KeyTakeaways({ items }) {
  if (!items || !items.length) return null;
  return (
    <div className="key-takeaways-card">
      <div className="key-takeaways-header">
        <Lightbulb size={18} style={{color: '#f59e0b'}} />
        <span>Key Takeaways</span>
      </div>
      <ol className="key-takeaways-list">
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ol>
    </div>
  );
}
