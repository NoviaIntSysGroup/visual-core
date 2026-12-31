/* Experiment — figure module.
   The results of the faint-light experiment, after slides 15 and 16 of the Swedish talk, in the
   looks of the narrowing scene, whose spikes and dark patches it borrows. Its design is
   `NarrowTargetFigure` (figures/narrowing/).
   `RetinaSetupFigure` tells a lay listener where the recordings come from: the retina is taken out
   of a dead mouse's eye and laid in a dish under a microscope, with a projector that lights it
   from below. Seen from above it is a flat carpet of RGC cell bodies, so the right types are found in
   two steps: they have unusually big bodies, their one difference from the rest, and their answers
   to light tell which is which. A cell of ordinary size is recorded first, to show a wrong pick.
   Each recorded cell stands level with its trace, so that the pipette, its wire and the amplifier, drawn as the
   triangle of a circuit diagram, lead straight from the cell into the trace they record.
   The retina is one dark sheet all the way. The same microscope stands beside the results.
   The two results show the same five light levels, each about three times as bright as the one before,
   so that a loss of sensitivity is a shift: one level is 3×, two are 10×. `RetinaResultFigure`
   has a row for each level, and the arrows run down from the first level a normal mouse's cell
   answers to the first one the defective mouse's does. From there on each answer is one spike, or
   one missing spike, longer for every level, so that it is seen to grow with the light.
   `BehaviourResultFigure` lays the levels along an axis, with the mouse's shift in the chart and
   those of its cells below it, so that the mouse's is seen to equal its ON cells'.
   Last, a dashed curve right over the end of the OFF cells' arrow shows how well the mouse could have
   done had its brain read those: the better signal was there, and went unused.
   `ModelMatchFigure` answers two doubts about comparing a dish with a swimming mouse. The mice might
   swim differently, so a model of the retina is sent along the very path a mouse swam, as a ring in the
   colour of its spikes. And a retina in a dish might not work as in an eye, so the model is first tried
   against normal mice, where reading either cell type matches them. With the defect only ON cells do.
   The model's answers are dots on the chart of the slide before, narrower to make room for the model.
   That order of fits is from the review by Kiani et al. (2020), after Smeds et al. (2019).
   The 3× and 10× are from Smeds et al. (2019); the spikes and curves are illustrative, not
   recordings. The microscope is Microsoft's Fluent emoji (MIT licence), recoloured, its tube
   turned upright over a level stage. The maze is the study's six-armed one, seen from above:
   in darkness the mouse tries every arm in turn, and with the light on it swims almost straight there.
   Load the narrowing figures, with what they need, first. */
