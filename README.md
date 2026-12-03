# Spice Ship Mess Control

Android app (Capacitor) for Spice Ship Restaurant, Al Rashidia 1, Ajman. The app opens the live web page (GitHub Pages), and **all data lives in the Google Sheet** - nothing is stored on the phone except the saved login.

## Folders
- `www/` - the web app (`index.html`, `ui-patch.js`, `config.js` with the Google Sheet /exec link, `offline.html`)
- `apps-script/Code.gs` - Google Sheet backend (paste into Extensions > Apps Script, then Deploy > Manage deployments > New version)
- `scripts/prepare-android.py`, `resources/icon.png`, `keystore/` - used by the APK build
- `.github/workflows/` - `pages.yml` publishes `www/` live; `build-apk.yml` builds the signed APK

## Get the APK
Repo > Actions > *Build Android APK* > Run workflow. Download `SpiceShip-Mess-Control.apk` from the run Artifacts or the Releases page. Web-only changes (`www/`) go live through Pages and do not need a new APK.

## Google Sheet
1. Sheet > Extensions > Apps Script > paste `apps-script/Code.gs` > Save.
2. Run `setup` once and allow permissions.
3. Deploy > New deployment > Web app > Execute as: Me, Access: Anyone.
4. Put the `/exec` link in `www/config.js`.

## Home tab
- One ayah of Surah Yaseen per day (Arabic + Urdu), starting from verse 1 and moving to the next verse every day.
- Upcoming prayer (Ajman) shown under the ayah; full times come from the Google Sheet (Khaleej Times, calculated fallback). Admin can adjust minutes per prayer.

## Logins
Set in the `ACCOUNTS` block of `www/index.html`. Admin sees Settings and can delete clients.
