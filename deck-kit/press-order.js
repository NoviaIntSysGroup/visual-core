/* Press order: what each press on a `columns` slide shows, and which have passed. Exposes
   window.PressOrder. `of` works it out from the slide's JSON, before anything is rendered;
   the templates write it out as Reveal's fragment indexes, and Reveal steps through them.
   A `toc` has one press at most, its highlight, so it needs no order. */
(function () {
  /* The press order of `slide`, at `path` in SLIDES: { presses, at }. Each press is the list of
     keys it shows, a key being the path in SLIDES of what appears. `at(key)` is the numbers of
     the presses that show `key`: none when it is there from the start, several for a figure. */
  function of(slide, path) {
    var presses = [];
    /* Every group, figure and chart in the columns, for what is tied to a group by name.
       `shownBy` is the key whose press first shows it, or null. */
    var groups = [], figures = [], charts = [];

    function press(key) { presses.push([key]); }
    function pressOf(key) { return presses.findIndex(function (keys) { return keys.indexOf(key) >= 0; }); }

    function column(c, key, steps, nested, shownBy) {
      var blocks = c.blocks || [];
      /* A column holding groups is there from the start, and its groups step instead. */
      if (steps && !nested && !blocks.some(holdsGroup)) press(shownBy = key);
      blocks.forEach(function (item, k) {
        var at = key + '/blocks/' + k;
        if (!Array.isArray(item)) return block(item, at, steps, shownBy);
        groups.push({ blocks: item, key: at });
        if (steps) press(at);
        var hides = steps && c.enter !== 'fade' && c.enter !== 'none';
        item.forEach(function (b, j) { block(b, at + '/' + j, false, hides ? at : shownBy); });
      });
      var own = blocks.filter(Array.isArray);
      if (c.highlight != null && found(own, c.highlight, 'column ' + key + ' highlight') >= 0) press(key + '/highlight');
    }

    function block(b, key, steps, shownBy) {
      if (b.type === 'figure') figure(b, key, shownBy);
      if (b.type === 'chart') charts.push({ block: b, key: key });
      if ((b.type === 'video' || b.type === 'app') && b.play === 'press') { press(key); press(key); }
      if (b.type === 'columns') {
        (b.columns || []).forEach(function (c, j) { column(c, key + '/columns/' + j, steps, true, shownBy); });
      }
    }

    function figure(b, key, shownBy) {
      figures.push({ block: b, key: key, shownBy: shownBy });
      for (var n = window.FigureImport.presses(b); n > 0; n--) press(key);
    }

    var steps = slide.fragments !== false;
    (slide.columns || []).forEach(function (c, j) {
      column(c, path + '/columns/' + j, steps && c.fragment !== false, false, null);
    });
    figures.forEach(startAfter);
    charts.forEach(showWithGroups);

    /* The timeline arrives with its first entry, then entry by entry. */
    if (slide.timeline) {
      var timeline = path + '/timeline';
      if (steps) press(timeline);
      (slide.timeline.items || []).forEach(function (item, k) {
        var key = timeline + '/items/' + k;
        if (steps && k > 0) press(key);
        if (item.module && !item.src) figure({ module: item.module }, key + '/module');
        if (item.opposite) figure({ module: item.opposite }, key + '/opposite');
      });
      if (steps && slide.timeline.merge) press(timeline + '/merge');
    }
    if (steps && slide.closing) press(path + '/closing');
    if (slide.highlight != null) {
      var columns = (slide.columns || []).map(function (c) { return [].concat.apply([], c.blocks || []); });
      if (found(columns, slide.highlight, 'slide ' + path + ' highlight') >= 0) press(path + '/highlight');
    }

    /* A figure's `startAfter` moves its presses to right after the group it names, unless
       that is before the figure itself is shown. */
    function startAfter(f) {
      var name = f.block.startAfter;
      if (name == null) return;
      var g = found(blocksOf(groups), name, 'figure ' + f.key + ' startAfter');
      if (g < 0) return;
      if (f.shownBy && pressOf(groups[g].key) < pressOf(f.shownBy)) {
        return console.warn('figure ' + f.key + ' startAfter "' + name + '" comes before the figure is shown');
      }
      var own = presses.filter(function (keys) { return keys[0] === f.key; });
      presses = presses.filter(function (keys) { return keys[0] !== f.key; });
      presses.splice.apply(presses, [pressOf(groups[g].key) + 1, 0].concat(own));
    }

    /* A chart's series or dated mark with a `group` shares that group's press. With `step: n`
       it takes a press of its own after it, shared by all with that group and step; steps
       nothing uses are skipped. Tied to a group that takes no press, it is there from the start. */
    function showWithGroups(c) {
      chartParts(c.block, c.key).forEach(function (part) {
        if (part.spec.group == null) return;
        var g = found(blocksOf(groups), part.spec.group, 'chart ' + c.key + ' group');
        if (g < 0 || pressOf(groups[g].key) < 0) return;
        if (!part.spec.step) return presses[pressOf(groups[g].key)].push(part.key);
        var later = groups[g].later || (groups[g].later = []), n = part.spec.step;
        if (later[n]) return later[n].push(part.key);
        later[n] = [part.key];
        var before = later.slice(0, n).filter(Boolean).length;
        presses.splice(pressOf(groups[g].key) + 1 + before, 0, later[n]);
      });
    }

    return {
      presses: presses,
      at: function (key) {
        return presses.reduce(function (list, keys, n) { return keys.indexOf(key) >= 0 ? list.concat(n) : list; }, []);
      }
    };
  }

  function holdsGroup(item) {
    return Array.isArray(item) || (item.type === 'columns'
      && (item.columns || []).some(function (c) { return (c.blocks || []).some(Array.isArray); }));
  }

  function blocksOf(groups) { return groups.map(function (g) { return g.blocks; }); }

  /* What a chart can show on a press: its series, then its dated marks, each with its key and
     the selector of its drawing. */
  function chartParts(chart, key) {
    return (chart.series || []).map(function (s, j) {
      return { spec: s, key: key + '/series/' + j, selector: '[data-series="' + j + '"]' };
    }).concat(((chart.x || {}).marks || []).map(function (m, j) {
      return { spec: m, key: key + '/x/marks/' + j, selector: '[data-mark="' + j + '"]' };
    }));
  }

  /* Which of `entries`, each a list of blocks, `name` means: the text of a title or subhead in
     it, its position from 0, or "last". -1 when nothing matches. */
  function find(entries, name) {
    if (name === 'last') return entries.length - 1;
    if (typeof name === 'number') return name < entries.length ? name : -1;
    return entries.findIndex(function (blocks) {
      return blocks.some(function (b) { return (b.type === 'title' || b.type === 'subhead') && b.text === name; });
    });
  }

  /* `find`, with a warning that says `where` the name stands when nothing matches. */
  function found(entries, name, where) {
    var k = find(entries, name);
    if (k < 0) console.warn(where + ' "' + name + '" names nothing');
    return k;
  }

  /* ---- markup --------------------------------------------------------------- */

  /* The attribute that puts an element on press `n`; without `n`, Reveal uses DOM order. */
  function index(n) { return n == null ? '' : ' data-fragment-index="' + n + '"'; }

  /* A zero-size element for a press with nothing of its own to show. */
  function marker(cls, n) {
    return '<span class="fragment deck-fragment-marker' + (cls ? ' ' + cls : '') + '"' + index(n) + ' aria-hidden="true"></span>';
  }

  /* The two presses of a `play: "press"` app or video, one to start and one to stop. */
  function startStop(block, cls, opts) {
    if (block.play !== 'press') return '';
    var at = opts.order.at(opts.path);
    return marker(cls + '-start', at[0]) + marker(cls + '-stop', at[1]);
  }

  /* ---- while presenting ----------------------------------------------------- */

  /* Whether presses step. When not presenting they do not, and a slide shows its last state. */
  function stepping() { return window.Reveal.getConfig().fragments !== false; }

  /* How many of the presses marked directly inside `el` have passed: all, when not stepping. */
  function passed(el) {
    return el.querySelectorAll(':scope > .deck-fragment-marker' + (stepping() ? '.visible' : '')).length;
  }

  /* Whether it is the turn of `el`, an app or video: its slide is shown and its press is the
     current one, the start press beside it with `play: "press"`, else the one that shows it.
     When not stepping, or with no press, its turn is as long as its slide is shown. */
  function isTurn(el) {
    if (!el.closest('section.present')) return false;
    if (!stepping()) return true;
    var press = el.parentElement.querySelector(':scope > .deck-app-start, :scope > .deck-video-start') || el.closest('.fragment');
    return !press || press.classList.contains('current-fragment');
  }

  window.PressOrder = {
    of: of, find: find, found: found, chartParts: chartParts,
    index: index, marker: marker, startStop: startStop,
    stepping: stepping, passed: passed, isTurn: isTurn
  };
})();