(function () {
  /* 1 · Imports */
  var cm = window.Units.cm, TYPE = window.Config.figure.type, SCENE = window.NarrowTargetFigure.scene;
  var MOUSE_ART = window.NarrowingMammals.find(function (m) { return m.name === 'Mouse'; });
  var ease = window.Figure.ease, mix = window.Figure.mix;

  /* 2 · Canvas: the narrowing scene's */
  var PAGE = { w: cm(20.8), h: 186 };

  /* 3 · Type */
  var ROW = { line: TYPE.slideDetail.size * 1.3, body: TYPE.slideBody.size * 1.2 };
  var BASELINE = TYPE.slideDetail.size * 0.35;

  /* 4 · Colour */
  var COLOR = { line: 'var(--text)', quiet: 'var(--edges)', body: 'var(--graphic-soft)',
                light: 'var(--graphic-tertiary)', spike: 'var(--graphic-primary)',
                mouse: 'var(--graphic-neutral)', retina: 'var(--text-soft)',
                tube: 'var(--text-soft)', arm: 'var(--graphic-neutral)', base: 'var(--edges)', seen: 'var(--graphic-secondary)' };
  var LINE = { detail: 'var(--line-width)', outline: 'var(--line-width-strong)', signal: 'var(--line-width-very-strong)' };

  /* 5 · Layout */
  var NAME = { y: 12 };
  var CAPTION = { x: 97, y: 172, bodyY: 171 };
  var PATCH = { w: 34, h: 10.7 };
  var ARROW = { head: 4 };

  /* The mouse's art is `w` wide, its eye at `eye` in the art's own units. */
  var ANIMAL = { x: 4, y: 66, w: 80, eye: { x: 206, y: 19, r: 4 } };
  var EYE = { x: 124, y: 84, r: 34, scale: 0.76 };
  /* The retina, `thick`: how far out of the eye it is taken, and how much of its bend it then
     keeps. In the dish it is `dish` of its size. */
  var RETINA = { thick: 5, out: 40, bend: 0.6, dish: 0.62 };
  /* The microscope, in the units of its art, about `pivot`, where its arm meets the base; `drop` is
     how far the stage and base are lowered to make room for the dish. */
  var SCOPE = { scale: 3.5, turn: -35, pivot: { x: 17.5, y: 28 }, axis: -11.6, lens: -4.8, drop: 5,
                stage: { left: -20, top: -1.6, h: 2.2 }, post: 3, base: { x: -2, y: 14.6 } };
  var DISH = { w: 54, h: 11, lift: 4, radius: 3 };
  /* The projector on the microscope's base, and its light, through a hole in the stage. */
  var PROJECTOR = { w: 30, h: 11, radius: 2, lens: { w: 12, h: 4 }, gap: 4 };
  var LIGHT = { from: 5, to: 12, hole: 26, opacity: 0.4 };
  var SETUP = { x: 304, y: 96 }, RESULT_SETUP = { x: 120, y: 96 };
  /* The retina seen from above, packed with cell bodies `gap` apart, their radii from `small` to
     `large`. The `recorded` ones stand level with their answers. */
  var CARPET = { x: 354, y: 24, w: 96, h: 118, radius: 8, small: 2.6, large: 3.9, gap: 0.8, tries: 9000,
                 recorded: { x: [410, 396, 414], r: [3.9, 7.5, 7.5] } };
  var TESTS = { x: 480, w: 105, top: 62, row: 32, nameUp: 9, litY: 36, bandTop: 40, bandBottom: 137, light: [0.36, 0.72] };
  /* The pipette on the carpet, and the one over the dish, from the cell to the open end. */
  var PIPETTE = { near: { x: 36, y: 0, open: 4.5, tip: 1.2 }, far: { x: 36, y: -21, open: 2.6, tip: 0.5 } };
  /* The amplifier, right before the traces; the wire starts `inside` the pipette, as a share of its
     length. */
  var AMP = { w: 15, h: 17, inside: 0.45 };
  /* The arrows on the retina's way, and the gap to its name beside the dish. */
  var WAY = { out: [154, 171], on: [198, 224], gap: 4 };

  /* A cell type's two columns stand `shift` from each other, just enough for the arrow, and the two
     types much further `apart`, so that the right columns pair up. */
  var TABLE = { level: 217, patch: 222, x: 266, col: 60, shift: 18, apart: 44, headY: 28, top: 45, row: 23, litY: 157, resultY: 175 };
  /* In a row of spikes: how far apart they stand, and which of them the light covers: one for each
     level but the dark. */
  var TRACE = { first: 5, pitch: 7.2, count: 8, lit: { from: 3, to: 6 }, band: 0.28 };

  /* The mouse a result is from, its art `w` wide and 100 of its units tall, standing at `headY`
     over a column. */
  var TAG = { w: 40, art: 100, headY: 37 };

  var MAZE = { x: 97, y: 92, r: 66, base: 30, half: 12, platform: 13, dim: 0.88 };
  /* The light is a round spot on its arm's end wall, so from above a stretch of the wall, `half` to each
     side and `deep`. Its cone reaches `reach` from the wall, where it is `spread` to each side, and fades
     out by being laid in `layers`, each longer than the one before, as the kit has no gradients. */
  var LAMP = { half: 3.5, deep: 2.5, reach: 40, spread: 11, layers: 30, opacity: 0.02 };
  /* The mouse's middle is at `rest` when it is let go, and `end` from the arm's end on the platform.
     Each hind foot kicks once every `stroke` it swims. Its own parts are measured from its middle,
     `v` towards the tail, its nose at -`nose`. */
  var MOUSE = { rest: 104, end: 19, nose: 12, stroke: 13 };
  /* The way of its middle, from the maze's. In darkness it goes `deep` into an arm, in and out
     `side` from the arm's middle line, and `round` the maze's middle to the next. To the light it goes
     by the points of `straight`. The way is points `grain` apart, its corners rounded over `soften` of
     them, and the mouse turns over `turn` of them, before and after. Its body bends by the share `bend`
     of the turn, and kicks and ripples less the sharper it turns, not at all at `sharp` radians. */
  var SWIM = { deep: 48, mouth: 28, side: 2.5, round: 13, straight: [{ x: 3, y: -6 }, { x: -2, y: -26 }],
               grain: 0.5, soften: 8, turn: 22, bend: 0.65, sharp: 1.8 };
  var TAIL = { from: 8, to: 27, wave: 15, swing: 3.2, samples: 24 };
  var FOOT = { hip: { u: 3.5, v: 4 }, tucked: 4.4, u: 6.6, v: 8, out: 1.6, kick: 3.4, r: 1.5 };
  var WAKE = { from: { u: 6, v: -9 }, bend: { u: 9, v: 0 }, to: { u: 10, v: 20 }, opacity: 0.6 };
  var CHART = { x: 300, first: 330, step: 57, top: 30, bottom: 112, patch: 118, levelY: 140, right: 578 };
  /* Each curve's mouse stands before it, its nose `gap` from it, as high up as the curve's `share`. */
  var CURVE = { steep: 4, samples: 80, mouse: { share: 0.67, gap: 3 } };
  /* The words beside the dashed curve, `x` right of its middle and `y` under it; the shift's own number
     stands `loss` of the way along its arrow, clear of that curve. */
  var UNUSED = { x: -2.5, y: 11, loss: 0.18 };
  var LOSS = { y: 157, row: 17, gap: 6 };

  /* The way the model follows: `track` is points from the maze's middle, a look around before it sets
     off to the light. */
  var TRACKED = { track: [{ x: -7, y: 12 }, { x: -13, y: 6 }, { x: -15, y: -2 }, { x: -12, y: -10 }, { x: -5, y: -15 }, { x: 3, y: -15 },
                          { x: 10, y: -11 }, { x: 14, y: -4 }, { x: 13, y: 4 }, { x: 7, y: 9 }, { x: 1, y: 6 }, { x: -1, y: -4 }],
                  ring: 5 };
  /* The model retina: `cells` see the light within `field` of them, and stand level with their spikes.
     The light's spot wanders through as the head turns, by the points of `spot`. */
  var MODEL = { x: 264, box: { x: 180, y: 28, w: 66, h: 118, radius: 8 }, top: 46, row: 27, field: 17, soma: 4,
                cells: [204, 222, 204, 222], light: 13, glow: 0.7,
                spot: [{ x: 194, y: 127 }, { x: 228, y: 118 }, { x: 226, y: 92 }, { x: 200, y: 104 }, { x: 198, y: 74 }, { x: 226, y: 62 }, { x: 212, y: 46 }],
                name: 250, trace: { x: 276, w: 66 }, spikes: 9 };
  var FLOW = { toModel: [160, 175], toChart: [346, 361] };
  /* The chart of the behaviour, narrower. The model's dots stand at `on` and `off`, in levels from the
     middle of the curve. The defective mouse stands after its curve, at `share`. */
  var MATCH = Object.assign({}, CHART, { x: 400, first: 418, step: 38, right: 588, patch: 117, levelY: 137.5 });
  var DOT = { r: 2.6, on: [-0.75, -0.25, 0.25, 0.75], off: [-0.5, 0, 0.5, 1] };
  var AFTER = { share: 0.38, gap: 4 };
  var KEY = { y: 149.5, line: 14, gap: 4, x: { mouse: 403, on: 459, off: 523 } };

  /* 6 · Content */
  /* `light` is how bright the spot is, from 0 to 1. */
  var LEVELS = [{ name: 'Dark', light: 0 }, { name: '1×', light: 0.25 }, { name: '3×', light: 0.5 },
                { name: '10×', light: 0.75 }, { name: '30×', light: 1 }];
  /* The first level a normal mouse and its cells answer, and the first with the defect. */
  var NORMAL = 1;
  var CELLS = {
    off: { name: 'OFF Cells', label: 'OFF cells', defect: 2, loss: '3×', result: '3× less sensitive' },
    on:  { name: 'ON Cells', label: 'ON cells', defect: 3, loss: '10×', result: '10× less sensitive' }
  };
  var MOUSE_LOSS = CELLS.on.defect;
  var CHANCE = 1 / 6;
  var COPY = {
    clamp: 'The Retina in the Microscope', clamped: ['Lit from below, and', 'recorded one RGC at a time'],
    story: {
      animal: { name: 'Mouse', lines: ['Put down, then', 'an eye removed'] },
      out:    { name: 'Retina Taken Out', lines: ['A thin sheet, lifted', 'out of the eye'] },
      scope:  { name: 'Microscope', lines: ['Kept alive in the dark,', 'lit from below'] },
      carpet: { name: 'Find a Big RGC', lines: ['Cells from above:', 'we want the big ones'] },
      test:   { name: 'Test It With Light', lines: ['Its spikes give', 'its type away'] }
    },
    retina: 'Retina', projector: 'Projector',
    light: 'Light', lit: 'Light on',
    maze: 'A Water Maze in the Dark', search: ['In darkness, it tries arm after arm', 'to find a platform under the water'],
    direct: ['When it sees a faint light,', 'it swims almost straight there'],
    chart: 'How Often the Mouse Picks the Right Arm', always: 'Always', chance: 'Chance', unused: ['If it read', 'OFF cells'],
    match: {
      swim: { name: 'A Real Swim, Filmed', lines: ['Its path and head turns', 'are tracked all along'] },
      model: { name: 'A Model on the Same Swim', lines: ['It works out the light and', 'the spikes in each RGC'] },
      chart: 'How Often the Right Arm Is Picked',
      mouse: 'Mouse', on: 'Model: ON', off: 'Model: OFF', cells: ['ON', 'OFF', 'ON', 'OFF'],
      normal: 'Normal mouse: the model matches it', defect: 'With the defect: only ON cells match'
    },
    ariaLabel: {
      match: 'A mouse swims in the maze, looking around before it heads for the light, and its path is drawn. A model '
        + 'of the retina then follows the same path: as the light moves over its RGCs, its ON cells fire and its OFF cells '
        + 'fall silent. A chart compares how often the mouse and the model pick the right arm as the light gets brighter. For a normal '
        + 'mouse the model matches, whether it reads ON or OFF cells. For a mouse with the defect it matches only when it reads ON cells; '
        + 'reading OFF cells it does better than the mouse.',
      setup: 'A mouse and, enlarged, its eye. The retina, a thin sheet, is taken out of the eye and laid in a '
        + 'dish under a microscope, with a projector lighting it from below. Seen from above, the retina is a '
        + 'carpet of small RGC cell bodies with two big ones among them. A glass pipette, wired to an amplifier, '
        + 'records a small one and then the two big ones while the light goes on and off. The first fires briefly at each change, so it is neither type; '
        + 'the second fires in the dark, an OFF cell; the third fires in the light, an ON cell.',
      retina: 'A retina lies in a dish under a microscope, lit by a projector below it, with a pipette touching it. '
        + 'Beside it are the spikes of OFF and ON cells at five light levels, from dark '
        + 'to 30 times the faintest. In a normal mouse the OFF cell pauses and the ON cell fires from the '
        + 'faintest light on, for longer the brighter it is. With the defect the OFF cell needs 3 times as much light, the ON cell 10 times.',
      behaviour: 'A dark water maze with six arms, seen from above. In darkness a mouse swims into one arm '
        + 'after another until it finds the one where a platform is hidden. With a light at the end of that arm, it '
        + 'swims almost straight there. A chart shows how often it picks that arm, from '
        + 'chance, 1 in 6, up to always, as the light gets brighter. With the defect the mouse needs 10 times as '
        + 'much light, as its ON cells do; its OFF cells need only 3 times. A dashed curve shows that it could have needed '
        + 'only 3 times as much, had its brain read the OFF cells.'
    }
  };

  /* `band` is the light one across the tube. */
  var ART = {
    tube: 'M18.5013 2.80347C18.8302 2.3598 19.4615 2.25982 19.9114 2.58017L21.5841 3.77124C22.034 4.09158 22.1321 4.71094 21.8032 5.15461L13.1102 16.8809C12.4436 17.7801 11.1641 17.9827 10.2523 17.3335C9.34053 16.6842 9.14176 15.429 9.80835 14.5298L18.5013 2.80347Z',
    arm: 'M18.0472 3.66594C16.8384 3.31432 15.3804 3.86071 14.5971 4.91739L11.7749 8.7243L11.9999 10.0001L10.6024 10.306L10.3989 10.5805C9.07399 12.3677 9.47824 14.8692 11.3018 16.1677C13.1254 17.4662 15.6778 17.07 17.0027 15.2828L17.1623 15.0675L16.9999 13.5001H18.3242L18.4883 13.2787C21.992 13.9302 23.8684 16.851 23.963 19.8545C24.0149 21.5041 23.5209 23.1307 22.4806 24.3899C21.4537 25.6329 19.8112 26.6185 17.3793 26.8486C16.5451 26.9276 15.9304 27.6956 16.0062 28.564C16.082 29.4325 16.8197 30.0725 17.6539 29.9935C20.7829 29.6974 23.1847 28.3804 24.7802 26.4491C26.3624 24.5339 27.069 22.1145 26.9946 19.751C26.8719 15.8564 24.6058 11.9837 20.5048 10.5586L21.2008 9.61967C21.9842 8.56299 22.0639 7.03517 21.3491 6.01708L18.0472 3.66594Z',
    base: 'M2 29.2C2 27.4327 3.43269 26 5.2 26H26.8C28.5673 26 30 27.4327 30 29.2C30 29.6418 29.6418 30 29.2 30H2.8C2.35817 30 2 29.6418 2 29.2Z',
    band: 'M11.7757 8.70947L18.3343 13.4746L17.1588 15.0927L10.6001 10.3275L11.7757 8.70947Z'
  };

  /* The cells in the order they are recorded, and when each fires, from and to, as shares of its
     test. */
  var RECORDED = [
    { name: 'Neither', fires: [[0.37, 0.52], [0.73, 0.88]] },
    { name: 'OFF', fires: [[0.02, 0.33], [0.73, 0.98]] },
    { name: 'ON', fires: [[0.37, 0.7]] }
  ];
  var SPIKE_GAP = 0.085;

  /* 7 · Steps */
  var TEST = { move: 0.7, run: 1.8 };
  var SETUP_PLAY = window.Figure.beats([{}, { dur: 1.6 }, { dur: 2.2 }, { dur: 1 }]
    .concat(RECORDED.map(function () { return { dur: TEST.move + TEST.run }; })));
  /* Which cells of the normal mouse are shown, and which of the defective one's. The light levels
     come with the first. */
  var RETINA_STEP = [{ normal: [], defect: [] }, { normal: ['off'], defect: [] }, { normal: ['off', 'on'], defect: [] },
                     { normal: ['off', 'on'], defect: ['off'] }, { normal: ['off', 'on'], defect: ['off', 'on'] }];
  var BEAT = [{}, { dur: 9.5 }, { dur: 4 }, { dur: 1.4 }, { dur: 2 }, { dur: 1 }, { dur: 1.4 }];
  var PLAY = window.Figure.beats(BEAT);
  /* Each swim's start in its beat, how long it takes, and the share of it spent getting up to speed,
     and again slowing down. The mouse is lifted out and put back,
     `lift` each, then the light comes on and it sets off at once. */
  var TRIAL = { search: { start: 0.1, dur: 9.2, ramp: 0.06 }, direct: { start: 0.8, dur: 3, ramp: 0.2 }, lift: 0.25, light: { start: 0.5, dur: 0.4 } };
  var ACT = { draw: 1.2, shift: { start: 1.3, dur: 0.6 }, fade: 0.5 };
  var MATCH_PLAY = window.Figure.beats([{}, { dur: 5 }, { dur: 5.6 }, { dur: 1.7 }, { dur: 1.7 }, { dur: 1.7 }]);
  var FOLLOW = { swim: { start: 0.1, dur: 4.7, ramp: 0.12 }, model: { start: 0.7, dur: 4.7, ramp: 0.12 } };

  /* 8 · Derived */
  var T = { light: PLAY.ends[1], normal: PLAY.ends[2], defect: PLAY.ends[3], cells: PLAY.ends[4], unused: PLAY.ends[5] };
  /* The left edges of a cell type's two columns. */
  function columns(key) {
    var x = TABLE.x + (key === 'on' ? 2 * TABLE.col + TABLE.shift + TABLE.apart : 0);
    return { normal: x, defect: x + TABLE.col + TABLE.shift };
  }
  function rowY(i) { return TABLE.top + i * TABLE.row; }
  function levelX(C, i) { return C.first + i * C.step; }
  function chartY(share) { return mix(CHART.bottom, CHART.top, share); }
  /* The point `along` arm `k`, counted clockwise from the light's, and `across` it. */
  function inArm(k, along, across) {
    var a = (-90 + k * 60) * Math.PI / 180;
    return { x: MAZE.x + Math.cos(a) * along - Math.sin(a) * across, y: MAZE.y + Math.sin(a) * along + Math.cos(a) * across };
  }
  /* The same line, as points `SWIM.grain` apart. */
  function evenly(pts) {
    var out = [pts[0]], left = SWIM.grain;
    for (var i = 1; i < pts.length; i++) {
      var a = pts[i - 1], b = pts[i], len = Math.hypot(b.x - a.x, b.y - a.y), at = left;
      for (; at <= len; at += SWIM.grain) out.push(mix(a, b, at / len));
      left = at - len;
    }
    return out;
  }
  /* Each number moved to the average of those up to `reach` around it. */
  function softened(list, reach) {
    return list.map(function (_, i) {
      var n = Math.min(reach, i, list.length - 1 - i), sum = 0;
      for (var j = i - n; j <= i + n; j++) sum += list[j];
      return sum / (2 * n + 1);
    });
  }
  /* The mouse's three ways from the start to the platform: its middle's points, and at each the angle
     it heads in. */
  var _ways;
  function WAYS() {
    if (_ways) return _ways;
    function way(between) {
      var pts = evenly([{ x: MAZE.x, y: MOUSE.rest }].concat(between, [inArm(0, SWIM.mouth, 0), inArm(0, MAZE.r - MOUSE.end, 0)]));
      var xs = softened(pts.map(function (p) { return p.x; }), SWIM.soften), ys = softened(pts.map(function (p) { return p.y; }), SWIM.soften);
      pts = evenly(xs.map(function (x, i) { return { x: x, y: ys[i] }; }));
      var last = -Math.PI / 2;
      var heads = pts.map(function (p, i) {
        var a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], angle = Math.atan2(b.y - a.y, b.x - a.x);
        return (last = angle + 2 * Math.PI * Math.round((last - angle) / (2 * Math.PI)));
      });
      return { pts: pts, heads: softened(heads, SWIM.turn) };
    }
    var arms = [{ x: MAZE.x, y: MAZE.y }];
    for (var k = 1; k < 6; k++) {
      arms.push(inArm(k, SWIM.mouth, -SWIM.side), inArm(k, SWIM.deep, -SWIM.side), inArm(k, SWIM.deep, SWIM.side),
                inArm(k, SWIM.mouth, SWIM.side), inArm(k + 0.5, SWIM.round, 0));
    }
    function fromMiddle(p) { return { x: MAZE.x + p.x, y: MAZE.y + p.y }; }
    return (_ways = { search: way(arms), direct: way(SWIM.straight.map(fromMiddle)), tracked: way(TRACKED.track.map(fromMiddle)) });
  }
  /* The model's cells, and when each fires, as shares of the swim. A cell answers while the
     light's middle is in its field: an ON cell by firing, an OFF one by falling silent. */
  var _model;
  function MODELLED() {
    if (_model) return _model;
    var M = MODEL, line = SCENE.track(M.spot);
    var cells = M.cells.map(function (x, i) { return { x: x, y: M.top + i * M.row, on: i % 2 === 0, fires: [] }; });
    cells.forEach(function (cell) {
      for (var i = 0; i < M.spikes; i++) {
        var at = (i + 0.5) / M.spikes, p = line.at(at * line.length);
        if ((Math.hypot(p.x - cell.x, p.y - cell.y) < M.field) === cell.on) cell.fires.unshift(at);
      }
    });
    return (_model = { cells: cells, spot: line });
  }

  /* 9 · Helpers, draw, export */
  function r(v) { return Math.round(v * 100) / 100; }
  function polyline(pts) {
    return pts.map(function (p, i) { return (i ? 'L ' : 'M ') + r(p.x) + ',' + r(p.y); }).join(' ');
  }
  function name(fig, text, x) { fig.text(text, { x: x, y: NAME.y, role: 'slideBody', weight: 700 }); }
  function caption(fig, lines) {
    fig.text(lines, { x: CAPTION.x, y: CAPTION.y, role: 'slideDetail', lineHeight: ROW.line });
  }
  function bodyCaption(fig, lines, x) {
    fig.text(lines, { x: x, y: CAPTION.bodyY, role: 'slideBody', lineHeight: ROW.body });
  }
  function patch(fig, level, x, y) {
    fig.nest({ x: x, y: y }, function (f) {
      SCENE.darkPatch(f, level.light, PATCH.w, PATCH.h);
      f.rect(0, 0, PATCH.w, PATCH.h, { fill: 'none', stroke: COLOR.light, width: LINE.outline });
    });
  }
  /* The mouse a result is from, `x` its left edge and `y` the ground it stands on. The slide before
     has named both, so it has no name here. */
  function tag(fig, x, y, defect) {
    var scale = TAG.w / MOUSE_ART.w, top = y - TAG.art * scale;
    fig.nest({ x: x, y: top, scale: scale }, function (f) { f.path(MOUSE_ART.path, { fill: COLOR.retina }); });
    if (defect) SCENE.dna(fig, x, top, scale);
  }
  /* An arrow, such as a shift in sensitivity, straight across or straight down. */
  function shift(fig, from, to) {
    var len = Math.hypot(to.x - from.x, to.y - from.y), h = ARROW.head;
    if (len < h) return;
    var ux = (to.x - from.x) / len, uy = (to.y - from.y) / len, paint = { fill: 'none', stroke: COLOR.line, width: LINE.outline };
    fig.rule(from.x, from.y, to.x, to.y, paint);
    fig.path(polyline([{ x: to.x - h * (ux + uy), y: to.y - h * (uy + ux) }, to,
                       { x: to.x - h * (ux - uy), y: to.y - h * (uy - ux) }]), paint);
  }

  /* The retina as a sheet centred on (x, y), its RGCs' side towards the eye's lens when `turn` is 0
     and up when it is 90, with `bend` of the curve it has in the eye. */
  function sheet(fig, at) {
    var R = SCENE.retina, half = R.span * Math.PI / 180, bend = Math.max(at.bend, 0.01), rad = R.r / bend, pts = [];
    function side(off, sign) {
      for (var i = -12; i <= 12; i++) {
        var a = sign * i / 12 * half * bend;
        pts.push({ x: (rad - off) * Math.cos(a) - rad, y: (rad - off) * Math.sin(a) });
      }
    }
    side(0, 1);
    side(RETINA.thick, -1);
    fig.raw('<g transform="translate(' + r(at.x) + ' ' + r(at.y) + ') rotate(' + r(at.turn) + ') scale(' + r(at.scale) + ')">');
    fig.path(polyline(pts) + ' Z', { fill: COLOR.retina });
    fig.raw('</g>');
  }
  /* A pipette from its tip at `at` to its open end. */
  function pipette(fig, at, P) {
    var len = Math.hypot(P.x, P.y), ux = P.x / len, uy = P.y / len, end = { x: at.x + P.x, y: at.y + P.y };
    function across(p, half) { return { x: p.x - uy * half, y: p.y + ux * half }; }
    fig.path(polyline([across(at, -P.tip), across(end, -P.open), across(end, P.open), across(at, P.tip)]) + ' Z',
      { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline });
  }

  /* Where things are when the microscope's arm meets its base at (x, y). */
  function scopeAt(x, y) {
    var S = SCOPE, stage = y + (S.stage.top + S.drop) * S.scale;
    return { x: x + S.axis * S.scale, lens: y + S.lens * S.scale, stage: stage, retina: stage - DISH.lift };
  }
  function scope(fig, x, y, lit) {
    var S = SCOPE, at = scopeAt(x, y), stageLeft = x + S.stage.left * S.scale;
    fig.rect(x - S.post / 2 * S.scale, y, S.post * S.scale, (S.base.y - 1) * S.scale, { fill: COLOR.arm });
    var hole = at.x + LIGHT.hole / 2, stage = { fill: COLOR.line, radius: 2 };
    fig.rect(stageLeft, at.stage, at.x - LIGHT.hole / 2 - stageLeft, S.stage.h * S.scale, stage);
    fig.rect(hole, at.stage, x - hole, S.stage.h * S.scale, stage);
    fig.nest({ x: x + (S.base.x - S.pivot.x) * S.scale, y: y + (S.base.y - S.pivot.y) * S.scale, scale: S.scale },
      function (f) { f.path(ART.base, { fill: COLOR.base }); });
    fig.raw('<g transform="translate(' + r(x) + ' ' + r(y) + ') rotate(' + S.turn + ') scale(' + S.scale + ') translate('
      + -S.pivot.x + ' ' + -S.pivot.y + ')">');
    fig.path(ART.tube, { fill: COLOR.tube });
    fig.path(ART.arm, { fill: COLOR.arm });
    fig.path(ART.band, { fill: COLOR.body });
    fig.raw('</g>');
    var P = PROJECTOR, box = y + (S.base.y - 2) * S.scale - P.h, lens = box - P.lens.h;
    fig.rect(at.x - P.lens.w / 2, lens, P.lens.w, P.lens.h + 1, { fill: COLOR.tube });
    fig.rect(at.x - P.w / 2, box, P.w, P.h, { fill: COLOR.line, radius: P.radius });
    fig.text(COPY.projector, { x: at.x - P.w / 2 - P.gap, y: box + P.h / 2 + BASELINE - 1, role: 'slideDetail', align: 'end', weight: 700 });
    fig.fade(lit, function () {
      fig.path(polyline([{ x: at.x - LIGHT.from, y: lens }, { x: at.x + LIGHT.from, y: lens },
                         { x: at.x + LIGHT.to, y: at.retina }, { x: at.x - LIGHT.to, y: at.retina }]) + ' Z',
        { fill: COLOR.light, opacity: LIGHT.opacity });
    });
    var q = DISH.radius, left = at.x - DISH.w / 2, top = at.stage - DISH.h;
    fig.path('M ' + r(left) + ',' + r(top) + ' V ' + r(at.stage - q) + ' q 0,' + q + ' ' + q + ',' + q + ' H ' + r(left + DISH.w - q)
      + ' q ' + q + ',0 ' + q + ',' + -q + ' V ' + r(top), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
  }
  function inDish(at) { return { x: at.x, y: at.retina + RETINA.thick * RETINA.dish / 2, turn: 90, bend: 0, scale: RETINA.dish }; }
  function dishName(fig, at) {
    fig.text(COPY.retina, { x: at.x - DISH.w / 2 - WAY.gap, y: at.retina + BASELINE, role: 'slideDetail', align: 'end', weight: 700 });
  }
  /* The whole setup: microscope, retina in its dish, and pipette. */
  function setup(fig, x, y) {
    var at = scopeAt(x, y);
    scope(fig, x, y, 1);
    sheet(fig, inDish(at));
    dishName(fig, at);
    pipette(fig, { x: at.x, y: at.retina }, PIPETTE.far);
  }

  function drawSetup(fig, step) {
    var t = SETUP_PLAY.at(step).t, E = SETUP_PLAY.ends, S = COPY.story;
    var at = scopeAt(SETUP.x, SETUP.y), scale = ANIMAL.w / MOUSE_ART.w;
    function part(copy, x, since) {
      fig.fade(ease(t, since, ACT.fade), function () {
        name(fig, copy.name, x);
        bodyCaption(fig, copy.lines, x);
      });
    }
    /* The mouse, its eye enlarged. */
    var dot = { x: ANIMAL.x + ANIMAL.eye.x * scale, y: ANIMAL.y + ANIMAL.eye.y * scale };
    fig.nest({ x: ANIMAL.x, y: ANIMAL.y, scale: scale }, function (f) { f.path(MOUSE_ART.path, { fill: COLOR.retina }); });
    [-1, 1].forEach(function (side) {
      fig.rule(dot.x, dot.y + side * ANIMAL.eye.r, EYE.x, EYE.y + side * EYE.r * EYE.scale, { stroke: COLOR.quiet, width: LINE.detail });
    });
    fig.circle(dot.x, dot.y, ANIMAL.eye.r, { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    part(S.animal, ANIMAL.x + ANIMAL.w / 2, -1);

    /* The retina leaves the eye, and a copy of it goes on into the dish. */
    var out = ease(t, 0.2, 1.3), go = ease(t, E[1] + 0.5, 1.6);
    var lifted = { x: EYE.x + SCENE.retina.r * EYE.scale + RETINA.out * out, y: EYE.y, turn: 0,
                   bend: mix(1, RETINA.bend, out), scale: EYE.scale };
    fig.nest({ x: EYE.x, y: EYE.y, scale: EYE.scale }, function (f) { SCENE.eye(f, true); });
    sheet(fig, lifted);
    part(S.out, EYE.x + RETINA.out / 2, 0.01);
    fig.fade(ease(t, E[1] - ACT.fade, ACT.fade), function () {
      shift(fig, { x: WAY.out[0], y: EYE.y }, { x: WAY.out[1], y: EYE.y });
    });

    fig.fade(ease(t, E[1], ACT.fade), function () { scope(fig, SETUP.x, SETUP.y, lightAt(t)); });
    if (go > 0) {
      var goal = inDish(at), path = Math.sin(Math.PI * go) * -14;
      sheet(fig, { x: mix(lifted.x, goal.x, go), y: mix(lifted.y, goal.y, go) + path, turn: 90 * go,
                   bend: lifted.bend * (1 - go), scale: mix(EYE.scale, goal.scale, go) });
    }
    fig.fade(ease(t, E[2] - ACT.fade, ACT.fade), function () {
      shift(fig, { x: WAY.on[0], y: EYE.y }, { x: WAY.on[1], y: EYE.y });
      dishName(fig, at);
    });
    part(S.scope, SETUP.x + SCOPE.axis * SCOPE.scale / 2, E[1]);
    part(S.carpet, CARPET.x + CARPET.w / 2, E[2]);
    drawCarpet(fig, t, E, at);
    part(S.test, TESTS.x + TESTS.w / 2, E[3]);
    drawTests(fig, t);
    drawRecorder(fig, t, E, at);
  }

  /* How far test `i` has run at `t`, from 0 to 1: below 0 while the pipette moves to its cell. */
  function testAt(t, i) { return Math.min(1, (t - SETUP_PLAY.ends[3 + i] - TEST.move) / TEST.run); }
  /* How bright the projector is: on in the middle of each test. */
  function lightAt(t) {
    return RECORDED.reduce(function (level, cell, i) {
      var k = testAt(t, i);
      return level + ease(k, TESTS.light[0], 0.04) - ease(k, TESTS.light[1], 0.04);
    }, 0);
  }
  function recordedAt(i) { return { x: CARPET.recorded.x[i], y: TESTS.top + i * TESTS.row, r: CARPET.recorded.r[i] }; }

  /* The small cell bodies as one path: placed at random, always the same way, where there is room. */
  var _somas;
  function somas() {
    if (_somas) return _somas;
    var C = CARPET, seed = 7, d = '';
    var placed = RECORDED.map(function (cell, i) { return recordedAt(i); });
    function random() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    for (var i = 0; i < C.tries; i++) {
      var rad = mix(C.large, C.small, i / C.tries), pad = rad + 2 * C.gap;
      var c = { x: mix(C.x + pad, C.x + C.w - pad, random()), y: mix(C.y + pad, C.y + C.h - pad, random()), r: rad };
      if (placed.some(function (o) { return Math.hypot(o.x - c.x, o.y - c.y) < o.r + c.r + C.gap; })) continue;
      placed.push(c);
      d += 'M ' + r(c.x - rad) + ',' + r(c.y) + ' a ' + r(rad) + ',' + r(rad) + ' 0 1 0 ' + r(2 * rad) + ',0 a ' + r(rad) + ','
        + r(rad) + ' 0 1 0 ' + r(-2 * rad) + ',0 ';
    }
    return (_somas = d);
  }
  /* The retina in the dish seen from above. */
  function drawCarpet(fig, t, E, at) {
    var C = CARPET, edge = at.x + DISH.w / 2 - DISH.radius * 2;
    fig.fade(ease(t, E[2], ACT.fade), function () {
      [C.y + C.radius, C.y + C.h - C.radius].forEach(function (y) {
        fig.rule(edge, at.retina, C.x, y, { stroke: COLOR.quiet, width: LINE.detail });
      });
      fig.rect(C.x, C.y, C.w, C.h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: C.radius });
      var look = { fill: COLOR.arm, stroke: COLOR.quiet, width: LINE.detail };
      fig.path(somas(), look);
      RECORDED.forEach(function (cell, i) {
        var c = recordedAt(i);
        fig.circle(c.x, c.y, c.r, look);
      });
    });
  }
  /* What records the cells: the pipette on one, and its wire into the amplifier that writes the
     trace. It comes in from the side, then goes down from one cell to the next. */
  function drawRecorder(fig, t, E, at) {
    var P = PIPETTE.near, first = ease(t, E[3], TEST.move), wire = { stroke: COLOR.line, width: LINE.outline };
    if (first <= 0) return;
    var cell = recordedAt(0), rad = cell.r;
    for (var i = 1; i < RECORDED.length; i++) {
      var k = ease(t, E[3 + i], TEST.move);
      cell = mix(cell, recordedAt(i), k);
      rad = mix(rad, recordedAt(i).r, k);
    }
    var tip = { x: cell.x + rad + (1 - first) * P.x / 2, y: cell.y }, left = TESTS.x - AMP.w;
    fig.fade(first, function () {
      pipette(fig, { x: at.x, y: at.retina }, PIPETTE.far);
      pipette(fig, tip, P);
      fig.rule(tip.x + AMP.inside * P.x, cell.y, left, cell.y, wire);
      fig.path(polyline([{ x: left, y: cell.y - AMP.h / 2 }, { x: TESTS.x, y: cell.y }, { x: left, y: cell.y + AMP.h / 2 }]) + ' Z',
        Object.assign({ fill: COLOR.body }, wire));
    });
  }
  /* What the pipette records from each cell as the light goes on and off, level with the cell. */
  function drawTests(fig, t) {
    var S = TESTS, from = S.x + S.light[0] * S.w, to = S.x + S.light[1] * S.w;
    fig.fade(ease(t, SETUP_PLAY.ends[3], ACT.fade), function () {
      fig.rect(from, S.bandTop, to - from, S.bandBottom - S.bandTop, { fill: COLOR.light, opacity: TRACE.band });
      fig.text(COPY.lit, { x: (from + to) / 2, y: S.litY, role: 'slideDetail' });
    });
    RECORDED.forEach(function (cell, i) {
      var k = testAt(t, i), c = recordedAt(i), spikes = [];
      if (k <= 0) return;
      fig.rule(c.x + c.r, c.y, S.x, c.y, { stroke: COLOR.line, width: LINE.detail, line: 'dotted' });
      cell.fires.forEach(function (f) {
        for (var at = f[0] + SPIKE_GAP / 2; at < Math.min(f[1], k); at += SPIKE_GAP) spikes.unshift(at * S.w);
      });
      SCENE.fibre(fig, SCENE.track([{ x: S.x, y: c.y }, { x: S.x + k * S.w, y: c.y }]), spikes, SCENE.spike);
      fig.fade(ease(k, 0.8, 0.2), function () {
        fig.text(cell.name, { x: S.x, y: c.y - S.nameUp, role: 'slideDetail', align: 'start', weight: 700 });
      });
    });
  }

  /* When a cell fires: an ON one while it answers the light, an OFF one except then. The answer
     starts with the light, and is one spike long at the `first` level and one longer at each after. */
  function spikes(on, first, level) {
    var out = [], from = TRACE.lit.from, to = from + level - first;
    for (var i = TRACE.count - 1; i >= 0; i--) {
      var answers = i >= from && i <= to;
      if (answers === on) out.push(TRACE.first + i * TRACE.pitch);
    }
    return out;
  }
  function column(fig, x, on, first) {
    var from = x + TRACE.first + (TRACE.lit.from - 0.5) * TRACE.pitch, to = x + TRACE.first + (TRACE.lit.to + 0.5) * TRACE.pitch;
    fig.rect(from, rowY(1) - TABLE.row / 2, to - from, (LEVELS.length - 1) * TABLE.row, { fill: COLOR.light, opacity: TRACE.band });
    fig.text(COPY.lit, { x: (from + to) / 2, y: TABLE.litY, role: 'slideDetail' });
    LEVELS.forEach(function (level, i) {
      SCENE.fibre(fig, SCENE.track([{ x: x, y: rowY(i) }, { x: x + TABLE.col, y: rowY(i) }]), spikes(on, first, i), SCENE.spike);
    });
  }

  function drawRetina(fig, step) {
    var s = RETINA_STEP[step];
    name(fig, COPY.clamp, CAPTION.x);
    setup(fig, RESULT_SETUP.x, RESULT_SETUP.y);
    bodyCaption(fig, COPY.clamped, CAPTION.x);
    if (!s.normal.length) return;

    fig.text(COPY.light, { x: TABLE.patch + PATCH.w / 2, y: TABLE.headY, role: 'slideDetail' });
    LEVELS.forEach(function (level, i) {
      fig.text(level.name, { x: TABLE.level, y: rowY(i) + BASELINE, role: 'slideDetail', align: 'end' });
      patch(fig, level, TABLE.patch, rowY(i) - PATCH.h / 2);
    });
    s.normal.forEach(function (key) {
      var cell = CELLS[key], at = columns(key), on = key === 'on', gap = at.normal + TABLE.col + TABLE.shift / 2;
      name(fig, cell.name, gap);
      tag(fig, at.normal + (TABLE.col - TAG.w) / 2, TAG.headY, false);
      column(fig, at.normal, on, NORMAL);
      if (s.defect.indexOf(key) < 0) return;
      tag(fig, at.defect + (TABLE.col - TAG.w) / 2, TAG.headY, true);
      column(fig, at.defect, on, cell.defect);
      shift(fig, { x: gap, y: rowY(NORMAL) }, { x: gap, y: rowY(cell.defect) });
      fig.text(cell.result, { x: gap, y: TABLE.resultY, role: 'slideBody', weight: 700 });
    });
  }

  /* The six arms around a hexagon, as one outline. */
  function mazePath() {
    var pts = [];
    for (var k = 0; k < 6; k++) {
      [[MAZE.base, -1], [MAZE.r, -1], [MAZE.r, 1], [MAZE.base, 1]].forEach(function (p) {
        pts.push(inArm(k, p[0], p[1] * MAZE.half));
      });
    }
    return polyline(pts) + ' Z';
  }
  /* How fast a swim goes `u` seconds into its beat, and the share of its way that is behind it. */
  function swum(trial, u) {
    var k = Math.max(0, Math.min(1, (u - trial.start) / trial.dur)), ramp = trial.ramp, slow = 2 * ramp * (1 - ramp);
    return { speed: Math.min(1, k / ramp, (1 - k) / ramp),
             share: k < ramp ? k * k / slow : k > 1 - ramp ? 1 - (1 - k) * (1 - k) / slow : (k - ramp / 2) / (1 - ramp) };
  }
  /* A mouse seen from above, `u` seconds into its beat, on its `way` as `trial` times it. Its body
     bends as it turns, its hind feet kick in turn, and a wave runs down its tail. All of it follows
     the distance swum, so it slows down and stops with the mouse, its feet tucked in. */
  function mouse(fig, way, trial, u) {
    var now = swum(trial, u), speed = now.speed;
    var middle = now.share * (way.pts.length - 1), stroke = 2 * Math.PI * middle * SWIM.grain / MOUSE.stroke;
    function on(list, i) {
      var j = Math.max(0, Math.min(list.length - 2, Math.floor(i)));
      return mix(list[j], list[j + 1], Math.max(0, Math.min(1, i - j)));
    }
    var heading = on(way.heads, middle);
    /* Its spine, one point long at a time from its middle: each part heads partly as the mouse does there. */
    function spine(dir) {
      var p = on(way.pts, middle), out = [];
      for (var v = 0; v <= WAKE.to.v + 1; v++) {
        var head = mix(heading, on(way.heads, middle - dir * v / SWIM.grain), SWIM.bend);
        out.push({ x: p.x, y: p.y, head: head });
        p = { x: p.x - dir * Math.cos(head), y: p.y - dir * Math.sin(head) };
      }
      return out;
    }
    var front = spine(-1), back = spine(1);
    var effort = speed * Math.max(0, 1 - Math.abs(front[MOUSE.nose].head - back[MOUSE.nose].head) / SWIM.sharp);
    /* The point `u` to the side of its spine, `v` behind its middle. */
    function bent(u, v) {
      var part = v < 0 ? front : back, j = Math.floor(Math.abs(v)), p = mix(part[j], part[j + 1], Math.abs(v) - j);
      var head = mix(part[j].head, part[j + 1].head, Math.abs(v) - j);
      return { x: p.x - u * Math.sin(head), y: p.y + u * Math.cos(head) };
    }
    /* The point the mouse's middle passed `v` ago; before the start, straight behind it. */
    function passed(v) {
      var i = middle - v / SWIM.grain, p = on(way.pts, i);
      return { x: p.x, y: p.y + Math.max(0, -i * SWIM.grain) };
    }
    function at(u, v) { var p = bent(u, v); return r(p.x) + ',' + r(p.y); }
    var fill = { fill: COLOR.mouse };

    fig.fade(effort * WAKE.opacity, function () {
      [-1, 1].forEach(function (side) {
        fig.path('M ' + at(side * WAKE.from.u, WAKE.from.v) + ' Q ' + at(side * WAKE.bend.u, WAKE.bend.v) + ' ' + at(side * WAKE.to.u, WAKE.to.v),
          { fill: 'none', stroke: COLOR.mouse, width: LINE.detail });
      });
    });
    [-1, 1].forEach(function (side) {
      var turn = stroke + (side > 0 ? Math.PI : 0), hip = bent(side * FOOT.hip.u, FOOT.hip.v);
      var foot = bent(side * mix(FOOT.tucked, FOOT.u + FOOT.out * Math.cos(turn), effort), FOOT.v + FOOT.kick * effort * Math.sin(turn));
      fig.rule(hip.x, hip.y, foot.x, foot.y, { stroke: COLOR.mouse, width: LINE.signal });
      fig.circle(foot.x, foot.y, FOOT.r, fill);
    });
    /* The tail trails from the body on the way it came. */
    var tail = [], rump = bent(0, TAIL.from), came = passed(TAIL.from);
    for (var i = 0; i <= TAIL.samples; i++) {
      var down = i / TAIL.samples, v = mix(TAIL.from, TAIL.to, down), p = passed(v), head = on(way.heads, middle - v / SWIM.grain);
      var swing = TAIL.swing * down * Math.sin(stroke - 2 * Math.PI * (v - TAIL.from) / TAIL.wave);
      tail.push({ x: p.x + (rump.x - came.x) * (1 - down) - swing * Math.sin(head),
                  y: p.y + (rump.y - came.y) * (1 - down) + swing * Math.cos(head) });
    }
    fig.path(polyline(tail), { fill: 'none', stroke: COLOR.mouse, width: LINE.outline });
    fig.path('M ' + at(0, -MOUSE.nose) + ' C ' + [at(2.5, -10), at(3.5, -7), at(3.6, -5)].join(' ')
      + ' C ' + [at(6, -1), at(6.5, 9), at(0, 9)].join(' ') + ' C ' + [at(-6.5, 9), at(-6, -1), at(-3.6, -5)].join(' ')
      + ' C ' + [at(-3.5, -7), at(-2.5, -10), at(0, -MOUSE.nose)].join(' ') + ' Z', fill);
    [-1, 1].forEach(function (side) {
      var ear = bent(side * 3.6, -5.5);
      fig.circle(ear.x, ear.y, 2.2, fill);
    });
  }
  /* The maze, its light `lit` from 0 to 1. */
  function maze(fig, lit) {
    var end = MAZE.y - MAZE.r, x = MAZE.x, goal = end + MOUSE.end;
    fig.path(mazePath(), { fill: COLOR.line, opacity: MAZE.dim });
    fig.fade(lit, function () {
      for (var i = 1; i <= LAMP.layers; i++) {
        var far = i / LAMP.layers, side = mix(LAMP.half, LAMP.spread, far), to = end + LAMP.reach * far;
        fig.path('M ' + (x - LAMP.half) + ' ' + end + ' L ' + (x + LAMP.half) + ' ' + end + ' L ' + (x + side) + ' ' + to
          + ' L ' + (x - side) + ' ' + to + ' Z', { fill: COLOR.light, opacity: LAMP.opacity });
      }
      fig.rect(x - LAMP.half, end, 2 * LAMP.half, LAMP.deep, { fill: COLOR.light });
    });
    fig.rect(x - MAZE.platform / 2, goal - MAZE.platform / 2, MAZE.platform, MAZE.platform,
      { fill: 'none', stroke: COLOR.mouse, width: LINE.detail, line: 'dashed' });
    fig.path(mazePath(), { fill: 'none', stroke: COLOR.line, width: LINE.outline });
  }

  /* How often the mouse that needs level `first` picks the right arm at `level`, along the axis. */
  function correct(first, level) { return CHANCE + (1 - CHANCE) / (1 + Math.exp(-CURVE.steep * (level - first))); }
  /* Where the curve that needs level `first` is `share` of the way up. */
  function reaches(C, first, share) { return levelX(C, first - Math.log((1 - CHANCE) / (share - CHANCE) - 1) / CURVE.steep); }
  /* The mouse of the curve that needs level `first`, standing before it. */
  function runner(fig, C, first, defect) {
    var M = CURVE.mouse;
    tag(fig, reaches(C, first, M.share) - M.gap - TAG.w, chartY(M.share), defect);
  }
  /* The chart without its curves. */
  function axes(fig, C, heading) {
    name(fig, heading, (C.x + C.right) / 2);
    fig.path(polyline([{ x: C.x, y: C.top }, { x: C.x, y: C.bottom }, { x: C.right, y: C.bottom }]),
      { fill: 'none', stroke: COLOR.line, width: LINE.outline });
    fig.rule(C.x, chartY(CHANCE), C.right, chartY(CHANCE), { stroke: COLOR.quiet, width: LINE.detail, line: 'dashed' });
    [[COPY.always, 1], [COPY.chance, CHANCE]].forEach(function (tick) {
      fig.text(tick[0], { x: C.x - LOSS.gap, y: chartY(tick[1]) + BASELINE, role: 'slideDetail', align: 'end' });
    });
    fig.text(COPY.light, { x: C.x - LOSS.gap, y: C.patch + PATCH.h / 2 + BASELINE, role: 'slideDetail', align: 'end' });
    LEVELS.forEach(function (level, i) {
      patch(fig, level, levelX(C, i) - PATCH.w / 2, C.patch);
      fig.text(level.name, { x: levelX(C, i), y: C.levelY, role: 'slideDetail' });
    });
  }
  function performance(fig, C, first, k, line) {
    var pts = [], last = (LEVELS.length - 1) * k;
    for (var i = 0; i <= CURVE.samples; i++) {
      var level = last * i / CURVE.samples;
      pts.push({ x: levelX(C, level), y: chartY(correct(first, level)) });
    }
    if (k > 0) fig.path(polyline(pts), { fill: 'none', stroke: COLOR.seen, width: LINE.signal, line: line });
  }

  function drawBehaviour(fig, step) {
    var t = PLAY.at(step).t, half = chartY((1 + CHANCE) / 2);
    name(fig, COPY.maze, MAZE.x);
    var u = t - T.light;
    maze(fig, ease(u, TRIAL.light.start, TRIAL.light.dur));
    fig.fade(1 - ease(u, 0, TRIAL.lift), function () {
      mouse(fig, WAYS().search, TRIAL.search, t);
      caption(fig, COPY.search);
    });
    fig.fade(ease(u, TRIAL.lift, TRIAL.lift), function () {
      mouse(fig, WAYS().direct, TRIAL.direct, u);
      caption(fig, COPY.direct);
    });

    axes(fig, CHART, COPY.chart);
    performance(fig, CHART, NORMAL, ease(t, T.normal, ACT.draw));
    performance(fig, CHART, MOUSE_LOSS, ease(t, T.defect, ACT.draw));
    fig.fade(ease(t, T.normal + ACT.draw / 2, ACT.fade), function () {
      runner(fig, CHART, NORMAL, false);
    });
    fig.fade(ease(t, T.defect + ACT.draw / 2, ACT.fade), function () {
      runner(fig, CHART, MOUSE_LOSS, true);
    });
    var from = levelX(CHART, NORMAL), lost = levelX(CHART, MOUSE_LOSS), k = ease(t, T.defect + ACT.shift.start, ACT.shift.dur);
    if (k > 0) shift(fig, { x: from, y: half }, { x: mix(from, lost, k), y: half });
    fig.fade(k, function () {
      fig.text(CELLS.on.loss, { x: mix(from, lost, UNUSED.loss), y: half + LOSS.gap + 2 * BASELINE, role: 'slideBody', weight: 700 });
    });
    fig.fade(ease(t, T.cells, ACT.fade), function () {
      [CELLS.on, CELLS.off].forEach(function (cell, i) {
        var y = LOSS.y + i * LOSS.row, to = levelX(CHART, cell.defect);
        fig.text(cell.label, { x: from - LOSS.gap, y: y + BASELINE, role: 'slideDetail', align: 'end' });
        shift(fig, { x: from, y: y }, { x: to, y: y });
        fig.text(cell.loss, { x: to + LOSS.gap, y: y + BASELINE, role: 'slideBody', align: 'start', weight: 700 });
      });
    });
    performance(fig, CHART, CELLS.off.defect, ease(t, T.unused, ACT.draw), 'dashed');
    fig.fade(ease(t, T.unused + ACT.draw / 2, ACT.fade), function () {
      fig.text(COPY.unused, { x: levelX(CHART, CELLS.off.defect) + UNUSED.x, y: half + UNUSED.y, role: 'slideDetail', align: 'start', lineHeight: ROW.line });
    });
  }

  /* The model's retina `share` of the way through the swim, with the light on it and its cells' spikes. */
  function drawModel(fig, share) {
    var M = MODEL, B = M.box, model = MODELLED(), spot = model.spot.at(share * model.spot.length);
    fig.rect(B.x, B.y, B.w, B.h, { fill: COLOR.body, stroke: COLOR.line, width: LINE.outline, radius: B.radius });
    fig.circle(spot.x, spot.y, M.light, { fill: COLOR.light, opacity: M.glow });
    model.cells.forEach(function (cell, i) {
      fig.circle(cell.x, cell.y, M.field, { fill: 'none', stroke: COLOR.quiet, width: LINE.detail });
      fig.circle(cell.x, cell.y, M.soma, { fill: COLOR.arm, stroke: COLOR.quiet, width: LINE.detail });
      fig.text(COPY.match.cells[i], { x: M.name, y: cell.y + BASELINE, role: 'slideDetail', align: 'start', weight: 700 });
      if (share <= 0) return;
      SCENE.fibre(fig, SCENE.track([{ x: M.trace.x, y: cell.y }, { x: M.trace.x + share * M.trace.w, y: cell.y }]),
        cell.fires.filter(function (at) { return at < share; }).map(function (at) { return at * M.trace.w; }), SCENE.spike);
    });
  }
  /* What the model gets right around the curve that needs level `first`, reading its ON or OFF cells. */
  function dot(fig, x, y, on) {
    fig.circle(x, y, DOT.r, { fill: on ? COLOR.spike : COLOR.body, stroke: COLOR.spike, width: LINE.outline });
  }
  function dots(fig, first, on) {
    DOT[on ? 'on' : 'off'].forEach(function (d) { dot(fig, levelX(MATCH, first + d), chartY(correct(first, first + d)), on); });
  }
  function key(fig, x, w, text, mark) {
    mark(x + w / 2);
    fig.text(text, { x: x + w + KEY.gap, y: KEY.y + BASELINE, role: 'slideDetail', align: 'start' });
  }

  function drawMatch(fig, step) {
    var t = MATCH_PLAY.at(step).t, E = MATCH_PLAY.ends, S = COPY.match, way = WAYS().tracked;
    var behind = swum(FOLLOW.swim, t).share, follow = swum(FOLLOW.model, t - E[1]).share;
    var middle = (MATCH.x + MATCH.right) / 2;
    name(fig, S.swim.name, MAZE.x);
    bodyCaption(fig, S.swim.lines, MAZE.x);
    maze(fig, 1);
    if (behind > 0) fig.path(polyline(way.pts.slice(0, Math.ceil(behind * (way.pts.length - 1)) + 1)),
      { fill: 'none', stroke: COLOR.seen, width: LINE.outline });
    mouse(fig, way, FOLLOW.swim, t);

    fig.fade(ease(t, E[1], ACT.fade), function () {
      shift(fig, { x: FLOW.toModel[0], y: MAZE.y }, { x: FLOW.toModel[1], y: MAZE.y });
      name(fig, S.model.name, MODEL.x);
      bodyCaption(fig, S.model.lines, MODEL.x);
      drawModel(fig, follow);
      var at = way.pts[Math.round(follow * (way.pts.length - 1))];
      fig.circle(at.x, at.y, TRACKED.ring, { fill: 'none', stroke: COLOR.spike, width: LINE.signal });
    });

    fig.fade(ease(t, E[2], ACT.fade), function () {
      shift(fig, { x: FLOW.toChart[0], y: MAZE.y }, { x: FLOW.toChart[1], y: MAZE.y });
      axes(fig, MATCH, S.chart);
      key(fig, KEY.x.mouse, KEY.line, S.mouse, function (x) {
        fig.rule(x - KEY.line / 2, KEY.y, x + KEY.line / 2, KEY.y, { stroke: COLOR.seen, width: LINE.signal });
      });
      key(fig, KEY.x.on, 2 * DOT.r, S.on, function (x) { dot(fig, x, KEY.y, true); });
      key(fig, KEY.x.off, 2 * DOT.r, S.off, function (x) { dot(fig, x, KEY.y, false); });
    });
    performance(fig, MATCH, NORMAL, ease(t, E[2], ACT.draw));
    fig.fade(ease(t, E[2] + ACT.draw, ACT.fade), function () {
      runner(fig, MATCH, NORMAL, false);
      dots(fig, NORMAL, true);
      dots(fig, NORMAL, false);
      fig.text(S.normal, { x: middle, y: CAPTION.bodyY, role: 'slideBody' });
    });
    performance(fig, MATCH, MOUSE_LOSS, ease(t, E[3], ACT.draw));
    fig.fade(ease(t, E[3] + ACT.draw, ACT.fade), function () {
      tag(fig, reaches(MATCH, MOUSE_LOSS, AFTER.share) + AFTER.gap, chartY(AFTER.share), true);
      dots(fig, MOUSE_LOSS, true);
    });
    performance(fig, MATCH, CELLS.off.defect, ease(t, E[4], ACT.draw), 'dashed');
    fig.fade(ease(t, E[4] + ACT.draw, ACT.fade), function () {
      dots(fig, CELLS.off.defect, false);
      fig.text(S.defect, { x: middle, y: CAPTION.bodyY + ROW.body, role: 'slideBody', weight: 700 });
    });
  }

  /* Figure · 20.8 × 6.6 cm · played, 6 presses · a mouse's retina is taken out, lit in a microscope, and its ON and OFF cells found by size and light response */
  window.RetinaSetupFigure = {
    width: PAGE.w, height: PAGE.h, title: 'From Mouse to Microscope', name: 'experiment-setup', className: 'experiment-fig',
    ariaLabel: COPY.ariaLabel.setup, steps: SETUP_PLAY.steps, autoplay: SETUP_PLAY.autoplay, holds: SETUP_PLAY.holds, draw: drawSetup
  };

  /* Figure · 20.8 × 6.6 cm · stepped, 4 presses · a retina in a microscope, then the spikes of OFF and ON cells as light grows, with and without the defect */
  window.RetinaResultFigure = {
    width: PAGE.w, height: PAGE.h, title: 'What the Retina Lost', name: 'experiment-retina', className: 'experiment-fig',
    ariaLabel: COPY.ariaLabel.retina, steps: RETINA_STEP.length, draw: drawRetina
  };

  /* Figure · 20.8 × 6.6 cm · played, 6 presses · a mouse in a water maze searches arm by arm in darkness, swims straight to a light, and lost as much as its ON cells, though its OFF cells lost less */
  window.BehaviourResultFigure = {
    width: PAGE.w, height: PAGE.h, title: 'What the Mouse Lost', name: 'experiment-behaviour', className: 'experiment-fig',
    ariaLabel: COPY.ariaLabel.behaviour, steps: PLAY.steps, autoplay: PLAY.autoplay, holds: PLAY.holds, draw: drawBehaviour
  };

  /* Figure · 20.8 × 6.6 cm · played, 5 presses · a model retina follows a mouse's tracked swim, and picks the right arm as often as the mouse: with the defect, only if it reads ON cells */
  window.ModelMatchFigure = {
    width: PAGE.w, height: PAGE.h, title: 'A Model on the Same Swim', name: 'experiment-match', className: 'experiment-fig',
    ariaLabel: COPY.ariaLabel.match, steps: MATCH_PLAY.steps, autoplay: MATCH_PLAY.autoplay, holds: MATCH_PLAY.holds, draw: drawMatch
  };

  var PARTS = [window.RetinaSetupFigure, window.RetinaResultFigure, window.BehaviourResultFigure, window.ModelMatchFigure];
  /* Figure · 20.8 × 26.2 cm · still · how the retina is recorded, the two results of the experiment, and the model that links them */
  window.ExperimentFigure = {
    width: PAGE.w, height: PARTS.length * PAGE.h,
    title: 'The Experiment', name: 'experiment', className: 'experiment-fig',
    ariaLabel: PARTS.map(function (p) { return p.ariaLabel; }).join(' '),
    parts: PARTS,
    draw: function (fig) {
      PARTS.forEach(function (part, i) { fig.nestModule(part, { x: 0, y: i * PAGE.h, step: part.steps - 1 }); });
    }
  };
})();
