/**
 * GenGaia: the two forms of the website.
 *
 * This script lives inside the spreadsheet "GenGaia mailing list" (Extensions > Apps Script).
 * The website sends it two kinds of form:
 *   a sign-up                        ->  one new row on the tab "Sign-ups" of each list it belongs to:
 *        only the mailing list       ->  GenGaia mailing list
 *        register for The Circle     ->  GenGaia Circle     and GenGaia mailing list
 *        register for The Incubator  ->  GenGaia Incubator  and GenGaia mailing list
 *        register for both           ->  all three
 *      So the mailing list is always everyone: Circle + Incubator + those who only want the mailing list.
 *      Nobody is on a list twice.
 *   a question from the Contact page ->  one email to GenGaia. If this spreadsheet has a tab "Questions", also one new row there
 *                                        (the row keeps the question itself only if the email could not be sent)
 *   a comment on a note, a session or a project  ->  one new row in the spreadsheet GenGaia Comments, and one email to GenGaia
 *        It is on the website at once: its box in the column "Show on the website" is ticked for you.
 *        Take the tick away, or delete the row, and it is gone from the website.
 *        A comment with a link, an email address, a phone number or a swear word waits without a tick. Tick it to show it.
 *
 * README.md of the website ("The two forms") says step by step how to put it online.
 * In short: run setUp once, then Deploy > New deployment > Web app > Execute as "Me" > Who has access "Anyone".
 * The web app address that Google shows (it ends in /exec) goes into js/forms.js of the website.
 * After a change to this file: Deploy > Manage deployments > the pencil > Version "New version" > Deploy.
 * The address then stays the same. "New deployment" a second time would make a new address.
 */

var TO = 'gengaia.org@gmail.com';   // where a question is sent
var SIGNUPS = 'Sign-ups';           // the names of the tabs. Row 1 of each tab holds the headings
var QUESTIONS = 'Questions';        // this tab may be missing
var COMMENTS = 'Comments';          // the tab in the spreadsheet GenGaia Comments
var LISTS = 'Lists';                // which spreadsheet belongs to The Circle, The Incubator and the comments: name in A, link in B

/* What the website sends as "list", and the lists it means besides the mailing list. */
var REGISTERS = { mailing: [], circle: ['Circle'], incubator: ['Incubator'], both: ['Circle', 'Incubator'] };

/* Limits. The address of this web app is public, so anybody can send it forms. These numbers keep a
   stranger from filling the spreadsheet or the inbox. A free Google account may send about 100 emails
   in 24 hours from a script: MAX_MAILS_A_DAY must stay under half of that. */
var MAX_SIGNUPS_A_DAY = 100;
var MAX_QUESTIONS_A_DAY = 60;       // rows written
var MAX_MAILS_A_DAY = 20;           // emails sent. Questions past this number are kept on the tab instead
var MAX_COMMENTS_A_DAY = 60;        // rows written
var MAX_NOTICES_A_DAY = 15;         // emails that say there is a new comment. They are counted apart, so comments cannot use up the emails for questions
var MIN_MS = 2500;                  // a form sent sooner than this after the page opened was not filled in by a person

var EMAIL = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/;

/** The website sends a form here. The answer is { "ok": true } or { "ok": false, "why": "..." }. */
function doPost(e) {
  var answer, form;
  try {
    form = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, why: 'not understood' });
  }
  try {
    answer = take(form);
  } catch (err) {
    console.error(String(err && err.message));       // seen under "Executions" in the script editor. No word of the form is logged
    answer = { ok: false, why: 'error' };
  }
  return reply(answer);
}

/** The website asks here for the comments of one entry (?comments=note-2). Opening the address in a browser shows that the script is online, and whether it finds all the lists. */
function doGet(e) {
  var on = e && e.parameter && e.parameter.comments;
  if (on !== undefined && on !== null && on !== '') {
    try { return reply({ ok: true, comments: shown(String(on)) }); } catch (err) { console.error(String(err && err.message)); return reply({ ok: false, why: 'error' }); }
  }
  var ready = false;
  try { tab(SIGNUPS); REGISTERS.both.forEach(book); commentsTab(); ready = true; } catch (err) { console.error(String(err && err.message)); }
  return reply({ ok: true, what: 'GenGaia forms', ready: ready });
}

