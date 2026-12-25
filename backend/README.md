# Collecting replies in a Google Sheet

Until this is connected, replies and wishes are saved only on each visitor's own device.
Connecting takes about five minutes and is free.

1. Create a new Google Sheet (any name, for example "Gjuliano & Amal replies").
2. In the sheet: **Extensions > Apps Script**. Delete what is there and paste the whole of `Code.gs`.
3. **Deploy > New deployment**, type **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Press **Deploy** and approve the permission request.
4. Copy the **Web app URL** (it ends in `/exec`).
5. Open `js/config.js` and paste it between the quotes of `endpoint`.

The sheet then gets two tabs, created on the first reply:

- **RSVP**: time, name, attending, number of guests, note, language.
- **Wishes**: time, name, message, language, a **Hide** column, and a **Drawing** column. Type anything in Hide to remove a wish from the site. Drawn wishes show a long code in the Drawing column: leave it as it is, the site turns it back into the drawing.

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the same URL keeps working.
