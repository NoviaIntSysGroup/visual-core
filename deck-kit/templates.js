/* Slide templates: each turns one SLIDES entry into its HTML.
   Exports Templates: hero, columns, toc, references. */
(function () {
  function todayLabel() {
    var d = new Date();
    return pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear();
  }

  function heroBadges(badges) {
    return (badges || []).map(function (b) { return b === 'TODAY' ? todayLabel() : b; });
  }

  function heroNote(slide, i) {
    if (!slide.work && !slide.question) return '';
    return '<div class="hero-note">'
      + (slide.work || []).map(function (line, k) {
          return '<p data-edit="' + i + '/work/' + k + '">' + line + '</p>';
        }).join('')
      + (slide.question ? '<p class="hero-note-question" data-edit="' + i + '/question">' + slide.question + '</p>' : '')
      + '</div>';
  }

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

  function columns(slide, i) {
    var cols = slide.columns || [];
    var order = window.PressOrder.of(slide, String(i));
    var title = slide.title
      ? '<h1 data-edit="' + i + '/title">' + slide.title + '</h1>'
      : '';
    var highlighted = slide.highlight == null ? -1 : window.PressOrder.find(cols.map(function (c) {
      return [].concat.apply([], c.blocks || []);
    }), slide.highlight);
    var rendered = cols.length ? grid(cols, slide, '', function (c, j) {
      return {
        id: 'deck-col-' + i + '_' + j,
        path: i + '/columns/' + j,
        order: order,
        dim: highlighted >= 0 && j !== highlighted
      };
    }) : '';

    var lead = slide.lead
      ? '<p class="deck-slide-lead" data-edit="' + i + '/lead">' + slide.lead + '</p>'
      : '';

    var timeline = slide.timeline
      ? window.Timeline.row(slide.timeline, { path: i + '/timeline', order: order })
      : '';

    var closing = slide.closing
      ? '<p' + pressed('deck-slide-closing', order, i + '/closing') + ' data-edit="' + i + '/closing">' + slide.closing + '</p>'
      : '';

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

  function pressed(cls, order, key) {
    var n = order.at(key)[0];
    return ' class="' + cls + (n == null ? '' : ' fragment fade-up') + '"' + window.PressOrder.index(n);
  }

  function toc(slide, i) {
    var source = tocSource(slide, i);
    var items = source.slide.items || [];
    var highlighted = slide.highlight == null ? -1 : window.PressOrder.found(items.map(function (item) {
      return [{ type: 'title', text: item.title }];
    }), slide.highlight, 'toc slide ' + i + ' highlight');
    var owner = source.index;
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
    if (type === 'subhead') {
      var hue = block.accent === true ? ' deck-subhead-accent' : '';
      return textBlock(block, opts.path, 'h3', 'deck-column-subhead' + hue);
    }
    if (type === 'subtitle') return textBlock(block, opts.path, 'p', 'deck-column-subtitle');
    if (type === 'text') return textBlock(block, opts.path, 'p');
    if (type === 'quote') return textBlock(block, opts.path, 'p', 'deck-quote');
    if (type === 'note') return textBlock(block, opts.path, 'p', 'deck-note');
    if (type === 'source') return textBlock(block, opts.path, 'p', 'deck-source');
    if (type === 'code') return textBlock(block, opts.path, 'pre', 'deck-code');
    if (type === 'document') {
      var part = function (key) {
        return block[key] == null ? '' : '<p class="deck-document-' + key + '"'
          + window.Deck.editAttr(opts.path && opts.path + '/' + key) + '>' + block[key] + '</p>';
      };
      return '<div class="deck-document">' + part('title') + part('byline') + part('text') + '</div>';
    }
    if (type === 'meter') {
      var bars = [1, 2, 3].map(function (n) {
        return '<span class="deck-meter-bar"' + (n <= block.level ? ' data-on' : '') + '></span>';
      }).join('');
      return '<div class="deck-meter">'
        + '<span class="deck-meter-bars" role="img" aria-label="Level ' + block.level + ' of 3">' + bars + '</span>'
        + textBlock(block, opts.path, 'p')
        + '</div>';
    }
    if (type === 'chart') {
      if (!window.Charts || !window.Charts.render) {
        throw new Error('chart block requires core/drawing-kit/charts/charts.js');
      }
      var chart = window.Charts.render(block);
      return sizedDrawing(stepChart(chart.svg, block, opts), block, chart);
    }
    if (type === 'bullets') {
      var items = (block.items || []).map(function (item, n) {
        return '<li' + window.Deck.editAttr(opts.path && opts.path + '/items/' + n) + '>' + item + '</li>';
      }).join('');
      return '<ul class="deck-column-list">' + items + '</ul>';
    }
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
    if (type === 'figure') {
      if (!window.FigureImport || !window.FigureImport.render) {
        throw new Error('figure block requires core/deck-kit/figure-import.js');
      }
      return window.FigureImport.render(block, opts);
    }
    if (type === 'app') return window.AppBlock.render(block, opts);
    if (type === 'image') {
      if (!window.ImageBlock || !window.ImageBlock.render) {
        throw new Error('image block requires core/deck-kit/image.js');
      }
      return window.ImageBlock.render(block, { path: opts.path });
    }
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

  function sizedDrawing(html, spec, meta) {
    var w = spec.maxHeight && meta && meta.width && meta.height
      ? spec.maxHeight * meta.width / meta.height
      : null;
    // Without width: 100% the box shrink-wraps the SVG and max-width never applies
    return w ? '<div style="width:100%;max-width:' + w + 'px;margin-inline:auto">' + html + '</div>' : html;
  }

  function textBlock(block, path, tag, cls) {
    var value = block.text == null ? '' : block.text;
    return '<' + tag + (cls ? ' class="' + cls + '"' : '') + window.Deck.editAttr(path && path + '/text') + '>' + value + '</' + tag + '>';
  }

  function footer(i) {
    return '<img src="' + window.Deck.config.logo + '" alt="" class="logo-corner">'
      + '<span class="slide-num">' + pad2(i + 1) + ' / ' + pad2(window.Deck.config.total || 0) + '</span>';
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  window.Templates = {
    hero: hero,
    columns: columns,
    toc: toc,
    references: references
  };
})();
