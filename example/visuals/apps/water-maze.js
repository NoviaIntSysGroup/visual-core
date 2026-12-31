/* Water maze, a project app: the story that raises the deck's question, told in one line of text by
   the pictures. Water runs into an empty maze, one arm of which hides a ramp. Then darkness falls, and
   a dim light marks that arm. Mice have learned to swim to it: a mouse looks around, with the light
   behind it, notices it and swims there. Only then do an eye and the brain show, under the text and in
   step with two questions: the light lands in the eye and a signal runs to the brain, then a question
   mark stands over the nerve. Then the story starts over, with the ramp in another arm.
   A click or a tap on an arm moves the light there and goes straight to the swim. A hero background on
   a wash.
   The maze, its ramp and the mouse have the shapes and proportions of the experiment figure's. The eye
   and its nerve look as in the narrowing figure. */
(function () {
  var SEED = 5;

  /* Lengths in the mouse's own units, as in the experiment figure, and their size in points.
     The light is a round spot on its arm's end wall, so from above a stretch of the wall, `half` to each
     side and `deep`. Its cone fades out `reach` from the wall, where it is `spread` to each side. */
  var SCALE = 2.1;
  var PAGE = { w: 128 * SCALE, h: 134 * SCALE };
  var MAZE = { r: 66, base: 30, half: 12, light: { half: 3.5, deep: 2.5, reach: 40, spread: 11 }, dim: 0.88, lit: 0.9, glow: 0.45, ramp: { w: 13, end: 19 }, outline: 1 };
  /* Its parts are measured from its middle, `v` towards the tail and `u` to the side. Its body bends
     by the share `bend` of its turns. */
  var MOUSE = { nose: 12, tail: 28, stroke: 13, bend: 0.5 };
  var TAIL = { from: 8, wave: 15, swing: 3.2, samples: 24 };
  var FOOT = { hip: { u: 3.5, v: 4 }, tucked: 4.4, u: 6.6, v: 8, out: 1.6, kick: 3.4, r: 1.5 };

  /* The water runs into the empty maze from its middle until it is `r` across, its front swelling by the
     share `swell`. Meanwhile `rings` spread from where it falls, each for `life` seconds. */
  var POUR = { from: 1, dur: 3, r: 78, swell: 0.05, rings: 3, life: 1.8, reach: 34 };
  /* The water's ripples, `row` apart, each `long` and `high`, one `every` so far along a row. They sway by
     `sway`, once in `period` seconds. */
  var RIPPLE = { row: 9, every: 22, long: 9, high: 1.3, width: 0.7, sway: 2, period: 6 };

  /* The sign that it sees the light: `ahead` of its nose, in the mouse's units. */
  var NOTICE = { ahead: 9, size: 20, dur: 0.25 };

  /* Seconds. The maze fills during `fill`. Darkness takes `dusk` to fall on the water. The ramp shows
     `ramp` after the maze is full. At the end the lights come on and all fades out over `dawn`. */
  var TIME = { fill: 5.2, water: 4.5, dusk: 1.8, dawn: 1.2, light: 5, ramp: 1.2, learned: 5, see: 1.1, fade: 0.5 };
  /* Seconds since the mouse reached the ramp: the question comes, the light lands in the eye, the signal
     sets off, and once it has reached the brain, the second question comes. */
  var ASK = { from: 0.8, light: 1.8, signal: 2.8, more: 7, dur: 20 };
  /* The mouse's units and radians a second. The mouse searches in a circle, starting `back` from the maze's
     middle, and swims to the light by aiming `ahead` of itself on the arm's middle line. It stops
     swimming `stop` from the arm's end, and glides onto the ramp. */
  var MOVE = { search: 6.9, circle: 0.72, seek: 31, slowest: 0.4, ease: 4, turn: 2.8, back: 4.7, ahead: 13.2, stop: 27 };
  /* Its head swings `swing` radians to either side every `every` seconds, and it notices a light within
     `sees` of its nose, as a viewer cannot tell when it notices one at its side. */
  var LOOK = { swing: 0.75, every: 2.4, ease: 6, sees: 0.4 };
  var GRAIN = 0.25;

  var COPY = {
    fill: 'This is a water maze: six arms, filled with water',
    water: 'One arm hides a ramp to climb out of the water',
    light: 'In the dark, only a dim light shows where the ramp is',
    learned: 'Mice have learned to swim to the light to find the escape ramp',
    search: 'This one looks around for it',
    swim: 'There! It sees the light, and swims to it',
    ask: 'But how did its eye tell its brain where the light was?',
    more: 'What kind of language is used?'
  };

  /* The eye and the brain from the side, in points: the light, over the eye's axis, then the eye, the
     nerve and the brain. */
  var SIGNAL = { w: 266, h: 64 };
  var LAMP = { w: 4, top: 12, h: 8 };
  var EYE = { x: 58, y: 30, r: 20, retina: 18, span: 62, cornea: { x: 17, y: 10, bulge: 11 },
              iris: { x: 15.5, from: 4, to: 11 }, lens: { x: 11.5, rx: 3, ry: 6 } };
  var BRAIN = { w: 112, y: 1 };
  var MARK = { x: 117, y: 31, size: 34 };
  /* It leaves the eye at the back and enters the brain from below. The signal is `count` arrowheads, at
     `pace` points a second, which fade over `fade`, `clear` of its ends. */
  var NERVE = { d: 'M 72 43 C 80 51 86 58 98 58 L 172 58 C 190 58 196 52 204 42', w: 9 };
  var FLOW = { d: 'M -1.5 -2.4 L 1.2 0 L -1.5 2.4', count: 10, pace: 40, clear: 5, fade: 14 };
  /* A mouse's brain from the side, facing left: "Mouse brain sagittal", Wikimedia Commons, CC0. */
  var ART = {
    w: 782.3, h: 374.9,
    outline: 'M305.89,25.068c-53.327,14.12-120.969,36.479-162.868,73.166c-17.607,15.417-22.686,29.248-17.004,46.862c-26.337-11.558-53.613-0.369-77.515,11.719C29.148,166.605-3.81,193.1,6.177,218.556c3.978,10.139,16.119,21.581,24.41,28.176c11,8.75,16.251,15.386,23.75,24.75c10.151,12.677,35.265,34.696,51.5,39c20.75,5.5,36.244,8.558,55.642-3.905c9.271-5.957,13.318-2.982,21.729,2.838c9.276,6.421,19.298,11.315,30.351,13.428c12.022,2.297,23.435,8.87,35.313,11.899c24.13,6.156,50.004,6.041,74.715,8.99c18.276,2.181,34.843-5.758,28.918-0.583c-8.811,7.696-21.524,9.391-13.707,15.787c7.144,5.845,14.214-0.98,24.789-4.704c12.054-4.244,20.935,5.369,36.794,2.795c35.707-5.795,40.698-15.959,62.038-34.67c6.262-5.491,22.625-12.032,24.421-21.208c1.712-8.745,0.645-10.167-3.833-21.979c7.34,7.89,11.596,7.252,18.778,4.545c-13.936,24.273-3.75,39.634,5.803,48.518c13.729,12.771,24.277,18.856,35.458,22.211c25.974,7.792,51.548,12.129,71.429,13.937c21.428,1.946,46.104,3.896,63.831-0.104c17.458-3.938,31.782-4.792,46.279-14.593c11.451-7.741,21.199-12.688,33.396-17.121c8.844-3.215,15.748-39.973,18.182-48.701c6.408-22.987-4.879-28.173-27.417-35.607c16.344-4.02,17.295-19.666,16.919-28.223c-0.811-18.453-4.288-28.486-9.575-39.047c1.25-9.75,0.722-16.847-0.227-20.989c-2-8.75-4.773-12.511-10.523-21.011c0-19.126-10.917-29.53-24.25-36.25c-7.25-14-11.5-19-21.25-26.25c-8.914-6.628-14.75-8.75-32.348-12.11c-15.16-12.505-55.613-25.317-71.479-5.189c-25.693-8.44-30.238,7.547-48.421-2.193c-16.37-8.77-43.506-14.688-59.084-0.84c40.63-36.118-17.169-50.917-43.239-54.307C398.269-0.271,349.983,13.393,305.89,25.068z',
    gap: 'M697.622,237.99c-5.25,0.25-20.533,3.492-28.283-0.258 s-19.25-6.75-30.25-7.25s-16.25,1.25-19.5-5.5s-9.894-17.673-18.144-25.673c4.33,3.591,8.08,6.017,10.144,7.423c5.5,3.75,14.573,8.398,24,0c5.75,11,10.755,15.614,17.25,20.75c10.75,8.5,30,12.25,34,3.75 C689.088,235.732,691.122,237.74,697.622,237.99z',
    folds: ['M126.018,145.096c12.022,26.862,26.768,49.904,47.547,62.892',
      'M488.507,60.148c-15.528,13.98-22.097,24.141-28.578,35.502',
      'M697.622,237.99c6.539,0.172,17.593-2.193,26.217,2.242c8.75,4.5,17.656,11.77,24.906,12.02',
      'M596.011,63.182c5.576,12.8,15.723,23.047,15.576,29.05c-0.25,10.25-14,30-18.75,35.25s-21.25,22.5-12.75,43.5c5.313,13.125,14.141,22.343,21.356,28.327'],
    folia: ['M667.491,68.372c-3.75,7.25-5.152,16.36,1.598,25.36s8.75,16,10.25,27.25s1.75,26.25-8,39.25',
      'M611.588,92.232c11.5,6.75,22.612,14.747,25.612,25.497s7.166,35.543,6.555,47.796',
      'M589.088,132.732c3.25,12.75,14.326,14.608,18.826,23.608c2.265,4.528,5.916,13.729,10.416,16.229',
      'M720.838,106.732c-3.5,4.75-8.483,9.786-9.233,12.536',
      'M745.338,142.982c-7.25,3-10.984,2.183-16.484,1.933s-12.588-3.599-18.838,5.901',
      'M756.088,184.982c-7.263,5.779-11.592,9.184-18.384,9.184c-7.5,0-25.799-5.466-33.591-15.207',
      'M686.838,231.232c1.5-7.25-2-15.5-5-22.75c-3.594-8.685-12.75-14.25-13.5-14.75',
      'M622.407,196.889c-6.581,0.907-10.976,5.824-20.962,2.42',
      'M649.574,197.993c-2.27,8.17-2.201,20.231-0.611,26.359']
  };

  /* mulberry32 */
  function random(seed) {
    return function () {
      seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function angle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); }
  function mix(a, b, share) { return a + (b - a) * share; }
  function ease(t, start, dur) {
    var x = Math.max(0, Math.min(1, (t - start) / dur));
    return x * x * (3 - 2 * x);
  }
  function armAngle(arm) { return -Math.PI / 2 + arm * Math.PI / 3; }
  /* The point `along` arm `arm` from the maze's middle and `across` it, in points. */
  function inArm(arm, along, across) {
    var a = armAngle(arm);
    return { x: Math.cos(a) * along - Math.sin(a) * across, y: Math.sin(a) * along + Math.cos(a) * across };
  }

  function start(el, still) {
    var canvas = el.querySelector('.water-maze-view'), ctx = canvas.getContext('2d');
    var story = el.querySelector('.water-maze-story'), told = story.querySelector('.water-maze-told');
    var style = getComputedStyle(el);
    function token(name) { return style.getPropertyValue(name).trim(); }
    var COLOR = { dark: token('--text'), light: token('--graphic-tertiary'), mouse: token('--graphic-neutral'),
      water: token('--graphic-primary'), ripple: token('--graphic-soft') };

    var rand = random(SEED);
    /* Seconds since the light came on, the ramp was marked, the mouse was put in, the text changed, and
       the app started. The first two count up from before it. */
    var lit, marked, inside, said, clock = 0;
    var phase, time, arm = Math.floor(rand() * 6), way;
    var heading, look, speed, stroke = 0, ahead;
    var x, y;
    /* Where it headed along the way behind it, `GRAIN` apart, newest first. */
    var headings;
    /* Its middle line from its nose to its tail, `GRAIN` apart, each point with its direction. */
    var spine;
    var FRONT = Math.round(MOUSE.nose * SCALE / GRAIN), BACK = Math.ceil(MOUSE.tail * SCALE / GRAIN);

    function enter(name) { phase = name; time = 0; }

    /* Puts the mouse back with the light, now in arm `goal`, behind it: `turned` arms away, the way it turns. */
    function begin(goal, first) {
      var turned = 3 + Math.floor(rand() * 2);
      arm = goal;
      way = rand() < 0.5 ? -1 : 1;
      heading = armAngle(goal - turned * way);
      look = speed = ahead = 0;
      x = -MOVE.back * SCALE * Math.cos(heading);
      y = -MOVE.back * SCALE * Math.sin(heading);
      headings = new Array(BACK).fill(heading);
      lay();
      inside = said = 0;
      lit = first === 'search' ? 0 : -TIME.dusk;
      marked = first === 'search' ? 0 : -TIME.ramp;
      enter(first);
    }

    function lay() {
      spine = [{ x: x, y: y, head: heading }];
      for (var i = 1; i <= FRONT; i++) {
        var bent = heading + look * i / FRONT;
        spine.unshift({ x: spine[0].x + GRAIN * Math.cos(bent), y: spine[0].y + GRAIN * Math.sin(bent), head: bent });
      }
      headings.forEach(function (was) {
        var last = spine[spine.length - 1], head = mix(heading, was, MOUSE.bend);
        spine.push({ x: last.x - GRAIN * Math.cos(head), y: last.y - GRAIN * Math.sin(head), head: head });
      });
    }

    /* How far to the side of its body's heading the light is. */
    function aside() {
      var light = inArm(arm, MAZE.r * SCALE, 0);
      return angle(Math.atan2(light.y - y, light.x - x) - heading);
    }

    function step(seconds) {
      var turning = 0, pace = 0, glance = 0;
      time += seconds;
      clock += seconds;
      said += seconds;
      if (phase !== 'fill') marked += seconds;
      if (phase !== 'fill' && phase !== 'water') lit += seconds;
      if (phase !== 'fill' && phase !== 'water' && phase !== 'light') inside += seconds;
      if (phase === 'fill') {
        if (time > TIME.fill) enter('water');
      } else if (phase === 'water') {
        if (time > TIME.water) enter('light');
      } else if (phase === 'light') {
        if (lit > TIME.light) enter('learned');
      } else if (phase === 'learned') {
        if (time > TIME.learned) enter('search');
      } else if (phase === 'search') {
        turning = way * MOVE.circle * Math.min(1, speed / (MOVE.search * SCALE));
        pace = MOVE.search * SCALE;
        glance = LOOK.swing * Math.sin(2 * Math.PI * time / LOOK.every) * -way;
        if (Math.abs(angle(aside() - look)) < LOOK.sees) enter('see');
      } else if (phase === 'see') {
        glance = Math.max(-LOOK.swing, Math.min(LOOK.swing, aside()));
        if (time > TIME.see) enter('swim');
      } else if (phase === 'swim') {
        var a = armAngle(arm), along = x * Math.cos(a) + y * Math.sin(a);
        var to = inArm(arm, Math.max(MAZE.base * SCALE, along + MOVE.ahead * SCALE), 0);
        var off = angle(Math.atan2(to.y - y, to.x - x) - heading);
        turning = Math.max(-1, Math.min(1, off * 3)) * MOVE.turn * Math.min(1, speed / (MOVE.search * SCALE));
        pace = MOVE.seek * SCALE * Math.max(MOVE.slowest, Math.cos(off));
        if (along > (MAZE.r - MOVE.stop) * SCALE) enter('ask');
      } else if (time > ASK.dur) {
        begin((arm + 1 + Math.floor(rand() * 5)) % 6, 'fill');
      }
      heading += turning * seconds;
      look += (glance - look) * (1 - Math.exp(-LOOK.ease * seconds));
      speed += (pace - speed) * (1 - Math.exp(-MOVE.ease * seconds));
      stroke += 2 * Math.PI * speed * seconds / (MOUSE.stroke * SCALE);
      for (ahead += speed * seconds; ahead >= GRAIN; ahead -= GRAIN) {
        x += GRAIN * Math.cos(heading);
        y += GRAIN * Math.sin(heading);
        headings.unshift(heading);
        headings.pop();
      }
      lay();
    }

    /* The point `u` to the side of the mouse's middle line, `v` behind its middle. */
    function at(u, v) {
      var p = spine[Math.min(FRONT + BACK, Math.round((v + MOUSE.nose) * SCALE / GRAIN))];
      return [p.x - Math.sin(p.head) * u * SCALE, p.y + Math.cos(p.head) * u * SCALE];
    }
    function curve(a, b, c) { ctx.bezierCurveTo(a[0], a[1], b[0], b[1], c[0], c[1]); }
    function line(points) {
      ctx.beginPath();
      points.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    }
    function disc(p, radius) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], radius * SCALE, 0, Math.PI * 2);
      ctx.fill();
    }

    function drawMouse() {
      var effort = Math.min(1, speed / (MOVE.search * SCALE));
      ctx.fillStyle = ctx.strokeStyle = COLOR.mouse;
      ctx.lineCap = ctx.lineJoin = 'round';
      [-1, 1].forEach(function (side) {
        var turn = stroke + (side > 0 ? Math.PI : 0);
        var out = FOOT.tucked + (FOOT.u + FOOT.out * Math.cos(turn) - FOOT.tucked) * effort;
        var foot = at(side * out, FOOT.v + FOOT.kick * effort * Math.sin(turn));
        ctx.lineWidth = 1.5 * SCALE;
        line([at(side * FOOT.hip.u, FOOT.hip.v), foot]);
        ctx.stroke();
        disc(foot, FOOT.r);
        disc(at(side * 3.6, -5.5), 2.2);
      });
      ctx.lineWidth = SCALE;
      var tail = [];
      for (var i = 0; i <= TAIL.samples; i++) {
        var down = i / TAIL.samples, v = TAIL.from + (MOUSE.tail - TAIL.from) * down;
        tail.push(at(TAIL.swing * down * Math.sin(stroke - 2 * Math.PI * (v - TAIL.from) / TAIL.wave), v));
      }
      line(tail);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo.apply(ctx, at(0, -MOUSE.nose));
      curve(at(2.5, -10), at(3.5, -7), at(3.6, -5));
      curve(at(6, -1), at(6.5, 9), at(0, 9));
      curve(at(-6.5, 9), at(-6, -1), at(-3.6, -5));
      curve(at(-3.5, -7), at(-2.5, -10), at(0, -MOUSE.nose));
      ctx.fill();
    }

    function mazePath() {
      var points = [];
      for (var k = 0; k < 6; k++) {
        [[MAZE.base, -1], [MAZE.r, -1], [MAZE.r, 1], [MAZE.base, 1]].forEach(function (p) {
          var q = inArm(k, p[0] * SCALE, p[1] * MAZE.half * SCALE);
          points.push([q.x, q.y]);
        });
      }
      line(points);
      ctx.closePath();
    }

    /* The ramp's box, in its arm. */
    function rampBox() {
      var ramp = MAZE.ramp;
      ctx.beginPath();
      ctx.rect((MAZE.r - ramp.end - ramp.w / 2) * SCALE, -ramp.w / 2 * SCALE, ramp.w * SCALE, ramp.w * SCALE);
    }

    /* No ripples cross the ramp once it is marked. `left` is how much of the water is, as the story ends. */
    function drawWater(ramped, left) {
      ctx.save();
      mazePath();
      ctx.fillStyle = COLOR.ripple;
      ctx.fill();
      ctx.clip();
      ctx.lineCap = 'round';
      ctx.lineWidth = RIPPLE.width * SCALE;
      ctx.strokeStyle = COLOR.ripple;
      ctx.fillStyle = COLOR.water;
      if (phase === 'fill') {
        var front = [], reached = POUR.r * SCALE * ease(time, POUR.from, POUR.dur);
        for (var i = 0; i < 120; i++) {
          var a = 2 * Math.PI * i / 120, out = reached * (1 + POUR.swell * (Math.sin(5 * a + 2 * clock) + Math.sin(8 * a - 3 * clock)) / 2);
          front.push([out * Math.cos(a), out * Math.sin(a)]);
        }
        line(front);
        ctx.closePath();
        ctx.fill();
        ctx.clip();
        for (var k = 0; k < POUR.rings; k++) {
          var age = (time / POUR.life + k / POUR.rings) % 1;
          ctx.globalAlpha = (1 - age) * ease(time, POUR.from, TIME.fade) * ease(TIME.fill - time, 0, POUR.life);
          ctx.beginPath();
          ctx.arc(0, 0, POUR.reach * age * SCALE, 0, 2 * Math.PI);
          ctx.stroke();
        }
        ctx.globalAlpha = ease(time, POUR.from + POUR.dur / 2, POUR.dur / 2);
      } else {
        ctx.globalAlpha = left;
        ctx.fillRect(-PAGE.w / 2, -PAGE.h / 2, PAGE.w, PAGE.h);
      }
      ctx.beginPath();
      var sway = RIPPLE.sway * Math.sin(2 * Math.PI * clock / RIPPLE.period), half = RIPPLE.long / 2;
      for (var row = -7; row <= 7; row++) {
        for (var n = -3; n <= 3; n++) {
          var from = (n + (row % 2 ? 0.5 : 0)) * RIPPLE.every - half + (row % 2 ? sway : -sway), y = row * RIPPLE.row;
          ctx.moveTo(from * SCALE, y * SCALE);
          ctx.quadraticCurveTo((from + half / 2) * SCALE, (y - 2 * RIPPLE.high) * SCALE, (from + half) * SCALE, y * SCALE);
          ctx.quadraticCurveTo((from + half * 1.5) * SCALE, (y + 2 * RIPPLE.high) * SCALE, (from + 2 * half) * SCALE, y * SCALE);
        }
      }
      ctx.stroke();
      ctx.rotate(armAngle(arm));
      ctx.globalAlpha = ramped;
      rampBox();
      ctx.fill();
      ctx.restore();
    }

    function drawMaze(dark, light, ramped, left) {
      drawWater(ramped, left);
      mazePath();
      ctx.globalAlpha = dark * MAZE.dim;
      ctx.fillStyle = COLOR.dark;
      ctx.fill();
      ctx.save();
      ctx.rotate(armAngle(arm));
      var L = MAZE.light, wall = MAZE.r * SCALE, far = (MAZE.r - L.reach) * SCALE;
      var cone = ctx.createLinearGradient(wall, 0, far, 0);
      cone.addColorStop(0, COLOR.light);
      /* A canvas fades to `transparent` through grey, as that is a clear black. */
      cone.addColorStop(1, 'rgb(from ' + COLOR.light + ' r g b / 0)');
      ctx.fillStyle = cone;
      ctx.globalAlpha = light * MAZE.glow;
      line([[wall, -L.half * SCALE], [wall, L.half * SCALE], [far, L.spread * SCALE], [far, -L.spread * SCALE]]);
      ctx.fill();
      ctx.fillStyle = COLOR.light;
      ctx.globalAlpha = light * MAZE.lit;
      ctx.fillRect(wall - L.deep * SCALE, -L.half * SCALE, L.deep * SCALE, 2 * L.half * SCALE);
      ctx.globalAlpha = ramped;
      ctx.strokeStyle = COLOR.ripple;
      ctx.lineWidth = MAZE.outline;
      ctx.setLineDash([3, 2.5]);
      rampBox();
      ctx.stroke();
      ctx.restore();
      ctx.globalAlpha = 1;
      mazePath();
      ctx.lineJoin = 'miter';
      ctx.lineWidth = MAZE.outline;
      ctx.strokeStyle = COLOR.dark;
      ctx.stroke();
    }

    function write(sign, p, size, colour, shown) {
      ctx.save();
      ctx.globalAlpha = shown;
      ctx.fillStyle = colour;
      ctx.font = '700 ' + size + 'px ' + style.fontFamily;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sign, p[0], p[1]);
      ctx.restore();
    }

    /* The canvas's size on screen follows Reveal's scaling. */
    function draw() {
      var sharp = canvas.getBoundingClientRect().width * (window.devicePixelRatio || 1) / PAGE.w;
      if (sharp === 0) return;
      var width = Math.round(PAGE.w * sharp), height = Math.round(PAGE.h * sharp);
      if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
      ctx.setTransform(sharp, 0, 0, sharp, width / 2, height / 2);
      ctx.clearRect(-PAGE.w / 2, -PAGE.h / 2, PAGE.w, PAGE.h);
      var left = phase === 'ask' ? ease(ASK.dur - time, 0, TIME.dawn) : 1;
      drawMaze(ease(lit, -TIME.dusk, TIME.dusk) * left, ease(lit, 0, TIME.fade) * left, ease(marked, 0, TIME.fade) * left, left);
      ctx.globalAlpha = ease(inside, 0, TIME.fade) * left;
      drawMouse();
      ctx.globalAlpha = 1;
      if (phase === 'see') {
        var pop = ease(time, 0, NOTICE.dur), nose = spine[0], far = NOTICE.ahead * SCALE;
        write('!', [nose.x + far * Math.cos(nose.head), nose.y + far * Math.sin(nose.head)], NOTICE.size * SCALE * pop, COLOR.light,
          pop * (1 - ease(time, TIME.see - NOTICE.dur, NOTICE.dur)));
      }
      tell(left);
    }

    /* The text, and the eye and the brain. The deck replaces the SVG when it enters fullscreen, so its
       parts are looked up each time. */
    function tell(left) {
      var since = phase === 'ask' ? time : 0, asked = since > ASK.from;
      var text = COPY[asked ? 'ask' : phase === 'see' || phase === 'ask' ? 'swim' : phase];
      if (told.textContent !== text) { told.textContent = text; said = still ? TIME.fade : 0; }
      story.classList.toggle('is-question', asked);
      story.style.opacity = ease(said, 0, TIME.fade) * left;
      el.querySelector('.water-maze-panel svg').style.opacity = ease(since, ASK.from, TIME.fade) * left;
      el.querySelectorAll('.water-maze-light').forEach(function (part) { part.style.opacity = ease(since, ASK.light, TIME.fade); });
      el.querySelectorAll('.water-maze-mark, .water-maze-more').forEach(function (part) { part.style.opacity = ease(since, ASK.more, TIME.fade); });
      flow((since - ASK.signal) * FLOW.pace);
    }

    /* The signal, `front` points along the nerve so far. */
    function flow(front) {
      var nerve = el.querySelector('.water-maze-nerve'), length = nerve.getTotalLength();
      el.querySelectorAll('.water-maze-flow').forEach(function (head, n) {
        var along = (n * length / FLOW.count + inside * FLOW.pace) % length;
        var p = nerve.getPointAtLength(along), a = nerve.getPointAtLength(along - 1), b = nerve.getPointAtLength(along + 1);
        head.style.opacity = ease(front - along, 0, FLOW.fade) * ease(along, FLOW.clear, FLOW.fade) * ease(length - along, FLOW.clear, FLOW.fade);
        head.setAttribute('transform', 'translate(' + p.x + ' ' + p.y + ') rotate(' + Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + ')');
      });
    }

    begin(arm, 'fill');
    if (still) {
      while (phase !== 'ask' || time < ASK.dur / 2) step(1 / 60);
    } else {
      /* On the document, as the cover's title and badge rows reach over the panel. */
      document.addEventListener('pointerdown', function (e) {
        if (!window.PressOrder.isTurn(el)) return;
        var box = canvas.getBoundingClientRect();
        var x = ((e.clientX - box.left) / box.width - 0.5) * PAGE.w, y = ((e.clientY - box.top) / box.height - 0.5) * PAGE.h;
        var far = Math.hypot(x, y) / SCALE;
        if (far < MAZE.base || far > MAZE.r + MAZE.half) return;
        begin((Math.round((Math.atan2(y, x) + Math.PI / 2) / (Math.PI / 3)) + 6) % 6, 'search');
      });
    }
    return function frame(seconds) {
      if (seconds > 0) step(Math.min(seconds, 0.1));
      draw();
    };
  }

  /* The light through the middle of the lens onto the retina, the eye, the nerve and the brain. */
  function signal() {
    var fig = window.Figure.create(SIGNAL.w, SIGNAL.h, {});
    var line = 'var(--text)', body = 'var(--graphic-soft)', light = 'var(--graphic-tertiary)';
    var strong = 'var(--line-width-strong)', bold = 'var(--line-width-very-strong)';
    var x = EYE.x, y = EYE.y, lens = x - EYE.lens.x, C = EYE.cornea, L = EYE.lens;
    var scale = BRAIN.w / ART.w, brain = { x: SIGNAL.w - BRAIN.w - 1, y: BRAIN.y, scale: scale };
    /* Where the light from height `from` lands on the retina. */
    function lands(from) {
      var dx = lens - LAMP.w, dy = y - from, long = Math.hypot(dx, dy), ux = dx / long, uy = dy / long;
      var far = L.x * ux + Math.sqrt(L.x * L.x * ux * ux + EYE.retina * EYE.retina - L.x * L.x);
      return (lens + far * ux) + ' ' + (y + far * uy);
    }
    function onRetina(degrees) {
      var a = degrees * Math.PI / 180;
      return (x + EYE.retina * Math.cos(a)) + ' ' + (y + EYE.retina * Math.sin(a));
    }
    function arc(from, to) { return ' M ' + from + ' A ' + EYE.retina + ' ' + EYE.retina + ' 0 0 1 ' + to; }
    var top = LAMP.top, bottom = LAMP.top + LAMP.h;

    fig.path(NERVE.d, { fill: 'none', stroke: line, width: NERVE.w });
    fig.path(NERVE.d, { fill: 'none', stroke: body, width: NERVE.w - 2, cls: 'water-maze-nerve' });
    fig.path('M ' + (x - C.x) + ' ' + (y - C.y) + ' Q ' + (x - C.x - C.bulge) + ' ' + y + ' ' + (x - C.x) + ' ' + (y + C.y),
      { fill: body, stroke: line, width: strong });
    fig.circle(x, y, EYE.r, { fill: body, stroke: line, width: strong });
    fig.path(arc(onRetina(-EYE.span), onRetina(EYE.span)), { fill: 'none', stroke: 'var(--text-soft)', width: bold });
    fig.path('M ' + LAMP.w + ' ' + top + ' L ' + LAMP.w + ' ' + bottom + ' L ' + lands(bottom) + ' L ' + lands(top) + ' Z',
      { fill: light, cls: 'water-maze-light water-maze-beam' });
    fig.path(arc(lands(bottom), lands(top)), { fill: 'none', stroke: light, width: 4, cls: 'water-maze-light' });
    fig.rect(0, top, LAMP.w, LAMP.h, { fill: light, cls: 'water-maze-light' });
    [-1, 1].forEach(function (side) {
      fig.rule(x - EYE.iris.x, y + side * EYE.iris.from, x - EYE.iris.x, y + side * EYE.iris.to, { stroke: line, width: bold });
    });
    fig.path('M ' + lens + ' ' + (y - L.ry) + ' A ' + L.rx + ' ' + L.ry + ' 0 0 1 ' + lens + ' ' + (y + L.ry)
      + ' A ' + L.rx + ' ' + L.ry + ' 0 0 1 ' + lens + ' ' + (y - L.ry) + ' Z',
      { fill: 'var(--graphic-neutral)', stroke: 'var(--edges)', width: 'var(--line-width)' });
    for (var i = 0; i < FLOW.count; i++) {
      fig.path(FLOW.d, { fill: 'none', stroke: 'var(--text-soft)', width: bold, cls: 'water-maze-flow' });
    }
    fig.nest(brain, function (f) {
      /* The nest scales line widths too, so they are divided back by it. */
      function width(token) { return 'calc(' + token + ' / ' + scale + ')'; }
      f.path(ART.outline, { fill: body, stroke: line, width: width(strong) });
      f.path(ART.gap, { fill: line });
      ART.folds.forEach(function (d) { f.path(d, { fill: 'none', stroke: line, width: width(strong) }); });
      ART.folia.forEach(function (d) { f.path(d, { fill: 'none', stroke: 'var(--edges)', width: width('var(--line-width)') }); });
    });
    fig.text('?', { x: MARK.x, y: MARK.y + MARK.size * 0.36, size: MARK.size,
      weight: 700, cls: 'water-maze-mark' });
    return fig.render();
  }

  function render(slide) {
    return ''
      + '<div class="hero-backdrop water-maze">'
      +   window.Wash.render(slide)
      +   '<div class="water-maze-panel">'
      +     '<canvas class="water-maze-view" style="width:' + PAGE.w + 'px;height:' + PAGE.h + 'px" data-prevent-swipe aria-hidden="true"></canvas>'
      +     '<p class="water-maze-story"><span class="water-maze-told"></span><span class="water-maze-more">' + COPY.more + '</span></p>'
      +     signal()
      +   '</div>'
      + '</div>';
  }

  window.WaterMaze = { render: render, start: start };
})();
