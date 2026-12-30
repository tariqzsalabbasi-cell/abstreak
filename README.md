# AbStreak

Ad-free 30-day ab workout app. Three levels, guided workouts, works offline.

Plain files, no build step. GitHub Pages can serve this folder as it is.

- `index.html`: the app and the workout plans
- `moves.js`: the exercise animations, drawn in code
- `sw.js`: offline support
- `manifest.webmanifest` and icons: phone install

## Google Sheet

App → Apps Script inside the AbStreak sheet → `Progress` tab (one row per level and day).

1. In the sheet, open **Extensions > Apps Script** and paste `apps-script/Code.gs`.
2. Run **setup** and copy the key from the Execution log.
3. **Deploy > New deployment > Web app**, execute as **Me**, access **Anyone**. Copy the `/exec` link.
4. In the app, open **Settings > Google Sheet** and paste the link and key.

"Anyone" lets the phone reach the script. Requests without the key are refused. Never put the link or key in this public repository. After changing `Code.gs`, use **Deploy > Manage deployments > edit > New version** to keep the same link.

Test the script with `node tests/api.test.js`.

## Progress on the phone

Progress is also kept in the browser on the phone, under the keys `abs30`, `abs30_i` and `abs30_a`, so the app works offline. Keep these keys and their format. `abs30_api` holds the link and key, `abs30_out` the changes not sent yet. Progress codes such as `B1-4 I1` move it between phones.

The Archivo font is used under the SIL Open Font License 1.1: https://github.com/Omnibus-Type/Archivo
