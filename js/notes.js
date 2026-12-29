/* ==========================================================================
   GenGaia: js/notes.js
   Three lists that work the same way, each with a search, an order, five languages, and a page for each entry:
     NOTES      Field Notes
     SESSIONS   "Our sessions" at the foot of the Circle page
     PROJECTS   the Gaia Repository at the foot of the Incubator page
   Their look is in css/notes.css. Their words are in js/notes-words.js.

   TO ADD A NOTE, A SESSION OR A PROJECT, copy the example below into its list (between the square brackets) and change it.
     number    1, 2, 3 ...  It is shown as No 001, and its address is gengaia.org/#note-1, #session-1 or #project-1
     date      year-month-day
     image     a picture in the folder field-notes/ (wide, 5:3 looks best). Leave the line out for a drawing of the circles.
     Everything in { en: ... } can have the other languages too: zh (Chinese), es (Spanish), fr (French), ar (Arabic).
     A language that is missing shows the English.
     by        the writer. Several writers: a comma between them. "Cite this" is made from this, the title, the date and the number.
     apa       only if you want it: the title for the APA style, with small letters ('The title of a note')
     booklet   a small book in place of the text, for a set of poems for example. See field-notes/note-2.js.
     A long note may have a file of its own, like field-notes/note-2.js, circle/session-1.js or incubator/project-1.js. Name that file in index.html, above js/notes.js.
     listImage a picture that stands only in the list, not at the top of the page (wide, 5:3)
     under     true: in a text with large headings, the text stands under each heading and not beside it
     credit    who made that picture, at the foot of the page: { en: 'Photo: [the name](https://...)' }
     text      leave an empty line between two paragraphs. A line that starts with ## is a small heading, with # a large one.
               **bold**   *slanted*   [the words of a link](https://...)
               A line that starts with "- " is a point in a list, with "1. " a point with a number.
               | one | two |  is a row of a table. The first row is its heading.
               ![what the picture shows](folder/picture.jpg 1200x800) The caption.     1200x800: its width and height.
               Pictures on lines right under each other stand side by side.
               Will, 7 :: Who are you?     is spoken: the name, two colons, the words. See circle/session-1.js.
               ---     alone on a line is a line across.
               ===     alone on a line, in a text with large headings: what comes after it stands at the very left, for the last words.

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
window.NOTES = (window.NOTES || []).concat([
]);
window.SESSIONS = (window.SESSIONS || []).concat([
]);
window.PROJECTS = (window.PROJECTS || []).concat([
]);
/* ============================ END OF THE LISTS ============================ */

