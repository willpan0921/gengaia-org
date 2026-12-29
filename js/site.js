/* ==========================================================================
   GenGaia: js/site.js
   The site itself: which page (view) is showing, Back and Forward, the phone menu,
   small helpers for links, and the Copy button on Contact.

   The scripts are four files that do not call each other:

     site.js       this file
     calendar.js   Live classes: the month calendar (add classes there)
     layers.js     home: the four circles of the logo, beside the intro
     globe.js      the Gaia globe

   index.html loads them with "defer": they run in that order, once the page has been read.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;

  /* ---------- Views: the hash is the view ---------- */
  const views = Array.from(document.querySelectorAll('#main > .view'));
  const navLinks = Array.from(document.querySelectorAll('#site-nav a'));
  const toggle = document.getElementById('menu-toggle');

  /* '#live' is a view. '#about' and '#join' are places inside a view (home). Anything else is home,
     and so is a page that is hidden for now (<section hidden> in index.html). */
  function readHash() {
    let id = '';
    try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { /* a broken hash means home */ }
    const el = id ? document.getElementById(id) : null;
    const view = el ? el.closest('.view') : null;
    return view && !view.hidden ? { view: view, target: el === view ? null : el } : { view: views[0], target: null };
  }

  function focusHeading(scope) {
    const heading = scope.matches('h1, h2, h3') ? scope : scope.querySelector('h1, h2, h3');
    if (!heading) return;
    if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
    moveFocus(heading);
  }

  /* The focus ring is for readers who use the keyboard. When a script moves the focus, Safari also draws the ring
     after a click or a tap. Then it is taken away until the focus moves on (.no-ring in css/base.css). */
  let byPointer = false;
  document.addEventListener('pointerdown', function () { byPointer = true; }, true);
  document.addEventListener('keydown', function () { byPointer = false; }, true);
  function moveFocus(el) {
    el.classList.toggle('no-ring', byPointer);
    el.addEventListener('blur', function () { el.classList.remove('no-ring'); }, { once: true });
    el.focus({ preventScroll: true });
    return document.activeElement === el;
  }

  function showView(isFirstLoad, fresh) {
    const place = readHash();
    root.setAttribute('data-view', place.view.id);
    document.title = place.view.getAttribute('data-title');
    /* A tab is marked when the view it leads to is showing. About leads into the home page,
       so it is marked for all of home: the home page is the About page. */
    navLinks.forEach(function (a) {
      const to = document.getElementById(a.hash.slice(1));
      if (to && to.closest('.view') === place.view) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    setMenu(false);
    /* Back and Forward return to the place the reader left (kept in the history entry, see below), and so does a page
       that is loaded again: a reload, or Back from another website. A link starts at the top. */
    const state = fresh ? null : history.state;
    const saved = state && typeof state.y === 'number' ? state.y : null;   // null: no place is kept. 0 is a place too: the very top
    clearTimeout(saveTimer);
    if (saved !== null) window.scrollTo(0, saved);
    else if (place.target) place.target.scrollIntoView();             // instant: no smooth scrolling anywhere
    else window.scrollTo(0, 0);
    if (!isFirstLoad) {
      /* After Back the focus is on the link that was followed from here, so the Tab key goes on from there. */
      const link = state && document.links[state.link];
      if (!link || !moveFocus(link)) focusHeading(place.target || place.view);
    }
    return saved;
  }

  /* ---------- Back returns to the same place ---------- */
  /* Each history entry remembers how far down the reader was, and which link was followed from there (its number
     among all links of the page). showView() reads both after Back, Forward or a reload. */
  let saveTimer = 0;
  function savePlace(link) {
    clearTimeout(saveTimer);
    if (root.classList.contains('menu-open')) return;                 // the open menu sits at the top: that is not the reader's place
    const now = { y: window.pageYOffset }, before = history.state;
    if (link) now.link = Array.prototype.indexOf.call(document.links, link);
    else if (before && before.y === now.y) now.link = before.link;     // the reader has not moved since: keep it
    try { history.replaceState(now, ''); } catch (e) { /* not allowed here: Back goes to the top */ }
  }
  window.addEventListener('scroll', function () {
    clearTimeout(saveTimer);
    const here = location.href;
    saveTimer = setTimeout(function () { if (location.href === here) savePlace(); }, 150);   // never write into the entry of another place
  }, { passive: true });

  /* ---------- Mobile menu: shows and hides at once ---------- */
  /* Open, the menu takes the place of the view (see the header styles in css/base.css). Closed again without a choice,
     the reader is put back where they were on the page. */
  let menuScroll = 0;
  function setMenu(open) {
    const wasOpen = root.classList.contains('menu-open');
    if (open && !wasOpen) { menuScroll = window.pageYOffset; savePlace(); }   // the menu is about to cover the page: note the place first
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.textContent = open ? toggle.dataset.close : toggle.dataset.open;
    if (open !== wasOpen) window.scrollTo(0, open ? 0 : menuScroll);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && root.classList.contains('menu-open')) { event.preventDefault(); setMenu(false); toggle.focus(); }
  });
  /* A window made wide enough for the tabs (a phone turned, a window dragged) needs no open menu. */
  const wideHeader = window.matchMedia('(min-width: 1024px)');
  const closeWhenWide = function () { if (wideHeader.matches) setMenu(false); };
  if (wideHeader.addEventListener) wideHeader.addEventListener('change', closeWhenWide);
  else if (wideHeader.addListener) wideHeader.addListener(closeWhenWide);

  /* ---------- Small helpers for links ---------- */
  document.addEventListener('click', function (event) {
    const link = event.target.closest ? event.target.closest('a') : null;
    if (!link) return;
    savePlace(link);                                                            // a link is about to be followed: note the place first
    if (link.getAttribute('href') === '#') { event.preventDefault(); return; }  // a placeholder link (href="#") does nothing yet
    if (link.classList.contains('skip-link')) {                                // skip to the content of the view on screen
      event.preventDefault();
      setMenu(false);                                                          // the view must be back before we go to it
      const view = document.getElementById(root.getAttribute('data-view'));
      view.scrollIntoView();
      focusHeading(view);
    } else if (link.hash && link.hash === location.hash && link.getAttribute('href').charAt(0) === '#' &&
               event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      // A link to the place we are already at changes no hash, so no view change would run.
      // Do its work by hand: close the menu, go to the place, move focus to its heading.
      event.preventDefault();
      showView(false, true);
    }
  });

  /* ---------- Contact: copy the address ---------- */
  const copyButton = document.getElementById('copy-email');
  if (copyButton) copyButton.addEventListener('click', function () {
    const address = document.getElementById('contact-email').textContent;
    const label = copyButton.dataset.label || (copyButton.dataset.label = copyButton.textContent);
    const said = document.getElementById('copy-status');              // read aloud by screen readers, not shown
    const done = function () {
      copyButton.textContent = copyButton.dataset.done;
      if (said) said.textContent = said.dataset.done || '';         // the words are in index.html
      clearTimeout(copyButton.timer);
      copyButton.timer = setTimeout(function () {                    // then it offers to copy again
        copyButton.textContent = label;
        if (said) said.textContent = '';
      }, 2400);
    };
    const fallback = function () {
      const field = document.createElement('textarea');
      field.value = address;
      field.setAttribute('readonly', '');
      field.className = 'visually-hidden';
      document.body.appendChild(field);
      field.select();
      try { if (document.execCommand('copy')) done(); } catch (e) { /* copying is not possible here: the address stays on the page */ }
      field.remove();
      copyButton.focus();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(address).then(done, fallback);
    else fallback();
  });

  /* ---------- Start ---------- */
  /* calendar.js, layers.js and globe.js run after this file, in the order index.html lists them.
     DOMContentLoaded comes when all four are done. Only then is the view set up, so every part is in place first. */
  document.addEventListener('DOMContentLoaded', function () {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', function () { showView(false); });
    const saved = showView(true);
    /* Go to the right place again: web fonts can move the page after the first jump, and Safari jumps to the address
       (#join) by itself, right after this and once more at the very end. But not when the reader has begun to move. */
    let moved = false;
    ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(function (type) {
      window.addEventListener(type, function () { moved = true; }, { once: true, passive: true });
    });
    const again = function () {
      const place = readHash();
      if (moved) return;
      if (saved !== null) window.scrollTo(0, saved);
      else if (place.target) place.target.scrollIntoView();
    };
    setTimeout(again, 0);
    window.addEventListener('load', function () { setTimeout(again, 0); });
  });
})();
