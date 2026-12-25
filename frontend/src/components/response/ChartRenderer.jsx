import React from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts';

const COLORS = ['#a78bfa', '#7c3aed', '#34d399', '#60a5fa', '#f97316', '#f43f5e', '#facc15', '#22d3ee'];

export default function ChartRenderer({ chartType, data }) {
  if (!data || !data.length) return null;

  if (chartType === 'bar') {
    return (
      <div style={{width: '100%', height: 280, marginBottom: 16}}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" tick={{fontSize: 12, fill: 'var(--muted)'}} />
            <YAxis tick={{fontSize: 12, fill: 'var(--muted)'}} />
            <Tooltip contentStyle={{background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)'}} />
            <Legend />
            <Bar dataKey="value">
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  // donut or pie
  const innerRadius = chartType === 'donut' ? 50 : 0;
  return (
    <div style={{width: '100%', height: 280, marginBottom: 16}}>
      <ResponsiveContainer>
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={innerRadius} outerRadius={100}>
            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip contentStyle={{background: 'var(--card-bg)', border: '1px solid var(--border)', color: 'var(--text)'}} />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
