# New restaurant in 5 steps

Everything restaurant-specific lives in **`brand.json`** (names, address, colours, currency, logins, prices) plus one logo file.
The build re-brands the whole app automatically: login screen, header, watermark, app icon, WhatsApp receipt, prayer city, APK name.

## One-time upgrade (do this once, then every new client gets it)
GitHub does not let Claude edit the files in `.github/workflows/`, so do this by hand once:
open `workflow-updates/pages.yml`, copy everything, then open `.github/workflows/pages.yml` > edit > select all > paste > commit.
Same for `workflow-updates/build-apk.yml` > `.github/workflows/build-apk.yml`.

## For each new restaurant
1. **Copy this repo** for the new client (GitHub: *Use this template*, or create a new repo and upload the files). One repo per client keeps data and apps separate.
2. **Edit `brand.json`**: slug, name, full_name, address, app_id (unique, e.g. `com.alnoor.messcontrol`), apk_name, colours, city, logins, prices.
   Also set `"logo": "resources/logo.png"`.
3. **Upload the logo** as `resources/logo.png` (square PNG/JPG, white background is fine). No logo yet? Skip it: an automatic initials logo is made.
4. **Google Sheet**: new Sheet > Extensions > Apps Script > paste `Code.gs` (download it from *Actions > latest run > Artifacts > Google-Sheet-script-Code.gs*, already set for the client's city) > run `setup` > Deploy as Web app > copy the `/exec` link into the repo secret `SHEET_URL` (or into `brand.json` `sheet_url`).
5. **Turn on GitHub Pages** (Settings > Pages > Source: GitHub Actions), then run *Build Android APK*. The APK appears under Releases.

Logins must be lowercase. If a build says *could not find ...*, the app code changed: update `scripts/apply-brand.py`.
