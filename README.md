# Gjuliano & Amal · 14.08.2027

A wedding invitation site: sealed envelope, opening film, then the invitation, countdown,
venue, dress code, RSVP and guest book. English, Arabic and Albanian.

## Preview on your computer

    node serve.js

Then open http://127.0.0.1:4173. Add `?open` to skip the envelope, `?lang=ar` or `?lang=sq` to force a language.

## Where things are

| What | File |
| --- | --- |
| All wording, in three languages | `js/i18n.js` |
| Date, guest limit, where replies are sent | `js/config.js` |
| Connecting the Google Sheet for replies | `backend/README.md` |
| Film, song, pictures | `assets/` |

To swap a picture, replace the file in `assets/` and keep the same name (`hotel.webp`, `dresscode.webp`).

`soundtrack.mp3` is the song with the film's sound effects mixed into its first 52.8 seconds, followed by the
song alone (the part that loops). Phones cannot play a film's sound and a song together, so the film itself is silent.
Changing the song or the film means rebuilding that file.

## Putting it online

It is a plain static site: upload the whole folder (except `serve.js` and `backend/`) to any host,
for example Netlify, Vercel, Cloudflare Pages or GitHub Pages. Once it has its final address,
change `og:image` in `index.html` to the full address of `assets/og.jpg` so the WhatsApp link preview shows the envelope.
