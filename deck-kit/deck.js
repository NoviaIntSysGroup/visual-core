/* Deck: shared Reveal renderer, thumbnail/print support, and inline editor. */
(function () {
  /* Values a deck maintainer might reasonably tune. */
  const DEFAULTS = {
    reveal: {
      width: 960,
      height: 540,
      transition: 'fade',
    },
    chromeLabels: {
      edit: 'Edit',
      done: 'Done',
      exportPDF: 'Export PDF',
      fullscreen: 'Fullscreen',
      exitPresenting: 'Exit',
    },
  };

  const SLIDES_START_MARK = '/* === SLIDES:START';
  const SLIDES_END_MARK = '/* === SLIDES:END === */';
  const PRINT_DELAY_MS = 800, FULLSCREEN_REFRESH_DELAYS_MS = [80, 360, 720];

  const Deck = {
    config: { logo: null, total: 0 },
    mount: mount,
    editAttr: editAttr,
    caption: caption,
  };
  window.Deck = Deck;

  // The attribute that makes an element editable at `path`, or nothing without one.
  function editAttr(path) {
    return path ? ' data-edit="' + path + '"' : '';
  }

  // The optional label under a visual: the name of a face, the title of a mark. It
  // rides on the block, so a label cannot drift from its picture when a row is reordered.
  function caption(block, path) {
    if (block.caption == null) return '';
    return '<p class="deck-caption"' + editAttr(path && path + '/caption') + '>' + block.caption + '</p>';
  }

  function exportPDF() {
    window.open(location.pathname + '?print-pdf');
  }

  // Deck title + slide count for the landing-page card, mirroring
  // Figure.mount's metadata. Title comes from the first slide that
  // carries one (the hero), falling back to the document <title>.
  function metadata(ctx) {
    const titled = ctx.slides.find(s => s && s.title);
    const count = ctx.slides.length;
    return {
      kind: 'deck',
      title: (titled && titled.title) || document.title,
      slideCount: count,
      slideLabel: count + (count === 1 ? ' slide' : ' slides'),
    };
  }

  function mount(opts) {
    const ctx = createContext(opts || {});
    Deck.config.logo = ctx.logo;
    // Drives `.logo-corner`'s height (see deck.css). Set only when the deck asks
    // for it, so the CSS fallback stays the one place the default lives. Runs
    // after createContext so the inline style never lands in the editor's
    // `originalHTML` baseline.
    if (ctx.logoHeight) {
      document.documentElement.style.setProperty('--logo-height', ctx.logoHeight + 'px');
    }
    Deck.config.total = ctx.slides.length;
    // Templates that read across slides rather than only their own — `toc`
    // dividers inherit the deck's section list from the one slide that carries
    // it — resolve it through here, the same channel as `logo` and `total`.
    Deck.config.slides = ctx.slides;
    // Send the landing-page card its title and slide count; postMessage also crosses file:// origins.
    if (window.parent !== window) window.parent.postMessage({ landingMeta: metadata(ctx) }, '*');
    // Formulas can only be drawn once MathJax has started, so rendering waits for it.
    (window.Tex ? Tex.ready : Promise.resolve()).then(() => {
      if (!ctx.isThumb) initChrome();
      if (!ctx.isThumb && window.DEV_SERVER) applyLocalEdits(ctx);
      initMediaFallback();
      renderSlides(ctx);
      initReveal(ctx);
      if (!ctx.isThumb) initPresentationMode();
      if (ctx.isPrintPDF) initPrintMode();
      if (!ctx.isThumb) initEditor(ctx);
      if (!ctx.isThumb && !ctx.isPrintPDF) initOverflowCheck();
    });
  }

  // The page for the editor to save: without the tags load.js writes, the font config.js
  // sets on <html>, or the menu styles MathJax adds to <head> while the page loads.
  function authoredHTML() {
    const page = document.documentElement.cloneNode(true);
    page.style.removeProperty('--f-figure');
    if (!page.getAttribute('style')) page.removeAttribute('style');
    page.querySelectorAll('[data-core]').forEach(tag => tag.remove());
    page.querySelectorAll('head > style').forEach(style => {
      if (style.textContent.startsWith('.CtxtMenu_')) style.remove();
    });
    return '<!DOCTYPE html>\n' + page.outerHTML;
  }

  function createContext(opts) {
    if (!opts.slides || !opts.templates || !opts.logo) {
      throw new Error('Deck.mount needs { slides, templates, logo }');
    }
    const storageKey = opts.storageKey || location.pathname;
    return {
      slides: opts.slides,
      templates: opts.templates,
      logo: opts.logo,
      logoHeight: opts.logoHeight || null,   // points; falls back to deck.css's --s8
      originalHTML: authoredHTML(),
      fileSlides: JSON.stringify(opts.slides),   // the file's SLIDES, which a draft was made from
      draftKey: 'deck-draft:' + storageKey + ':v1',
      draftRestored: false,
      isPrintPDF: window.location.search.indexOf('print-pdf') !== -1,
      isThumb: new URLSearchParams(location.search).has('thumb'),
    };
  }

  // Swaps a slide's picture or clip that fails to load for a stand-in. Media `error`
  // events do not bubble, so this listens in the capture phase. The corner logo is
  // decorative and is left alone.
  function initMediaFallback() {
    document.addEventListener('error', event => {
      if (event.target.matches?.('.reveal video, .reveal img:not(.logo-corner)')) {
        showMissingMedia(event.target);
      }
    }, true);
  }

  // The stand-in keeps the failed element's classes and style, so its size rules apply.
  function showMissingMedia(media) {
    const label = media.getAttribute('alt') || media.getAttribute('aria-label') || '';
    const missing = document.createElement('div');
    missing.className = media.className + ' deck-media-missing';
    missing.style.cssText = media.style.cssText;
    missing.setAttribute('role', 'img');
    missing.setAttribute('aria-label', label);
    missing.innerHTML = Icons.svg('media-missing');
    if (label) {
      const text = document.createElement('p');
      text.className = 'deck-caption';
      text.textContent = label;
      missing.appendChild(text);
    }
    media.replaceWith(missing);
  }

  /* Each slide is a section. A slide with `below: true` goes under the one before it: both
     move into a stack section, which Reveal shows as a column reached with the down arrow. */
  function renderSlides(ctx) {
    const root = document.getElementById('slides-root');
    ctx.slides.forEach((slide, i) => {
      const section = document.createElement('section');
      section.setAttribute('data-transition', 'fade');
      section.innerHTML = ctx.templates[slide.layout](slide, i);
      const above = root.lastElementChild;
      if (!slide.below || !above) return root.appendChild(section);
      if (!above.classList.contains('stack')) {
        const stack = document.createElement('section');
        stack.className = 'stack';
        root.replaceChild(stack, above);
        stack.appendChild(above);
      }
      root.lastElementChild.appendChild(section);
    });
    if (window.Tex) editableElements().forEach(el => Tex.typeset(el));
  }

  function initReveal(ctx) {
    const revealDefaults = Object.assign({
      margin: 0,
      minScale: 0.1,
      maxScale: 2.0,
      controls: true,
      controlsTutorial: false,
      progress: true,
      hash: true,
      center: false,
      transitionSpeed: 'default',
      pdfSeparateFragments: false,
      // Reveal otherwise turns a screen 435 px wide or less, a phone held upright, into a scrolling page.
      scrollActivationWidth: null,
    }, DEFAULTS.reveal);
    const thumbOverrides = ctx.isThumb
      ? { controls: false, progress: false, keyboard: false, hash: false, fragments: false, transition: 'none' }
      : {};
    Reveal.initialize(Object.assign({}, revealDefaults, thumbOverrides));
  }

  function initChrome() {
    const labels = DEFAULTS.chromeLabels;
    document.body.insertAdjacentHTML('beforeend',
      '<div id="deck-chrome" class="chrome">' +
        '<span id="edit-status" class="chrome-status"></span>' +
        '<button id="edit-toggle">' + labels.edit + '</button>' +
        '<button id="export-btn">' + labels.exportPDF + '</button>' +
        '<button id="fullscreen-btn">' + labels.fullscreen + '</button>' +
      '</div>');
    document.getElementById('export-btn').addEventListener('click', exportPDF);
  }

  /* Overflow check. Each slide shown is measured once it settles: in-flow content past the
     slide's edge is clipped; content in the padding is visible and fine. A line of text or a
     picture that overlaps the logo or slide number covers it. Text wider than the element
     holding it runs out of its box. The toolbar counts the slides seen to do any of these,
     with how on hover, as FigureImport counts scaled-down figures. */
  function initOverflowCheck() {
    const over = {};
    function check() {
      const slide = Reveal.getCurrentSlide().querySelector('.slide');
      if (!slide) return;
      // A hidden fragment is measured where it will show, without its entrance offset.
      const hidden = [...slide.querySelectorAll('.fragment:not(.visible)')];
      hidden.forEach(el => { el.style.transition = 'none'; el.style.transform = 'none'; });
      measure(slide);
      hidden.forEach(el => el.style.transform = '');
      slide.offsetHeight;
      hidden.forEach(el => el.style.transition = '');
    }
    function measure(slide) {
      const scale = Reveal.getScale(), box = slide.getBoundingClientRect();
      const flow = [...slide.children].filter(child => !/absolute|fixed/.test(getComputedStyle(child).position));
      let above = 0, below = 0;
      for (const child of flow) {
        const r = child.getBoundingClientRect();
        above = Math.max(above, (box.top - r.top) / scale);
        below = Math.max(below, (r.bottom - box.bottom) / scale);
      }
      const n = Reveal.getSlides().indexOf(Reveal.getCurrentSlide()) + 1, past = [];
      if (above > 0.5) past.push(Math.round(above) + ' pt clipped at the top');
      if (below > 0.5) past.push(Math.round(below) + ' pt clipped at the bottom');
      // The ink: each line box of text, and each picture's box.
      const ink = [];
      for (const child of flow) {
        const walk = document.createTreeWalker(child, NodeFilter.SHOW_TEXT);
        for (let t = walk.nextNode(); t; t = walk.nextNode()) {
          if (!t.textContent.trim()) continue;
          const range = document.createRange();
          range.selectNodeContents(t);
          ink.push(...range.getClientRects());
        }
        for (const el of child.querySelectorAll('img, svg, video, canvas, iframe')) ink.push(el.getBoundingClientRect());
      }
      for (const [selector, name] of [['.logo-corner', 'the logo'], ['.slide-num', 'the slide number']]) {
        const mark = slide.querySelector(':scope > ' + selector);
        if (!mark) continue;
        const m = mark.getBoundingClientRect(), inset = 0.5 * scale;
        if (ink.some(r => r.left < m.right - inset && r.right > m.left + inset
          && r.top < m.bottom - inset && r.bottom > m.top + inset)) past.push('content covers ' + name);
      }
      const narrow = [...slide.querySelectorAll('*')].filter(el => el instanceof HTMLElement
        && el.scrollWidth > el.clientWidth + 1
        && [...el.childNodes].some(node => node.nodeType === 3 && node.textContent.trim())).length;
      if (narrow) past.push(narrow + (narrow === 1 ? ' box too narrow for its text' : ' boxes too narrow for their text'));
      if (past.length) over[n] = 'Slide ' + n + ': ' + past.join(', ') + '.';
      else delete over[n];
      showOverflow(over);
    }
    let timer;
    function later() { clearTimeout(timer); timer = setTimeout(check, 1000); }
    Reveal.addEventListener('ready', later);
    Reveal.addEventListener('slidechanged', later);
  }

  function showOverflow(over) {
    const chrome = document.getElementById('deck-chrome');
    const notes = Object.values(over);
    let el = document.getElementById('slide-overflow-status');
    if (!notes.length) { if (el) el.remove(); return; }
    if (!el) {
      el = document.createElement('span');
      el.id = 'slide-overflow-status';
      el.className = 'chrome-status';
      chrome.insertBefore(el, chrome.firstChild);
    }
    el.textContent = notes.length + (notes.length === 1 ? ' slide overflows' : ' slides overflow');
    el.title = notes.join('\n');
  }

  function initPresentationMode() {
    injectLaserPointer();

    // Fullscreen can promote Reveal's scaled slide layer before SVG text is
    // repainted at the final size. Re-layout, force cheap text measurements,
    // and repaint static SVG text so stale glyph rasters don't survive until
    // the cursor moves.
    let fullscreenRefreshId = 0;
    const refreshFullscreenLayout = () => {
      const refreshId = ++fullscreenRefreshId;
      const isCurrent = () => refreshId === fullscreenRefreshId;
      const refresh = () => {
        if (!isCurrent()) return;
        if (window.Reveal && Reveal.sync) Reveal.sync();
        if (window.Reveal && Reveal.layout) Reveal.layout();
        refreshSvgText(isFullscreen());
      };
      const queue = () => {
        requestAnimationFrame(() => {
          refresh();
          requestAnimationFrame(refresh);
        });
      };

      refresh();
      queue();
      FULLSCREEN_REFRESH_DELAYS_MS.forEach(delay => setTimeout(queue, delay));
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(queue);
    };

    // Reveal starts a clip once any fragment around it shows, and re-enabling
    // fragments hides them without pausing a clip already playing. Hold a clip
    // until every fragment around it shows; Reveal then plays it from 0.
    const holdHidden = video => {
      if (video.closest('.fragment:not(.visible)')) video.pause();
    };
    // A clip with a `start` shows that frame, plays from there rather than Reveal's 0,
    // and loops back to it. Media events don't bubble, so these listen in the capture phase.
    const startAt = video => {
      const start = Number(video.dataset.start);
      if (start && video.currentTime < start) video.currentTime = start;
    };
    document.addEventListener('loadedmetadata', e => startAt(e.target), true);
    document.addEventListener('play', e => { holdHidden(e.target); startAt(e.target); }, true);
    document.addEventListener('ended', e => {
      if (!e.target.dataset || !e.target.dataset.start) return;
      e.target.currentTime = Number(e.target.dataset.start);
      if (!e.target.hasAttribute('data-press') || isTurn(e.target)) play(e.target);
    }, true);
    // A clip the browser refuses to start with sound, outside a tap, plays muted instead.
    const play = video => video.play().catch(error => {
      if (error.name !== 'NotAllowedError' || video.muted) return;
      video.muted = true;
      video.play();
    });
    // A `play: "press"` clip, or one in an `enter: "none"` group, plays only on its turn, and
    // never when not presenting. Reveal starts the second kind, from 0; the first starts here.
    const isTurn = video => PressOrder.stepping() && PressOrder.isTurn(video);
    const pausePassedClips = () => {
      document.querySelectorAll('.reveal video[data-press], .reveal .deck-block-group-enter-none video').forEach(video => {
        if (!isTurn(video)) video.pause();
        else if (video.paused && video.hasAttribute('data-press')) play(video);
      });
    };
    Reveal.addEventListener('fragmentshown', pausePassedClips);
    Reveal.addEventListener('fragmenthidden', pausePassedClips);
    // Safari on iPhone and iPad starts a clip with sound only from a tap, and a swipe is not
    // one. A clip started during the page's first tap may be started by code from then on,
    // so that tap unmutes every one, starts it, keeps those that should play, pauses the rest.
    let soundUnlocked = false;
    const unlockSound = () => {
      if (soundUnlocked) return;
      soundUnlocked = true;
      document.querySelectorAll('.reveal video:not([muted])').forEach(video => {
        video.muted = false;
        if (!video.paused) return;
        video.play().catch(() => {});
        if (!video.closest('section.present') || !video.hasAttribute('data-autoplay')) video.pause();
      });
      pausePassedClips();
    };
    ['touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, unlockSound, true));

    // Presenting turns fragments on and restarts the current slide's; figure imports redraw on the event.
    const syncFragments = () => {
      const presenting = isPresenting();
      Reveal.configure({ fragments: presenting });
      if (presenting) {
        const i = Reveal.getIndices();
        Reveal.slide(i.h, i.v, -1);
        document.querySelectorAll('.reveal video').forEach(holdHidden);
      }
      document.dispatchEvent(new Event('presentingchange'));
      refreshFullscreenLayout();
    };
    // The same element Reveal's F key takes fullscreen; the button is for touch devices without a keyboard.
    // Where a page can't go fullscreen (Safari on iPhone), it presents in the tab instead.
    const page = document.documentElement, button = document.getElementById('fullscreen-btn');
    const enter = page.requestFullscreen || page.webkitRequestFullscreen;
    button.addEventListener('click', () => {
      if (enter) return enter.call(page);
      const inTab = page.classList.toggle('presenting-in-tab');
      button.textContent = inTab ? DEFAULTS.chromeLabels.exitPresenting : DEFAULTS.chromeLabels.fullscreen;
      syncFragments();
    });
    Reveal.addEventListener('ready', syncFragments);
    document.addEventListener('fullscreenchange', syncFragments);
    document.addEventListener('webkitfullscreenchange', syncFragments);
    window.addEventListener('resize', refreshFullscreenLayout);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', refreshFullscreenLayout);
  }

  function injectLaserPointer() {
    document.body.insertAdjacentHTML('beforeend', '<div id="laser-pointer" aria-hidden="true"></div>');
    const pointer = document.getElementById('laser-pointer');
    const syncParent = () => {
      const parent = document.fullscreenElement || document.webkitFullscreenElement || document.body;
      if (pointer.parentNode !== parent) parent.appendChild(pointer);
    };
    document.addEventListener('pointermove', (event) => {
      pointer.style.left = event.clientX + 'px';
      pointer.style.top = event.clientY + 'px';
    });
    document.addEventListener('fullscreenchange', syncParent);
    document.addEventListener('webkitfullscreenchange', syncParent);
  }

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function isPresenting() {
    return isFullscreen() || document.documentElement.classList.contains('presenting-in-tab');
  }

  function svgTextElements() {
    return Array.prototype.filter.call(document.querySelectorAll('svg'), svg => svg.querySelector('text'));
  }

  function refreshSvgText(repaint) {
    svgTextElements().forEach(svg => {
      svg.getBoundingClientRect();
      svg.querySelectorAll('text').forEach(text => text.getBoundingClientRect());
      if (!repaint) return;
      const clone = svg.cloneNode(true);
      svg.replaceWith(clone);
      clone.getBoundingClientRect();
    });
  }

  function initPrintMode() {
    Reveal.addEventListener('ready', () => {
      document.fonts.ready.then(() => setTimeout(() => window.print(), PRINT_DELAY_MS));
    });
  }

  function applyLocalEdits(ctx) {
    try {
      const raw = localStorage.getItem(ctx.draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (!draft || !Array.isArray(draft.slides)) return;
      // A draft made from other file SLIDES would land on the wrong slides; drop it.
      if (draft.version !== 3 || draft.fileSlides !== ctx.fileSlides) {
        localStorage.removeItem(ctx.draftKey);
        return;
      }
      if (JSON.stringify(draft.slides) === JSON.stringify(ctx.slides)) {
        localStorage.removeItem(ctx.draftKey);
        return;
      }
      draft.slides.forEach((slide, i) => { if (ctx.slides[i]) ctx.slides[i] = slide; });
      ctx.draftRestored = true;
    } catch (e) {
      console.warn('Local edits restore failed', e);
    }
  }

  function buildUpdatedHTML(ctx) {
    const source = ctx.originalHTML;
    const startIdx = source.indexOf(SLIDES_START_MARK);
    const endIdx = source.indexOf(SLIDES_END_MARK);
    if (startIdx === -1 || endIdx === -1) {
      throw new Error('SLIDES:START / SLIDES:END markers not found in the page source');
    }
    const afterStartLine = source.indexOf('\n', startIdx) + 1;
    const block = 'const SLIDES = ' + JSON.stringify(ctx.slides, null, 2) + ';\n';
    return source.slice(0, afterStartLine) + block + source.slice(endIdx);
  }

  function initEditor(ctx) {
    const toggle = document.getElementById('edit-toggle');
    const status = document.getElementById('edit-status');
    const labels = DEFAULTS.chromeLabels;
    let editing = false;
    let dirty = false;
    const setStatus = msg => { status.textContent = msg; };

    // Saving writes through the dev server, so without it Edit is offered but disabled.
    if (!window.DEV_SERVER) {
      toggle.disabled = true;
      toggle.title = 'Editing needs the dev server — bun run core/tools/serve.js';
      return;
    }

    /* Keeps keys from Reveal. Enter adds a <br>: the browser's own new block would end the
       paragraph it is in once the slide is drawn again. */
    function onKeydown(e) {
      e.stopPropagation();
      if (e.key !== 'Enter' || e.isComposing) return;
      e.preventDefault();
      document.execCommand('insertLineBreak');
    }

    /* Pastes the clipboard's plain text, a <br> between its lines. */
    function onPaste(e) {
      e.preventDefault();
      const text = e.clipboardData.getData('text/plain').replace(/[\r\n]+$/, '');
      text.split(/\r?\n/).forEach((line, i) => {
        if (i) document.execCommand('insertLineBreak');
        if (line) document.execCommand('insertText', false, line);
      });
    }

    function onInput(e) {
      const el = e.currentTarget;
      setByPath(ctx.slides, el.getAttribute('data-edit'), el.innerHTML);
      dirty = true;
      persistDraft();
    }

    function syncEditable(enabled) {
      const listener = enabled ? 'addEventListener' : 'removeEventListener';
      editableElements().forEach(el => {
        // Editing shows each formula's $source$; leaving edit mode draws it again.
        if (window.Tex) { if (enabled) Tex.untypeset(el); else Tex.typeset(el); }
        if (enabled) el.setAttribute('contenteditable', 'true');
        else el.removeAttribute('contenteditable');
        el[listener]('input', onInput);
        el[listener]('keydown', onKeydown);
        el[listener]('paste', onPaste);
      });
    }

    function enable() {
      editing = true;
      document.body.classList.add('editing');
      toggle.textContent = labels.done;
      syncEditable(true);
      Reveal.configure({ keyboard: false });
      setStatus('Click any text to edit. Press Done to save to the deck file.');
    }

    function disable() {
      editing = false;
      document.body.classList.remove('editing');
      toggle.textContent = labels.edit;
      syncEditable(false);
      Reveal.configure({ keyboard: true });
    }

    function persistDraft() {
      try {
        localStorage.setItem(ctx.draftKey, JSON.stringify({ version: 3, savedAt: new Date().toISOString(), fileSlides: ctx.fileSlides, slides: ctx.slides }));
      } catch (e) {}
    }

    function clearDraft() { try { localStorage.removeItem(ctx.draftKey); } catch (e) {} }

    async function save() {
      setStatus('Saving...');
      try {
        const response = await fetch(location.pathname, { method: 'PUT', body: buildUpdatedHTML(ctx) });
        if (!response.ok) throw new Error('the dev server answered ' + response.status);
        dirty = false;
        ctx.fileSlides = JSON.stringify(ctx.slides);
        clearDraft();
        setStatus('Saved at ' + new Date().toLocaleTimeString() + '. Commit & push to publish.');
        return true;
      } catch (e) {
        console.error(e);
        setStatus('Save failed: ' + e.message);
        return false;
      }
    }

    toggle.addEventListener('click', async () => {
      if (!editing) { enable(); return; }
      if (dirty) {
        toggle.disabled = true;
        const ok = await save();
        toggle.disabled = false;
        if (!ok) return;
      } else {
        setStatus('');
      }
      disable();
    });

    if (ctx.draftRestored) {
      dirty = true;
      setStatus('Showing edits saved in this browser. Press Edit, then Done to save.');
    }
  }

  function editableElements() {
    return document.querySelectorAll('[data-edit]');
  }

  function setByPath(obj, path, value) {
    const keys = path.split('/');
    const last = keys.pop();
    const target = keys.reduce((o, k) => o[k], obj);
    target[last] = value;
  }

})();
