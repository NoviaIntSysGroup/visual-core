/* Turns traced neurons from NeuroMorpho.Org (SWC files) into `cells.js`, the data the neuron
   figure draws: the soma and dendrites as branches of [x, y, z, radius] points in micrometres,
   centred on the soma. Axons are left out, short twigs cut and near-straight points dropped.
   A cell's file is at neuromorpho.org/dableFiles/<archive, lower case>/CNG version/<name>.CNG.swc;
   drop the `.CNG` before importing. The cells in use: C1q-Cell7-40x (prince), 1028ir2x-40x-NL
   (luebke), 20180418A01 (linaro).
   Run: bun run import-swc.js <cell.swc>...   The cells keep the order they are given in. */
const TWIG = 8, TOLERANCE = 1.8;

function read(text) {
  const nodes = new Map();
  for (const line of text.split('\n')) {
    const p = line.trim().split(/\s+/).map(Number);
    /* SWC types: 1 soma, 3 basal and 4 apical dendrite. */
    if (!line.startsWith('#') && p.length === 7 && [1, 3, 4].includes(p[1])) {
      nodes.set(p[0], { type: p[1], p: [p[2], p[3], p[4], p[5]], parent: p[6], kids: [] });
    }
  }
  for (const n of nodes.values()) nodes.get(n.parent)?.kids.push(n);
  return [...nodes.values()];
}

/* The distance from `p` to the line through `a` and `b`. */
function off(p, a, b) {
  const d = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => p[i] - a[i]);
  const k = Math.max(0, Math.min(1, (v[0] * d[0] + v[1] * d[1] + v[2] * d[2]) / (d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1)));
  return Math.hypot(v[0] - d[0] * k, v[1] - d[1] * k, v[2] - d[2] * k);
}
function simplify(pts) {
  let far = 0, at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = off(pts[i], pts[0], pts[pts.length - 1]);
    if (d > far) { far = d; at = i; }
  }
  if (far <= TOLERANCE) return [pts[0], pts[pts.length - 1]];
  return simplify(pts.slice(0, at + 1)).slice(0, -1).concat(simplify(pts.slice(at)));
}

function cell(text, name) {
  const nodes = read(text), somas = nodes.filter((n) => n.type === 1);
  const mean = [0, 1, 2].map((i) => somas.reduce((s, n) => s + n.p[i], 0) / somas.length);
  const radius = Math.max(...somas.map((n) => n.p[3]), ...somas.map((n) => Math.hypot(n.p[0] - mean[0], n.p[1] - mean[1])));
  const branches = [];
  function walk(start, node) {
    const pts = [start.p];
    while (node.kids.length === 1) { pts.push(node.p); node = node.kids[0]; }
    pts.push(node.p);
    const length = pts.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1], p[2] - pts[i][2]), 0);
    if (!node.kids.length && length < TWIG) return;
    branches.push(simplify(pts).map((p) => [0, 1, 2].map((i) => Math.round(p[i] - mean[i])).concat(Math.round(p[3] * 10) / 10)));
    node.kids.forEach((k) => walk(node, k));
  }
  somas.forEach((s) => s.kids.filter((k) => k.type !== 1).forEach((k) => walk(s, k)));
  return { name, soma: Math.round(radius * 10) / 10, branches };
}

const cells = [];
for (const path of Bun.argv.slice(2)) cells.push(cell(await Bun.file(path).text(), path.split('/').pop().replace(/\.swc$/, '')));
const head = `/* Neuron cells — data for the neuron figure, written by import-swc.js: do not edit.
   Traced pyramidal cells from NeuroMorpho.Org (RRID:SCR_002145; Tecuatl et al. 2024,
   doi:10.1096/fba.2024-00048), licensed CC BY 4.0, simplified. Each cell's paper, by PubMed id:
   C1q-Cell7-40x 23621154 (mouse) · 1028ir2x-40x-NL 29415216 (mouse) · 20180418A01 31761708 (human). */
`;
await Bun.write(import.meta.dir + '/cells.js', head + 'window.NEURON_CELLS = ' + JSON.stringify(cells) + ';\n');
for (const c of cells) console.log(c.name, 'soma', c.soma, 'branches', c.branches.length, 'points', c.branches.reduce((s, b) => s + b.length, 0));
