import React from 'react';

export default function LoadingSkeleton() {
  return (
    <div style={{padding: '16px'}}>
      {[1, 2, 3].map(i => (
        <div key={i} style={{height: 16,
          background: 'var(--border)',
          borderRadius: 4,
          marginBottom: 12,
          opacity: 0.6,
          animation: 'pulse 1.5s ease-in-out infinite',
          width: i === 3 ? '60%' : '100%',}} />
      ))}
    </div>
  );
}
