// Turn an SVG of real art into path data for a figure module (Bun):
//   bun run core/tools/svg-art.js <file.svg> [--height 100] [--rotate <degrees>] [--flip]
// Applies the file's transforms, turns the art clockwise or mirrors it left to right, crops it
// to (0, 0) and scales it to the height. Prints JSON:
//   w, h    the size of the art
//   ink     the area its paths cover, holes left out; shapes that overlap count twice
//   parts   [{ key, path }] in paint order, joined while the key stays the same. The key is a
//           shape's class, or else its fill, or that of the nearest group with one: map each
//           key to a theme token
// Two silhouettes look equally large at equal ink: draw each at a scale of √(wanted ink ÷ ink).
// Reads path, rect, circle, ellipse, polygon and polyline. Stops at an arc in a path, or a
// <use>: convert those to plain paths in a drawing program first.
import { readFileSync } from "node:fs";

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args.splice(args.indexOf(name), 2)[1] : null);
const height = Number(option("--height") ?? 100), degrees = Number(option("--rotate") ?? 0);
const flip = args.includes("--flip") && args.splice(args.indexOf("--flip"), 1).length > 0;
const fail = (text) => { console.log("FAILED: " + text); process.exit(1); };
if (args.length !== 1 || !(height > 0) || Number.isNaN(degrees)) {
  fail("usage: svg-art.js <file.svg> [--height n] [--rotate degrees] [--flip]");
}

const numbers = (text) => (text.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || []).map(Number);

// Matrices are [a, b, c, d, e, f], as SVG writes them.
const times = ([a, b, c, d, e, f], [g, h, i, j, k, l]) =>
  [a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f];
const turn = (deg) => {
  const r = deg * Math.PI / 180;
  return [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0];
};
function matrix(text = "") {
  let m = [1, 0, 0, 1, 0, 0];
  for (const [, name, list] of text.matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const v = numbers(list);
    const about = (t) => times(times([1, 0, 0, 1, v[1] || 0, v[2] || 0], t), [1, 0, 0, 1, -(v[1] || 0), -(v[2] || 0)]);
    const t = { matrix: () => v, translate: () => [1, 0, 0, 1, v[0], v[1] || 0],
      scale: () => [v[0], 0, 0, v[1] ?? v[0], 0, 0], rotate: () => about(turn(v[0])),
      skewX: () => [1, 0, Math.tan(v[0] * Math.PI / 180), 1, 0, 0],
      skewY: () => [1, Math.tan(v[0] * Math.PI / 180), 0, 1, 0, 0] }[name];
    if (!t) fail(`unknown transform ${name}`);
    m = times(m, t());
  }
  return m;
}

// A path as absolute segments [command, ...points], with only M, L, C and Z.
function segments(d) {
  const out = [], SIZE = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2 };
  let at = [0, 0], start = [0, 0], control = null, before = "";
  for (const [, letter, list] of d.matchAll(/([a-df-z])([^a-df-z]*)/gi)) {
    let command = letter.toUpperCase();
    const relative = letter !== command, v = numbers(list);
    if (command === "Z") { out.push(["Z"]); at = start; before = "Z"; continue; }
    if (!SIZE[command]) fail(`path command ${letter} is not supported`);
    const n = SIZE[command];
    for (let i = 0; i < v.length; i += n) {
      const raw = v.slice(i, i + n);
      if (raw.length < n) fail(`path command ${letter} has too few numbers`);
      const [ox, oy] = relative ? at : [0, 0];
      if (command === "H") raw.push(relative ? 0 : at[1]);
      if (command === "V") raw.unshift(relative ? 0 : at[0]);
      const p = [];
      for (let k = 0; k < raw.length; k += 2) p.push([raw[k] + ox, raw[k + 1] + oy]);
      const end = p[p.length - 1];
      const mirrored = (kinds) => (kinds.includes(before) ? [2 * at[0] - control[0], 2 * at[1] - control[1]] : at);
      if (command === "C" || command === "S") {
        if (command === "S") p.unshift(mirrored("CS"));
        control = p[1];
        out.push(["C", ...p]);
      } else if (command === "Q" || command === "T") {
        const q = control = command === "Q" ? p[0] : mirrored("QT");
        const toward = (a) => [a[0] + (q[0] - a[0]) * 2 / 3, a[1] + (q[1] - a[1]) * 2 / 3];
        out.push(["C", toward(at), toward(end), end]);
      } else out.push([command === "M" ? "M" : "L", end]);
      if (command === "M") start = end;
      at = end;
      before = command;
      if (command === "M") command = "L";
    }
  }
  return out;
}

