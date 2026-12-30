# AbStreak

Ad-free 30-day ab workout app. Three levels, guided workouts, works offline.

Plain files, no build step. GitHub Pages can serve this folder as it is.

- `index.html`: the app and the workout plans
- `moves.js`: the exercise animations, drawn in code
- `sw.js`: offline support
- `manifest.webmanifest` and icons: phone install

Progress is stored only in the browser on the phone, under the keys `abs30`, `abs30_i` and `abs30_a`. Keep these keys and their format. Progress codes such as `B1-4 I1` move it between phones.

The Archivo font is used under the SIL Open Font License 1.1: https://github.com/Omnibus-Type/Archivo
