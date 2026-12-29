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
 *   a question from the Contact page ->  one email to GenGaia, and one new row on the tab "Questions"
 *                                        (the row keeps the question itself only if the email could not be sent)
 *
 * README.md of the website ("The two forms") says step by step how to put it online.
 * In short: run setUp once, then Deploy > New deployment > Web app > Execute as "Me" > Who has access "Anyone".
 * The web app address that Google shows (it ends in /exec) goes into js/forms.js of the website.
 * After a change to this file: Deploy > Manage deployments > the pencil > Version "New version" > Deploy.
 * The address then stays the same. "New deployment" a second time would make a new address.
 */

var TO = 'gengaia.org@gmail.com';   // where a question is sent
var SIGNUPS = 'Sign-ups';           // the names of the two tabs. Row 1 of each tab holds the headings
var QUESTIONS = 'Questions';
var LISTS = 'Lists';                // which spreadsheet belongs to The Circle and which to The Incubator: name in A, link in B

/* What the website sends as "list", and the lists it means besides the mailing list. */
var REGISTERS = { mailing: [], circle: ['Circle'], incubator: ['Incubator'], both: ['Circle', 'Incubator'] };

/* Limits. The address of this web app is public, so anybody can send it forms. These numbers keep a
   stranger from filling the spreadsheet or the inbox. A free Google account may send about 100 emails
   in 24 hours from a script: MAX_MAILS_A_DAY must stay under half of that. */
var MAX_SIGNUPS_A_DAY = 100;
var MAX_QUESTIONS_A_DAY = 60;       // rows written
var MAX_MAILS_A_DAY = 20;           // emails sent. Questions past this number are kept on the tab instead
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

/** Opening the address in a browser shows that the script is online, and whether it finds all the lists. */
function doGet() {
  var ready = false;
  try { tab(SIGNUPS); tab(QUESTIONS); REGISTERS.both.forEach(book); ready = true; } catch (err) { console.error(String(err && err.message)); }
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
    sheet = tab(QUESTIONS);
    sheet.appendRow([new Date(), text(name), text(email), text(message), 'no']);
    row = sheet.getLastRow();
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
      sheet.getRange(row, 4, 1, 2).setValues([['(in the email)', 'yes']]);
    }
  } finally {
    lock.releaseLock();
  }
  return sent ? { ok: true } : { ok: false, why: 'full' };
}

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

/** The tab "Sign-ups" of the spreadsheet of The Circle or The Incubator. setUp noted which spreadsheet that is. */
function book(name) {
  var id = PropertiesService.getScriptProperties().getProperty('list ' + name);
  var sheet = id ? SpreadsheetApp.openById(id).getSheetByName(SIGNUPS) : null;
  if (!sheet) throw new Error('The spreadsheet of "' + name + '" was not found. Look at the tab "' + LISTS + '", then run setUp again.');
  return sheet;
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
      if (/^(signups|questions|mails) \d{4}-\d{2}-\d{2}$/.test(old) && old.slice(-10) !== today) store.deleteProperty(old);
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
 * It notes which spreadsheets the three lists are in, checks that they open, and sends one test email to GenGaia.
 * Run it again if a link on the tab "Lists" changes.
 */
function setUp() {
  PropertiesService.getScriptProperties().setProperty('sheet', SpreadsheetApp.getActiveSpreadsheet().getId());
  tab(SIGNUPS); tab(QUESTIONS);
  tab(LISTS).getDataRange().getValues().slice(1).forEach(function (row) {
    var id = /\/d\/([\w-]+)/.exec(String(row[1]));
    if (id) PropertiesService.getScriptProperties().setProperty('list ' + String(row[0]).trim(), id[1]);
  });
  REGISTERS.both.forEach(book);
  MailApp.sendEmail({ to: TO, name: 'GenGaia website', subject: 'The website forms are set up', body: 'This is a test from the script behind the forms of the GenGaia website. Nothing else to do.' });
}
