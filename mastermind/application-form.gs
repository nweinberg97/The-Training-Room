/**
 * THE TRAINING ROOM MASTERMIND — application form + acceptance flow
 * ------------------------------------------------------------------
 * What this does
 *   1. setupApplication()  creates the Google Form (in Clifford's language),
 *                          links a response Sheet, and adds review columns.
 *   2. In the Sheet, a "Training Room" menu lets you select an applicant's row and
 *        • Accept       → emails a welcome with the weekly call link and adds them
 *                          as a guest on the recurring Monday calendar event
 *        • Not a fit    → marks the row (no email; follow up personally)
 *
 * Setup (about 5 minutes)
 *   1. Go to https://script.google.com → New project. Paste this whole file.
 *   2. Fill in the SETTINGS below (call link, day/time, calendar event title).
 *   3. Choose setupApplication in the toolbar → Run → allow the permissions.
 *   4. Open View → Logs (or Execution log): it prints the form link (send this to
 *      applicants / paste into the app) and the response sheet link.
 *   5. In the response sheet, reload once: the "Training Room" menu appears.
 *
 * Nothing here is shared publicly except the form itself. The call link is only
 * ever sent to people you accept.
 */

const SETTINGS = {
  coachName: 'Clifford Starks',
  roomName: 'The Training Room Mastermind',
  callLink: 'PASTE_THE_GOOGLE_MEET_LINK_HERE',   // the recurring Monday Meet link
  callDayTime: 'Mondays at 9:00 AM Pacific',      // shown in the welcome email
  calendarEventTitle: 'Training Room Mastermind', // title of the recurring event (optional)
  prepDeadline: 'Sunday 8 PM Pacific',            // when members send their prep
  appLink: 'https://nweinberg97.github.io/The-Training-Room/#app',
  replyDays: 3,                                    // promised review time
};

/* ---------- 1. Create the form ---------- */
function setupApplication() {
  const form = FormApp.create(`${SETTINGS.roomName} · Application`);
  form.setDescription(
    'Iron sharpens iron.\n\n' +
    'A room for founders and leaders pursuing a goal big enough to require them to grow. ' +
    'Weekly 60-minute sessions, up to 16 members.\n\n' +
    `${SETTINGS.coachName} reviews every application personally. It takes about 10 minutes.`
  );
  form.setCollectEmail(true);
  form.setAllowResponseEdits(false);
  form.setLimitOneResponsePerUser(false);
  form.setConfirmationMessage(
    `Thank you. ${SETTINGS.coachName} reviews every application personally. ` +
    `If it looks like a fit, you'll hear back within ${SETTINGS.replyDays} business days to set up a conversation.`
  );

  // About you
  form.addSectionHeaderItem().setTitle('About you');
  form.addTextItem().setTitle('Full name').setRequired(true);
  form.addTextItem().setTitle('Phone (optional)');
  form.addTextItem().setTitle('LinkedIn profile');
  form.addTextItem().setTitle('Company and role').setRequired(true);
  form.addParagraphTextItem().setTitle('What does your company do?').setHelpText('Two or three sentences.').setRequired(true);
  form.addMultipleChoiceItem().setTitle('Team size')
    .setChoiceValues(['Just me', '2–10', '11–50', '51–200', '200+']).setRequired(true);

  // Your BHAG
  form.addPageBreakItem().setTitle('Your BHAG')
    .setHelpText('Your Big Hairy Audacious Goal is the anchor of the room: a vision bold enough to require you to grow.');
  form.addParagraphTextItem().setTitle('What is your BHAG?').setRequired(true);
  form.addParagraphTextItem().setTitle('Why does it matter to you? What is at stake?').setRequired(true);
  form.addParagraphTextItem().setTitle('What is the biggest decision or obstacle in front of you right now?').setRequired(true);
  form.addParagraphTextItem().setTitle('What matters most in your life outside of work that you want to protect on the way there?');

  // How you contribute
  form.addPageBreakItem().setTitle('How you would contribute')
    .setHelpText('The room is intentionally built with different strengths. Each member serves the others.');
  form.addCheckboxItem().setTitle('Which strengths do you bring? (choose any)')
    .setChoiceValues([
      'Visionary: sees possibilities and sets direction',
      'Connector: brings people and resources together',
      'Builder: turns ideas into action and systems',
      'Strategist: spots blind spots and sharpens decisions',
    ]).setRequired(true);
  form.addParagraphTextItem().setTitle('What experience could you offer other members?').setRequired(true);
  form.addParagraphTextItem().setTitle('Tell us about a time you received honest, hard feedback. What did you do with it?').setRequired(true);

  // Commitment
  form.addPageBreakItem().setTitle('Commitment');
  form.addMultipleChoiceItem().setTitle('Can you commit to the weekly 60-minute session?')
    .setChoiceValues(['Yes, every week', 'Most weeks', 'Not right now']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('Before each session, members send a short prep: what happened, evidence on last week\'s commitment, and what they are bringing to the room. Will you do this?')
    .setChoiceValues(['Yes', 'No']).setRequired(true);
  form.addCheckboxItem().setTitle('Confidentiality')
    .setChoiceValues(['What is shared in the room stays in the room. I agree.']).setRequired(true);
  form.addMultipleChoiceItem().setTitle('The Training Room is a premium, year-long investment. If it is a fit, are you ready to invest at that level?')
    .setChoiceValues(['Yes', 'I would like to discuss it', 'Not at this time']).setRequired(true);
  form.addTextItem().setTitle('How did you hear about the Training Room?');

  // Responses → Sheet with review columns
  const ss = SpreadsheetApp.create(`${SETTINGS.roomName} · Applications`);
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(2000);
  const sheet = ss.getSheets().find(s => s.getFormUrl()) || ss.getSheets()[0];
  const lastCol = Math.max(sheet.getLastColumn(), 1);
  sheet.getRange(1, lastCol + 1, 1, 3).setValues([['Status', 'Decided on', 'Notes']]).setFontWeight('bold');
  ScriptApp.newTrigger('onOpenMenu').forSpreadsheet(ss).onOpen().create();

  Logger.log('Form to share:      ' + form.getPublishedUrl());
  Logger.log('Form (short link):  ' + form.shortenFormUrl(form.getPublishedUrl()));
  Logger.log('Edit the form:      ' + form.getEditUrl());
  Logger.log('Applications sheet: ' + ss.getUrl());
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
}

/* ---------- 2. Review menu in the response sheet ---------- */
function onOpenMenu() {
  SpreadsheetApp.getUi().createMenu('Training Room')
    .addItem('Accept selected applicant', 'acceptSelected')
    .addItem('Mark selected as not a fit', 'declineSelected')
    .addToUi();
}

function col_(sheet, name) {
  const head = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const i = head.findIndex(h => String(h).trim().toLowerCase() === name.toLowerCase());
  return i + 1; // 0 if missing
}

function selectedRow_() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const row = sheet.getActiveRange().getRow();
  if (row < 2) throw new Error('Click a cell in the applicant\'s row first.');
  return { sheet, row };
}

