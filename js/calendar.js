/* ==========================================================================
   GenGaia: js/calendar.js
   Live classes: the month calendar. To add a class, add a line to SESSIONS just below.
   Its look is in css/pages.css (part 9).
   ========================================================================== */
(function () {
  'use strict';

  /* ======================================================================
     CONFIG — the part of this file you edit to add live classes.
     (The people on the globe are not here: they are in index.html, in the list .gaia-places.
     The globe's own numbers are in SET, at the top of js/globe.js.)

     SESSIONS: the live classes shown on the calendar (view "Live classes").
     Write each start time in UTC. Visitors see it in their own time zone.
     One entry looks like this:

       { start: "2027-01-16T15:00:00Z", title: "…", minutes: 60 },
     ====================================================================== */
  const SESSIONS = [
  ];
  /* ============================ END OF CONFIG ============================ */


  /* Month and weekday names are written in the language of the page: the lang attribute at the top of index.html. */
  let LANG = document.documentElement.lang || 'en';
  try { new Intl.DateTimeFormat(LANG); } catch (e) { LANG = 'en'; }   // a lang value the browser does not accept (such as "en_US") must not stop the script

  /* ---------- Live classes: the month calendar ---------- */
  try { (function calendar() {
    if (!document.getElementById('cal-days')) return;   // the calendar was taken out of the page
    const monthTitle = document.getElementById('cal-month');
    const captionMonth = document.getElementById('cal-caption-month');
    const weekdayRow = document.getElementById('cal-weekdays');
    const dayRows = document.getElementById('cal-days');
    const status = document.getElementById('cal-status');
    const listing = document.getElementById('cal-listing');
    const list = document.getElementById('cal-sessions');

    /* Month and weekday names come from the browser, in the language of the page. */
    const monthName = new Intl.DateTimeFormat(LANG, { month: 'long', year: 'numeric' });
    const weekdayShort = new Intl.DateTimeFormat(LANG, { weekday: 'short' });
    const weekdayLong = new Intl.DateTimeFormat(LANG, { weekday: 'long' });
    const sessionTime = new Intl.DateTimeFormat(LANG, { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
    const minutes = function (n) {                              // "60 minutes", in the language of the page
      try { return new Intl.NumberFormat(LANG, { style: 'unit', unit: 'minute', unitDisplay: 'long' }).format(n); }
      catch (e) { return n + ' min'; }                           // older browsers cannot format units
    };

    const sessions = SESSIONS
      .map(function (s) { return { title: s.title, minutes: s.minutes, start: new Date(s.start) }; })
      .filter(function (s) { return !isNaN(s.start); })
      .sort(function (a, b) { return a.start - b.start; });
    const sameDay = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };

    const today = new Date();
    let year = today.getFullYear();
    let month = today.getMonth();

    /* Weeks start on Monday. 1 January 2024 was a Monday. */
    for (let i = 0; i < 7; i++) {
      const date = new Date(2024, 0, 1 + i);
      const th = document.createElement('th');
      const name = document.createElement('span');
      th.scope = 'col';
      th.abbr = weekdayLong.format(date);
      name.textContent = weekdayShort.format(date);
      th.appendChild(name);
      weekdayRow.appendChild(th);
    }

    function render() {
      const first = new Date(year, month, 1);
      const before = (first.getDay() + 6) % 7;                    // empty cells before day 1
      const count = new Date(year, month + 1, 0).getDate();       // days in this month
      const here = sessions.filter(function (s) { return s.start.getFullYear() === year && s.start.getMonth() === month; });

      monthTitle.textContent = captionMonth.textContent = monthName.format(first);

      dayRows.textContent = '';
      let row = null;
      for (let cell = 0; cell < Math.ceil((before + count) / 7) * 7; cell++) {
        if (cell % 7 === 0) { row = document.createElement('tr'); dayRows.appendChild(row); }
        const td = document.createElement('td');
        const day = cell - before + 1;
        if (day >= 1 && day <= count) {
          const date = new Date(year, month, day);
          const number = document.createElement('span');
          number.className = 'day';
          number.textContent = String(day);
          td.appendChild(number);
          if (sameDay(date, today)) td.setAttribute('aria-current', 'date');
          if (here.some(function (s) { return sameDay(s.start, date); })) {
            td.className = 'has-session';
            const note = document.createElement('span');          // the filled circle, said in words
            note.className = 'visually-hidden';
            note.textContent = ', ' + (dayRows.dataset.session || 'session');
            td.appendChild(note);
          }
        }
        row.appendChild(td);
      }

      list.textContent = '';
      here.forEach(function (s) {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = s.title;
        item.appendChild(title);
        item.appendChild(document.createTextNode(sessionTime.format(s.start) + (s.minutes ? ', ' + minutes(s.minutes) : '')));
        list.appendChild(item);
      });
      listing.hidden = here.length === 0;
      status.hidden = here.length > 0;
      status.textContent = here.length ? '' : (sessions.length ? status.dataset.none : status.dataset.empty);
    }

    document.getElementById('cal-prev').addEventListener('click', function () {
      month--; if (month < 0) { month = 11; year--; }
      render();
    });
    document.getElementById('cal-next').addEventListener('click', function () {
      month++; if (month > 11) { month = 0; year++; }
      render();
    });
    render();
    document.querySelectorAll('#live .js-only').forEach(function (el) { el.hidden = false; });   // it is built: show it
  })(); } catch (e) {
    // The calendar could not be built (a very old browser). Its parts stay hidden, as they are in index.html, and the
    // sentence above them stays. The other scripts are not touched: the tabs and the globe still work.
  }
})();
