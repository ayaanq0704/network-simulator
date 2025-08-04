// src/utils/dijkstra.js
export function dijkstra(nodes, links, startNode) {
  const distances = {};
  const previous = {};
  const visited = new Set();

  nodes.forEach((node) => {
    distances[node] = Infinity;
    previous[node] = null;
  });
  distances[startNode] = 0;

  while (visited.size < nodes.length) {
    const unvisited = nodes.filter((n) => !visited.has(n));
    const current = unvisited.reduce((min, node) =>
      distances[node] < distances[min] ? node : min
    );

    visited.add(current);

    links.forEach((link) => {
      const neighbor =
        link.from === current ? link.to : link.to === current ? link.from : null;
      if (neighbor && !visited.has(neighbor)) {
        const alt = distances[current] + link.weight;
        if (alt < distances[neighbor]) {
          distances[neighbor] = alt;
          previous[neighbor] = current;
        }
      }
    });
  }

  return { distances, previous };
}
