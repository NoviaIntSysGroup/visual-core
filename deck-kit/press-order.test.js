// The press order of slides, from their JSON alone. Run: bun test
import { beforeEach, expect, spyOn, test } from "bun:test";

globalThis.window = globalThis;
window.FigureImport = { presses: (block) => ({ Still: 0, Stepped: 2 })[block.module] };
await import("./press-order.js");

const warn = spyOn(console, "warn").mockImplementation(() => {});
beforeEach(() => warn.mockClear());

const text = { type: "text", text: "Some text" };
const group = (name) => [{ type: "subhead", text: name }, text];
const stepped = { type: "figure", module: "Stepped" };
// Keys without the slide's own path; keys on one press are joined by " + ".
const order = (slide) => PressOrder.of(slide, "0").presses.map((keys) => keys.map((k) => k.slice(2)).join(" + "));

test("columns, then timeline entries, the closing line and the highlight", () => {
  const slide = {
    columns: [{ blocks: [{ type: "title", text: "A" }] }, { blocks: [text] }],
    timeline: { items: [{ module: "Stepped" }, {}], merge: "Both" }, closing: "So", highlight: "A",
  };
  expect(order(slide)).toEqual(["columns/0", "columns/1", "timeline", "timeline/items/0/module",
    "timeline/items/0/module", "timeline/items/1", "timeline/merge", "closing", "highlight"]);
});

test("`fragments: false` leaves only what steps by itself", () => {
  expect(order({ fragments: false, columns: [{ blocks: [group("A"), stepped] }], closing: "So" }))
    .toEqual(["columns/0/blocks/1", "columns/0/blocks/1"]);
});

test("groups step instead of their column, in a nested `columns` block too", () => {
  const nested = { type: "columns", columns: [{ blocks: [group("B")] }, { blocks: [text] }] };
  expect(order({ columns: [{ blocks: [group("A"), nested], highlight: "A" }, { fragment: false, blocks: [group("C")] }] }))
    .toEqual(["columns/0/blocks/0", "columns/0/blocks/1/columns/0/blocks/0", "columns/0/highlight"]);
});

test("a video or app with `play: \"press\"` takes two", () => {
  expect(order({ columns: [{ blocks: [[{ type: "video", play: "press" }], { type: "app" }] }] }))
    .toEqual(["columns/0/blocks/0", "columns/0/blocks/0/0", "columns/0/blocks/0/0"]);
});

test("`startAfter` moves a figure's presses after a group", () => {
  const slide = (name) => ({ columns: [{ fragment: false, blocks: [{ ...stepped, startAfter: name }] },
    { blocks: [group("A"), group("B")] }] });
  const figure = "columns/0/blocks/0", a = "columns/1/blocks/0", b = "columns/1/blocks/1";
  expect(order(slide("A"))).toEqual([a, figure, figure, b]);
  expect(order(slide(1))).toEqual([a, b, figure, figure]);
  expect(order(slide("last"))).toEqual([a, b, figure, figure]);
  expect(warn).not.toHaveBeenCalled();
  expect(order(slide("C"))).toEqual([figure, figure, a, b]);
  expect(warn).toHaveBeenCalledTimes(1);
});

test("`startAfter` cannot step a figure before it is shown", () => {
  expect(order({ columns: [{ blocks: [group("A")] }, { blocks: [{ ...stepped, startAfter: "A" }] }] }))
    .toEqual(["columns/0/blocks/0", "columns/1", "columns/1/blocks/0", "columns/1/blocks/0"]);
  expect(warn).toHaveBeenCalledTimes(1);
});

test("a chart's parts share a group's press, or follow it by `step` with no gaps", () => {
  const chart = { type: "chart", series: [{ group: 0 }, { group: 0, step: 3 }, { group: 0, step: 1 }, {}],
    x: { marks: [{ group: 0, step: 3 }, { group: "B" }] } };
  expect(order({ columns: [{ blocks: [group("A"), group("B"), chart] }] })).toEqual([
    "columns/0/blocks/0 + columns/0/blocks/2/series/0",
    "columns/0/blocks/2/series/2",
    "columns/0/blocks/2/series/1 + columns/0/blocks/2/x/marks/0",
    "columns/0/blocks/1 + columns/0/blocks/2/x/marks/1",
  ]);
});

test("a highlight that names nothing is reported and takes no press", () => {
  expect(order({ fragments: false, columns: [{ blocks: [group("A")], highlight: "Typo" }], highlight: 4 })).toEqual([]);
  expect(warn).toHaveBeenCalledTimes(2);
});
