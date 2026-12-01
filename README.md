# Spice Ship Mess Control - Android App

Native Android app (Capacitor) built from the Spice Ship web app. Data saves on the phone and syncs to Google Sheet.

## Get the APK (3 steps)
1. Create a **private** GitHub repo and upload everything in this folder (keep the `.github` folder).
2. Open the repo > **Actions** tab. The "Build Android APK" job starts by itself (about 5-8 minutes).
3. Download `SpiceShip-Mess-Control.apk` from the run's **Artifacts**, or from the repo's **Releases** page.

Every later push builds a new APK with a higher version number, signed with the same key, so it installs over the old one.

## Google Sheet
1. New Google Sheet > Extensions > Apps Script > paste `apps-script/Code.gs`.
2. Deploy > New deployment > Web app > Execute as: Me, Access: Anyone > copy the `/exec` URL.
3. In the app, log in as admin > Sync > paste URL > Save URL.

## Logins
Set in `www/index.html` (ACCOUNTS block). Admin sees Sheet settings and can delete clients.

## Home tab
- Daily ayat: 3 ayat of Surah Yaseen (Arabic + Urdu, Irfan-ul-Quran), changes every day, reference shown small at the bottom. Loaded from the website once, then saved on the phone.
- Prayer times for Ajman: UAE calculation method, saved on the phone for the whole month so it works offline and refreshes by itself. Admin can adjust each prayer by +/- minutes (Sync screen) to match the mosque/Awqaf timetable.