function reply(answer) {
  return ContentService.createTextOutput(JSON.stringify(answer)).setMimeType(ContentService.MimeType.JSON);
}

function take(form) {
  if (!form || typeof form !== 'object' || Array.isArray(form)) return { ok: false, why: 'not understood' };
  /* A program that fills in every field, or that sends at once. The answer is "no", so that a person
     who is caught by mistake is not told that all went well. */
  if (one(form.trap, 200) || typeof form.ms !== 'number' || !(form.ms >= MIN_MS)) return { ok: false, why: 'trap' };
  if (form.kind === 'signup') return signUp(form);
  if (form.kind === 'question') return question(form);
  if (form.kind === 'comment') return comment(form);
  return { ok: false, why: 'not understood' };
}

function signUp(form) {
  var email = one(form.email, 200).toLowerCase(), name = one(form.name, 80), list = one(form.list, 20) || 'mailing';
  if (!REGISTERS.hasOwnProperty(list)) return { ok: false, why: 'not understood' };
  if (!EMAIL.test(email)) return { ok: false, why: 'email' };
  var lock = LockService.getScriptLock();
  lock.waitLock(8000);
  try {
    /* Counted before the list is looked at: on a full day a known and an unknown address get the same answer,
       so nobody can find out from the answers who is on the list. */
    if (!count('signups', MAX_SIGNUPS_A_DAY)) return { ok: false, why: 'full' };
    /* All sheets are opened before anything is written: if one is missing, nobody ends up on half of the lists. */
    var everyone = tab(SIGNUPS), own = REGISTERS[list].map(book), row, cell, now = [];
    own.forEach(function (sheet) {
      if (!find(sheet, email)) add(sheet, [new Date(), text(email), text(name)]);
    });
    row = find(everyone, email);
    if (!row) add(everyone, [new Date(), text(email), text(name), text(REGISTERS[list].join(', ') || 'Mailing list')]);
    else if (own.length) {                            // on the mailing list already, and registering now: note it in "Signed up for"
      cell = everyone.getRange(row, 4);
      now = plain(cell.getValue()).split(', ').concat(REGISTERS[list]);
      cell.setValue(text(REGISTERS.both.filter(function (name) { return now.indexOf(name) !== -1; }).join(', ')));
    }
  } finally {
    lock.releaseLock();
  }
  return { ok: true };
}

/** The row of this address on a list, or 0. The address is in column B. */
function find(sheet, email) {
  var last = sheet.getLastRow(), have, i;
  if (last < 2) return 0;
  have = sheet.getRange(2, 2, last - 1, 1).getValues();
  for (i = 0; i < have.length; i++) if (plain(have[i][0]).toLowerCase().trim() === email) return i + 2;
  return 0;
}
/** One new row, with the tick box "Added to group" at its end: tick it when the person is in the Google Group. */
function add(sheet, cells) {
  sheet.appendRow(cells.concat(false));
  sheet.getRange(sheet.getLastRow(), cells.length + 1).insertCheckboxes();
}

