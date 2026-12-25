import React from 'react';
export default function BadgeList({ items }) {
  if (!items || !items.length) return null;
  return (
    <div className="badge-list">
      {items.map((item, i) => (
        <span
          key={i}
          className="badge"
          style={item.color ? { background: item.color + '22', color: item.color, borderColor: item.color + '55' } : {}}
        >
          {item.label}
        </span>
      ))}
    </div>
  );
}
