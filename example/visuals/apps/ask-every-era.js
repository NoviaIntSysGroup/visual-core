/* Ask every era, a project app: the history-of-AI deck's cover. A chat asks the same kind of
   question of each era — can a machine speak, reason, learn, see, write, act, move — and each
   era answers, walking through the deck's three sections. The last question, whether a machine
   can think, gets no answer; the chat clears and the story starts over.
   Exposes window.AskEveryEra.render(slide), placed as a hero `background` on a wash; a slide's
   `work` (lines) and `question` are written by hand top left.
   Runs only while its slide is present; print, ?thumb and reduced motion show one frame. */
(function () {
  var STILL = /print-pdf|thumb/.test(location.search)
    || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SECTIONS = ['Before AI Had a Name', 'Why It Took 70 Years', 'Today’s Hype Tags'];
  var FADE = 0.4;   /* seconds the chat takes to fade in at the loop's start, and out at its end */
  var SHOWN = 3;    /* questions on screen at once, the oldest fading off the top */

  /* Per section: characters a second typed in a question and its answer, and seconds spent
     thinking before the answer and holding after it. Section 2 runs faster: compute caught up. */
  var PACE = [{ type: 16, think: 1.1, answer: 34, hold: 2.4 },
              { type: 26, think: 0.5, answer: 60, hold: 1.4 },
              { type: 20, think: 0.8, answer: 40, hold: 2.2 }];

  /* One beat per card the slides show (the Two Lines Meet timeline: its names, captions and
     dates), one from each branch. */
  var BEATS = [
    { section: 0, q: 'Can a machine speak?', year: '1637', who: 'Descartes', a: 'It may say words, but never answer what you say.' },
    { section: 0, q: 'Can it reason?', year: '1651', who: 'Hobbes', a: 'Reasoning is nothing but reckoning.' },
    { section: 0, q: 'Can it follow logic?', year: '1850s', who: 'Boolean logic', a: 'Logic can be written as algebra.' },
    { section: 0, q: 'Is the brain a machine too?', year: '1860s', who: 'Speech areas', a: 'In parts: damage one, and speech fails.' },
    { section: 0, q: 'Can a machine imitate us?', year: '1950', who: 'Turing', a: 'Let’s test it.' },
    { section: 0, q: 'Can it learn?', year: '1955', who: 'Dartmouth', a: 'Ten people, one summer, and we’ll make a significant advance.' },
    { section: 1, q: 'Can it learn now?', year: '1958', who: 'Perceptron', a: 'A little.' },
    { section: 1, q: 'Can it read?', year: '1998', who: 'LeNet', a: 'Handwritten digits, yes.' },
    { section: 1, q: 'Can it see?', year: '2012', who: 'AlexNet', a: 'With enough data and compute.' },
    { section: 2, q: 'Can it write?', year: '2022', who: 'Generative AI', a: 'Yes. What shall I write?' },
    { section: 2, q: 'Can it act?', year: '2025', who: 'Agentic AI', a: 'I’ll plan the steps and take them.' },
    { section: 2, q: 'Can it move?', year: 'Next', who: 'Physical AI', a: 'I’m learning to.' },
    { section: 2, q: 'Can a machine think?', last: true }
  ];

  /* Each beat's timing, laid end to end: the question typed, then thinking, then the answer. */
  var TOTAL = 0;
  BEATS.forEach(function (b) {
    var p = PACE[b.section];
    b.typed = b.q.length / p.type;
    b.answerAt = b.typed + p.think;
    b.dur = b.last ? b.answerAt + 4 : b.answerAt + b.a.length / p.answer + p.hold;
    b.start = TOTAL;
    TOTAL += b.dur;
  });
  var AGENTIC = BEATS.filter(function (b) { return b.who === 'Agentic AI'; })[0];
  var STILL_AT = AGENTIC.start + AGENTIC.dur - 0.5;   /* agentic AI's answer, complete */

  /* A slide's `work` (lines) and `question`, written by hand top left, as on the other covers. */
  function note(slide) {
    if (!slide.work && !slide.question) return '';
    return '<div class="hero-note">'
      + (slide.work || []).map(function (line) { return '<p>' + line + '</p>'; }).join('')
      + (slide.question ? '<p class="hero-note-question">' + slide.question + '</p>' : '')
      + '</div>';
  }

  function render(slide) {
    return '<div class="hero-backdrop ask-every-era">'
      + window.Wash.render(slide)
      + note(slide)
      + '<div class="ask-every-era-stage">'
      +   '<p class="ask-every-era-section"><span class="ask-every-era-pips"><i></i><i></i><i></i></span>'
      +     '<span data-shows="section"></span></p>'
      +   '<div class="ask-every-era-chat" data-shows="chat"></div>'
      + '</div></div>';
  }

  /* One question and as much of its answer as `s` seconds into its beat have reached. */
  function exchange(b, s) {
    var p = PACE[b.section];
    var q = b.q.slice(0, Math.floor(s * p.type));
    var html = '<p class="ask-every-era-q">' + q
      + (q.length < b.q.length ? '<span class="ask-every-era-caret"></span>' : '') + '</p>';
    if (s < b.typed + 0.2) return html;
    if (b.last || s < b.answerAt) return html + '<p class="ask-every-era-a is-thinking"><i></i><i></i><i></i></p>';
    var a = b.a.slice(0, Math.floor((s - b.answerAt) * p.answer));
    return html + '<p class="ask-every-era-a"><b>' + b.year + ' · ' + b.who + '</b><br>' + a + '</p>';
  }

  /* The chat at t seconds into the loop. Its markup is rebuilt only when it changes, so the
     thinking dots keep pulsing. */
  function draw(el, t) {
    for (var i = BEATS.length - 1; i > 0 && t < BEATS[i].start; i--);
    var beat = BEATS[i];
    if (el._section !== beat.section) {
      el._section = beat.section;
      el.querySelector('[data-shows="section"]').textContent = SECTIONS[beat.section];
      el.querySelectorAll('.ask-every-era-pips i').forEach(function (pip, k) { pip.classList.toggle('is-on', k === beat.section); });
    }
    var html = '';
    for (var k = Math.max(0, i - SHOWN + 1); k < i; k++) html += exchange(BEATS[k], BEATS[k].dur);
    html += exchange(beat, t - beat.start);
    var chat = el.querySelector('[data-shows="chat"]');
    if (el._html !== html) { el._html = html; chat.innerHTML = html; }
    chat.style.opacity = STILL ? 1 : Math.min(1, t / FADE, (TOTAL - t) / FADE);
  }

  var last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    document.querySelectorAll('.ask-every-era').forEach(function (el) {
      if (STILL) {
        if (!el._drawn) draw(el, STILL_AT);
        el._drawn = true;
        return;
      }
      if (!el.closest('section.present')) return;
      el._t = ((el._t || 0) + dt) % TOTAL;
      draw(el, el._t);
    });
  }
  requestAnimationFrame(frame);

  window.AskEveryEra = { render: render };
})();
