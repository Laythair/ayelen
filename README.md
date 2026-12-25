# Ayelen lernt Deutsch

A small web app for learning German from Rioplatense Spanish. Plain HTML, CSS and JavaScript, no build step.

- `data/` lessons, tricks, word meanings and where each recording sits
- `audio/` computer-made German voices (Supertonic 3)
- `fonts/` Fredoka and Nunito Sans, SIL Open Font License

Progress stays in the browser of whoever uses it. `js/sync.js` can also share it between two devices through a Firestore database: encrypted on the device, found only with a word she chooses, which is not in these files. `project` in that file names the Firebase project; empty switches the sync off. The database uses the rules in `firestore.rules`.