function acceptSelected() {
  const ui = SpreadsheetApp.getUi();
  const { sheet, row } = selectedRow_();
  const get = name => { const c = col_(sheet, name); return c ? sheet.getRange(row, c).getValue() : ''; };
  const email = get('Email Address') || get('Email');
  const name = String(get('Full name') || '').split(' ')[0] || 'there';
  if (!email) return ui.alert('No email found in this row.');
  if (SETTINGS.callLink.startsWith('PASTE')) return ui.alert('Add the Google Meet link to SETTINGS.callLink in the script first.');
  if (ui.alert(`Accept ${get('Full name') || email}?`, `They will get a welcome email with the call link at ${email}.`, ui.ButtonSet.OK_CANCEL) !== ui.Button.OK) return;

  const body =
`Hi ${name},

Welcome to ${SETTINGS.roomName}. I'm glad you're in the room.

How it works
• We meet ${SETTINGS.callDayTime}, 60 minutes.
• Join here: ${SETTINGS.callLink}
• Before each session, send your prep by ${SETTINGS.prepDeadline}: what happened, evidence on last week's commitment, and what you're bringing to the room. The Training Room app makes this a 2-minute voice note: ${SETTINGS.appLink}
• What is shared in the room stays in the room.

Bring a real goal or decision. Leave with your next move. Come back with evidence.

See you Monday,
${SETTINGS.coachName}`;
  MailApp.sendEmail({ to: email, subject: `Welcome to ${SETTINGS.roomName}`, body });

  // Add them to the recurring calendar event, if one is found in the next 2 weeks
  try {
    const now = new Date(), later = new Date(now.getTime() + 14 * 864e5);
    const ev = CalendarApp.getDefaultCalendar().getEvents(now, later, { search: SETTINGS.calendarEventTitle })[0];
    if (ev) (ev.isRecurringEvent() ? ev.getEventSeries() : ev).addGuest(email);
  } catch (e) { Logger.log('Calendar step skipped: ' + e); }

  mark_(sheet, row, 'Accepted');
  ui.alert(`Welcome email sent to ${email}.`);
}

function declineSelected() {
  const { sheet, row } = selectedRow_();
  mark_(sheet, row, 'Not a fit');
}

function mark_(sheet, row, status) {
  const s = col_(sheet, 'Status'), d = col_(sheet, 'Decided on');
  if (s) sheet.getRange(row, s).setValue(status);
  if (d) sheet.getRange(row, d).setValue(new Date());
}