function question(form) {
  var name = one(form.name, 80), email = one(form.email, 200), message = many(form.message, 4000);
  if (!name) return { ok: false, why: 'name' };
  if (!EMAIL.test(email)) return { ok: false, why: 'email' };
  if (!message) return { ok: false, why: 'message' };
  var lock = LockService.getScriptLock(), sent = false, sheet, row;
  lock.waitLock(8000);
  try {
    if (!count('questions', MAX_QUESTIONS_A_DAY)) return { ok: false, why: 'full' };
    try { sheet = tab(QUESTIONS); } catch (err) { sheet = null; }        // no such tab: the email alone
    if (sheet) {
      sheet.appendRow([new Date(), text(name), text(email), text(message), 'no']);
      row = sheet.getLastRow();
    }
    if (count('mails', MAX_MAILS_A_DAY)) {
      MailApp.sendEmail({
        to: TO,
        replyTo: email,                               // Reply in Gmail answers the person who asked
        name: 'GenGaia website',
        subject: 'Question from the website: ' + name,
        body: message + '\n\n' + name + '\n' + email + '\n\nSent with the form on the Contact page.'
      });
      sent = true;
      /* The email holds the question now, so the spreadsheet does not keep a second copy of it. */
      if (sheet) sheet.getRange(row, 4, 1, 2).setValues([['(in the email)', 'yes']]);
    }
  } finally {
    lock.releaseLock();
  }
  return sent ? { ok: true } : { ok: false, why: 'full' };
}

/* A comment with one of these is not shown at once. It waits for you: a link, an email address, a phone number, a swear word. */
var WAITS = [
  /https?:|www\.|\b[\w-]+\.(com|org|net|info|io|co|ru|cn|xyz|shop|online|site|link|me|gg|ly)\b/i,
  /\S@\S/,
  /(\d[\s().-]{0,2}){9,}/,
  /\b(fuck\w*|motherfuck\w*|shit\w*|bullshit|bitch\w*|cunt\w*|nigg\w*|fag|faggot\w*|retard\w*|whore\w*|slut\w*|kys|kill yourself)\b/i
];

/* The entries of the website that can have comments: note-2, session-1, project-1 ... */
var ENTRY = /^(note|session|project)-\d{1,4}$/;

function comment(form) {
  var name = one(form.name, 40), message = many(form.message, 1500), on = one(form.on, 20), lock = LockService.getScriptLock(), sheet, box, now = new Date();
  var waits = WAITS.some(function (sign) { return sign.test(name + ' ' + message); });
  if (!ENTRY.test(on)) return { ok: false, why: 'not understood' };
  if (!name) return { ok: false, why: 'name' };
  if (!message) return { ok: false, why: 'message' };
  lock.waitLock(8000);
  try {
    if (!count('comments', MAX_COMMENTS_A_DAY)) return { ok: false, why: 'full' };
    sheet = commentsTab();
    sheet.appendRow([now, text(on), text(name), text(message), false]);
    box = sheet.getRange(sheet.getLastRow(), 5);
    box.insertCheckboxes();                           // a new box is always empty: the tick comes after it
    if (!waits) box.setValue(true);
    if (count('notices', MAX_NOTICES_A_DAY)) {
      try {
        MailApp.sendEmail({ to: TO, name: 'GenGaia website', subject: 'New comment on ' + on,
          body: name + ' wrote under https://gengaia.org/#' + on + ':\n\n' + message + '\n\n' + (waits ? 'It is NOT on the website yet, because it has a link, an address, a number or a swear word in it. To show it, tick its box' : 'It is on the website now. To take it off, take away the tick in its box')
            + ' in the spreadsheet GenGaia Comments.' });
      } catch (err) { console.error(String(err && err.message)); }        // the comment is on the tab all the same
    }
  } finally {
    lock.releaseLock();
  }
  return waits ? { ok: true, waits: true } : { ok: true, comment: { date: day(now), name: name, text: message } };
}

/** The comments of one entry whose box is ticked, the oldest first. Nothing else of the spreadsheet is ever given out. */
function shown(on) {
  if (!ENTRY.test(on)) return [];
  var sheet = commentsTab(), last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, 5).getValues().filter(function (row) {
    return row[4] === true && plain(row[1]) === on;
  }).slice(-200).map(function (row) {
    return { date: day(row[0]), name: plain(row[2]), text: plain(row[3]) };
  });
}

/** The day of a comment, in California. */
function day(date) { return Utilities.formatDate(new Date(date), 'America/Los_Angeles', 'yyyy-MM-dd'); }

