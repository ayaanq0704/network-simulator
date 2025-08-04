const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

app.use(cors());

const nodes = ['A', 'B', 'C', 'D', 'E'];
const links = [
  { from: 'A', to: 'B', capacity: 100 },
  { from: 'A', to: 'C', capacity: 80 },
  { from: 'B', to: 'D', capacity: 70 },
  { from: 'C', to: 'D', capacity: 90 },
  { from: 'C', to: 'E', capacity: 100 },
  { from: 'D', to: 'E', capacity: 60 }
];

const trafficRates = {
  "08:00": { A: 50, B: 30, C: 40, D: 20, E: 60 },
  "08:15": { A: 55, B: 35, C: 45, D: 25, E: 65 },
  "08:30": { A: 60, B: 40, C: 50, D: 30, E: 70 },
  "08:45": { A: 55, B: 35, C: 45, D: 25, E: 65 }
};

let slotIndex = 0;
const timeSlots = Object.keys(trafficRates);
let currentSlot = timeSlots[slotIndex];

const linkLoads = {};
const nodeLoads = {};

links.forEach(link => {
  linkLoads[`${link.from}-${link.to}`] = 0;
});
nodes.forEach(node => {
  nodeLoads[node] = 0;
});

const graph = {};
nodes.forEach(n => graph[n] = []);
links.forEach(({ from, to }) => {
  graph[from].push(to);
  graph[to].push(from);
});

function findShortestPath(src, dst) {
  const queue = [[src]];
  const visited = new Set();

  while (queue.length) {
    const path = queue.shift();
    const node = path[path.length - 1];
    if (node === dst) return path;
    if (!visited.has(node)) {
      visited.add(node);
      for (const neighbor of graph[node]) {
        queue.push([...path, neighbor]);
      }
    }
  }
  return [];
}

function stepSimulation() {
  currentSlot = timeSlots[slotIndex];
  const rates = trafficRates[currentSlot];

  nodes.forEach(n => nodeLoads[n] = 0);
  Object.keys(linkLoads).forEach(k => linkLoads[k] = 0);

  for (const src of nodes) {
    const packets = rates[src];
    nodeLoads[src] = packets;

    for (let i = 0; i < packets; i++) {
      let dst = src;
      while (dst === src) {
        dst = nodes[Math.floor(Math.random() * nodes.length)];
      }

      const path = findShortestPath(src, dst);
      for (let j = 0; j < path.length - 1; j++) {
        const a = path[j], b = path[j + 1];
        const key = `${a}-${b}`;
        if (linkLoads[key] !== undefined) linkLoads[key]++;
        else linkLoads[`${b}-${a}`]++;
      }
    }
  }

  slotIndex = (slotIndex + 1) % timeSlots.length;
}

setInterval(stepSimulation, 1000);

app.get('/api/state', (req, res) => {
  res.json({
    slot: currentSlot,
    nodeLoads,
    linkLoads
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
