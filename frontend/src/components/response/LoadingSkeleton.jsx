import React from 'react';
export default function LoadingSkeleton() {
  return (
    <div className="loading-skeleton-wrapper">
      <div className="skeleton skeleton-heading" />
      <div className="skeleton skeleton-paragraph" />
      <div className="skeleton skeleton-paragraph short" />
      <div className="skeleton skeleton-heading" style={{width: '60%', marginTop: 20}} />
      <div className="skeleton skeleton-code" />
      <div className="skeleton skeleton-paragraph" />
    </div>
  );
}
