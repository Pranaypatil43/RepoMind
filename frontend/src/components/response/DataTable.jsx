import React from 'react';
export default function DataTable({ headers, rows }) {
  if (!headers || !rows) return null;
  return (
    <div style={{overflowX: 'auto', marginBottom: 16}}>
      <table className="data-table">
        <thead>
          <tr>{headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className={i % 2 === 1 ? 'row-alt' : ''}>
              {row.map((cell, j) => <td key={j}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