function shape(tag, a) {
  const n = (name) => parseFloat(a[name]) || 0;
  if (tag === "path") return a.d || "";
  if (tag === "polygon" || tag === "polyline") return `M${a.points}Z`;
  if (tag === "rect") return `M${n("x")} ${n("y")}h${n("width")}v${n("height")}h${-n("width")}Z`;
  const rx = n("rx") || n("r"), ry = n("ry") || n("r"), k = 0.5522848, x = n("cx"), y = n("cy");
  return `M${x + rx} ${y}C${x + rx} ${y + k * ry} ${x + k * rx} ${y + ry} ${x} ${y + ry}`
    + `S${x - rx} ${y + k * ry} ${x - rx} ${y}S${x - k * rx} ${y - ry} ${x} ${y - ry}S${x + rx} ${y - k * ry} ${x + rx} ${y}Z`;
}

const parts = [];
const groups = [{ m: times(flip ? [-1, 0, 0, 1, 0, 0] : [1, 0, 0, 1, 0, 0], turn(degrees)), key: "" }];
const HIDDEN = /^(defs|clipPath|mask|symbol|pattern|marker|metadata|title|desc|style|text)$/;
let hidden = 0;
const source = readFileSync(args[0], "utf8").replace(/<!--[^]*?-->|<\?[^]*?\?>|<!DOCTYPE[^>[]*(?:\[[^\]]*\])?[^>]*>/g, "");
for (const [, close, name, text, empty] of source.matchAll(/<(\/?)([\w:-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g)) {
  const tag = name.replace(/^svg:/, "");
  if (close) { groups.pop(); if (HIDDEN.test(tag)) hidden--; continue; }
  const a = Object.fromEntries([...text.matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map((x) => [x[1], x[2] ?? x[3]]));
  const above = groups[groups.length - 1];
  const fill = a.fill || a.style?.match(/(?:^|;)\s*fill\s*:\s*([^;]+)/)?.[1].trim();
  const here = { m: times(above.m, matrix(a.transform)), key: a.class || fill || above.key };
  if (!empty) { groups.push(here); if (HIDDEN.test(tag)) hidden++; }
  if (hidden) continue;
  if (tag === "use") fail("<use> is not supported");
  if (!/^(path|rect|circle|ellipse|polygon|polyline)$/.test(tag)) continue;
  const [p, q, r, s, e, f] = here.m;
  const drawn = segments(shape(tag, a)).map(([c, ...points]) => [c, ...points.map(([x, y]) => [p * x + r * y + e, q * x + s * y + f])]);
  const last = parts[parts.length - 1];
  if (last?.key === here.key) last.segments.push(...drawn);
  else parts.push({ key: here.key, segments: drawn });
}
if (!parts.length) fail("no shapes found");

// Outlines as points, close enough together to measure curves by.
function outlines(list) {
  const out = [];
  let at;
  for (const [c, ...p] of list) {
    if (c === "M") out.push([p[0]]);
    if (c === "L") out[out.length - 1].push(p[0]);
    if (c === "C") for (let i = 1; i <= 32; i++) {
      const t = i / 32, u = 1 - t;
      out[out.length - 1].push([0, 1].map((k) => u ** 3 * at[k] + 3 * u * u * t * p[0][k] + 3 * u * t * t * p[1][k] + t ** 3 * p[2][k]));
    }
    at = c === "Z" ? out[out.length - 1][0] : p[p.length - 1];
  }
  return out;
}
const area = (line) => line.reduce((sum, [x, y], i) => {
  const [u, v] = line[(i + 1) % line.length];
  return sum + (x * v - u * y) / 2;
}, 0);

let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity, ink = 0;
for (const part of parts) {
  const lines = outlines(part.segments);
  for (const [x, y] of lines.flat()) {
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  ink += Math.abs(lines.reduce((sum, line) => sum + area(line), 0));
}
const scale = height / (bottom - top);
const round = (n) => Math.round(n * 100) / 100 || 0;
console.log(JSON.stringify({
  w: round((right - left) * scale), h: height, ink: Math.round(ink * scale * scale),
  parts: parts.map((part) => ({ key: part.key, path: part.segments.map(([c, ...p]) =>
    c + p.map(([x, y]) => `${round((x - left) * scale)} ${round((y - top) * scale)}`).join(" ")).join("") }))
}));
