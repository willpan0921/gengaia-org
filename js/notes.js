/* ==========================================================================
   GenGaia: js/notes.js
   Field Notes: the list of notes, the search, the order, the five languages, and the page of one note.
   Its look is in css/notes.css. Its words are in js/notes-words.js.

   TO ADD A NOTE, copy the example below into NOTES (between the square brackets) and change it.
     number    1, 2, 3 ...  It is shown as No 001, and the address of the note is gengaia.org/#note-1
     date      year-month-day
     image     a picture in the folder field-notes/ (wide, 5:3 looks best). Leave the line out for a drawing of the circles.
     Everything in { en: ... } can have the other languages too: zh (Chinese), es (Spanish), fr (French), ar (Arabic).
     A language that is missing shows the English.
     text      leave an empty line between two paragraphs. A line that starts with ## is a small heading.

       {
         number: 1,
         date: '2027-01-10',
         image: 'field-notes/one.jpg',
         alt:     { en: 'What the picture shows' },
         places:  { en: 'City · Country' },
         themes:  { en: 'technology, peace' },
         title:   { en: 'The title', es: 'El título' },
         summary: { en: 'One or two sentences.' },
         by: 'The name of the writer',
         text: { en: `First paragraph.

   Second paragraph.` }
       },
   ========================================================================== */
window.NOTES = window.NOTES || [
];
/* ============================ END OF THE NOTES ============================ */

