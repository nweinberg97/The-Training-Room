# Training Room Mastermind: application form

`application-form.gs` builds the whole application in Google Forms for you.

## Set up (about 5 minutes)
1. Go to [script.google.com](https://script.google.com) and click **New project**.
2. Delete the sample code, paste in all of `application-form.gs`, and save.
3. At the top, fill in `SETTINGS`: the Google Meet link for the weekly call, the day and time, and the prep deadline.
4. Pick `setupApplication` in the toolbar and click **Run**. Allow the permissions Google asks for.
5. Open the **Execution log**. It shows:
   - the form link to share (put it in the app as `ROOM.apply` in `index.html`)
   - the Applications sheet

## Reviewing applicants
Open the Applications sheet (reload it once and a **Training Room** menu appears).
Click any cell in an applicant's row, then:
- **Accept selected applicant** sends a welcome email with the call link, adds them to the Monday calendar event (if its title matches `calendarEventTitle`), and marks the row Accepted.
- **Mark selected as not a fit** marks the row. No email is sent, so you can follow up personally.

The call link is only ever emailed to people you accept. It never appears on the website.
