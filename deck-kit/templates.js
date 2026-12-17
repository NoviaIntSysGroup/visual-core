/* Shared template set. */
(function () {
  // A hero badge equal to 'TODAY' renders as the current date (DD.MM.YYYY)
  // instead of a fixed one; write a literal date over it to pin the badge.
  function todayLabel() {
    var d = new Date();
    return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear();
  }

  function heroBadges(badges) {
    return (badges || []).map(function (b) { return b === 'TODAY' ? todayLabel() : b; });
  }

  // The cover's handwritten note: the lines of `work`, then the `question`.
  function heroNote(slide, i) {
    if (!slide.work && !slide.question) return '';
    return '<div class="hero-note">'
      + (slide.work || []).map(function (line, k) {
          return '<p data-edit="' + i + '/work/' + k + '">' + line + '</p>';
        }).join('')
      + (slide.question ? '<p class="hero-note-question" data-edit="' + i + '/question">' + slide.question + '</p>' : '')
      + '</div>';
  }

  // TEMPLATE: full-bleed hero/title slide. `background` names a loaded global,
  // the core's Wash or a project app, whose render(slide) fills the panel;
  // without one the panel is plain. Its CSS also owns where the title block sits.
  function hero(slide, i) {
    return ''
      + '<div class="slide hero-slide">'
      +   '<div class="hero-panel">'
      +     (slide.background ? window.AppBlock.background(slide) : '')
      +     heroNote(slide, i)
      +     '<div class="hero-content">'
      +       window.Badge.row(heroBadges(slide.badges), { path: i + '/badges' })
      +       '<h1 data-edit="' + i + '/title">' + slide.title + '</h1>'
      +       '<p data-edit="' + i + '/subtitle">' + slide.subtitle + '</p>'
      +       (slide.byline ? '<p class="hero-byline" data-edit="' + i + '/byline">' + slide.byline + '</p>' : '')
      +     '</div>'
      +   '</div>'
      + '</div>';
  }

  // TEMPLATE: multi-column content slide — the default layout unless another
  // is clearly better. Works for 1..N columns; a single column (or none)
  // yields a plain title-only slide.
  function columns(slide, i) {
    var cols = slide.columns || [];
    var order = window.PressOrder.of(slide, String(i));
    var title = slide.title
      ? '<h1 data-edit="' + i + '/title">' + slide.title + '</h1>'
      : '';
    var highlighted = slide.highlight == null ? -1 : window.PressOrder.find(cols.map(function (c) {
      return [].concat.apply([], c.blocks || []);   // a column's blocks, groups flattened
    }), slide.highlight);
    // No columns, no grid: an empty one would still take a slide gap on each side.
    var rendered = cols.length ? grid(cols, slide, '', function (c, j) {
      return {
        id: 'deck-col-' + i + '_' + j,
        path: i + '/columns/' + j,
        order: order,
        dim: highlighted >= 0 && j !== highlighted
      };
    }) : '';

    // The slide's lead-in, over the whole row rather than inside the first
    // column: the framing the columns are an answer to. It carries no fragment
    // — it is on screen with the title, since it sets up the steps rather than
    // being one of them.
    var lead = slide.lead
      ? '<p class="deck-slide-lead" data-edit="' + i + '/lead">' + slide.lead + '</p>'
      : '';

    // A full-width timeline under the row, its entries stepping in one by one
    // after the columns.
    var timeline = slide.timeline
      ? window.Timeline.row(slide.timeline, { path: i + '/timeline', order: order })
      : '';

    // The slide's closing line, under the whole row rather than inside the last
    // column: a "so what" that answers all the columns belongs to none of them.
    var closing = slide.closing
      ? '<p' + pressed('deck-slide-closing', order, i + '/closing') + ' data-edit="' + i + '/closing">' + slide.closing + '</p>'
      : '';

    // `slide.highlight` (a column's title, or its index) takes the slide's last press: once
    // this marker is visible, every other column dims.
    var marker = highlighted < 0 ? ''
      : window.PressOrder.marker('', order.at(i + '/highlight')[0]);

    return ''
      + '<div class="slide deck-columns-slide">'
      +   title
      +   lead
      +   rendered
      +   timeline
      +   closing
      +   marker
      +   footer(i)
      + '</div>';
  }

  // The class attribute of an element that steps in on the press showing `key`, if any.
  function pressed(cls, order, key) {
    var n = order.at(key)[0];
    return ' class="' + cls + (n == null ? '' : ' fragment fade-up') + '"' + window.PressOrder.index(n);
  }

  // TEMPLATE: table of contents, a numbered list of the deck's sections. `highlight`
  // (an item's title or index) accents one entry and quiets the rest, so the slide
  // repeats as a section divider; with `fragments: true` the list adopts it on the
  // first step. The list lives on the overview slide; a divider inherits it and edits
  // through its paths (`tocSource`).
  function toc(slide, i) {
    var source = tocSource(slide, i);
    var items = source.slide.items || [];
    var highlighted = slide.highlight == null ? -1 : window.PressOrder.found(items.map(function (item) {
      return [{ type: 'title', text: item.title }];
    }), slide.highlight, 'toc slide ' + i + ' highlight');
    // Anchor editable paths at whichever slide actually owns the text.
    var owner = source.index;
    // Zero-size marker whose `visible` class drives the highlight (see the
    // `.deck-fragment-marker.visible + .deck-toc-list` rules). As a Reveal fragment it
    // flips on the first step; without `fragments` it ships pre-`visible`, so
    // the highlight is simply always on.
    var marker = highlighted < 0 ? ''
      : slide.fragments === true ? window.PressOrder.marker()
      : '<span class="deck-fragment-marker visible" aria-hidden="true"></span>';
    var title = source.slide.title
      ? '<h1 data-edit="' + owner + '/title">' + source.slide.title + '</h1>'
      : '';
    var rendered = items.map(function (item, j) {
      var path = owner + '/items/' + j;
      var state = highlighted < 0 ? ''
        : ' data-state="' + (j === highlighted ? 'active' : 'dim') + '"';
      return ''
        + '<li class="deck-toc-item"' + state + '>'
        +   '<span class="deck-toc-num">' + pad2(j + 1) + '</span>'
        +   '<div>'
        +     '<h2 class="deck-toc-title" data-edit="' + path + '/title">' + item.title + '</h2>'
        +     (item.text
                ? '<p class="deck-toc-desc" data-edit="' + path + '/text">' + item.text + '</p>'
                : '')
        +   '</div>'
        + '</li>';
    }).join('');

    return ''
      + '<div class="slide deck-toc-slide">'
      +   title
      +   marker
      +   '<ol class="deck-toc-list">' + rendered + '</ol>'
      +   footer(i)
      + '</div>';
  }

  // References layout: a printout page, not a projected slide. The title keeps
  // the slide h1; the groups run on as one list flowing down three columns at
  // print size, every entry a salient name saying why it is cited,
  // then the linked source title.
  function references(slide, i) {
    var rendered = (slide.groups || []).map(function (group, g) {
      var path = i + '/groups/' + g;
      var items = (group.items || []).map(function (item, k) {
        var at = path + '/items/' + k;
        return ''
          + '<li class="deck-reference">'
          +   '<p><b data-edit="' + at + '/name">' + item.name + '</b></p>'
          +   '<p><a href="' + item.href + '" target="_blank" rel="noopener" data-edit="' + at + '/title">' + item.title + '</a></p>'
          + '</li>';
      }).join('');
      return ''
        + '<div class="deck-references-group">'
        +   '<h2 data-edit="' + path + '/title">' + group.title + '</h2>'
        +   '<ul class="deck-references-list">' + items + '</ul>'
        + '</div>';
    }).join('');

    return ''
      + '<div class="slide deck-references-slide">'
      +   '<h1 data-edit="' + i + '/title">' + slide.title + '</h1>'
      +   '<div class="deck-references-flow">' + rendered + '</div>'
      +   footer(i)
      + '</div>';
  }

  // Finds the slide a `toc` takes its section list from: itself when it carries
  // `items`, otherwise the deck's first `toc` slide that does. The index is what a
  // divider's data-edit paths are built from, so an edit lands on the one slide that
  // stores the sections.
  function tocSource(slide, i) {
    if (slide.items) return { slide: slide, index: i };
    var slides = window.Deck.config.slides || [];
    for (var j = 0; j < slides.length; j++) {
      if (slides[j] && slides[j].layout === 'toc' && slides[j].items) {
        return { slide: slides[j], index: j };
      }
    }
    throw new Error('toc slide ' + i + ' has no items, and no earlier toc slide defines them');
  }

  // A grid of equal columns, the slide's or a `columns` block's. `spec.dividers`: true
  // (default) rules every gap, false none; an array rules gaps one by one (`dividers[j]`
  // between column j and j+1), drawn flat for a row on screen all at once.
  // `spec.halign: "center"` centres the columns. `columnOpts(c, j)` gives each column's opts.
  function grid(cols, spec, cls, columnOpts) {
    var perGap = Array.isArray(spec.dividers);
    var rendered = cols.map(function (c, j) {
      var o = columnOpts(c, j);
      o.divider = perGap && j > 0 && !!spec.dividers[j - 1];
      return blocks(c, o);
    }).join('');
    return '<div class="deck-columns-grid' + (cls ? ' ' + cls : '') + '"'
      + (spec.halign ? ' data-halign="' + spec.halign + '"' : '')
      + ' data-dividers="' + (perGap ? 'custom' : spec.dividers !== false) + '"'
      + ' style="--deck-columns-count:' + cols.length + '">' + rendered + '</div>';
  }

  function blocks(column, opts) {
    if (!Array.isArray(column.blocks)) {
      throw new Error('column ' + opts.path + ' has no blocks');
    }
    // A `blocks` entry is a block, or an array of them: a bracketed group.
    // A column that opens on a group entering from nothing arrives with that group's
    // press; templates.css holds its divider back until then.
    var arrivesLate = Array.isArray(column.blocks[0]) && opts.order.at(opts.path + '/blocks/0').length
      && column.enter !== 'fade' && column.enter !== 'none';
    var highlighted = column.highlight == null ? -1
      : window.PressOrder.find(column.blocks.filter(Array.isArray), column.highlight);
    var groupIndex = 0;
    var rendered = column.blocks.map(function (item, k) {
      if (Array.isArray(item)) {
        var html = renderGroupItem(column, item, highlighted >= 0 && groupIndex !== highlighted, {
          id: (opts.id || 'deck-block') + '-' + k,
          path: opts.path + '/blocks/' + k,
          order: opts.order
        });
        groupIndex++;
        return html;
      }
      return renderBlock(column, item, {
        id: (opts.id || 'deck-block') + '-' + k,
        path: opts.path + '/blocks/' + k,
        order: opts.order
      });
    }).join('');
    // `column.highlight` takes the column's last press: once this marker is visible, every
    // other group dims.
    var marker = highlighted < 0 ? ''
      : window.PressOrder.marker('', opts.order.at(opts.path + '/highlight')[0]);

    return '<div' + pressed('deck-column-content', opts.order, opts.path)
      + (arrivesLate ? ' data-arrives="first-group"' : '')
      + (opts.divider ? ' data-divider="true"' : '')
      + (opts.dim ? ' data-dim="true"' : '')
      + (column.valign ? ' data-valign="' + column.valign + '"' : '')
      + (column.halign ? ' data-halign="' + column.halign + '"' : '')
      + '>' + rendered + marker + '</div>';
  }

  // A bracketed group. `dims`: the column's highlight dims it. `column.enter` picks how it
  // looks before its press: `fade`, `none` (full, its video plays only while its press is
  // current), or the default `hidden`.
  function renderGroupItem(column, item, dims, opts) {
    var n = opts.order.at(opts.path)[0];
    var enter = n == null ? ''
      : column.enter === 'none' ? ' fragment custom deck-block-group-enter-none'
      : ' fragment custom deck-block-group-enter-' + (column.enter === 'fade' ? 'fade' : 'hidden');
    var cls = 'deck-block-group'
      + (dims ? ' deck-block-group-dim' : '')
      + enter;
    var rendered = item.map(function (b, j) {
      return renderBlock(column, b, {
        id: opts.id + '-' + j,
        path: opts.path + '/' + j,
        order: opts.order
      });
    }).join('');
    return '<div class="' + cls + '"' + window.PressOrder.index(n) + '>' + rendered + '</div>';
  }

  // `halign` and `valign` align what a block holds, as they do for a column or the
  // slide; they land on the block's root element, whatever its type.
  function renderBlock(column, block, opts) {
    block = block || {};
    var html = blockMarkup(column, block, opts);
    var align = (block.halign ? ' data-halign="' + block.halign + '"' : '')
      + (block.valign ? ' data-valign="' + block.valign + '"' : '');
    return align ? html.replace(/^<[\w-]+/, '$&' + align) : html;
  }

  function blockMarkup(column, block, opts) {
    var type = block.type || 'text';
    if (type === 'title') return textBlock(block, opts.path, 'h2');
    // The h3 tier: a named part inside a column that already has a title. Plain
    // --text by default; `accent: true` opts in, for a subhead that is one part of a
    // set.
    if (type === 'subhead') {
      var hue = block.accent === true ? ' deck-subhead-accent' : '';
      return textBlock(block, opts.path, 'h3', 'deck-column-subhead' + hue);
    }
    if (type === 'subtitle') return textBlock(block, opts.path, 'p', 'deck-column-subtitle');
    if (type === 'text') return textBlock(block, opts.path, 'p');
    // Prose variants: same size as any other `p`, distinguished by presentation.
    // A quote takes its rule from the column's --column-accent; a note is the
    // quiet follow-up line under it.
    if (type === 'quote') return textBlock(block, opts.path, 'p', 'deck-quote');
    if (type === 'note') return textBlock(block, opts.path, 'p', 'deck-note');
    // A citation: the repo, paper, or URL something on the slide came from. The
    // one block written below the slide's size floor, because nobody in the room
    // reads it off the wall — it is there for whoever checks the PDF handout.
    if (type === 'source') return textBlock(block, opts.path, 'p', 'deck-source');
    // A framed code/config snippet — a settings.json excerpt, a CLI flag list.
    // Monospace, its own boxed surface, white-space: pre-wrap in templates.css
    // so authored spaces and <br> line breaks render as written; <b> still
    // works for calling out one key.
    if (type === 'code') return textBlock(block, opts.path, 'pre', 'deck-code');
    // A reproduced typed document on a sheet of paper: its `title`, a `byline` of
    // authors and date, and an excerpt of its `text`. Each part is optional and
    // editable; all three are prose on the slide, so each is a `p`.
    if (type === 'document') {
      var part = function (key) {
        return block[key] == null ? '' : '<p class="deck-document-' + key + '"'
          + window.Deck.editAttr(opts.path && opts.path + '/' + key) + '>' + block[key] + '</p>';
      };
      return '<div class="deck-document">' + part('title') + part('byline') + part('text') + '</div>';
    }
    // A three-step gauge: `level` (1-3) ascending bars lit in the primary hue,
    // beside a plain-text label. The lit count is the message, so it is a shape,
    // not glyphs in the text, which could not take a colour of their own.
    if (type === 'meter') {
      var bars = [1, 2, 3].map(function (n) {
        return '<span class="deck-meter-bar"' + (n <= block.level ? ' data-on' : '') + '></span>';
      }).join('');
      return '<div class="deck-meter">'
        + '<span class="deck-meter-bars" role="img" aria-label="Level ' + block.level + ' of 3">' + bars + '</span>'
        + textBlock(block, opts.path, 'p')
        + '</div>';
    }
    // A data chart, drawn by the chart kit (core/drawing-kit/charts/), which owns every
    // `kind`.
    if (type === 'chart') {
      if (!window.Charts || !window.Charts.render) {
        throw new Error('chart block requires core/drawing-kit/charts/charts.js');
      }
      var chart = window.Charts.render(block);
      return sizedDrawing(stepChart(chart.svg, block, opts), block, chart);
    }
    // A bulleted list. Items stay separate strings rather than one markup blob
    // so each line carries its own edit path and stays editable on its own.
    if (type === 'bullets') {
      var items = (block.items || []).map(function (item, n) {
        return '<li' + window.Deck.editAttr(opts.path && opts.path + '/items/' + n) + '>' + item + '</li>';
      }).join('');
      return '<ul class="deck-column-list">' + items + '</ul>';
    }
    // A table: a header row of `columns`, then `rows` of `{ cells, emphasis }`.
    // `widths` (percent per column) is optional; columns share equally without
    // it. Every header and cell carries its own edit path.
    if (type === 'table') {
      var edit = function (sub) { return window.Deck.editAttr(opts.path && opts.path + '/' + sub); };
      var cols = (block.widths || []).map(function (w) {
        return '<col style="width:' + w + '%">';
      }).join('');
      var head = (block.columns || []).map(function (c, n) {
        return '<th' + edit('columns/' + n) + '>' + c + '</th>';
      }).join('');
      var body = (block.rows || []).map(function (row, r) {
        var cells = (row.cells || []).map(function (c, n) {
          return '<td' + edit('rows/' + r + '/cells/' + n) + '>' + c + '</td>';
        }).join('');
        return '<tr' + (row.emphasis ? ' class="deck-table-emphasis"' : '') + '>' + cells + '</tr>';
      }).join('');
      return '<table class="deck-table">'
        + (cols ? '<colgroup>' + cols + '</colgroup>' : '')
        + '<thead><tr>' + head + '</tr></thead>'
        + '<tbody>' + body + '</tbody>'
        + '</table>';
    }
    // A whole figure imported onto the slide, stepped by Reveal fragments.
    // `module` names the figure module's global, e.g. 'ExampleStepsFigure'.
    if (type === 'figure') {
      if (!window.FigureImport || !window.FigureImport.render) {
        throw new Error('figure block requires core/deck-kit/figure-import.js');
      }
      return window.FigureImport.render(block, opts);
    }
    // A project app in the column: `module` names its global. With `play: "press"` it waits for
    // one press to start and another to stop.
    if (type === 'app') return window.AppBlock.render(block, opts);
    // One picture or a set of them — photos, illustrations, logos, icons. The
    // block renderer (core/deck-kit/image.js) owns every option.
    if (type === 'image') {
      if (!window.ImageBlock || !window.ImageBlock.render) {
        throw new Error('image block requires core/deck-kit/image.js');
      }
      return window.ImageBlock.render(block, { path: opts.path });
    }
    // A looping clip, filling its share of the column, silent unless `sound`. Reveal
    // plays it when its slide opens (`data-autoplay`) and stops it when the slide
    // closes; with `play: "press"` it waits on its start frame for two presses of its
    // own, one to start and one to stop. `start` (seconds) is where it plays and loops
    // from, kept by deck.js. `maxHeight` (points) caps how tall it stands.
    if (type === 'video') {
      var videoCap = block.maxHeight ? ' style="--video-max-height:' + block.maxHeight + 'px"' : '';
      var press = block.play === 'press';
      return '<div' + videoCap + '>'
        + '<video class="deck-video" src="' + (block.src || '') + '"'
        + (block.alt ? ' aria-label="' + block.alt + '"' : '')
        + (block.sound ? '' : ' muted')
        + (block.start ? ' data-start="' + block.start + '"' : ' loop')
        + (press ? ' data-press preload="metadata"' : ' data-autoplay')
        + ' playsinline></video>'
        + window.PressOrder.startStop(block, 'deck-video', opts)
        + window.Deck.caption(block, opts.path)
        + '</div>';
    }
    // The slide's column grid one level down, inside a column. Its columns never fade
    // in on their own, but their groups step when the column holding them steps.
    // One level only, so a nested column may not hold another `columns` block.
    if (type === 'columns') {
      var cols = block.columns || [];
      cols.forEach(function (c) {
        if ([].concat.apply([], c.blocks || []).some(function (b) { return b && b.type === 'columns'; })) {
          throw new Error('columns block ' + opts.path + ' holds another columns block');
        }
      });
      return grid(cols, block, 'deck-block-columns', function (c, j) {
        return {
          id: (opts.id || 'deck-block') + '-' + j,
          path: opts.path + '/columns/' + j,
          order: opts.order
        };
      });
    }
    throw new Error('block ' + opts.path + ' has unknown type "' + type + '"');
  }

  // Puts the series and dated marks of a chart that are tied to a group on their presses.
  function stepChart(svg, block, opts) {
    var stepped = window.PressOrder.chartParts(block, opts.path)
      .filter(function (part) { return opts.order.at(part.key).length; });
    if (!stepped.length) return svg;
    var root = document.createElement('div');
    root.innerHTML = svg;
    stepped.forEach(function (part) {
      root.querySelectorAll(part.selector).forEach(function (el) {
        el.classList.add('fragment');
        el.setAttribute('data-fragment-index', opts.order.at(part.key)[0]);
      });
    });
    return root.innerHTML;
  }

  // Caps a raw drawing SVG string (a chart) to a slide's title-to-footer
  // budget, when the caller states one. `spec` is the block carrying the
  // optional `maxHeight` (points); `meta` is the drawing's intrinsic
  // `{width, height}`. `maxHeight` converts to the width the deck.css import
  // rule sizes by, via that aspect ratio, as figure-import.js does.
  function sizedDrawing(html, spec, meta) {
    var w = spec.maxHeight && meta && meta.width && meta.height
      ? spec.maxHeight * meta.width / meta.height
      : null;
    // `width: 100%` (not just `max-width`) is required here, same as
    // .figure-import in figure-import.css: an unset width shrink-wraps the
    // SVG's own intrinsic size instead of the column's, leaving the inner
    // `min(100%, …)` with no definite percentage base to resolve against —
    // the cap would then silently render as a no-op.
    return w ? '<div style="width:100%;max-width:' + w + 'px;margin:0 auto">' + html + '</div>' : html;
  }

  function textBlock(block, path, tag, cls) {
    var value = block.text == null ? '' : block.text;
    return '<' + tag + (cls ? ' class="' + cls + '"' : '') + window.Deck.editAttr(path && path + '/text') + '>' + value + '</' + tag + '>';
  }

  // Helper: renders the shared footer markup (logo + slide number).
  function footer(i) {
    return '<img src="' + window.Deck.config.logo + '" alt="" class="logo-corner">'
      + '<span class="slide-num">' + pad2(i + 1) + ' / ' + pad2(window.Deck.config.total || 0) + '</span>';
  }

  // Helper: zero-pads a number to two digits for slide counters.
  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  // Public template registry: only these entries are actual slide templates.
  window.Templates = {
    hero: hero,
    columns: columns,
    toc: toc,
    references: references
  };
})();