(function () {
  'use strict';
  const view = document.getElementById('field-notes'), words = window.NOTES_WORDS;
  if (!view || !words) return;
  const $ = function (s) { return view.querySelector(s); };
  const notes = window.NOTES.slice(), langs = Object.keys(words), KEY = 'gengaia-notes-language';
  const page = $('.notes'), list = $('.notes__list'), status = $('.notes__status'), field = $('#notes-search');
  const intro = $('.notes__intro'), index = $('.notes__index'), reader = $('.notes__reader'), langBox = $('.notes__langs');
  words.en.intro = Array.prototype.map.call(intro.querySelectorAll('p'), function (p) { return p.textContent; });
  let lang = 'en', order = 'newest';
  try { const kept = localStorage.getItem(KEY); if (langs.indexOf(kept) > -1) lang = kept; } catch (e) { /* nothing is kept here: English */ }

  function make(tag, name, text) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text) el.textContent = text;
    return el;
  }
  /* The words of a note in the chosen language, or in English when that language is missing. */
  function say(el, part) {
    if (!part) return el;
    const has = !!part[lang];
    el.textContent = has ? part[lang] : part.en || '';
    if (!has && lang !== 'en') { el.lang = 'en'; el.dir = 'ltr'; }
    return el;
  }
  function day(note) { const d = note.date.split('-'); return new Date(+d[0], d[1] - 1, +d[2]); }
  function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }   // é is found by e
  function everything(note) {                          // what the search looks through: every language
    return plain([note.title, note.summary, note.places, note.themes].map(function (p) {
      return p ? Object.keys(p).map(function (k) { return p[k]; }).join(' ') : '';
    }).join(' ') + ' ' + (note.by || ''));
  }
  function meta(note) {
    const row = make('p', 'note__meta'), when = make('time', 'note__date');
    row.appendChild(make('span', 'note__number', '№ ' + String(note.number).padStart(3, '0')));
    when.dateTime = note.date;
    when.appendChild(make('strong', '', new Intl.DateTimeFormat(lang, { weekday: 'short' }).format(day(note))));
    when.appendChild(document.createTextNode(' ' + new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(day(note))));
    row.appendChild(when);
    if (note.places) row.appendChild(say(make('span', 'note__places'), note.places));
    return row;
  }
  function picture(note, inList) {
    const box = make('div', 'note__picture');
    if (note.image) {
      const img = make('img'); img.src = note.image; img.loading = 'lazy';
      img.alt = inList || !note.alt ? '' : note.alt[lang] || note.alt.en || '';
      box.appendChild(img);
    } else if (inList) box.appendChild($('#notes-rings').content.cloneNode(true));
    return box;
  }

  function drawList() {
    const w = words[lang], wanted = plain(field.value.trim()).split(/\s+/).filter(Boolean);
    const found = notes.filter(function (n) { const all = everything(n); return wanted.every(function (x) { return all.indexOf(x) > -1; }); });
    const name = function (n) { return n.title[lang] || n.title.en; };
    found.sort(function (a, b) {
      if (order === 'az') return name(a).localeCompare(name(b), lang);
      return (order === 'oldest' ? 1 : -1) * (a.date < b.date ? -1 : a.date > b.date ? 1 : a.number - b.number);
    });
    list.textContent = '';
    found.forEach(function (n) {
      const li = make('li', 'note'), body = make('div', 'note__body'), h = make('h2', 'title note__title'), a = make('a');
      a.href = '#note-' + n.number;
      h.appendChild(say(a, n.title));
      li.appendChild(picture(n, true));
      body.appendChild(meta(n)); body.appendChild(h);
      if (n.summary) body.appendChild(say(make('p', 'note__summary'), n.summary));
      li.appendChild(body); list.appendChild(li);
    });
    status.textContent = !notes.length ? w.empty : !found.length ? w.none : found.length === 1 ? w.one : w.many.replace('{n}', found.length);
    status.classList.toggle('is-quiet', found.length > 0);
    list.hidden = !found.length;
  }

  /* One <article id="note-1"> for each note: js/site.js finds the address #note-1 in it. */
  const articles = notes.map(function (n) {
    const el = make('article', 'note-page'); el.id = 'note-' + n.number; el.hidden = true;
    reader.appendChild(el);
    return el;
  });
  function drawArticles() {
    notes.forEach(function (n, i) {
      const el = articles[i], h = make('h1', 'display note-page__title');
      el.textContent = '';
      el.appendChild(meta(n)); h.tabIndex = -1; el.appendChild(say(h, n.title));
      if (n.summary) el.appendChild(say(make('p', 'statement note-page__summary'), n.summary));
      if (n.by) el.appendChild(make('p', 'note-page__by', words[lang].by.replace('{name}', n.by)));
      if (n.image) el.appendChild(picture(n, false));
      const text = make('div', 'note-page__text'), source = n.text && (n.text[lang] || n.text.en) || '';
      if (n.text && !n.text[lang] && lang !== 'en') { text.lang = 'en'; text.dir = 'ltr'; }
      source.split(/\n\s*\n/).forEach(function (part) {
        part = part.trim().replace(/\s*\n\s*/g, ' ');
        if (part) text.appendChild(part.indexOf('## ') === 0 ? make('h2', 'label', part.slice(3)) : make('p', '', part));
      });
      el.appendChild(text);
    });
  }

  /* Which part of the page is showing: the list, or one note. This runs before js/site.js moves to the place. */
  function place() {
    const open = articles.findIndex(function (el) { return '#' + el.id === location.hash; });
    articles.forEach(function (el, i) { el.hidden = i !== open; });
    index.hidden = open > -1; reader.hidden = open < 0;
    (open > -1 ? $('.notes__bar') : $('.notes__tools')).appendChild(langBox);   // the languages stand on both
    const title = (open > -1 ? notes[open].title[lang] || notes[open].title.en : words[lang].title) + ' — GenGaia';
    view.setAttribute('data-title', title);
    if (document.documentElement.getAttribute('data-view') === 'field-notes') document.title = title;
  }

  function setLanguage(to) {
    lang = to;
    const w = words[lang];
    page.lang = lang; page.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#field-notes-title').textContent = w.title;
    intro.textContent = '';
    w.intro.forEach(function (t) { intro.appendChild(make('p', '', t)); });
    Array.prototype.forEach.call(view.querySelectorAll('[data-word]'), function (el) { el.textContent = w[el.getAttribute('data-word')]; });
    field.placeholder = w.search; field.setAttribute('aria-label', w.searchLabel);
    langBox.setAttribute('aria-label', w.language);
    press(langBox, 'data-lang', lang);
    drawList(); drawArticles(); place();
  }
  function press(box, what, value) {
    Array.prototype.forEach.call(box.querySelectorAll('button'), function (b) { b.setAttribute('aria-pressed', String(b.getAttribute(what) === value)); });
  }

  langBox.addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b) return;
    setLanguage(b.getAttribute('data-lang'));
    try { localStorage.setItem(KEY, lang); } catch (err) { /* not kept: the page starts in English next time */ }
  });
  $('.notes__sort').addEventListener('click', function (e) {
    const b = e.target.closest('button'); if (!b) return;
    order = b.getAttribute('data-order'); press(this, 'data-order', order); drawList();
  });
  field.addEventListener('input', drawList);
  $('.notes__search').addEventListener('submit', function (e) { e.preventDefault(); });
  window.addEventListener('hashchange', place);

  setLanguage(lang);
  $('.notes__tools').hidden = false;
})();
