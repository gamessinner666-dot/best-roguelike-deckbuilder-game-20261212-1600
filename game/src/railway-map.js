// LAST LOCOMOTIVE — Branching Trans-Canyon Railway Route Map generator (3 Acts).

export const ACT_THEMES = [
  { act: 1, name: 'REDSTONE GORGE', subtitle: 'Sunlit Viaduct Run', bossName: 'Ironclad Dreadnought' },
  { act: 2, name: 'TIMBERLINE SNOWSHED', subtitle: 'High-Pass Switchbacks', bossName: 'The Avalanche Plow' },
  { act: 3, name: 'IRONCLAD TERMINUS', subtitle: 'Baron Vance Express', bossName: "Baron's War-Engine" },
];

export const NODE_META = {
  combat: { label: 'Rail Ambush', icon: '⚔', desc: 'Bandit crew boards the train. Reward: Gold + Card Draft.' },
  elite: { label: 'Elite Guard', icon: '★', desc: 'Armored rail-guard squad. Reward: Brass Fitting Relic + Rare Card.' },
  rest: { label: 'Water Tower', icon: '🔥', desc: 'Refill the tender: Restore 30% HP or Upgrade a Card.' },
  shop: { label: 'Brass Depot', icon: '⚙', desc: 'Buy new Dispatch Cards, Brass Fittings, or prune your deck.' },
  event: { label: 'Signal Box', icon: '?', desc: 'Intercept a canyon telegraph dispatch with risk-reward choices.' },
  boss: { label: 'Terminus Boss', icon: '☠', desc: 'Act Boss showdown at the canyon terminus.' },
};

export function generateRailwayMap(act, rng) {
  // 7 columns (0 = Depot Start, 1..5 = branching canyon stops, 6 = Terminus Boss)
  const columns = [
    [{ row: 1, kind: 'combat' }],
    [{ row: 0, kind: 'combat' }, { row: 1, kind: 'event' }, { row: 2, kind: 'combat' }],
    [{ row: 0, kind: 'elite' }, { row: 1, kind: 'shop' }, { row: 2, kind: 'event' }],
    [{ row: 0, kind: 'rest' }, { row: 1, kind: 'combat' }, { row: 2, kind: 'elite' }],
    [{ row: 0, kind: 'combat' }, { row: 1, kind: 'event' }, { row: 2, kind: 'shop' }],
    [{ row: 0, kind: 'rest' }, { row: 1, kind: 'rest' }, { row: 2, kind: 'elite' }],
    [{ row: 1, kind: 'boss' }],
  ];

  // Slight seeded shuffle on mid columns so every run's tracks feel fresh
  for (let c = 1; c <= 4; c++) {
    const kinds = columns[c].map((n) => n.kind);
    const shuffled = rng.shuffle(kinds);
    columns[c].forEach((n, idx) => { n.kind = shuffled[idx]; });
  }

  const nodes = [];
  let idCounter = 1;
  const colNodes = columns.map((col, cIdx) =>
    col.map((spec) => {
      const jitterY = cIdx === 0 || cIdx === 6 ? 0 : Math.round((rng.next() - 0.5) * 34);
      const node = {
        id: `a${act}_n${idCounter++}`,
        col: cIdx,
        row: spec.row,
        kind: spec.kind,
        mile: 12 + cIdx * 18,
        x: 210 + cIdx * 140,
        y: (spec.row === 0 ? 226 : spec.row === 1 ? 392 : 558) + jitterY,
        next: [],
        cleared: false,
      };
      nodes.push(node);
      return node;
    })
  );

  // Connect railway tracks smoothly left-to-right
  for (let c = 0; c < colNodes.length - 1; c++) {
    const cur = colNodes[c];
    const nxt = colNodes[c + 1];
    for (const a of cur) {
      if (nxt.length === 1) {
        a.next.push(nxt[0].id);
      } else if (cur.length === 1) {
        nxt.forEach((b) => a.next.push(b.id));
      } else {
        // Connect straight across + adjacent track switch
        const same = nxt.find((b) => b.row === a.row) ?? nxt[0];
        a.next.push(same.id);
        const adj = nxt.filter((b) => Math.abs(b.row - a.row) === 1);
        if (adj.length > 0) {
          const pick = adj[Math.floor(rng.next() * adj.length)];
          if (!a.next.includes(pick.id)) a.next.push(pick.id);
        }
      }
    }
    // Guarantee every node in next column has an incoming track
    for (const b of nxt) {
      const hasIn = cur.some((a) => a.next.includes(b.id));
      if (!hasIn) {
        const closest = cur.reduce((best, a) => (Math.abs(a.row - b.row) < Math.abs(best.row - b.row) ? a : best), cur[0]);
        closest.next.push(b.id);
      }
    }
  }

  return {
    act,
    theme: ACT_THEMES[(act - 1) % ACT_THEMES.length],
    nodes,
    currentNodeId: null,
    availableIds: [colNodes[0][0].id],
  };
}

export function advanceMapNode(map, nodeId) {
  const node = map.nodes.find((n) => n.id === nodeId);
  if (!node) return null;
  node.cleared = true;
  map.currentNodeId = node.id;
  map.availableIds = node.next.slice();
  return node;
}