/** The tab with this name. A missing tab is an error: the form is refused and the website says so. */
function tab(name) {
  var book = null, id;
  try { book = SpreadsheetApp.getActiveSpreadsheet(); } catch (err) { book = null; }
  if (!book) {                                        // where a web app is not told which spreadsheet it belongs to: setUp wrote it down
    id = PropertiesService.getScriptProperties().getProperty('sheet');
    if (id) book = SpreadsheetApp.openById(id);
  }
  var sheet = book ? book.getSheetByName(name) : null;
  if (!sheet) throw new Error('The tab "' + name + '" was not found.');
  return sheet;
}

/** The tab "Sign-ups" of the spreadsheet of The Circle or The Incubator. */
function book(name) { return other(name, SIGNUPS); }
/** The tab "Comments" of the spreadsheet GenGaia Comments. */
function commentsTab() { return other('Comments', COMMENTS); }

/** A tab of another spreadsheet. Which one that is stands on the tab "Lists". It is noted, so that the tab is read only once. */
function other(name, tabName) {
  var store = PropertiesService.getScriptProperties(), id = store.getProperty('list ' + name), sheet;
  if (!id) { noteLists(); id = store.getProperty('list ' + name); }
  sheet = id ? SpreadsheetApp.openById(id).getSheetByName(tabName) : null;
  if (!sheet) throw new Error('The spreadsheet of "' + name + '" was not found. Look at the tab "' + LISTS + '", then run setUp again.');
  return sheet;
}

function noteLists() {
  tab(LISTS).getDataRange().getValues().slice(1).forEach(function (row) {
    var id = /\/d\/([\w-]+)/.exec(String(row[1]));
    if (id) PropertiesService.getScriptProperties().setProperty('list ' + String(row[0]).trim(), id[1]);
  });
}

/** Count one more of this kind today. False when today's limit is reached. Counts of earlier days are forgotten. */
function count(kind, most) {
  var store = PropertiesService.getScriptProperties();
  var today = Utilities.formatDate(new Date(), 'UTC', 'yyyy-MM-dd');
  var key = kind + ' ' + today;
  var n = Number(store.getProperty(key)) || 0;
  if (n >= most) return false;
  if (n === 0) {
    store.getKeys().forEach(function (old) {
      if (/^(signups|questions|mails|comments|notices) \d{4}-\d{2}-\d{2}$/.test(old) && old.slice(-10) !== today) store.deleteProperty(old);
    });
  }
  store.setProperty(key, String(n + 1));
  return true;
}

/** One line of text, no longer than most. Anything that is not text counts as empty. */
function one(value, most) {
  if (typeof value !== 'string') return '';
  return value.slice(0, most * 4).replace(/[\u0000-\u001F\u007F-\u009F\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, most);
}
/** Text that may have several lines, no longer than most. */
function many(value, most) {
  if (typeof value !== 'string') return '';
  return value.slice(0, most * 4).replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u2028\u2029]+/g, ' ').trim().slice(0, most);
}
/** Text for a cell. The apostrophe tells the spreadsheet to keep it as text: without it, a cell that
    begins with = would be read as a formula, and "007" would become the number 7. It is not shown in the cell. */
function text(value) {
  return value === '' ? '' : "'" + value;
}

/** What a cell says, without that apostrophe. */
function plain(value) {
  return String(value).replace(/^'/, '');
}

/**
 * Run this once, by hand (choose "setUp" at the top of the editor and press Run).
 * Google asks for permission to use the spreadsheet and to send email as you: allow all of it.
 * It notes which spreadsheets the lists and the comments are in, checks that they open, and sends one test email to GenGaia.
 * Run it again if a link on the tab "Lists" changes.
 */
function setUp() {
  PropertiesService.getScriptProperties().setProperty('sheet', SpreadsheetApp.getActiveSpreadsheet().getId());
  tab(SIGNUPS);
  noteLists();
  REGISTERS.both.forEach(book); commentsTab();
  MailApp.sendEmail({ to: TO, name: 'GenGaia website', subject: 'The website forms are set up', body: 'This is a test from the script behind the forms of the GenGaia website. Nothing else to do.' });
}
