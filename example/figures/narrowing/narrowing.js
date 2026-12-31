/* Narrowing — figure module.
   Section 2 of the neuroscience deck, drawn as one
   scene: the view, the eye, its retina and what comes out. Three figures play it, each taking
   something away from the one before; what the second drops, the nerve and the brain, goes with
   the change of slide.
   Seeing: light from a tree lands upside down on the retina, and a close-up opens on the retina's
   layers, still at rest, so that they can be explained first. Then the light becomes a signal
   that crosses the layers, the spikes run down the optic nerve, and the brain pictures the tree,
   each on a press of its own. The close-up lays the image's colour over its rods and
   cones, to show that they are what it lands on. The optic nerve is a bundle with a lane for each
   patch of the view, to show how little of it the close-up is. In the
   close-up each group of rods and cones in turn lights up, and the signal runs through the
   bipolars to its RGCs, which send the spikes. Patch: the tree moves and its image moves over the
   retina, which is why every part of the retina should treat light alike and one patch can stand
   for all. The view and the retina split into the same patches, one is picked, and it opens into
   the same close-up, now with room at its left. There each RGC's axon runs out as a row, named
   after the cell's type, and collects its spikes as the patch is shown five tests: every type
   answers in its own way, which is what makes even one patch hard to understand. Circuit and
   answers are one drawing so that the dark can thin out both. The counts of types, in mice and in
   humans, are from Hahn et al. (Nature, 2023) and the news about it. Night: it opens
   with the light already off, the view black and the day's answers and counts gone, so that the
   change of slide is seen at once. Then the cones' way and all but an ON and an OFF type go, and
   the patch is shown only dark and light, each twice and on a press of its own: the OFF cell fires
   in the dark and the ON one in the light. The left side stays as it is meanwhile, its light cone
   too, so that the eye can rest on the panel. The circuit left gets its name, and last, where the day counted how the
   types differ between animals, stand five mammals that share it.
   The eye is a schematic one: every ray is a straight line through the centre of the lens.
   By day the cones drive two cone bipolars, ON and OFF. In the dark only the rod pathway is left:
   rods, rod bipolar, AII amacrine cell, which passes the signal to the ON cone bipolar's axon
   (through a gap junction) and silences the OFF one's. That way is drawn only as the cones' goes,
   so that daylight shows the cones' alone.
   Target, in section 3, first makes the argument for any animal that shares the circuit, as the
   brain drawn is a human one. It opens on the night's scene, so that what happens in the retina
   comes first: the normal circuit's answers to the dark, a faint light and a brighter one, which
   makes the ON cell fire faster. Weakening the AII's link to the ON side then changes them where
   they stand: the ON cell no longer answers the faint light, and the brighter one only as it did
   the faint. Then the brain takes the place of the view and
   the eye, with the ON and OFF axons running on into it. The possible outcomes follow, a press
   each, in a frame as wide as the panel: what would be seen of the faint light, in a thought
   bubble, as the dark patch is always what is shown to the eye, and which cells the brain would then be reading. Reading both predicts what OFF
   alone does, as the OFF cell still tells of the light. Only last comes the mouse, with an arrow
   to the outcomes, as telling them apart takes an animal bred with that defect. It has a
   piece of DNA on its body, as its defect is genetic, in the hue of the mark on the weakened link.
   Only the DNA is coloured, as a mouse all in that hue outshines the rest of the slide. A normal
   mouse, just as large, stands beside it, so that both are known when they return, unnamed, in the
   results.
   Simplified: the retina's horizontal cells, its other amacrine cells and the relay in the
   thalamus are left out, rods stay quiet by day, five types stand for tens and two for "a
   few", and the spikes are illustrative, not recordings. Light keeps one hue and the cells' activity another, and
   the tree takes the hue of experience only where the brain pictures it.
   The tree is Microsoft's Fluent emoji (MIT licence), recoloured. The brain is the shared
   `BrainFigure` (figures/brain/), and the mammals are in mammals.js; both must load first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, D = window.Diagram, B = window.BrainFigure, MAMMALS = window.NarrowingMammals;
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas */
  var PAGE = { w: cm(20.8), h: 186 };

  /* 3 · Type */
  var ROW = { line: window.Config.figure.type.slideDetail.size * 1.3 };

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                light: 'var(--graphic-tertiary)', spike: 'var(--graphic-primary)', settled: 'var(--graphic-primary-tint)',
                lens: 'var(--graphic-neutral)', retina: 'var(--text-soft)', patch: 'var(--graphic-neutral)',
                crown: 'var(--edges)', first: 'var(--graphic-secondary)', second: 'var(--graphic-primary)', trunk: 'var(--text-soft)', pictured: 'var(--graphic-secondary)', mammal: 'var(--text-soft)',
                defect: 'var(--graphic-defect)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout: the four places, then their parts */
  var AXIS = { y: 78 };
  var NAME = { y: 12 };
  var CAPTION = { y: 172 };
  /* `travel` is how far the tree moves up and down in the view. */
  var VIEW = { x: 42, w: 76, h: 120, tree: 52, travel: 32, patches: 5, picked: 2 };
  var EYE = { x: 152, r: 34, retina: 31, retinaSpan: 62, nerveAt: 40,
              cornea: { x: 29, y: 17, bulge: 18 }, iris: { x: 26, from: 7, to: 19 },
              lens: { x: 20, rx: 4.5, ry: 10 }, image: { gap: 3 },
              /* The patches' regions of the retina, from the eye's centre. */
              region: { in: 23, out: 31, lit: 0.55 } };
  var SPOT = { r: 5 };
  var ZOOM = { x: 302, y: 78, w: 136, h: 104, radius: 8 };
  /* The picked patch's close-up: `ZOOM`'s circuit at its right end, `circuitY` down the page, with
     room for the types' names and their rows of spikes at its left. It stands level with the view
     and the eye. */
  var PANEL = { left: 208, y: AXIS.y, h: VIEW.h, circuitY: 87, nameY: 27, pad: 8, labels: 52, gap: 8 };
  /* The mammals under that panel, each in an equal share of its width: a silhouette standing at
     `ground` over a name, all covering the same area, `ink`, so that they weigh the same. What they
     have in common, or not, stands at `factY` under the eye. */
  var MAMMAL = { ground: 170, ink: 260, art: 100, nameY: 181, factY: 162 };
  /* The DNA on the body of a mouse with the defect, in the units of the mouse's art: its middle at
     (x, y), one turn of the helix `h` long and `half` to each side, leaning by `lean`. Its rungs stand at shares of its length, clear of where the strands cross. */
  var DNA = { x: 150, y: 50, h: 62, half: 12, lean: 58, rungs: [0.06, 0.4, 0.5, 0.6, 0.94] };
  /* How many types a mammal has, `text` to the right of its silhouette's middle, which stands `left`
     of its share's middle. */
  var COUNT = { left: 40, text: 28 };
  var OUT = { x: 500 };
  /* The retina's layers, from the panel's centre: x runs deeper into the eye's wall. */
  var LAYER = { nameY: -43, rgc: -32,aii: -11, bipolar: 4, receptor: 27, cells: 7,
                bipolarName: -2 };
  var RGC = { r: 5, axonX: -64, axonGap: 4.4, bend: 9 };
  /* The AII reaches a cone bipolar's axon at `junction`, and stops `bar.gap` short where it
     silences it. */
  var AII = { junction: -15.5, bar: { gap: 2.5, half: 3 } };
  var BIPOLAR = { r: 3.4 };
  var RECEPTOR = { r: 2.7, neck: 5, outer: 17, rod: 3.6, cone: 6.6 };
  var BRAIN = { scale: 2.9 };
  /* The optic nerve: a sheath `half` thick on each side of its middle, with a lane for each patch
     of the view and a strand down the middle of each. The close-up's RGCs send their spikes down
     the middle lane. */
  var NERVE = { y: 147, down: 60, up: 384, bend: 26, under: { cx: 500, cy: 520 }, end: { cx: 880, cy: 400 },
                half: 12,
                /* The fibres of other patches: points between one spike and the next. */
                gap: 230,
                /* Before the brain it narrows, over `narrow` to the share `taper` of its width. */
                taper: 0.35, narrow: 70 };
  var CORTEX = { from: { cx: 900, cy: 400 }, reach: 1300, edge: 200, tail: 420 };
  var IDEA = { at: { cx: 445, cy: 245 }, h: 44 };
  /* The image of the tree, or the light that comes on in the dark, on the close-up's rods and cones. */
  var SHEET = { from: 4, past: 6, opacity: 0.6 };
  var BEAM = { opacity: 0.28 };
  /* `pace` is in points a second, along the nerve and along the close-up's axons. The axons' spikes
     point to the outside of their bend, where there is room for them. */
  var SPIKE = { strand: { w: 5, h: 2.5 }, axon: { w: 6, h: -3, pace: 96 }, row: { w: 4, h: 4 },
                samples: 28, pace: 200 };
  /* The patch as it stands over the rows, as wide as `w` and lit by `ground`, playing what a spot
     of radius `spot` does: it lights up, goes dark, crosses the patch and leaves `ghosts` behind,
     or grows from `seed` to fill it. For colour, one spot is followed `turn` of the way through by
     another just as bright. */
  var TEST = { y: 31, w: 34, turn: 0.3, ground: 0.3, spot: 4, ghosts: 3, ghost: 0.3, seed: 1 };
  /* In the dark: how black the view gets, and the rods that catch light. */
  var NIGHT = { dim: 0.88, rods: [2, 4] };

  /* The brain left of the night's panel. The two axons enter it `apart` from each other, and break
     off around their cell's name, `name` wide. The mark on the link to weaken is placed in the
     close-up's own units. A weakened ON cell glows at `weak`, and the words for its missing answer
     stand `silent` under its row. A normal mouse stands at `normal`, beside the one with the defect,
     which is under the brain. The outcomes stand `below` the panel in a frame `frame` high,
     and the mouse's arrow to it starts at `from`, its first word `lift` above it. In each, what the brain
     would see is a thought bubble `w` by `h`, `gap` before its text, `text` wide, with a `trail` of
     circles, from the bubble's bottom left corner, down towards the brain. A line of text centred on
     a height has its baseline `drop` under it. */
  var TARGET = { brain: 106, normal: 36, enter: { cx: 880, cy: 400 }, apart: 5, name: 20, ask: 40,
                 mark: { y: -7, r: 5, tick: 2, text: 5 }, weak: 0.25, silent: 15,
                 outcome: { below: 8, frame: 38, from: 138, lift: 4, drop: 2.8, w: 32, h: 18, gap: 8, text: 61,
                            trail: [{ x: 2.5, y: 0, r: 2 }, { x: -1.5, y: 4, r: 1.3 }] } };

  /* 6 · Content */
  var ACT = {
    fade: 0.5,
    light: { start: 0.2, cross: 1.8, image: 0.7, end: 3.2 },
    zoom: { open: 0.9, first: 1.3, rise: 0.2, fall: 0.6, steady: 0.35, end: 1.2 },
    /* A wave through the close-up, in seconds: one group of rods and cones every half `cycle`, a
       `hop` from each layer to the next, `run` of it spent on the link between them, and two
       spikes `twin` apart. */
    /* By day each RGC fires its own `lag` after the signal reaches it, so that their spikes enter
       the nerve at even intervals. */
    signal: { cycle: 2.2, hop: 0.75, lead: 0.15, run: 0.55, trail: 0.4, twin: 0.25,
              lag: [0, 0.51, 0.59, 1.17, 0.66], end: 6 },
    nerve: { travel: 2.4, end: 3.2 },
    see: { spread: 3.6, shape: 1.7, draw: 1.3, colour: 2.7, tint: 1.1, end: 4.6 },
    /* The tree goes back to the middle, the view splits, and light runs from the picked patch. */
    pick: { back: 0.6, split: { start: 0.7, dur: 0.4 }, start: 1.2, dur: 0.9 },
    tests: { each: 1.9 },
    /* In the dark each test takes `each`, its spikes stand `lead` into its share, and one signal
       crosses the rods' way as the light comes on, timed as `signal` is but so fast that the answer
       seems to come at once. A test waits at its end for the next press, so `each` is just
       longer than its last spike takes: three hops and four gaps of `zoom.steady`. An ON cell's
       spikes stand only `strong` apart when it answers a brighter light. */
    night: { fall: 2.2, each: 1.72, lead: 0.15, strong: 0.175, signal: { cycle: Infinity, hop: 0.1, lead: 0, run: 0.1, trail: 0.4 } },
    /* As in `count`. */
    shared: { start: 0.2, every: 0.35, end: 2.6 },
    /* One mammal `every` so often, then the fact under the eye. */
    count: { start: 0.3, every: 0.5, end: 2 }
  };
  /* The wiring: the rods and cones, which of them feed each bipolar, and the bipolar of each RGC.
     The first `NIGHT_BIPOLARS` (ON cone, rod, OFF cone) are still there in the dark; the rest, one
     that compares two cones and a further ON and OFF that rods contact directly too, show by day
     only, as do all RGCs but `NIGHT_RGCS`, one ON and one OFF. The first entry of any but the rod
     bipolar is a cone. The cells stand in an order that lets no two links cross. The rod bipolar
     reaches no RGC itself: the AII passes its signal on to the cone bipolars' axons. */
  var RECEPTORS = ['cone', 'cone', 'rod', 'rod', 'rod', 'rod', 'cone'];
  var BIPOLARS = [[0], [2, 3, 4, 5], [6], [0, 1], [1, 2, 3], [6, 4, 5]];
  var NIGHT_BIPOLARS = 3, ROD_BIPOLAR = 1;
  var RGCS = [0, 2, 3, 4, 5];
  var NIGHT_RGCS = [0, 1];
  /* The type of each RGC, and when it fires during each of `COPY.tests`, as shares of the test. */
  var STEADY = [0.12, 0.37, 0.62, 0.87], LATE = STEADY.slice(1);
  var TYPES = [
    { name: 'ON',       fires: [STEADY, [], [], [], []] },
    { name: 'OFF',      fires: [[], STEADY, [], [], STEADY.slice(2)] },
    { name: 'Colour',   fires: [[], [], LATE, [], []] },
    { name: 'Movement', fires: [[], [], [], LATE, []] },
    { name: 'Looming',  fires: [[], [], [], [], LATE] }
  ];
  var COUNTED = [{ name: 'Mouse', types: 'Over 40' }, { name: 'Human', types: 'About 20' }];
  var ART = {
    box: { x: 5, y: 2, w: 23, h: 28 },
    trunk: 'M18 24.48H14V30.02H18Z',
    crown: 'M25.9 15.2C26.28 14.44 26.5 13.58 26.5 12.67C26.5 9.76 24.31 7.37 21.5 7.04V7C21.5 4.24 19.26 2 16.5 2C13.74 2 11.5 4.24 11.5 7V7.04C8.68 7.37 6.5 9.76 6.5 12.67C6.5 13.58 6.72 14.44 7.1 15.2C5.84 16.14 5 17.63 5 19.32C5 22.16 7.32 24.48 10.16 24.48H22.84C25.68 24.48 28 22.16 28 19.32C28 17.63 27.16 16.14 25.9 15.2Z'
  };
  var COPY = {
    tree:   { name: 'A Tree', lines: [[{ t: 'Light', cls: 'fig-accent-tertiary' }, { t: ' bounces off it' }]] },
    eye:    { name: 'Eye', lines: ['The eye focuses an image', 'on the retina, upside down'] },
    retina: { name: 'Retina', lines: [[{ t: 'Rods and cones catch the ' }, { t: 'light', cls: 'fig-accent-tertiary' }, { t: ';' }],
                                      [{ t: 'ganglion cells (RGCs) send ' }, { t: 'spikes', cls: 'fig-accent-primary' }]] },
    brain:  { name: 'Brain', lines: ['Activity spreads from the visual cortex', 'until the brain pictures the tree'] },
    layers: { rgc: 'RGCs', bipolar: 'Bipolars', receptor: 'Rods, cones' },
    types: 'What Each RGC Type Reports', few: 'A Few Types Remain', dark: 'In the Dark',
    pathway: 'Rod Bipolar Pathway', shared: ['Mammals share', 'this circuit'],
    differ: ['The types differ', 'between animals'], unit: 'types of RGCs',
    tests: ['Light on', 'Light off', 'Colour', 'Moving', 'Looming'], nightTests: ['Dark', 'Light', 'Dark', 'Light'],
    /* `light` is how bright the spot is, from 0 to 1. */
    levels: [{ name: 'Dark', light: 0 }, { name: 'Faint light', light: 0.5 }, { name: 'Brighter light', light: 1 }],
    circuits: ['Normal Circuit', 'Weakened Circuit'], weaken: ['Weaken', 'this link'], silent: 'No answer', ask: '?',
    normal: 'Normal mouse', defective: 'Mouse with defect', possible: ['Possible', 'outcomes'], or: 'or',
    outcomes: [{ sees: 'Misses the light', reads: 'Brain reads ON' },
               { sees: 'Sees the light', reads: 'Brain reads OFF', light: true },
               { sees: 'Sees the light', reads: 'Brain reads both', light: true }],
    ariaLabel: {
      seeing: 'Light from a tree enters an eye and forms an upside-down image on its retina. A close-up '
        + 'shows the retina\'s rods and cones, bipolar cells and ganglion cells, which send spikes down '
        + 'the optic nerve. Activity spreads through the brain, and ends in an image of the tree.',
      patch: 'The tree moves up in the view and its image on the retina moves down, then the other '
        + 'way round: where a thing is decides which part of the retina sees it. The view is then '
        + 'split into patches and the middle one is picked out, with its own patch of the retina. A '
        + 'close-up of that patch opens, with rods and cones at its right and, at its left, five ganglion '
        + 'cells of different types, each with a row for its spikes. The patch is shown a spot that '
        + 'lights up, goes dark, changes colour, moves and looms, and each type fires at different '
        + 'moments. Mice have over 40 such types, humans about 20.',
      night: 'The view is dark and the tree gone. The cones drop out, leaving the rods\' way: rod '
        + 'bipolar, AII amacrine cell, and from there onto the ganglion cells. Of the five types only two '
        + 'stay, an ON and an OFF cell: the rod bipolar pathway. The patch is then dark, shows a spot of light, and both once more: the OFF cell '
        + 'sends spikes whenever it is dark, the ON cell whenever the spot is there. Last, a mouse, a rabbit, '
        + 'a cat, a monkey and a human appear: mammals share this circuit.',
      target: 'The rod bipolar pathway in the dark. Normally the OFF cell sends spikes in the '
        + 'dark, and the ON cell when a light shows, faster the brighter it is. With the link from the '
        + 'AII amacrine cell to the ON side weakened, the ON cell answers only the brighter light, and more weakly, and the OFF cell '
        + 'is left as it was. Both cells are then connected to a brain with a question mark. There '
        + 'are three possible outcomes: if the brain reads only ON, the faint light should be missed; if it '
        + 'reads only OFF, or both, it should still be seen. Last come a normal mouse and one with this defect, to test which it is.',
      all: 'Four stages of one scene: seeing a tree, looking at one patch of it, a light coming '
        + 'and going on that patch in the dark, and the ON side of its circuit weakened, to be tested in a mouse.'
    }
  };

  /* 7 · Steps */
  var BEATS = {
    seeing: [{}, { dur: ACT.light.end }, { dur: ACT.zoom.end }, { dur: ACT.signal.end }, { dur: ACT.nerve.end },
             { dur: ACT.see.end }],
    /* `at` is the tree's height, from 1 at the top to -1 at the bottom, and `move` how long it
       takes to get there when that is not the whole beat. */
    patch:  [{ at: 0 }, { at: 1, dur: 1.8 }, { at: -1, dur: 2.6 }, { at: 0, dur: 3, move: ACT.pick.back },
             { at: 0, dur: 2.2 }]
              .concat(COPY.tests.map(function () { return { at: 0, dur: ACT.tests.each }; }), { at: 0, dur: ACT.count.end }),
    night:  [{}, { dur: ACT.night.fall }]
              .concat(COPY.nightTests.map(function () { return { dur: ACT.night.each }; }), { dur: ACT.shared.end })
  };
  var PLAY = { seeing: window.Figure.beats(BEATS.seeing), patch: window.Figure.beats(BEATS.patch),
               night: window.Figure.beats(BEATS.night) };
  /* Whether the link is weakened, whether the brain and the mouse are there, and how many outcomes are. */
  var TARGET_STEP = [{ outcomes: 0 }, { weak: true, outcomes: 0 }, { weak: true, brain: true, outcomes: 0 },
                     { weak: true, brain: true, outcomes: 1 }, { weak: true, brain: true, outcomes: 2 },
                     { weak: true, brain: true, outcomes: 3 },
                     { weak: true, brain: true, mouse: true, outcomes: 3 }];

  /* 8 · Derived */
  /* When each part of the seeing figure starts. The brain lights once the spikes have reached it. */
  var T = { zoom: PLAY.seeing.ends[1], signal: PLAY.seeing.ends[2], nerve: PLAY.seeing.ends[3], see: PLAY.seeing.ends[4] };
  /* From light on a cone, or on a rod, to spikes from the RGC: the rod's way has the AII in it. */
  var SIGNAL = 2 * ACT.signal.hop;
  /* When the patch figure's view splits, its close-up opens, its tests start and its types are counted. */
  T.split = PLAY.patch.ends[2];
  T.open = PLAY.patch.ends[3];
  T.tests = PLAY.patch.ends[4];
  T.count = PLAY.patch.ends[4 + COPY.tests.length];
  var _geo;
  function GEO() {
    if (_geo) return _geo;
    var lens = { x: EYE.x - EYE.lens.x, y: AXIS.y };
    var view = { left: VIEW.x - VIEW.w / 2, top: AXIS.y - VIEW.h / 2, patch: VIEW.h / VIEW.patches };
    var exit = polar(EYE.r, EYE.nerveAt), under = inBrain(NERVE.under), end = inBrain(NERVE.end);
    var down = { x: exit.x + NERVE.down, y: NERVE.y }, up = { x: NERVE.up, y: NERVE.y };
    var leaves = curve(exit, polar(EYE.r + NERVE.bend, EYE.nerveAt), { x: down.x - NERVE.bend, y: down.y }, down);
    /* The panel ends as far from the page's edge as the view starts. */
    var right = PAGE.w - view.left, circuit = right - ZOOM.w / 2, rows = PANEL.left + PANEL.pad + PANEL.labels;
    var soma = circuit + LAYER.rgc - RGC.r;
    _geo = {
      panel: { x: (PANEL.left + right) / 2, y: PANEL.y, w: right - PANEL.left, h: PANEL.h, circuit: circuit,
               rows: { x: rows, end: soma, w: soma - PANEL.gap - rows,
                       top: PANEL.y - PANEL.h / 2, bottom: PANEL.y + PANEL.h / 2 } },
      lens: lens, view: view, brain: brainAt(),
      spot: { x: EYE.x + EYE.retina, y: AXIS.y },
      nerve: track(leaves.concat(
        curve(up, { x: up.x + NERVE.bend, y: up.y }, { x: under.x - NERVE.bend, y: under.y }, under),
        curve(under, { x: under.x + NERVE.bend, y: under.y }, { x: end.x - NERVE.bend, y: end.y }, end).slice(1))),
      cells: wiring(), idea: inBrain(IDEA.at)
    };
    return _geo;
  }

  /* The corner of the brain centred on `x`, or on its place in the seeing figure. */
  function brainAt(x) {
    return { x: (x || OUT.x) - B.width * BRAIN.scale / 2, y: AXIS.y - B.height * BRAIN.scale / 2 };
  }
  /* A point of that brain's art, on the page. */
  function inBrain(p, x) {
    var at = brainAt(x), q = B.at(p);
    return { x: at.x + q.x * BRAIN.scale, y: at.y + q.y * BRAIN.scale };
  }

  /* Where every cell of the retina's close-up sits, from the panel's centre. A cone bipolar sits
     level with its cone, the rod one with the middle of its rods, and those shown by day only at
     even steps between the two cones. An RGC sits level with its bipolar. */
  function wiring() {
    var pitch = (ZOOM.h / 2 - LAYER.nameY - 2 * LAYER.cells) / RECEPTORS.length;
    function middle(list, of) { return list.reduce(function (sum, i) { return sum + of[i].y; }, 0) / list.length; }
    var receptors = RECEPTORS.map(function (c, i) {
      return { kind: c, x: LAYER.receptor, y: LAYER.nameY + LAYER.cells + (i + 0.5) * pitch };
    });
    var steps = BIPOLARS.length - NIGHT_BIPOLARS + 1;
    var bipolars = BIPOLARS.map(function (from, i) {
      var day = i >= NIGHT_BIPOLARS;
      return { x: LAYER.bipolar, from: from, day: day,
               y: day ? mix(receptors[0].y, receptors[receptors.length - 1].y, (i - NIGHT_BIPOLARS + 1) / steps) : middle(from, receptors) };
    });
    var ys = RGCS.map(function (b) { return bipolars[b].y; });
    var rgcs = RGCS.map(function (b, i) {
      /* Axons stand in the order of their cells, top to bottom, so that none cross. */
      var y = ys[i], rank = ys.filter(function (other) { return other < y; }).length;
      var x = RGC.axonX + rank * RGC.axonGap, start = { x: LAYER.rgc - RGC.r, y: y };
      return { x: LAYER.rgc, y: y, bipolar: b, day: NIGHT_RGCS.indexOf(i) < 0,
               axon: track(curve(start, { x: x, y: y }, { x: x, y: y }, { x: x, y: y + RGC.bend })
                 .concat({ x: x, y: ZOOM.h / 2 })) };
    });
    var aii = { x: LAYER.aii, y: bipolars[ROD_BIPOLAR].y };
    return { receptors: receptors, bipolars: bipolars, rgcs: rgcs, aii: aii };
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function clamp(v) { return Math.max(0, Math.min(1, v)); }
  function polar(rad, deg) {
    var a = deg * Math.PI / 180;
    return { x: EYE.x + rad * Math.cos(a), y: AXIS.y + rad * Math.sin(a) };
  }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function curve(a, b, c, d) {
    var out = [];
    for (var i = 0; i <= 48; i++) {
      var t = i / 48, s = 1 - t;
      out.push({ x: s * s * s * a.x + 3 * s * s * t * b.x + 3 * s * t * t * c.x + t * t * t * d.x,
                 y: s * s * s * a.y + 3 * s * s * t * b.y + 3 * s * t * t * c.y + t * t * t * d.y });
    }
    return out;
  }
  /* A path that can be walked: its length, and the point and direction at a distance along it. */
  function track(pts) {
    var sum = [0];
    for (var i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    return {
      pts: pts, sum: sum, length: sum[sum.length - 1],
      at: function (s) {
        var i = 1;
        while (i < pts.length - 1 && s > sum[i]) i++;
        var len = sum[i] - sum[i - 1] || 1, k = (s - sum[i - 1]) / len, a = pts[i - 1], b = pts[i];
        return { x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), ux: (b.x - a.x) / len, uy: (b.y - a.y) / len };
      }
    };
  }
  /* The height of a spike at `x`, from -1 at its tail to 1 at its front: a rounded peak, and a
     shallow dip behind it. */
  function wave(x) {
    return Math.exp(-Math.pow((x - 0.1) / 0.27, 2)) - 0.28 * Math.exp(-Math.pow((x + 0.48) / 0.22, 2));
  }
  /* The points of a path from distance `a` to distance `b`. */
  function part(line, a, b) {
    return [line.at(a)].concat(line.pts.filter(function (p, i) { return line.sum[i] > a && line.sum[i] < b; }), line.at(b));
  }

  /* A nerve fibre, its line itself bent into a spike at each distance in `spikes`, furthest first. */
  function fibre(fig, line, spikes, size, quiet) {
    var end = line.length;
    function rest(from) {
      if (from < end) fig.path(polyline(part(line, from, end)),
        { fill: 'none', stroke: quiet ? COLOR.quiet : COLOR.line, width: quiet ? LINE.detail : LINE.outline });
    }
    spikes.forEach(function (d) {
      if (d <= 0 || d >= line.length) return;
      var pts = [];
      var tail = Math.max(0, d - size.w), front = Math.min(line.length, d + size.w);
      var h = size.h * ease(Math.min(d, line.length - d), 0, size.w);
      for (var i = 0; i <= SPIKE.samples; i++) {
        var s = mix(tail, front, i / SPIKE.samples), p = line.at(s), lift = h * wave((s - d) / size.w);
        pts.push({ x: p.x + p.uy * lift, y: p.y - p.ux * lift });
      }
      rest(front);
      fig.path(polyline(pts), { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
      end = tail;
    });
    rest(0);
  }

  /* What `drawArt` draws in the tree's own units, centred on (x, y) and `h` tall. */
  function treeArt(fig, x, y, h, drawArt) {
    var s = h / ART.box.h;
    fig.nest({ x: x - (ART.box.x + ART.box.w / 2) * s, y: y - (ART.box.y + ART.box.h / 2) * s, scale: s }, drawArt);
  }
  function tree(fig, x, y, h, crown, trunk) {
    treeArt(fig, x, y, h, function (f) {
      f.path(ART.trunk, { fill: trunk || COLOR.trunk });
      f.path(ART.crown, { fill: crown || COLOR.crown });
    });
  }

  /* Where light from `p` lands: on along the line through the lens, to the retina. */
  function project(p) {
    var lens = GEO().lens, len = Math.hypot(lens.x - p.x, lens.y - p.y);
    var ux = (lens.x - p.x) / len, uy = (lens.y - p.y) / len, along = EYE.lens.x * ux;
    var far = along + Math.sqrt(along * along + EYE.retina * EYE.retina - EYE.lens.x * EYE.lens.x);
    return { x: lens.x + ux * far, y: lens.y + uy * far };
  }

  /* The beam from the view's points at heights `ys`, crossing in the lens, `k` of the way to the
     retina. */
  function beam(fig, ys, k) {
    if (k <= 0) return;
    var lens = GEO().lens;
    var ends = ys.map(function (y) { return { x: VIEW.x, y: y }; }), hits = ends.map(project);
    var lensAt = (lens.x - VIEW.x) / (hits[0].x - VIEW.x);
    var sides = ends.map(function (from, i) {
      if (k <= lensAt) return [from, mix(from, lens, k / lensAt)];
      return [from, lens, mix(lens, hits[i], (k - lensAt) / (1 - lensAt))];
    });
    fig.path(polyline(sides[0].concat(sides[1].slice().reverse())) + ' Z', { fill: COLOR.light, opacity: BEAM.opacity });
    sides.forEach(function (pts) { fig.path(polyline(pts), { fill: 'none', stroke: COLOR.light, width: LINE.detail }); });
  }
  /* The tree's middle and its two ends, at height `at`. */
  function treeY(at) { return AXIS.y - at * VIEW.travel; }
  function treeEnds(at) { return [treeY(at) - VIEW.tree / 2, treeY(at) + VIEW.tree / 2]; }
  function patchTop(i) { return GEO().view.top + i * GEO().view.patch; }
  function patchEnds() { return [patchTop(VIEW.picked), patchTop(VIEW.picked + 1)]; }

  /* The view gone dark. It goes under the beam, which shows on it. */
  function blackout(fig) {
    var v = GEO().view;
    fig.rect(v.left, v.top, VIEW.w, VIEW.h, { fill: COLOR.line, opacity: NIGHT.dim });
  }
  /* The view's frame, cut into patches as `split` goes from 0 to 1. */
  function view(fig, split) {
    var v = GEO().view;
    fig.rect(v.left, v.top, VIEW.w, VIEW.h, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.fade(split, function () {
      for (var i = 1; i < VIEW.patches; i++) {
        fig.rule(v.left, patchTop(i), v.left + VIEW.w, patchTop(i), { stroke: COLOR.quiet, width: LINE.detail });
      }
      fig.rect(v.left, patchTop(VIEW.picked), VIEW.w, v.patch, { fill: 'none', stroke: COLOR.light, width: LINE.signal });
    });
  }

  /* Where on the retina the view's height `y` lands, in degrees from the eye's centre. */
  function lands(y) {
    var hit = project({ x: VIEW.x, y: y });
    return Math.atan2(hit.y - AXIS.y, hit.x - EYE.x) * 180 / Math.PI;
  }
  /* The points of the retina's arc of radius `rad` from angle `a` to angle `b`. */
  function arc(rad, a, b) {
    var pts = [];
    for (var i = 0; i <= 8; i++) pts.push(polar(rad, mix(a, b, i / 8)));
    return pts;
  }
  /* The retina split as the view is, one region for each patch. */
  function regions(fig) {
    var paint = { fill: 'none', stroke: COLOR.line, width: LINE.detail }, region = EYE.region;
    for (var i = 0; i < VIEW.patches; i++) {
      var a = lands(patchTop(i)), b = lands(patchTop(i + 1));
      fig.path(polyline(arc(region.out, a, b).concat(arc(region.in, b, a))) + ' Z', paint);
    }
  }

  /* The eye without its image, and without its retina if `empty`. */
  function eyeball(fig, empty) {
    var c = EYE.cornea, x = EYE.x, y = AXIS.y, lensX = GEO().lens.x;
    fig.path('M ' + (x - c.x) + ',' + (y - c.y) + ' Q ' + (x - c.x - c.bulge) + ',' + y + ' ' + (x - c.x) + ',' + (y + c.y),
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    fig.circle(x, y, EYE.r, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
    var from = polar(EYE.retina, -EYE.retinaSpan), to = polar(EYE.retina, EYE.retinaSpan);
    if (!empty) fig.path('M ' + r(from.x) + ',' + r(from.y) + ' A ' + EYE.retina + ',' + EYE.retina + ' 0 0 1 ' + r(to.x) + ',' + r(to.y),
      { fill: 'none', stroke: COLOR.retina, width: LINE.signal });
    [-1, 1].forEach(function (side) {
      fig.rule(x - EYE.iris.x, y + side * EYE.iris.from, x - EYE.iris.x, y + side * EYE.iris.to,
        { stroke: COLOR.line, width: LINE.signal });
    });
    var l = EYE.lens;
    fig.path('M ' + lensX + ',' + (y - l.ry) + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y + l.ry)
      + ' A ' + l.rx + ',' + l.ry + ' 0 0 1 ' + lensX + ',' + (y - l.ry) + ' Z',
      { fill: COLOR.lens, stroke: COLOR.quiet, width: LINE.detail });
  }

  /* The upside-down tree on the retina: a negative scale turns it over, as the lens does. */
  function image(fig, at) {
    var hits = treeEnds(at).map(function (y) { return project({ x: VIEW.x, y: y }); });
    var scale = Math.hypot(hits[0].x - hits[1].x, hits[0].y - hits[1].y) / VIEW.tree;
    var inward = VIEW.tree * ART.box.w / ART.box.h * scale / 2 + EYE.image.gap;
    fig.nest({ x: (hits[0].x + hits[1].x) / 2 - inward, y: (hits[0].y + hits[1].y) / 2, scale: -scale },
      function (f) { tree(f, 0, 0, VIEW.tree, COLOR.light, COLOR.light); });
  }

  /* How brightly a cell glows, `since` seconds from its peak: it swells, then fades. */
  function glow(since) {
    return ease(since, -ACT.zoom.rise, ACT.zoom.rise) * (1 - ease(since, 0, ACT.zoom.fall));
  }

  /* A frame that opens from the retina's middle to `box`, `since` seconds after it starts to, and
     what `drawIn` draws in it from its centre. */
  function opening(fig, since, box, drawIn) {
    var k = ease(since, 0, ACT.zoom.open);
    if (k <= 0) return;
    var spot = GEO().spot;
    var w = mix(2 * SPOT.r, box.w, k), h = mix(2 * SPOT.r, box.h, k), rad = mix(SPOT.r, ZOOM.radius, k);
    var x = mix(spot.x, box.x, k) - w / 2, y = mix(spot.y, box.y, k) - h / 2;
    if (x > spot.x) {
      [-1, 1].forEach(function (side) {
        fig.rule(spot.x, spot.y + side * SPOT.r, x, y + h / 2 + side * (h / 2 - rad), { stroke: COLOR.quiet, width: LINE.detail });
      });
    }
    fig.circle(spot.x, spot.y, SPOT.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.rect(x, y, w, h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: rad });
    fig.fade(k, function () {
      fig.nest({ x: x + w / 2, y: y + h / 2, scale: Math.min(w / box.w, h / box.h) }, drawIn);
    });
  }

  /* The close-up of the retina, `since` seconds after it starts to open, and `clock` seconds after
     its first cone catches light: before that, its cells are at rest. With `still` they stay so. */
  function closeup(fig, since, clock, still) {
    opening(fig, since, ZOOM, function (f) { layers(f, GEO().cells, clock, null, still); });
  }

  /* The picked patch's circuit, at the right end of its close-up. */
  function circuit(fig, clock, night) {
    fig.nest({ x: GEO().panel.circuit, y: PANEL.circuitY }, function (c) { layers(c, GEO().cells, clock, night, true, true); });
  }
  /* The picked patch's close-up, opened the same way: what `rows` draws at its left, then the
     circuit. */
  function patchPanel(fig, since, clock, night, rows) {
    var g = GEO().panel;
    opening(fig, since, g, function (f) {
      f.nest({ x: -g.x, y: -g.y }, function (p) {
        rows(p);
        circuit(p, clock, night);
      });
    });
  }
  function rowY(n) { return PANEL.circuitY + GEO().cells.rgcs[n].y; }
  function typeName(fig, n) {
    fig.text([TYPES[n].name], { x: PANEL.left + PANEL.pad, y: rowY(n) + 3, role: 'slideDetail', align: 'start', weight: 700 });
  }
  /* The row of RGC `n`, with a spike at each place in `at`, as shares of the row. */
  function row(fig, n, at) {
    var R = GEO().panel.rows;
    fibre(fig, track([{ x: R.x, y: rowY(n) }, { x: R.end, y: rowY(n) }]),
      at.map(function (k) { return k * R.w; }).sort(function (a, b) { return b - a; }), SPIKE.row);
    typeName(fig, n);
  }
  /* A test over the shares `from` to `to` of the rows, right above the spikes it causes, as the eye
     cannot follow a test in the view and its spikes at once: its name, the patch framed as in the
     view with what `shows` draws in it, given its size, and the line that starts it. */
  function heading(fig, text, from, to, shows) {
    var R = GEO().panel.rows, mid = R.x + (from + to) / 2 * R.w, start = R.x + from * R.w;
    var h = TEST.w * GEO().view.patch / VIEW.w;
    fig.text([text], { x: mid, y: PANEL.nameY, role: 'slideDetail' });
    fig.nest({ x: mid - TEST.w / 2, y: TEST.y }, function (f) {
      shows(f, TEST.w, h);
      f.rect(0, 0, TEST.w, h, { fill: 'none', stroke: COLOR.light, width: LINE.outline });
    });
    if (from > 0) fig.rule(start, R.top, start, R.bottom, { stroke: COLOR.quiet, width: LINE.detail });
  }
  /* What test `i` of the day shows, `k` of the way through it. */
  function dayTest(fig, i, k, w, h) {
    var step = ease(k, 0, 0.1), lit = [step, 1 - step][i];
    function spot(x, rad, color, opacity) { fig.circle(x, h / 2, rad, { fill: color, opacity: opacity }); }
    function across(share) { return mix(TEST.spot, w - TEST.spot, share); }
    fig.rect(0, 0, w, h, { fill: COLOR.light, opacity: TEST.ground });
    if (i === 2) {
      spot(w / 3, TEST.spot, COLOR.first, 1);
      spot(2 * w / 3, TEST.spot, COLOR.second, ease(k, TEST.turn, 0.1));
    } else if (i === 3) {
      for (var g = 0; g < TEST.ghosts; g++) {
        if (g / TEST.ghosts < k) spot(across(g / TEST.ghosts), TEST.spot, COLOR.crown, TEST.ghost);
      }
      spot(across(k), TEST.spot, COLOR.crown, 1);
    } else if (i === 4) {
      spot(w / 2, mix(TEST.seed, h / 2, k), COLOR.crown, 1);
    } else {
      spot(w / 2, TEST.spot, COLOR.crown, 1 - lit);
      spot(w / 2, TEST.spot, COLOR.light, lit);
    }
  }
  /* The dark patch with the day's spot on it, as bright as `light` says from 0 to 1. */
  function darkPatch(fig, light, w, h) {
    fig.rect(0, 0, w, h, { fill: COLOR.line, opacity: NIGHT.dim });
    if (light) fig.circle(w / 2, h / 2, TEST.spot, { fill: COLOR.light, opacity: light });
  }
  /* When RGC `n` has fired by `now`, in tests since the first one started. */
  function answers(n, now) {
    return TYPES[n].fires.reduce(function (out, shares, i) {
      return out.concat(shares.map(function (k) { return i + k; }));
    }, []).filter(function (at) { return at < now; });
  }
  /* The rows as the tests fill them. */
  function dayRows(fig, now) {
    var count = COPY.tests.length;
    COPY.tests.forEach(function (text, i) {
      if (now > i) fig.fade(ease(now, i, 0.1), function () {
        heading(fig, text, i / count, (i + 1) / count, function (f, w, h) { dayTest(f, i, clamp(now - i), w, h); });
      });
    });
    TYPES.forEach(function (type, n) { row(fig, n, answers(n, now).map(function (at) { return at / count; })); });
  }
  /* The mammals in `list` under the panel, shown one after the other from `since` 0 on as `beat`
     says, and then the `fact` about them. `drawEach` draws each, given its share's middle. */
  function mammals(fig, list, fact, beat, since, drawEach) {
    var share = GEO().panel.w / list.length;
    list.forEach(function (m, i) {
      fig.fade(ease(since, beat.start + i * beat.every, ACT.fade), function () { drawEach(m, PANEL.left + (i + 0.5) * share); });
    });
    fig.fade(ease(since, beat.start + list.length * beat.every, ACT.fade), function () {
      fig.text(fact, { x: EYE.x, y: MAMMAL.factY, role: 'slideDetail', weight: 700, lineHeight: ROW.line });
    });
  }
  function portrait(fig, m, x) {
    var scale = Math.sqrt(MAMMAL.ink / m.ink);
    fig.nest({ x: x - m.w * scale / 2, y: MAMMAL.ground - MAMMAL.art * scale, scale: scale }, function (f) {
      f.path(m.path, { fill: COLOR.mammal });
    });
    fig.text([m.name], { x: x, y: MAMMAL.nameY, role: 'slideDetail' });
  }
  /* How many types of RGC a mouse and a human have. */
  function counts(fig, since) {
    mammals(fig, COUNTED, COPY.differ, ACT.count, since, function (c, x) {
      var middle = x - COUNT.left, text = middle + COUNT.text;
      portrait(fig, MAMMALS.find(function (m) { return m.name === c.name; }), middle);
      fig.text([c.types], { x: text, y: MAMMAL.nameY - ROW.line, role: 'slideBody', align: 'start', weight: 700 });
      fig.text([COPY.unit], { x: text, y: MAMMAL.nameY, role: 'slideDetail', align: 'start' });
    });
  }
  /* When in each `cycle` cone `i` catches light: the ON one's and the others take turns. */
  function turn(cells, i) { return i === cells.bipolars[cells.rgcs[0].bipolar].from[0] ? 0 : ACT.signal.cycle / 2; }
  /* When rod or cone `i` has caught light by `since`. In daylight the cones do, the ON and OFF one
     in turn; the rods, saturated then, stay quiet until the dark, where those in `NIGHT.rods` do as
     each light comes on, and over again while it stays. With `still` the cones are left out. */
  function catches(cells, i, since, night, still) {
    var cycle = ACT.signal.cycle, out = [], at;
    if (cells.receptors[i].kind === 'cone') {
      if (still) return out;
      for (at = turn(cells, i); at - ACT.zoom.rise < since; at += cycle) if (!night || at < night.from) out.push(at);
    } else if (night && NIGHT.rods.indexOf(i) >= 0) {
      night.lights.forEach(function (l) {
        for (at = l.on; at < l.off && at - ACT.zoom.rise < since; at += night.signal.cycle) out.push(at);
      });
    }
    return out;
  }
  /* How lit the dark's lights leave what they reach `after` seconds late, from 0 to 1. */
  function litAt(night, since, after) {
    return night.lights.reduce(function (level, l) {
      return level + ease(since, l.on + after, ACT.zoom.rise) - ease(since, l.off + after, ACT.zoom.rise);
    }, 0);
  }
  /* How long the rods' signal takes to an RGC. */
  function rodSignal(night) { return 3 * night.signal.hop; }
  /* An RGC is ON or OFF as the cone bipolar that feeds it is; the ON ones are fed by the top cone. */
  function isOn(cells, n) { return cells.bipolars[cells.rgcs[n].bipolar].from[0] === 0; }
  /* Whether the AII's link to the ON side is weakened at `since`: from the first `weak` light on. */
  function weakened(night, since) {
    return night.lights.some(function (l) { return l.weak && since >= l.on; });
  }
  /* When RGC `n` has sent its spikes by `since`. In the dark an ON one fires while the
     signal of a light reaches it, and an OFF one while none does. With `still` the daylight's spikes are left out. */
  function fires(cells, n, since, night, still) {
    var out = [], S = ACT.signal, at, day = still ? 0 : Math.min(since, night ? night.from : since);
    cells.bipolars[cells.rgcs[n].bipolar].from.filter(function (i) { return cells.receptors[i].kind === 'cone'; }).forEach(function (i) {
      for (at = turn(cells, i) + SIGNAL + S.lag[n]; at < day; at += S.cycle) {
        [at, at + S.twin].forEach(function (s) { if (s < since) out.push(s); });
      }
    });
    if (night) {
      var on = isOn(cells, n), late = rodSignal(night);
      night.lights.forEach(function (l, i) {
        var first = on ? l.on + late : i ? night.lights[i - 1].off + late : night.from;
        var last = Math.min(since, (on ? l.off : l.on) + late);
        for (at = first; at < last; at += ACT.zoom.steady) out.push(at);
      });
    }
    return out;
  }

  /* How long a spike of RGC `n` takes to leave the close-up. */
  function crossing(n) { return GEO().cells.rgcs[n].axon.length / SPIKE.axon.pace; }

  /* The retina's layers and their activity at `since`. With `still` the cells are at rest in
     daylight, and only what the dark brings shows. In the dark, `night` is
     `{ level, from, lights, signal }`: how far the cones' way has gone from 0 to 1, when the OFF cell starts
     to fire, when each light goes `on` and `off`, the last one staying, and how its signal is timed,
     as in `ACT.signal`. The cones fade out, and the rods' way glows while a light is on.
     With `rows` the RGCs' axons are left to be drawn as rows. */
  function layers(fig, cells, since, night, still, rows) {
    var dark = night ? night.level : 0, on = night && weakened(night, since) ? TARGET.weak : 1;
    function all(list) {
      return list.reduce(function (out, i) { return out.concat(catches(cells, i, since, night, still)); }, []);
    }
    function glows(list, after) {
      return all(list).reduce(function (level, at) { return Math.max(level, glow(since - at - after)); }, 0);
    }
    /* What belongs to the cones' way alone: it fades out as the light does. The axons of the cone
       bipolars the AII uses stay; the others go altogether, with their RGCs. */
    function cone(kind, drawIn) {
      if (kind === 'cone') fig.fade(1 - 0.85 * dark, drawIn);
      else drawIn();
    }
    function whileThere(b, drawIn) {
      if (b.day) fig.fade(1 - dark, drawIn);
      else drawIn();
    }
    /* A cone bipolar's body and the links into it. */
    function dimmed(b, drawIn) {
      if (b.day) whileThere(b, drawIn);
      else cone('cone', drawIn);
    }
    /* What belongs to the rods' way alone, from their links to the AII: it fades in as the light goes. */
    function rodWay(drawIn) { fig.fade(dark, drawIn); }
    var S = night ? night.signal : ACT.signal, back = LAYER.receptor + RECEPTOR.r + RECEPTOR.neck + RECEPTOR.outer;
    var top = LAYER.nameY + LAYER.cells, bottom = ZOOM.h / 2 - LAYER.cells, left = -ZOOM.w / 2;
    var lit = ease(since, -ACT.zoom.first / 2, ACT.zoom.first / 2);
    /* The image on the rods and cones: the tree's light, or at night each light's. */
    var sheet = LAYER.receptor + RECEPTOR.r + RECEPTOR.neck + SHEET.from;
    function falls(color, level) {
      if (level > 0) fig.rect(sheet, top, back + SHEET.past - sheet, bottom - top, { fill: color, opacity: SHEET.opacity * level, radius: 3 });
    }
    falls(COLOR.light, night ? litAt(night, since, 0) : lit);

    /* A cell's lines or body, with its active look faded in over the idle one. */
    function glowing(level, hue, drawIn) {
      drawIn(COLOR.line, COLOR.body);
      fig.fade(level, function () { drawIn(hue, hue); });
    }
    function between(a, b) {
      var mid = (a.x + b.x) / 2;
      return track(curve(a, { x: mid, y: a.y }, { x: mid, y: b.y }, b));
    }
    /* A link from the cells fed by `list`, and the signal running along it `after` seconds after
       each catch. */
    function link(line, list, after) {
      fig.path(polyline(line.pts), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
      all(list).forEach(function (at) {
        var p = (since - at - after - S.lead) / S.run;
        if (p <= 0 || p >= 1 + S.trail) return;
        fig.path(polyline(part(line, Math.max(0, p - S.trail) * line.length, Math.min(1, p) * line.length)),
          { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
      });
    }

    var rod = cells.bipolars[ROD_BIPOLAR], aii = cells.aii;
    cells.bipolars.forEach(function (b) {
      b.from.forEach(function (i) {
        var c = cells.receptors[i];
        function feed() { link(between({ x: c.x - RECEPTOR.r, y: c.y }, { x: b.x + BIPOLAR.r, y: b.y }), [i], 0); }
        if (b === rod) rodWay(feed);
        else dimmed(b, feed);
      });
    });
    cells.receptors.forEach(function (c, i) {
      cone(c.kind, function () {
        var x = c.x + RECEPTOR.r + RECEPTOR.neck;
        var level = night && NIGHT.rods.indexOf(i) >= 0 ? litAt(night, since, 0) : glows([i], 0);
        /* The whole cell turns as the light on it becomes a signal. */
        glowing(level, COLOR.spike, function (stroke, fill) {
          var paint = { fill: fill, stroke: COLOR.line, width: LINE.outline };
          fig.rule(c.x, c.y, x, c.y, { stroke: stroke, width: LINE.outline });
          if (c.kind === 'rod') fig.rect(x, c.y - RECEPTOR.rod / 2, RECEPTOR.outer, RECEPTOR.rod, Object.assign({ radius: 1 }, paint));
          else fig.path('M ' + r(x) + ',' + r(c.y - RECEPTOR.cone / 2) + ' L ' + r(back) + ',' + r(c.y - 0.6) + ' L ' + r(back) + ',' + r(c.y + 0.6)
            + ' L ' + r(x) + ',' + r(c.y + RECEPTOR.cone / 2) + ' Z', paint);
          fig.circle(c.x, c.y, RECEPTOR.r, paint);
        });
      });
    });
    function soma(at, level) {
      glowing(level, COLOR.spike, function (stroke, fill) {
        fig.circle(at.x, at.y, BIPOLAR.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
      });
    }
    var rods = rod.from, from = { x: aii.x - BIPOLAR.r, y: aii.y };
    /* Each RGC's link from its cone bipolar, and the AII's two branches onto the bipolars' axons: it
       passes the rods' signal on to the ON one, and silences the OFF one. */
    cells.rgcs.forEach(function (c, n) {
      var b = cells.bipolars[c.bipolar];
      var start = { x: b.x - BIPOLAR.r, y: b.y };
      var axon = track([start, { x: c.x + RGC.r, y: c.y }]);
      var s = start.x - AII.junction, onto = axon.at(s), corner = { x: onto.x, y: aii.y };
      whileThere(c, function () { link(axon, b.from, S.hop); });
      if (!c.day) rodWay(function () {
        if (isOn(cells, n)) {
          fig.fade(on, function () {
            link(track(curve(from, corner, corner, onto).concat(part(axon, s, axon.length))), rods, 2 * S.hop);
          });
        } else {
          var end = { x: onto.x, y: onto.y + (aii.y < onto.y ? -AII.bar.gap : AII.bar.gap) };
          link(track(curve(from, corner, corner, end)), rods, 2 * S.hop);
          fig.rule(end.x - AII.bar.half, end.y, end.x + AII.bar.half, end.y, { stroke: COLOR.line, width: LINE.outline });
        }
      });
    });
    cells.bipolars.forEach(function (b) {
      if (b !== rod) dimmed(b, function () { soma(b, glows(b.from, S.hop)); });
    });
    if (night) rodWay(function () {
      link(between({ x: rod.x - BIPOLAR.r, y: rod.y }, { x: aii.x + BIPOLAR.r, y: aii.y }), rods, S.hop);
      soma(rod, litAt(night, since, S.hop));
      soma(aii, litAt(night, since, 2 * S.hop));
    });
    cells.rgcs.forEach(function (c, n) {
      var b = cells.bipolars[c.bipolar], level = glows(b.from, SIGNAL + ACT.signal.lag[n]);
      if (night) {
        var reached = litAt(night, since, rodSignal(night));
        level = mix(level, isOn(cells, n) ? reached * on
          : ease(since, night.from, ACT.zoom.rise) - reached, night.level);
      }
      whileThere(c, function () {
        if (!rows) fibre(fig, c.axon, fires(cells, n, since, night, still).map(function (at) {
          return (since - at) * SPIKE.axon.pace;
        }).sort(function (a, z) { return z - a; }), SPIKE.axon);
        glowing(level, COLOR.spike, function (stroke, fill) {
          fig.circle(c.x, c.y, RGC.r, { fill: fill, stroke: COLOR.line, width: LINE.outline });
        });
      });
    });
    Object.keys(COPY.layers).forEach(function (key) {
      var x = key === 'receptor' ? (LAYER.receptor - RECEPTOR.r + back) / 2 : key === 'bipolar' ? LAYER.bipolarName : LAYER[key];
      fig.text([COPY.layers[key]], { x: x, y: LAYER.nameY, role: 'slideDetail' });
    });
  }

  /* The brain, with a wave of activity running out from the visual cortex: strongest at its front,
     settling behind it. The fill is a gradient in the units of the brain's art. */
  function brain(fig, t) {
    var g = GEO(), place = { x: g.brain.x, y: g.brain.y, scale: BRAIN.scale }, since = t - T.see;
    if (since <= 0) { fig.nestModule(B.tinted([], BRAIN.scale), place); return; }
    var front = CORTEX.reach * ease(since, 0, ACT.see.spread), edge = Math.min(CORTEX.edge, front), rad = Math.max(1, front + edge);
    var id = 'narrowing-wave-' + waves++;
    function stop(at, color) {
      return '<stop offset="' + Math.round(clamp(at) * 1e4) / 1e4 + '" style="stop-color:' + color + '"/>';
    }
    fig.raw('<radialGradient id="' + id + '" gradientUnits="userSpaceOnUse" cx="' + CORTEX.from.cx + '" cy="' + CORTEX.from.cy
      + '" r="' + r(rad) + '">' + stop((front - CORTEX.tail) / rad, COLOR.settled) + stop(front / rad, COLOR.spike)
      + stop(1, COLOR.body) + '</radialGradient>');
    var fill = 'url(#' + id + ')';
    fig.nestModule(B.tinted([fill, fill, fill, fill], BRAIN.scale), place);
  }
  var waves = 0;

  /* The share of its width the nerve has at `p`, on its way into the brain. */
  function width(p) { return mix(1, NERVE.taper, ease(p.x, NERVE.up, NERVE.narrow)); }
  /* The line `off` to the side of the nerve's middle, where the nerve has its full width. */
  function inNerve(off) { return beside(GEO().nerve, function (p) { return off * width(p); }); }
  /* The optic nerve: a sheath full of axons. */
  function opticNerve(fig) {
    var left = inNerve(-NERVE.half).pts, right = inNerve(NERVE.half).pts;
    fig.path(polyline(left.concat(right.slice().reverse())) + ' Z', { fill: COLOR.body });
    [left, right].forEach(function (side) {
      fig.path(polyline(side), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    });
    offsets().forEach(function (off) {
      fig.path(polyline(inNerve(off).pts), { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
    });
  }
  /* How wide a lane is, and where the strands of each run. */
  function lane() { return 2 * NERVE.half / VIEW.patches; }
  function offsets() {
    var out = [];
    for (var i = 0; i < VIEW.patches; i++) {
      out.push((i - (VIEW.patches - 1) / 2) * lane());
    }
    return out;
  }
  /* The line `off(p)` to the side of `line` at each of its points `p`. */
  function beside(line, off) {
    return track(line.pts.map(function (p, i) {
      var a = line.at(Math.max(0, line.sum[i] - 1)), b = line.at(Math.min(line.length, line.sum[i] + 1));
      var len = Math.hypot(b.x - a.x, b.y - a.y) || 1, o = off(p);
      return { x: p.x - (b.y - a.y) / len * o, y: p.y + (b.x - a.x) / len * o };
    }));
  }
  /* The spikes of the close-up's own RGCs in the nerve, at the close-up's `clock` and `since`
     seconds after the first set out. They leave the eye as they leave the close-up. */
  function ownSpikes(fig, clock, since) {
    var line = GEO().nerve, speed = line.length / ACT.nerve.travel;
    for (var n = 0; n < RGCS.length; n++) {
      fibre(fig, line, fires(GEO().cells, n, clock).map(function (sent) { return clock - sent - crossing(n); })
        .filter(function (gone) { return gone < since; })
        .map(function (gone) { return gone * speed; })
        .sort(function (a, b) { return b - a; }), SPIKE.strand, true);
    }
  }
  /* The picked patch's region of the retina, lit as in the view. */
  function picked(fig, level) {
    fig.fade(level, function () {
      var a = lands(patchTop(VIEW.picked)), b = lands(patchTop(VIEW.picked + 1)), region = EYE.region;
      fig.path(polyline(arc(region.out, a, b).concat(arc(region.in, b, a))) + ' Z',
        { fill: COLOR.light, stroke: COLOR.light, width: LINE.outline, opacity: region.lit });
    });
  }
  /* The spikes of the rest of the retina on their way to the brain, `clock` seconds after the first
     set out: every lane's but the middle one, which carries the close-up's own. */
  function others(fig, clock) {
    offsets().forEach(function (off, i) {
      if (Math.abs(off) < lane() / 2) return;
      var reached = clock * SPIKE.pace, spikes = [];
      var first = ((reached + i * 67) % NERVE.gap + NERVE.gap) % NERVE.gap;
      for (var d = first; d < Math.min(GEO().nerve.length, reached); d += NERVE.gap) spikes.unshift(d);
      fibre(fig, inNerve(off), spikes, SPIKE.strand, true);
    });
  }

  /* The tree as the brain pictures it: its shape is drawn, then its colour fills in. */
  function idea(fig, t) {
    var at = GEO().idea, since = t - T.see, drawn = ease(since, ACT.see.shape, ACT.see.draw);
    if (drawn <= 0) return;
    fig.fade(ease(since, ACT.see.colour, ACT.see.tint), function () { tree(fig, at.x, at.y, IDEA.h, COLOR.pictured); });
    treeArt(fig, at.x, at.y, IDEA.h, function (f) {
      [ART.crown, ART.trunk].forEach(function (d) {
        f.raw('<path d="' + d + '" pathLength="1" style="fill:none;stroke:' + COLOR.line + ';stroke-width:calc('
          + LINE.signal + ' / ' + r(IDEA.h / ART.box.h) + ')' + (drawn < 1 ? ';stroke-dasharray:' + r(drawn) + ' 1' : '') + '"/>');
      });
    });
  }

  function name(fig, text, x) {
    fig.text([text], { x: x, y: NAME.y, role: 'slideBody', weight: 700 });
  }
  /* A caption whose lines appear at `at`, or each at its own time when `at` lists them. */
  function caption(fig, copy, x, t, at) {
    copy.lines.forEach(function (line, i) {
      fig.fade(ease(t, Array.isArray(at) ? at[i] : at, ACT.fade), function () {
        fig.text([line], { x: x, y: CAPTION.y + i * ROW.line, role: 'slideDetail' });
      });
    });
  }

  function drawSeeing(fig, step) {
    var t = PLAY.seeing.at(step).t;
    name(fig, COPY.tree.name, VIEW.x);
    name(fig, COPY.eye.name, EYE.x);

    brain(fig, t);
    opticNerve(fig);
    others(fig, t - T.nerve);
    eyeball(fig);
    fig.fade(ease(t, ACT.light.start + ACT.light.cross, ACT.light.image), function () { image(fig, 0); });
    beam(fig, treeEnds(0), ease(t, ACT.light.start, ACT.light.cross));
    tree(fig, VIEW.x, treeY(0), VIEW.tree);
    view(fig, 0);
    caption(fig, COPY.tree, VIEW.x, t, ACT.light.start);
    caption(fig, COPY.eye, EYE.x, t, ACT.light.start + ACT.light.cross);

    fig.fade(ease(t, T.zoom, ACT.fade), function () { name(fig, COPY.retina.name, ZOOM.x); });
    name(fig, COPY.brain.name, OUT.x);
    /* The light takes half of `first` to come up, from the press on. */
    var caught = T.signal + ACT.zoom.first / 2;
    /* The close-up comes to rest as the nerve starts, so that only one of them moves at a time. */
    var rest = ease(t, T.nerve, ACT.fade);
    if (rest > 0) closeup(fig, t - T.zoom, t - caught, true);
    if (rest < 1) fig.fade(1 - rest, function () { closeup(fig, t - T.zoom, t - caught); });
    if (t > T.nerve) ownSpikes(fig, t - caught, t - T.nerve);
    idea(fig, t);
    caption(fig, COPY.retina, ZOOM.x, t, [T.signal, caught + SIGNAL]);
    caption(fig, COPY.brain, OUT.x, t, T.see);
  }

  function drawPatch(fig, step) {
    var p = PLAY.patch.at(step), t = p.t;
    var at = mix(p.from.at, p.to.at, ease(p.u, 0.1, p.to.move || p.to.dur - 0.1));
    var split = ease(t, T.split + ACT.pick.split.start, ACT.pick.split.dur);
    var since = t - T.open, now = (t - T.tests) / ACT.tests.each;
    name(fig, COPY.tree.name, VIEW.x);
    name(fig, COPY.eye.name, EYE.x);

    eyeball(fig);
    picked(fig, ease(t, T.split + ACT.pick.start, ACT.pick.dur));
    image(fig, at);
    fig.fade(1 - split, function () { beam(fig, treeEnds(at), 1); });
    beam(fig, patchEnds(), ease(t, T.split + ACT.pick.start, ACT.pick.dur));
    tree(fig, VIEW.x, treeY(at), VIEW.tree);
    view(fig, split);
    fig.fade(split, function () { regions(fig); });

    fig.fade(ease(since, 0, ACT.fade), function () {
      var g = GEO().panel;
      name(fig, COPY.types, g.rows.x + g.rows.w / 2);
      name(fig, COPY.retina.name, g.circuit);
    });
    patchPanel(fig, since, since - ACT.zoom.first, null, function (f) { dayRows(f, now); });
    counts(fig, t - T.count);
  }

  /* One name gives way to another as `k` goes from 0 to 1, the first gone before the second shows. */
  function rename(fig, from, to, x, k) {
    fig.fade(clamp(1 - 2 * k), function () { name(fig, from, x); });
    fig.fade(clamp(2 * k - 1), function () { name(fig, to, x); });
  }

  /* The rows as the circuit thins out, `clock` being the circuit's and `night` its dark: the five
     types' empty rows fade out, and the ON and OFF cell start on a fresh one. A
     test shows as its light comes on or goes off, and its share of the row starts with the answer. */
  function nightRows(fig, clock, night) {
    var count = COPY.nightTests.length, each = ACT.night.each;
    fig.fade(clamp(1 - 2 * night.level), function () { dayRows(fig, 0); });
    if (night.level > 0) NIGHT_RGCS.forEach(function (n) {
      row(fig, n, fires(GEO().cells, n, clock, night, true).map(function (sent) { return (sent - night.from + ACT.night.lead) / (count * each); }));
    });
    COPY.nightTests.forEach(function (text, i) {
      fig.fade(ease(clock, night.from - rodSignal(night) + i * each, ACT.zoom.rise), function () {
        heading(fig, text, i / count, (i + 1) / count, function (f, w, h) { darkPatch(f, i % 2, w, h); });
      });
    });
  }

  /* The night, its circuit `level` of the way there, whose tests begin at `start`: a light shows in the second
     and in the fourth, which is `weak` if the ON side is weakened for it. */
  function darkness(level, start, weak) {
    var each = ACT.night.each;
    var night = { level: level, signal: ACT.night.signal,
                  lights: [{ on: start + each, off: start + 2 * each }, { on: start + 3 * each, off: Infinity, weak: weak }] };
    night.from = start + rodSignal(night);
    return night;
  }

  /* The dark view and the eye, with the picked patch on its retina. */
  function darkEye(fig) {
    name(fig, COPY.dark, VIEW.x);
    name(fig, COPY.eye.name, EYE.x);
    eyeball(fig);
    picked(fig, 1);
    blackout(fig);
    beam(fig, patchEnds(), 1);
    view(fig, 1);
    regions(fig);
  }

  function drawNight(fig, step) {
    var t = PLAY.night.at(step).t, dark = ease(t, 0.2, 1.8);
    /* The circuit's clock starts with its close-up open and the light on it, and stops with the tests. */
    var tested = PLAY.night.ends[1 + COPY.nightTests.length];
    var clock = ACT.zoom.first + Math.min(t, tested);
    var night = darkness(dark, ACT.zoom.first + PLAY.night.ends[1], false);

    darkEye(fig);
    var g = GEO().panel;
    rename(fig, COPY.types, COPY.few, g.rows.x + g.rows.w / 2, dark);
    rename(fig, COPY.retina.name, COPY.pathway, g.circuit, dark);

    patchPanel(fig, clock, clock, night, function (f) { nightRows(f, clock, night); });
    mammals(fig, MAMMALS, COPY.shared, ACT.shared, t - tested, function (m, x) { portrait(fig, m, x); });
  }

  /* The rows as the patch shows each of `COPY.levels`: an OFF cell answers the dark, and an ON cell
     light, the brighter one more strongly. With its link weakened, `weak`, the ON cell misses the faint
     light and answers the brighter one as it did the faint. Spikes are timed as the night's. */
  function levelRows(fig, weak) {
    var R = GEO().panel.rows, count = COPY.levels.length, N = ACT.night;
    COPY.levels.forEach(function (level, i) {
      heading(fig, level.name, i / count, (i + 1) / count, function (f, w, h) { darkPatch(f, level.light, w, h); });
    });
    NIGHT_RGCS.forEach(function (n) {
      var on = isOn(GEO().cells, n), spikes = [];
      COPY.levels.forEach(function (level, i) {
        if (on !== level.light > 0) return;
        if (on && weak && level.light < 1) {
          fig.text([COPY.silent], { x: R.x + (i + 0.5) / count * R.w, y: rowY(n) + TARGET.silent, role: 'slideDetail' });
          return;
        }
        var gap = level.light === 1 && !weak ? N.strong : ACT.zoom.steady;
        for (var at = N.lead; at < N.each; at += gap) spikes.push((i + at / N.each) / count);
      });
      row(fig, n, spikes);
    });
  }

  /* The axon of RGC `n` on from its row, past the cell's name and into the brain's visual cortex. */
  function toBrain(fig, n) {
    var paint = { fill: 'none', stroke: COLOR.line, width: LINE.outline };
    var c = GEO().cells.rgcs[n], y = PANEL.circuitY + c.y, name = PANEL.left + PANEL.pad;
    var edge = { x: PANEL.left, y: y }, end = inBrain(TARGET.enter, TARGET.brain), mid = (edge.x + end.x) / 2;
    end.y += (isOn(GEO().cells, n) ? -1 : 1) * TARGET.apart / 2;
    fig.rule(GEO().panel.rows.x, y, name + TARGET.name, y, paint);
    fig.path(polyline(curve(end, { x: mid, y: end.y }, { x: mid, y: y }, edge).concat({ x: name - PANEL.pad / 2, y: y })), paint);
  }

  /* The mark on the AII's link to the ON side, in the close-up's own units. */
  function weakenMark(fig) {
    var M = TARGET.mark, x = AII.junction, paint = { fill: 'none', stroke: COLOR.defect, width: LINE.signal };
    fig.circle(x, M.y, M.r, paint);
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(function (to) {
      fig.rule(x + to[0] * (M.r - M.tick), M.y + to[1] * (M.r - M.tick), x + to[0] * (M.r + M.tick), M.y + to[1] * (M.r + M.tick), paint);
    });
    fig.text(COPY.weaken, { x: x - M.r - M.text, y: M.y, role: 'slideDetail', align: 'end', lineHeight: ROW.line });
  }

  /* The DNA on a mouse whose art, at `scale`, has its top left corner at (x, y). */
  function dna(fig, x, y, scale) {
    function strand(side, u) { return { x: side * DNA.half * scale * Math.cos(2 * Math.PI * u), y: (u - 0.5) * DNA.h * scale }; }
    fig.raw('<g transform="translate(' + r(x + DNA.x * scale) + ' ' + r(y + DNA.y * scale) + ') rotate(' + DNA.lean + ')">');
    DNA.rungs.forEach(function (u) {
      var a = strand(-1, u), b = strand(1, u);
      fig.rule(a.x, a.y, b.x, b.y, { stroke: COLOR.defect, width: LINE.detail });
    });
    [-1, 1].forEach(function (side) {
      var pts = [];
      for (var i = 0; i <= SPIKE.samples; i++) pts.push(strand(side, i / SPIKE.samples));
      fig.path(polyline(pts), { fill: 'none', stroke: COLOR.defect, width: LINE.outline });
    });
    fig.raw('</g>');
  }

  function drawTarget(fig, step) {
    var s = TARGET_STEP[step], g = GEO().panel;
    var clock = COPY.nightTests.length * ACT.night.each, night = darkness(1, 0, s.weak);
    name(fig, COPY.circuits[s.weak ? 1 : 0],g.rows.x + g.rows.w / 2);
    name(fig, COPY.pathway, g.circuit);
    if (s.brain) {
      var at = brainAt(TARGET.brain);
      name(fig, COPY.brain.name, TARGET.brain);
      fig.nestModule(B.tinted([], BRAIN.scale), { x: at.x, y: at.y, scale: BRAIN.scale });
      fig.text([COPY.ask], { x: TARGET.brain, y: AXIS.y, size: TARGET.ask, weight: 700 });
      fig.rect(PANEL.left, PANEL.y - g.h / 2, g.w, g.h,
        { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: ZOOM.radius });
      levelRows(fig, s.weak);
      circuit(fig, clock, night);
      NIGHT_RGCS.forEach(function (n) { toBrain(fig, n); });
    } else {
      darkEye(fig);
      patchPanel(fig, clock, clock, night, function (f) { levelRows(f, s.weak); });
    }
    if (s.weak) fig.nest({ x: g.circuit, y: PANEL.circuitY }, weakenMark);

    if (s.mouse) {
      var mouse = MAMMALS.find(function (m) { return m.name === 'Mouse'; }), scale = Math.sqrt(MAMMAL.ink / mouse.ink);
      portrait(fig, Object.assign({}, mouse, { name: COPY.normal }), TARGET.normal);
      portrait(fig, Object.assign({}, mouse, { name: COPY.defective }), TARGET.brain);
      dna(fig, TARGET.brain - mouse.w * scale / 2, MAMMAL.ground - MAMMAL.art * scale, scale);
    }
    if (s.outcomes) outcomes(fig, s.outcomes, s.mouse);
  }

  /* A frame as wide as the panel, with the first `shown` outcomes in equal shares of it, and an
     arrow to it from the `mouse` once that is there. */
  function outcomes(fig, shown, mouse) {
    var O = TARGET.outcome, g = GEO().panel, share = g.w / COPY.outcomes.length;
    var top = g.rows.bottom + O.below, y = top + O.frame / 2;
    var d = D.create(PAGE.w, PAGE.h);
    d.node('outcomes', { x: PANEL.left, y: top, w: g.w, h: O.frame, frame: true, radius: ZOOM.radius,
      appearance: { stroke: COLOR.line, fill: COLOR.body, strokeWidth: LINE.outline } });
    if (mouse) d.edge({ x: O.from, y: y }, 'outcomes.w', { arrow: true, appearance: { color: COLOR.line } });
    fig.place(d.render('narrowing-outcomes'), { x: 0, y: 0, w: PAGE.w });
    COPY.possible.forEach(function (word, i) {
      fig.text([word], { x: (O.from + PANEL.left) / 2, y: y + [-O.lift, ROW.line][i], role: 'slideDetail', weight: 700 });
    });
    COPY.outcomes.slice(0, shown).forEach(function (o, i) {
      var left = PANEL.left + i * share, x = left + (share - O.w - O.gap - O.text) / 2, text = x + O.w + O.gap;
      if (i) fig.text([COPY.or], { x: left, y: y + O.drop, role: 'slideDetail' });
      fig.nest({ x: x, y: y - O.h / 2 }, function (f) {
        var paint = { fill: COLOR.body, stroke: COLOR.pictured, width: LINE.outline };
        f.rect(0, 0, O.w, O.h, Object.assign({ radius: O.h / 2 }, paint));
        O.trail.forEach(function (c) { f.circle(c.x, O.h + c.y, c.r, paint); });
        if (o.light) f.circle(O.w / 2, O.h / 2, TEST.spot, { fill: COLOR.light });
      });
      fig.text([o.sees], { x: text, y: y + O.drop - ROW.line / 2, role: 'slideDetail', align: 'start', weight: 700 });
      fig.text([o.reads], { x: text, y: y + O.drop + ROW.line / 2, role: 'slideDetail', align: 'start' });
    });
  }

  function exportFigure(key, title, draw) {
    return { width: PAGE.w, height: PAGE.h, title: title, name: 'narrowing-' + key, className: 'narrowing-fig',
             ariaLabel: COPY.ariaLabel[key], steps: PLAY[key].steps, autoplay: PLAY[key].autoplay,
             holds: PLAY[key].holds, draw: draw };
  }

  /* Figure · 20.8 × 6.6 cm · played, 5 presses · light from a tree becomes spikes, then an image in the brain */
  window.NarrowSeeingFigure = exportFigure('seeing', 'Seeing a Tree', drawSeeing);

  /* Figure · 20.8 × 6.6 cm · played, 10 presses · a moving tree's image on the retina, one patch of it, and how differently that patch's RGC types answer */
  window.NarrowPatchFigure = exportFigure('patch', 'One Patch', drawPatch);

  /* Figure · 20.8 × 6.6 cm · played, 6 presses · the rod bipolar pathway: OFF cells fire in the dark, ON cells in the light, and five mammals share it */
  window.NarrowNightFigure = exportFigure('night', 'Dark and Light', drawNight);

  /* Figure · 20.8 × 6.6 cm · stepped, 6 presses · a weakened link leaves ON cells deaf to a faint light, what would be seen if the brain read ON, OFF or both, and the mouse to test it on */
  window.NarrowTargetFigure = {
    width: PAGE.w, height: PAGE.h, title: 'Weaken One Signal', name: 'narrowing-target', className: 'narrowing-fig',
    ariaLabel: COPY.ariaLabel.target, steps: TARGET_STEP.length, draw: drawTarget
  };

  /* The tree the scene looks at, for the figure that leads up to it. */
  window.NarrowSeeingFigure.tree = tree;
  /* The scene's pieces, for the experiment's results that follow it. The eye is drawn from its own
     centre, its retina taken out if `empty`. */
  window.NarrowTargetFigure.scene = {
    fibre: fibre, track: track, spike: SPIKE.row, darkPatch: darkPatch, dna: dna,
    eye: function (fig, empty) {
      fig.nest({ x: -EYE.x, y: -AXIS.y }, function (f) { eyeball(f, empty); });
    },
    retina: { r: EYE.retina, span: EYE.retinaSpan }
  };

  var PARTS = [window.NarrowSeeingFigure, window.NarrowPatchFigure, window.NarrowNightFigure,
               window.NarrowTargetFigure];
  /* Figure · 20.8 × 26.2 cm · still · the four stages of the narrowing scene, to play one at a time */
  window.NarrowingFigure = {
    width: PAGE.w, height: PARTS.length * PAGE.h,
    title: 'Narrowing', name: 'narrowing', className: 'narrowing-fig',
    ariaLabel: COPY.ariaLabel.all,
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (P, i) { fig.nestModule(P, { x: 0, y: i * PAGE.h, step: P.steps - 1 }); });
    }
  };
})();
