import React from 'react';
import { ChevronRight } from 'lucide-react';
export default function SectionBulletList({ items }) {
  if (!items || !items.length) return null;
  return (
    <ul className="bullet-list">
      {items.map((item, i) => (
        <li key={i} className="bullet-list-item">
          <ChevronRight size={14} className="bullet-icon" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