(function () {
  'use strict';
  const WORDS = window.NOTES_WORDS, KEY = 'gengaia-notes-language';
  if (!WORDS) return;
  const langs = Object.keys(WORDS.notes), lists = [];
  let lang = 'en';                                     // one language for the three lists
  try { const kept = localStorage.getItem(KEY); if (langs.indexOf(kept) > -1) lang = kept; } catch (e) { /* nothing is kept here: English */ }
  /* The search, the order and the languages are written once in index.html, on Field Notes. The other two lists get a copy. */
  const tools = document.querySelector('#field-notes .notes__tools').cloneNode(true);

  /* One list. home: the id of its page. kind: its name in js/notes-words.js. one: how the address of an entry begins. */
  function catalogue(home, kind, one, entries) {
    const view = document.getElementById(home);
    if (!view) return;
    const $ = function (s) { return view.querySelector(s); };
    const own = kind === 'notes';                        // Field Notes is a page of its own. The others are a part of a page in English
    const notes = entries.slice(), words = {};
    langs.forEach(function (l) { words[l] = Object.assign({}, WORDS.notes[l], WORDS[kind][l]); });
    if (!own) {
      const copy = tools.cloneNode(true);
      copy.querySelector('input').id = kind + '-search';
      copy.querySelector('.notes__sort').setAttribute('aria-labelledby', kind + '-sort');
      copy.querySelector('.notes__sort > span').id = kind + '-sort';
      $('.notes__status').before(copy);
    }
    const pages = view.querySelectorAll('.notes'), list = $('.notes__list'), status = $('.notes__status'), field = $('.notes__search input');
    const intro = $('.notes__intro'), index = $('.notes__index'), reader = $('.notes__reader'), langBox = $('.notes__langs');
    const plainTitle = view.getAttribute('data-title');
    words.en.intro = Array.prototype.map.call(intro.querySelectorAll('p'), function (p) { return p.textContent; });
    let order = 'newest';

    function make(tag, name, text) {
      const el = document.createElement(tag);
      if (name) el.className = name;
      if (text) el.textContent = text;
      return el;
    }
    /* **bold**, *slanted* and [links](address) inside a line. The text is never read as HTML. */
    function unbroken(el, s) {                             // a name such as C-CHANGE or Co-Lab stays on one line
      s.split(/(\b[A-Z][a-z]?-[A-Z]\w+|[\u4e00-\u9fff]+)/).forEach(function (t, i) {
        if (!t) return;
        const part = i % 2 ? make('span', 'whole', t) : document.createTextNode(t);
        if (i % 2 && /[\u4e00-\u9fff]/.test(t)) { part.lang = 'zh'; part.className = ''; }      // Chinese words in a text: read aloud as Chinese
        el.appendChild(part);
      });
      return el;
    }
    function inline(el, s) {
      const mark = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
      let at = 0, m;
      while ((m = mark.exec(s))) {
        unbroken(el, s.slice(at, m.index));
        const a = make(m[1] ? 'strong' : m[2] ? 'em' : 'a', '', m[1] || m[2] || m[3]);
        if (m[4]) { if (/^(https?:|mailto:|#)/.test(m[4])) a.href = m[4]; }
        el.appendChild(a); at = mark.lastIndex;
      }
      return unbroken(el, s.slice(at));
    }
    /* The text of a note: headings, paragraphs, lists, tables and pictures. Each large heading (#) begins a part of the page. */
    function write(box, source) {
      const large = /^# /m.test(source), voices = [];
      let into = box;
      if (large) {
        box.classList.add('has-parts');
        if (!/^\s*# /.test(source)) { into = make('div', 'part__body part__body--first'); box.appendChild(into); }   // what stands before the first large heading
      }
      source.split(/\n\s*\n/).forEach(function (part) {
        const lines = part.trim().split(/\s*\n\s*/), first = lines[0];
        if (!first) return;
        const all = function (r) { return lines.every(function (l) { return r.test(l); }); };
        if (/^# /.test(first)) {
          const s = make('section', 'part'); into = make('div', 'part__body');
          s.append(unbroken(make('h2', 'title part__title'), lines.join(' ').slice(2)), into); box.appendChild(s);
        } else if (/^## /.test(first)) into.appendChild(unbroken(make(large ? 'h3' : 'h2', 'label'), lines.join(' ').slice(3)));
        else if (all(/^- /) || all(/^\d+\. /)) {
          const l = make(first.charAt(0) === '-' ? 'ul' : 'ol', 'points');
          lines.forEach(function (t) { l.appendChild(inline(make('li'), t.replace(/^(-|\d+\.) /, ''))); });
          into.appendChild(l);
        } else if (all(/^\|.*\|$/)) {
          const t = make('table', 'facts'), body = make('tbody');
          lines.forEach(function (line, i) {
            const row = make('tr');
            line.slice(1, -1).split('|').forEach(function (c) { const cell = make(i ? 'td' : 'th'); if (!i) cell.scope = 'col'; row.appendChild(inline(cell, c.trim())); });
            if (i) body.appendChild(row); else { const h = make('thead'); h.appendChild(row); t.appendChild(h); }
          });
          t.classList.add('facts--' + t.rows[0].cells.length);
          t.appendChild(body); into.appendChild(t);
        } else if (all(/^!\[/)) {
          const row = make('div', 'photos');
          lines.forEach(function (line) {
            const m = /^!\[([^\]]*)\]\((\S+)(?: (\d+)x(\d+))?\)\s*(.*)$/.exec(line); if (!m) return;
            const f = make('figure'), img = make('img');
            img.loading = 'lazy'; img.alt = m[1];
            if (m[3]) { img.width = m[3]; img.height = m[4]; f.style.setProperty('--shape', (m[3] / m[4]).toFixed(3)); if (+m[4] > +m[3]) f.className = 'is-tall'; }
            img.src = m[2]; f.appendChild(img);
            if (m[5]) f.appendChild(inline(make('figcaption'), m[5]));
            row.appendChild(f);
          });
          if (lines.length > 1) row.classList.add('photos--row');
          into.appendChild(row);
        } else if (first === '===' && large) { into = make('div', 'part__body part__body--last'); box.appendChild(into); }
        else if (first === '---') into.appendChild(make('hr', 'pause'));
        else if (/^[^:]{1,40} :: /.test(first)) {             // somebody speaks. The first speaker is orange, the second green
          const said = lines.join(' '), at = said.indexOf(' :: '), who = said.slice(0, at), p = make('p', 'says');
          if (voices.indexOf(who) < 0) voices.push(who);
          p.classList.add('says--' + (voices.indexOf(who) % 3 + 1));
          p.append(make('strong', 'says__who', who), ' '); into.classList.add('has-voices'); into.appendChild(inline(p, said.slice(at + 4)));
        } else into.appendChild(inline(make('p'), lines.join(' ')));
      });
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
      return plain([note.title, note.summary, note.places, note.themes, { en: (note.booklet || []).map(function (p) { return p.title; }).join(' ') }].map(function (p) {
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
      const file = inList && note.listImage || note.image;
      if (file) {
        const img = make('img'); img.src = file; img.loading = 'lazy';
        img.alt = inList || !note.alt ? '' : note.alt[lang] || note.alt.en || '';
        box.appendChild(img);
      } else if (inList) box.appendChild(document.getElementById('notes-rings').content.cloneNode(true));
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
        const li = make('li', 'note'), body = make('div', 'note__body'), h = make(own ? 'h2' : 'h3', 'title note__title'), a = make('a');
        a.href = '#' + one + '-' + n.number;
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

    /* One <article id="note-1"> for each entry: js/site.js finds the address #note-1 in it. */
    const articles = notes.map(function (n) {
      const el = make('article', 'note-page'); el.id = one + '-' + n.number; el.hidden = true;
      const top = make('div', 'note-page__top'); el.appendChild(top); el.top = top;
      /* These stay while the language changes: an open page of the book, or a comment that is being written, is kept. */
      const P = window.GENGAIA_PARTS, series = WORDS.series[kind];
      el.parts = !P ? [] : (n.booklet ? [P.booklet(n)] : []).concat(P.cite(n, el.id, series), P.comments(n, el.id, series));
      const foot = make('div', 'note-page__foot');         // "Cite this" and the comments, side by side
      el.parts.forEach(function (p, i) { (n.booklet && !i ? el : foot).appendChild(p.el); });
      if (foot.children.length) el.appendChild(foot);
      if (n.credit) { el.credit = make('p', 'note-page__credit'); el.appendChild(el.credit); }
      reader.appendChild(el);
      return el;
    });
    function drawArticles() {
      notes.forEach(function (n, i) {
        const el = articles[i].top, h = make('h1', 'display note-page__title');
        el.textContent = '';
        el.appendChild(meta(n)); h.tabIndex = -1; el.appendChild(say(h, n.title));
        if (n.summary) el.appendChild(say(make('p', 'statement note-page__summary'), n.summary));
        if (n.by) el.appendChild(make('p', 'note-page__by', words[lang].by.replace('{name}', n.by)));
        if (n.image) el.appendChild(picture(n, false));
        const text = make('div', 'note-page__text'), source = n.text && (n.text[lang] || n.text.en) || '';
        if (n.text && !n.text[lang] && lang !== 'en') { text.lang = 'en'; text.dir = 'ltr'; }
        write(text, source);
        text.classList.toggle('is-under', !!n.under);
        if (source) el.appendChild(text);
        articles[i].parts.forEach(function (p) { p.words(words[lang], lang); });
        if (n.credit) { articles[i].credit.textContent = ''; inline(articles[i].credit, n.credit[lang] || n.credit.en); }
      });
    }

    /* Which part of the page is showing: the list, or one note. This runs before js/site.js moves to the place. */
    function place() {
      const open = articles.findIndex(function (el) { return '#' + el.id === location.hash; });
      articles.forEach(function (el, i) { el.hidden = i !== open; if (i === open) el.parts.forEach(function (p) { if (p.open) p.open(); }); });
      index.hidden = open > -1; reader.hidden = open < 0;
      (open > -1 ? $('.notes__bar') : $('.notes__tools')).appendChild(langBox);   // the languages stand on both
      const title = open > -1 ? (notes[open].title[lang] || notes[open].title.en) + ' — GenGaia' : own ? words[lang].title + ' — GenGaia' : plainTitle;
      view.setAttribute('data-title', title);
      if (document.documentElement.getAttribute('data-view') === home) document.title = title;
    }

    function drawAll() {
      const w = words[lang];
      pages.forEach(function (p) { p.lang = lang; p.dir = lang === 'ar' ? 'rtl' : 'ltr'; });
      $('.notes__title').textContent = w.title;
      intro.textContent = '';
      w.intro.forEach(function (t) { intro.appendChild(make('p', '', t)); });
      Array.prototype.forEach.call(view.querySelectorAll('.notes [data-word]:not(input)'), function (el) { el.textContent = w[el.getAttribute('data-word')]; });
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
      lang = b.getAttribute('data-lang');
      lists.forEach(function (draw) { draw(); });
      try { localStorage.setItem(KEY, lang); } catch (err) { /* not kept: the page starts in English next time */ }
    });
    $('.notes__sort').addEventListener('click', function (e) {
      const b = e.target.closest('button'); if (!b) return;
      order = b.getAttribute('data-order'); press(this, 'data-order', order); drawList();
    });
    field.addEventListener('input', drawList);
    $('.notes__search').addEventListener('submit', function (e) { e.preventDefault(); });
    window.addEventListener('hashchange', place);

    drawAll();
    lists.push(drawAll);
    $('.notes__tools').hidden = false;
  }

  catalogue('field-notes', 'notes', 'note', window.NOTES);
  catalogue('circle', 'sessions', 'session', window.SESSIONS);
  catalogue('incubator', 'projects', 'project', window.PROJECTS);
})();
