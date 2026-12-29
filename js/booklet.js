/* ==========================================================================
   GenGaia: js/booklet.js
   What stands on the page of a note, a session or a project, besides its text:
     GENGAIA_PARTS.booklet    a small book: a cover, contents to click, pages to turn (a note with "booklet: [...]")
     GENGAIA_PARTS.cite       "Cite this": MLA, APA, Chicago and BibTeX, with a Copy button
     GENGAIA_PARTS.comments   the comments, and the form to write one
   js/notes.js calls these. The look is in css/booklet.css, the words are in js/notes-words.js.
   Each one gives back { el, words(w, lang) }: words() writes it in another language.
   ========================================================================== */
(function () {
  'use strict';
  const SITE = 'https://gengaia.org/';
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

  function make(tag, name, text) {
    const el = document.createElement(tag);
    if (name) el.className = name;
    if (text) el.textContent = text;
    return el;
  }
  function button(name, press) {
    const b = make('button', name); b.type = 'button'; b.addEventListener('click', press);
    return b;
  }
  /* *slanted* and **bold** inside a line */
  function inline(el, text) {
    text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).forEach(function (t) {
      if (!t) return;
      if (t.indexOf('**') === 0) el.appendChild(make('strong', '', t.slice(2, -2)));
      else if (t.charAt(0) === '*') el.appendChild(make('em', '', t.slice(1, -1)));
      else el.appendChild(document.createTextNode(t));
    });
    return el;
  }

  /* ---------- 1. The booklet ---------- */
  function booklet(note) {
    const title = note.title.en, el = make('section', 'booklet'), stage = make('div', 'booklet__stage'), book = make('div', 'booklet__book');
    const left = make('div', 'booklet__side booklet__side--left'), right = make('div', 'booklet__side booklet__side--right');
    const back = button('booklet__arrow booklet__arrow--back', function () { turn(view - 1); });
    const next = button('booklet__arrow booklet__arrow--next', function () { turn(view + 1); });
    const bar = make('div', 'booklet__bar'), toContents = button('booklet__contents', function () { turn(viewOf(1)); });
    const where = make('p', 'booklet__where');
    let w = {}, pages = [], starts = [], view = 0, wide = false, width = 0, height = 0, busy = null;
    [back, next].forEach(function (b, i) { b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (i ? 'M4 12H20M13 5L20 12L13 19' : 'M20 12H4M11 5L4 12L11 19') + '"/></svg>'; });
    where.setAttribute('role', 'status');
    el.dir = 'ltr'; el.lang = 'en';                    // the poems are in English, also while the rest of the page is not
    book.tabIndex = -1;
    book.append(left, right); stage.appendChild(book); bar.append(toContents, where); el.append(back, stage, next, bar);

    /* One stanza. Every line is a block of its own: a line too long for the page goes on a little further in. */
    function stanza(lines) {
      const p = make('p', 'verse');
      lines.forEach(function (line) {
        const two = line.split(' | ');
        if (two.length === 2) {
          const row = make('span', 'verse__pair');
          row.append(inline(make('span', 'verse__line'), two[0]), document.createTextNode(' '), inline(make('span', 'verse__line'), two[1]));
          p.appendChild(row);
        } else p.appendChild(inline(make('span', 'verse__line'), line));
      });
      return p;
    }
    function page(kind) {
      const box = make('div', 'booklet__page booklet__page--' + kind), body = make('div', 'booklet__body');
      box.appendChild(body); box.body = body;
      return box;
    }
    function rings(box) {
      const t = document.getElementById('notes-rings');
      if (t) box.appendChild(t.content.cloneNode(true));
    }

    /* Set the poems on pages. It is measured: a stanza that does not fit goes to the next page, and one that is
       longer than a page is cut between two lines. Runs again when the book gets another size. */
    function set(toWide) {
      const open = pages.length ? sides(view).filter(Boolean) : [];               // what is open now, before the book changes
      const poem = open.map(function (p) { return p.poem; }).filter(function (n) { return n !== undefined; }).pop(), place = open.length ? pages.indexOf(open[0]) : 0;
      const atEnd = open.length && open[open.length - 1] === pages[pages.length - 1];
      const of = function (n) { return pages.filter(function (p) { return p.poem === n; }); };
      const into = poem === undefined ? 0 : of(poem).indexOf(open.filter(function (p) { return p.poem === poem; })[0]) / of(poem).length;      // how far into the poem: 0 is its first page
      wide = toWide;
      book.classList.remove('is-turning');
      book.classList.toggle('is-wide', wide);
      if (busy) { busy.cancel(); busy = null; }
      left.textContent = right.textContent = '';
      Array.prototype.forEach.call(book.querySelectorAll('.booklet__leaf'), function (x) { x.remove(); });
      pages = []; starts = [];
      const cover = page('cover');
      if (note.cover) {                                // a photo across the lower part of the cover, the title above it
        const photo = make('img', 'booklet__photo'); photo.src = note.cover; photo.alt = '';
        cover.classList.add('has-photo'); cover.prepend(photo);
      } else rings(cover.body);
      const name = make('p', 'booklet__name');         // what comes after a colon begins a new line
      title.split(/(?<=: )/).forEach(function (t) { name.appendChild(make('span', '', t)); });
      cover.body.append(name, make('p', 'booklet__by', note.by || ''));
      cover.addEventListener('click', function () { turn(1); });
      pages.push(cover);
      const contents = page('contents'), heading = make('h2', 'booklet__heading'), list = make('ol', 'booklet__list');
      heading.setAttribute('data-part', 'contents'); list.setAttribute('role', 'list');
      contents.body.append(heading, list); pages.push(contents);

      note.booklet.forEach(function (poem, n) {
        let now;
        function add() { now = page('poem'); now.poem = n; right.textContent = ''; right.appendChild(now); pages.push(now); }
        function full() { return now.body.scrollHeight > now.body.clientHeight + 1; }
        add(); starts.push(pages.length - 1);
        now.body.appendChild(make('h2', 'booklet__heading', poem.title));
        if (poem.epigraph) { const e = stanza(poem.epigraph.split('\n')); e.classList.add('verse--epigraph'); now.body.appendChild(e); }
        poem.text.trim().split(/\n\s*\n/).forEach(function (part) {
          let lines = part.split('\n'), p = stanza(lines);
          now.body.appendChild(p);
          if (!full()) return;
          p.remove();
          const room = now.body.getBoundingClientRect().bottom - (now.body.lastElementChild ? now.body.lastElementChild.getBoundingClientRect().bottom : 0);
          /* much room is left and the stanza is long: cut it, with at least three lines on each side */
          while (lines.length) {
            let fit = 0, trial;
            if (room > now.body.clientHeight * 0.3 || !now.body.children.length) {
              for (let i = 1; i <= lines.length; i++) {
                trial = stanza(lines.slice(0, i)); now.body.appendChild(trial);
                const over = full(); trial.remove();
                if (over) break;
                fit = i;
              }
              if (fit < lines.length && now.body.children.length) fit = lines.length < 6 || fit < 3 ? 0 : Math.min(fit, lines.length - 3);
            }
            if (!fit && !now.body.children.length) fit = 1;                       // one line taller than a page: it scrolls
            if (fit) { now.body.appendChild(stanza(lines.slice(0, fit))); lines = lines.slice(fit); }
            if (lines.length) {
              add();
              const whole = stanza(lines); now.body.appendChild(whole);
              if (!full()) lines = []; else whole.remove();
            }
          }
        });
      });
      right.textContent = '';
      const end = page('end'); rings(end.body);
      end.body.append(make('p', 'booklet__by', title), make('p', '', 'GenGaia, ' + note.date.slice(0, 4)));
      pages.push(end);

      note.booklet.forEach(function (poem, n) {
        const li = make('li'), b = button('booklet__item', function () { turn(viewOf(starts[n])); });
        b.append(make('span', 'booklet__poem', poem.title), make('span', 'booklet__dots'), make('span', 'booklet__number', String(starts[n])));
        li.appendChild(b); list.appendChild(li);
      });
      pages.forEach(function (p, i) { if (i && p !== end) p.appendChild(make('span', 'booklet__folio', String(i))); });
      /* the same poem stays open when the book is set again */
      view = poem !== undefined ? viewOf(starts[poem] + Math.round(into * of(poem).length)) : atEnd ? last() : viewOf(Math.min(place, 1));
      label(); show();
    }
    function viewOf(p) { return wide ? Math.ceil(p / 2) : p; }
    function last() { return viewOf(pages.length - 1); }
    function sides(v) { return wide ? [v ? pages[2 * v - 1] : null, pages[2 * v] || null] : [null, pages[v]]; }
    function put(side, p) { side.textContent = ''; if (p) side.appendChild(p); side.classList.toggle('is-empty', !p); }

    function show() {
      const s = sides(view);
      put(left, s[0]); put(right, s[1]);
      state();
    }
    function state() {
      const s = sides(view).filter(Boolean), first = pages.indexOf(s[0]), names = [];
      book.classList.toggle('is-closed', view === 0);
      back.setAttribute('aria-disabled', String(view === 0)); next.setAttribute('aria-disabled', String(view === last()));
      s.forEach(function (p) { const n = p.poem === undefined ? (p === pages[1] ? w.contents : '') : note.booklet[p.poem].title; if (n && names.indexOf(n) < 0) names.push(n); });
      where.textContent = view === 0 ? w.cover || '' : names.join(' · ') + (names.length ? ', ' : '') +
        (w.page || '').replace('{n}', s.length > 1 ? first + '–' + (first + 1) : first).replace('{all}', pages.length - 1);
    }

    /* Turn to another view. A leaf with the old page on its front and the new one on its back goes over. */
    function turn(to) {
      to = Math.max(0, Math.min(last(), to));
      if (to === view || !pages.length) return;
      if (busy) busy.finish();
      const on = to > view, was = sides(view), will = sides(to), hadFocus = el.contains(document.activeElement) && book.contains(document.activeElement);
      view = to;
      if (calm.matches || !book.animate) { show(); if (hadFocus) book.focus({ preventScroll: true }); return; }
      const leaf = make('div', 'booklet__leaf'), front = make('div', 'booklet__face'), rear = make('div', 'booklet__face booklet__face--back');
      leaf.append(front, rear);
      put(front, on ? was[1] : will[1]);
      put(rear, wide ? (on ? will[0] : was[0]) : null);
      if (on) { put(right, will[1]); if (wide && !was[0]) put(left, null); }
      else if (wide) put(left, will[0]);
      if (!on && !wide) put(right, was[1]);
      book.appendChild(leaf);
      book.classList.add('is-turning');
      state();
      const run = busy = leaf.animate([{ transform: 'rotateY(' + (on ? 0 : -180) + 'deg)' }, { transform: 'rotateY(' + (on ? -180 : 0) + 'deg)' }], { duration: 620, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'both' });
      run.onfinish = function () { if (busy === run) busy = null; show(); leaf.remove(); };
      if (hadFocus) book.focus({ preventScroll: true });
    }

    el.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (e.key === 'ArrowRight') turn(view + 1); else if (e.key === 'ArrowLeft') turn(view - 1); else return;
      e.preventDefault();
    });
    let from = null;                                   // a finger drawn across the page turns it
    stage.addEventListener('touchstart', function (e) { from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (!from) return;
      const x = e.changedTouches[0].clientX - from[0], y = e.changedTouches[0].clientY - from[1];
      from = null;
      if (Math.abs(x) > 44 && Math.abs(x) > 1.6 * Math.abs(y)) turn(view + (x < 0 ? 1 : -1));
    }, { passive: true });

    function fit() {
      const now = Math.round(stage.clientWidth), tall = Math.round(stage.clientHeight);
      if (!now || (now === width && tall === height)) return;
      width = now; height = tall;
      set(now >= 800);
    }
    if (window.ResizeObserver) new ResizeObserver(fit).observe(stage); else window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.load) {        // the pages are measured again if one of their typefaces comes late
      const faces = ['400 16px Figtree', 'italic 400 16px Figtree', '600 16px Figtree', '700 16px Gabarito'];
      if (!faces.every(function (f) { return document.fonts.check(f); })) {
        Promise.all(faces.map(function (f) { return document.fonts.load(f); })).then(function () { width = 0; fit(); }, function () {});
      }
    }

    function label() {
      el.setAttribute('aria-label', title);
      back.setAttribute('aria-label', w.previous || ''); next.setAttribute('aria-label', w.next || '');
      toContents.textContent = w.contents || '';
      pages.forEach(function (p) { const h = p.querySelector('[data-part="contents"]'); if (h) h.textContent = w.contents || ''; });
    }
    return { el: el, words: function (words) { w = words; label(); if (pages.length) state(); } };
  }

  /* ---------- 2. Cite this ---------- */
  /* people: "William Pan", or several names with a comma between them. The last word of a name is the family name. */
  function names(by) {
    return (by || '').split(/\s*,\s*|\s+(?:and|&)\s+/).filter(Boolean).map(function (n) {
      const parts = n.trim().split(/\s+/), family = parts.pop();
      return { family: family, given: parts.join(' ') };
    });
  }
  function and(list, word, comma) { return list.length < 2 ? list.join('') : list.slice(0, -1).join(', ') + (list.length > 2 || comma ? ',' : '') + ' ' + word + ' ' + list[list.length - 1]; }
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function citations(note, address, series) {
    const who = names(note.by), d = note.date.split('-').map(Number), month = MONTHS[d[1] - 1], title = note.title.en, url = SITE + '#' + address;
    const back = function (n) { return n.given ? n.family + ', ' + n.given : n.family; };
    const straight = function (n) { return (n.given + ' ' + n.family).trim(); };
    const short = function (n) { return n.given ? n.family + ', ' + n.given.split(/[\s-]+/).map(function (g) { return g.charAt(0) + '.'; }).join(' ') : n.family; };
    const listed = who.map(function (n, i) { return i ? straight(n) : back(n); });
    const quote = '“' + title + (/[.?!]$/.test(title) ? '' : '.') + '”', stop = function (s) { return s ? s + (/\.$/.test(s) ? ' ' : '. ') : ''; };
    const shortMonth = month.length < 5 ? month : (d[1] === 9 ? 'Sept' : month.slice(0, 3)) + '.';
    return {
      MLA: stop(who.length > 2 ? listed[0] + ', et al' : and(listed, 'and', true)) + quote + ' *' + series + '*, no. ' + note.number + ', GenGaia, ' + d[2] + ' ' + shortMonth + ' ' + d[0] + ', ' + url.replace('https://', '') + '.',
      APA: (who.length ? stop(and(who.map(short), '&', true)) + '(' + d[0] + ', ' + month + ' ' + d[2] + '). *' + (note.apa || title) + '* (' + series + ' No. ' + note.number + '). GenGaia. '
        : 'GenGaia. (' + d[0] + ', ' + month + ' ' + d[2] + '). *' + (note.apa || title) + '* (' + series + ' No. ' + note.number + '). ') + url,
      Chicago: stop(and(listed, 'and', true)) + quote + ' *' + series + '*, no. ' + note.number + '. GenGaia, ' + month + ' ' + d[2] + ', ' + d[0] + '. ' + url + '.',
      BibTeX: '@misc{gengaia-' + address + ',\n  author = {' + (who.map(back).join(' and ') || '{GenGaia}') + '},\n  title = {{' + title.replace(/&/g, '\\&') + '}},\n  howpublished = {' + series + ', no. ' + note.number + ', GenGaia},\n  year = {' + d[0] + '},\n  month = ' + month.slice(0, 3).toLowerCase() + ',\n  url = {' + url + '}\n}'
    };
  }
  function cite(note, address, series) {
    const all = citations(note, address, series), el = make('section', 'cite'), h = make('h2', 'title cite__title'), box = make('div', 'cite__box');
    const styles = make('div', 'cite__styles'), text = make('p', 'cite__text'), copy = button('btn btn--quiet cite__copy', put), said = make('span', 'visually-hidden');
    let w = {}, style = 'MLA', timer = 0;
    said.setAttribute('role', 'status'); styles.setAttribute('role', 'group');
    styles.dir = text.dir = 'ltr'; text.lang = 'en';
    Object.keys(all).forEach(function (s) {
      const b = button('', function () { style = s; draw(); });
      b.textContent = s; styles.appendChild(b);
    });
    box.append(styles, text, copy, said); el.append(h, box);
    function draw() {
      text.textContent = ''; text.classList.toggle('is-code', style === 'BibTeX');
      if (style === 'BibTeX') text.textContent = all[style]; else inline(text, all[style]);
      Array.prototype.forEach.call(styles.children, function (b) { b.setAttribute('aria-pressed', String(b.textContent === style)); });
      clearTimeout(timer); copy.textContent = w.copy || ''; said.textContent = '';
    }
    function done() { copy.textContent = said.textContent = w.copied; clearTimeout(timer); timer = setTimeout(function () { copy.textContent = w.copy; said.textContent = ''; }, 2400); }
    function select() {                                // where copying is not allowed: mark the text, so that the reader can copy it
      const r = document.createRange(), s = window.getSelection();
      r.selectNodeContents(text); s.removeAllRanges(); s.addRange(r);
      try { if (document.execCommand('copy')) done(); } catch (e) { /* it stays marked */ }
    }
    function put() {
      const plain = style === 'BibTeX' ? all[style] : all[style].replace(/\*/g, '');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(plain).then(done, select); else select();
    }
    return { el: el, words: function (words) { w = words; h.textContent = w.cite; styles.setAttribute('aria-label', w.citeStyle); draw(); } };
  }

  /* ---------- 3. Comments ---------- */
  /* A comment goes into the spreadsheet (setup/forms-script.gs, the tab "Comments") and is shown here at once. It stays as long as its box there is ticked. */
  function comments(note, address, series) {
    const forms = window.GENGAIA_FORMS || {}, el = make('section', 'comments'), h = make('h2', 'title comments__title'), box = make('div', 'comments__box');
    const list = make('ul', 'comments__list'), state = make('p', 'comments__state'), form = make('form', 'form'), rule = make('p', 'comments__rule');
    let w = {}, lang = 'en', got = null, asked = false, failed = false;
    list.setAttribute('role', 'list');
    form.noValidate = true; form.setAttribute('data-form', 'comment');
    form.setAttribute('data-subject', 'Comment on ' + series + ' No ' + note.number);
    function field(tag, name, most) {
      const p = make('p', 'field'), l = make('label'), f = make(tag);
      f.id = l.htmlFor = address + '-' + name; f.name = name; f.maxLength = most; f.dir = 'auto'; f.required = true;
      p.append(l, f); form.appendChild(p);
      return { label: l, field: f };
    }
    const name = field('input', 'name', 40), message = field('textarea', 'message', 1500);
    name.field.autocomplete = 'nickname'; name.field.setAttribute('data-word', 'Name'); message.field.rows = 3;
    const unseen = make('p', 'visually-hidden'), on = make('input'), trap = make('input');
    unseen.setAttribute('aria-hidden', 'true');
    on.type = 'hidden'; on.name = 'on'; on.value = address; on.setAttribute('data-word', 'Written under'); on.setAttribute('data-say', note.title.en + ' (' + SITE + '#' + address + ')');
    trap.name = 'gg-leave-empty'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.setAttribute('data-trap', ''); trap.setAttribute('aria-label', 'Leave this field empty');
    unseen.append(on, trap);
    const send = make('button', 'btn'), status = make('p', 'form__status');
    send.type = 'submit'; status.setAttribute('role', 'status');
    form.append(unseen, send, status);
    box.append(state, list, form, rule); el.append(h, box);
    if (forms.start) forms.start(form);
    const mine = [];                                   // sent from this page just now
    form.addEventListener('arrived', function (e) { mine.push(e.detail); draw(); });
    message.field.addEventListener('keydown', function (e) {      // Enter sends, Shift + Enter is a new line. Not while a Chinese word is being chosen, and not on a phone
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing || e.keyCode === 229 || !forms.endpoint || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      e.preventDefault(); if (!e.repeat) send.click();
    });

    function draw() {
      list.textContent = '';
      const all = got || [];
      all.concat(mine.filter(function (m) { return !all.some(function (c) { return c.name === m.name && c.text === m.text; }); })).forEach(function (c) {
        const li = make('li', 'comment'), top = make('p', 'comment__top'), d = String(c.date).split('-').map(Number), body = make('p', 'comment__text', c.text);
        top.append(make('strong', '', c.name), make('span', '', new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d[0], d[1] - 1, d[2]))));
        body.dir = 'auto';
        li.append(top, body); list.appendChild(li);
      });
      list.hidden = !list.children.length;
      state.textContent = failed ? w.commentsFailed : got || !forms.endpoint ? (list.hidden ? w.commentsNone : '') : w.commentsWait;
      state.hidden = !state.textContent;
    }
    return {
      el: el,
      open: function () {                              // the reader opens this entry: ask for its comments, once
        if (asked || !forms.endpoint || !window.fetch) return;
        asked = true;
        fetch(forms.endpoint + '?comments=' + encodeURIComponent(address)).then(function (a) { return a.json(); }).then(function (a) {
          if (!a || !Array.isArray(a.comments)) throw new Error('no comments');
          got = a.comments; draw();
        }).catch(function () { failed = true; asked = false; draw(); failed = false; });
      },
      words: function (words, to) {
        w = words; lang = to;
        h.textContent = w.comments; name.label.textContent = w.commentName; message.label.textContent = w.commentText;
        name.field.setAttribute('data-missing', w.commentNameMissing); message.field.setAttribute('data-missing', w.commentTextMissing);
        send.textContent = w.commentSend; rule.textContent = w.commentRule;
        status.setAttribute('data-sending', w.commentSending); status.setAttribute('data-done', w.commentDone); status.setAttribute('data-waits', w.commentWaits); status.setAttribute('data-failed', w.commentFailed);
        status.setAttribute('data-mail', w.commentMail);
        draw();
      }
    };
  }

  window.GENGAIA_PARTS = { booklet: booklet, cite: cite, comments: comments, citations: citations };
})();
