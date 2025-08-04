import React, { useState, useEffect, useRef } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import './App.css';

const nodes = ['A', 'B', 'C', 'D', 'E'];
const links = [
  { from: 'A', to: 'B' },
  { from: 'A', to: 'C' },
  { from: 'B', to: 'D' },
  { from: 'C', to: 'D' },
  { from: 'C', to: 'E' },
  { from: 'D', to: 'E' }
];
const positions = {
  A: { x: 100, y: 100 }, B: { x: 300, y: 100 },
  C: { x: 100, y: 300 }, D: { x: 300, y: 300 },
  E: { x: 500, y: 200 },
};

function App() {
  const [state, setState] = useState(null);
  const [playing, setPlaying] = useState(false);
  const intervalRef = useRef();

  const fetchState = async () => {
    const res = await fetch('http://localhost:3001/api/state');
    const data = await res.json();
    setState(data);
  };

  const start = () => {
    fetchState();
    intervalRef.current = setInterval(fetchState, 1000);
    setPlaying(true);
  };

  const pause = () => {
    clearInterval(intervalRef.current);
    setPlaying(false);
  };

  return (
    <div className="App">
      <h1>Network Traffic Simulator</h1>
      <h3>Time Slot: {state?.slot}</h3>
      <button onClick={start} disabled={playing}>Start</button>
      <button onClick={pause} disabled={!playing}>Pause</button>

      <h3>Node Traffic Load</h3>
      <ResponsiveContainer width="90%" height={200}>
        <BarChart data={state ? nodes.map(n => ({ node: n, value: state.nodeLoads[n] })) : []}>
          <XAxis dataKey="node" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#00ff99" />
        </BarChart>
      </ResponsiveContainer>

      <h3>Link Utilization</h3>
      <ResponsiveContainer width="90%" height={200}>
        <BarChart data={state ? links.map(l => ({
          link: `${l.from}-${l.to}`,
          value: state.linkLoads[`${l.from}-${l.to}`] || state.linkLoads[`${l.to}-${l.from}`]
        })) : []}>
          <XAxis dataKey="link" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>

      <svg width={600} height={400} style={{ border: "1px solid #444", marginTop: 20 }}>
        {links.map((l, i) => {
          const a = positions[l.from], b = positions[l.to];
          return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#888" strokeWidth="2" />;
        })}
        {nodes.map(n => {
          const p = positions[n];
          return (
            <g key={n}>
              <circle cx={p.x} cy={p.y} r="12" fill="#00bfff" />
              <text x={p.x} y={p.y - 15} textAnchor="middle" fill="#fff">{n}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default App;
