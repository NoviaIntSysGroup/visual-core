/* Ask every era, a project app: the history-of-AI deck's cover. A chat asks each era the same
   kind of question — can a machine speak, reason, learn, see, write, act, move — through the
   deck's three sections. A hero background on a wash. */
(function () {
  var SECTIONS = ['Before AI Had a Name', 'Why It Took 70 Years', 'Today’s Hype Tags'];
  var FADE = 0.4;
  var SHOWN = 3;

  var PACE = [{ type: 16, think: 1.1, answer: 34, hold: 2.4 },
              { type: 26, think: 0.5, answer: 60, hold: 1.4 },
              { type: 20, think: 0.8, answer: 40, hold: 2.2 }];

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
  var STILL_AT = AGENTIC.start + AGENTIC.dur - 0.5;

  function render(slide) {
    return '<div class="hero-backdrop ask-every-era">'
      + window.Wash.render(slide)
      + '<div class="ask-every-era-stage">'
      +   '<p class="ask-every-era-section"><span class="ask-every-era-pips"><i></i><i></i><i></i></span>'
      +     '<span data-shows="section"></span></p>'
      +   '<div class="ask-every-era-chat" data-shows="chat"></div>'
      + '</div></div>';
  }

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

  /* Rewriting the markup restarts the thinking dots' CSS animation. */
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
    chat.style.opacity = Math.min(1, t / FADE, (TOTAL - t) / FADE);
  }

  function start(el, still) {
    var t = still ? STILL_AT : 0;
    return function frame(seconds) {
      t = (t + seconds) % TOTAL;
      draw(el, t);
    };
  }

  window.AskEveryEra = { render: render, start: start };
})();
