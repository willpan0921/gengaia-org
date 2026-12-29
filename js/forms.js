/* ==========================================================================
   GenGaia: js/forms.js
   The forms of the site: the sign-up (home page: the mailing list, The Circle, The Incubator),
   Register at the foot of the Circle and Incubator pages (the same sign-up, for that one), and
   "Have questions?" (Contact).

   How a form is sent
   ENDPOINT, just below, is the address of a small Google Apps Script web app that belongs to
   GenGaia (README.md, "The two forms", says how to set it up). It writes a sign-up into the
   spreadsheets (whoever registers for The Circle or The Incubator goes on the mailing list too),
   and it sends a question as an email to gengaia.org@gmail.com. A comment goes into the spreadsheet and is on the page at once.
   While ENDPOINT is empty, or in a browser too old to reach it, a form opens the reader's own
   email app instead, with the message already written and addressed.

   A form is shown only once this file runs (it marks the form with data-ready). If the file
   cannot be loaded, the sentence with the address stands in for the form.

   Every word a reader sees is in index.html: the sentences are data- attributes of the form's
   last line and of its fields.
   A classic script (no modules, no library): it also runs from file://.
   ========================================================================== */
(function () {
  'use strict';

  /* The address of the Apps Script web app. It ends in /exec. Empty = use the reader's email app. */
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbyGqRaFSn0sY5_6WI8B9JuvSjtGHisT5otDDB6XwR2I_Ngi-VObvtamWeugNquu7Zgz/exec';

  var ADDRESS = 'gengaia.org@gmail.com';
  var WAIT = 30000;                                    // give up after this many ms
  var LONGEST = 1800;                                  // a link to an email app may not be longer than this: some apps cut it
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/;        // looks like an address. The real test is whether mail arrives
  var started = now();
  function now() { return window.performance && performance.now ? performance.now() : Date.now(); }

  function start(form) {
    var status = form.querySelector('.form__status');
    var button = form.querySelector('button[type="submit"]');
    if (!status || !button) return;
    var kind = form.getAttribute('data-form');         // "signup", "question" or "comment"
    var busy = false;

    // The last line of the form says how the sending went. Its sentences are written on it (data-sending, data-done ...).
    function say(words, problem) {
      status.textContent = words || '';
      if (problem) status.setAttribute('data-state', 'problem'); else status.removeAttribute('data-state');
    }
    function words(key) { return status.getAttribute('data-' + key) || ''; }
    function fields() {
      return Array.prototype.filter.call(form.elements, function (f) { return f.name && f.type !== 'submit' && (f.type !== 'radio' || f.checked); });   // of the choices, only the chosen one
    }
    function clean(f) {                                // one line for a field, the lines as they are for a message
      var v = f.value.replace(/\r\n?/g, '\n');
      return f.tagName === 'TEXTAREA' ? v.trim() : v.replace(/\s+/g, ' ').trim();
    }

    // What is wrong with a field, as a sentence, or '' when nothing is.
    function wrong(f) {
      var v = clean(f);
      if (f.required && !v) return f.getAttribute('data-missing') || '';
      if (f.type === 'email' && v && !EMAIL.test(v)) return f.getAttribute('data-wrong') || f.getAttribute('data-missing') || '';
      return '';
    }
    // Each field has a line of its own, right under it, for the sentence about it.
    function note(f) {
      var n = f.parentNode.querySelector('.field__error');
      if (!n) {
        n = document.createElement('span');
        n.className = 'field__error';
        n.id = f.id + '-error';
        f.parentNode.appendChild(n);
      }
      return n;
    }
    function mark(f, sentence) {
      note(f).textContent = sentence;
      f.setAttribute('aria-invalid', 'true');
      f.setAttribute('aria-describedby', f.id + '-error');
    }
    function unmark(f) {
      var n = f.parentNode.querySelector('.field__error');
      if (n) n.textContent = '';
      f.removeAttribute('aria-invalid');
      f.removeAttribute('aria-describedby');
    }

    form.addEventListener('input', function (e) {       // a marked field is being put right: its mark and its sentence go
      if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) unmark(e.target);
    });

    /* A first name is needed to register, and optional for the mailing list alone (data-named on the choice). */
    function choose() {
      var name = form.elements.name, hint = form.querySelector('[data-optional]'), chosen = form.querySelector('input[type="radio"]:checked');
      if (!hint || !chosen) return;
      name.required = hint.hidden = chosen.hasAttribute('data-named');
      if (!name.required) unmark(name);
    }
    form.addEventListener('change', choose);
    form.addEventListener('reset', function () { setTimeout(choose, 0); });      // after the fields are empty again
    choose();                                          // a browser may bring back an earlier choice

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (busy) return;
      var first = null, data = { kind: kind, page: location.hash || '#home', ms: Math.round(now() - started) };
      fields().forEach(function (f) {
        var problem = f.hasAttribute('data-trap') ? '' : wrong(f);
        unmark(f);
        if (problem) { mark(f, problem); if (!first) first = f; }
        data[f.hasAttribute('data-trap') ? 'trap' : f.name] = clean(f);
      });
      say('');
      if (first) { first.focus(); return; }
      if (ENDPOINT && window.fetch) post(data); else mail(data);
    });

    form.setAttribute('data-ready', '');               // from here on the form answers: show it (css/pages.css)

    // Send the form to the Apps Script web app. It answers { "ok": true } when the form has arrived.
    function post(data) {
      var stop = window.AbortController ? new AbortController() : null;
      var over = false;
      function end(sentence, problem) {                // once, whichever comes first: the answer, or the end of the wait
        if (over) return;
        over = true;
        clearTimeout(timer);
        busy = false;
        button.removeAttribute('aria-disabled');
        say(sentence, problem);
      }
      var timer = setTimeout(function () { if (stop) stop.abort(); end(words('failed'), true); }, WAIT);
      busy = true;
      button.setAttribute('aria-disabled', 'true');
      say(words('sending'));
      /* Sent as plain text on purpose: a browser then asks the server nothing before it sends (no "preflight"
         request), which an Apps Script web app could not answer. The text is JSON. */
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(data),
        signal: stop ? stop.signal : undefined
      }).then(function (answer) {
        if (!answer.ok) throw new Error('the server answered ' + answer.status);
        return answer.json();
      }).then(function (answer) {
        if (over) return;
        if (answer && answer.ok === true) {
          form.reset(); end(kind === 'comment' && !answer.comment && words('waits') || words('done'));
          if (answer.comment && window.CustomEvent) form.dispatchEvent(new CustomEvent('arrived', { detail: answer.comment }));      // js/booklet.js shows it
          return;
        }
        if (answer && answer.why === 'email' && form.elements.email) {     // the web app does not take this address
          end('');
          mark(form.elements.email, form.elements.email.getAttribute('data-wrong') || '');
          form.elements.email.focus();
          return;
        }
        end(words('failed'), true);
      }).catch(function () {
        end(words('failed'), true);
      });
    }

    // Open the reader's email app with the message written and addressed. The reader sends it.
    function mail(data) {
      var chosen = form.querySelector('input[name="list"]:checked, input[name="list"][type="hidden"]');
      function said(key) { return (chosen || form).getAttribute(key); }          // the words of the choice, or of the form where there is none
      var start = 'mailto:' + ADDRESS + '?subject=' + encodeURIComponent(said('data-subject') || 'GenGaia') + '&body=';
      var lines = [], facts = [], link, href;
      if (said('data-body')) lines.push(said('data-body'), '');
      fields().forEach(function (f) {
        if (f.tagName === 'TEXTAREA' || f.hasAttribute('data-trap') || !data[f.name]) return;
        facts.push((f.getAttribute('data-word') || f.name) + ': ' + (f.getAttribute('data-say') || data[f.name]));
      });
      href = start + encodeURIComponent(lines.concat(data.message ? [data.message.replace(/\n/g, '\r\n'), ''] : [], facts).join('\r\n'));   // an email wants its lines to end this way
      if (href.length > LONGEST && data.message) {     // too long for some email apps: the reader copies the question in
        href = start + encodeURIComponent(lines.concat(facts).join('\r\n'));
        say(words('mail-long') || words('mail'));
      } else say(words('mail'));
      link = document.createElement('a');
      link.href = href;
      link.hidden = true;
      form.appendChild(link);
      link.click();
      form.removeChild(link);
    }
  }
  Array.prototype.forEach.call(document.querySelectorAll('form[data-form]'), start);
  window.GENGAIA_FORMS = { endpoint: ENDPOINT, start: start };   // for the comments, which js/booklet.js builds
})();
