# GenGaia website

The website of GenGaia, a youth organization working for peace among people and peace with the planet.

It is plain HTML, CSS and JavaScript. There is nothing to install and nothing to build.

## See it on your computer

Click **Code**, then **Download ZIP**. Unzip it and open `index.html` in a browser.

## Change something

| To change | Go to |
| --- | --- |
| The words on any page | `index.html` |
| People and places on the globe | the list in `index.html` that starts with `gaia-places`. Search for `To add a person` to see how. |
| Field Notes: add a note | `NOTES` at the top of `js/notes.js`. An example is there. Pictures go in a folder `field-notes`. |
| Field Notes No 001, Live grounded, live balanced, live on | `field-notes/note-1.js`. Its photo: `field-notes/earthrise.jpg` (NASA). |
| Field Notes No 002, the poems | `field-notes/note-2.js`. Any note can be a small book like it: give it `booklet` in place of `text`. Its photos: `field-notes/trees.jpg` (the list) and `field-notes/trees-cover.jpg` (the book). |
| Circle: add a session | `SESSIONS`, at the same place, in the same way |
| Incubator: add a project to the Gaia Repository | `PROJECTS`, at the same place, in the same way |
| Our sessions No 001, A Conversation with Myself | `circle/session-1.js`. Its picture is in the same folder. |
| Gaia Repository No 001, Cool Roofs | `incubator/project-1.js`. Its pictures are in `incubator/cool-roofs/`. |
| The words of these three lists in the five languages | `js/notes-words.js` |
| Dates of live classes (that page is hidden for now) | `SESSIONS` at the top of `js/calendar.js` |
| Link to Instagram (YouTube and LinkedIn are hidden for now) | the bottom of `index.html` |
| Bring back a hidden page (Gaia, Courses, Live classes, Side quests) | `index.html`: search for `hidden for now` |
| The words of the sign-up form and of "Have questions?" | `index.html` (search for `signup` and for `ask`) |
| Where the two forms are sent | `ENDPOINT` at the top of `js/forms.js`. See "The two forms" below. |
| Colors and text sizes | the top of `css/base.css` |

The top of `index.html` says what every file is for.

The website shows what is in this repository. To change it, open the file here on GitHub, click the pencil, make your change, and click **Commit changes**. The website follows within about ten minutes.

Before your first change, turn on **Keep my email addresses private** (your picture, **Settings**, **Emails**). Otherwise everyone can see your email address.

## The two forms

The site has two kinds of form: the **sign-up** (home page, "Join the mailing list", and **Register** on the Circle and Incubator pages) and **Have questions?** (Contact).

The sign-up on the home page offers three choices. The mailing list is always everyone:

| The person chooses | GenGaia Circle | GenGaia Incubator | GenGaia mailing list |
|---|---|---|---|
| Only the mailing list | | | yes |
| Register for The Circle | yes | | yes |
| Register for The Incubator | | yes | yes |

Each list is a spreadsheet of its own in Google Drive, with one row for each person. Whoever wants both registers for each. Nobody is on a list twice.

Until the steps below are done, a form opens the reader's own mail program with a message to gengaia.org@gmail.com already written. After them, a sign-up goes straight into the right spreadsheets (tab Sign-ups), and a question arrives as an email at gengaia.org@gmail.com.

Set it up once. Do all of it signed in to the Google account that owns the spreadsheet, in a browser window where no other Google account is signed in. The script sends its emails as that account.

1. Open the spreadsheet **GenGaia mailing list** in Google Drive. Click **Extensions**, then **Apps Script**.
2. Click the name **Untitled project** at the top and call it **GenGaia forms**. Delete what is in the editor. Paste everything from `setup/forms-script.gs` of this repository. Click the save icon.
3. At the top of the editor choose **setUp** and click **Run**. Click **Review permissions** and choose your account. Google says it hasn't verified this app: that is normal for your own script. Click **Advanced**, then **Go to GenGaia forms (unsafe)**. If there are boxes, tick **Select all**. Click **Continue** or **Allow**. The script finds the other spreadsheets (Circle, Incubator, Comments) through the links on the tab **Lists**. A test email arrives at gengaia.org@gmail.com.
4. Click **Deploy**, **New deployment**. Click the gear next to **Select type** and choose **Web app**. Set **Execute as** to **Me** and **Who has access** to **Anyone**. Click **Deploy**.
5. Copy the **Web app URL**. It ends in `/exec`. Open it in a private window: you should see `"ok":true` and `"ready":true`. If you see a Google sign-in page, **Who has access** is not set to **Anyone**.
6. In `js/forms.js`, put that address between the quotes of the line `var ENDPOINT = '';` and commit.
7. On the website, register once for The Circle and once for The Incubator, and ask one question, on a phone too. Look for the new row in all three spreadsheets and for the email. Then delete the test rows.

To change the script later: paste the new text, then **Deploy**, **Manage deployments**, the pencil, **Version: New version**, **Deploy**. The address stays the same. Never click **New deployment** a second time: that makes a new address and the website would still send to the old one.

In each spreadsheet, row 1 holds the headings: leave it as it is. The script writes every row itself, with the tick box in the column **Added to group**, so leave the empty rows empty.

### The three Google Groups

To write to a whole list at once, each list has a Google Group. No program can make a Google Group for an ordinary Google account, so this part is done by hand, signed in as gengaia.org@gmail.com: members see the address that writes to them.

1. Go to groups.google.com and click **Create group**. Make three: **GenGaia Mailing List**, **GenGaia Circle**, **GenGaia Incubator**.
2. In the settings of each choose: **Who can join group**: invited users only. **Who can post**: group owners. **Who can view members**: group owners. Then only GenGaia writes, and nobody sees the other addresses.
3. For new people on a tab Sign-ups: open the group of the same name, **People**, **Members**, **Add members**, turn off **Directly add members**, paste the addresses, **Send invites**. Then tick them in the column **Added to group**. Invite people instead of adding them: anyone can type anyone's address into the form, and the invitation is the person's own yes. An invitation lasts 30 days.
4. The spreadsheet **GenGaia mailing list** already holds everyone, so the group GenGaia Mailing List needs only that one.
5. To take someone off a list, remove them from the group and delete their row. Whoever wants to leave altogether is removed from all three.

### Comments

Every note, session and project has a comment form. A comment is on the website as soon as it is sent. It is also a row in the spreadsheet **GenGaia Comments**, and an email says that it came (at most 15 emails a day). **To take a comment off the website**, take away the tick in the column **Show on the website**, or delete the row. A comment with a link, an email address, a phone number or a swear word is not shown: it waits without a tick until you tick it. Look at the comments often, and take off insults, advertising, last names, addresses, and anything private about a person.

"Cite this" needs no setting up. It is made from the title, the writer, the date and the number of the entry.

### Keep it safe

- Keep the three spreadsheets private. Never share them by link. Anyone who can edit **GenGaia mailing list** can also edit the script, which sends email in GenGaia's name.
- When a question is answered, delete its row and, when you no longer need it, its email.
- Turn on 2-Step Verification for the Google account.
- The forms are public, so junk can come in. The script stops at 100 sign-ups and 60 questions a day, and sends at most 20 emails a day; questions above that are refused, unless **GenGaia mailing list** has a tab **Questions** to keep them on.

## People on the globe

- Ask people before you add them. If they are under 18, ask a parent too. Old versions of this repository stay public, so a name can't be fully taken back.
- Official delegates can be shown with their full name and role.
- Everyone else is shown with their first name and at most the first letter of their last name, and nothing else.
- Put the dot somewhere in the right country, never on the town a person is from. If the place is as small as a city, put the dot beside it.
