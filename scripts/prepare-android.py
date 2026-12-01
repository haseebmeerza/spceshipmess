"""Run after `npx cap add android`: icons, permissions, signing, version."""
import os, re, sys
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
res = os.path.join(root, 'android/app/src/main/res')
icon = Image.open(os.path.join(root, 'resources/icon.png')).convert('RGB')

sizes = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
fg = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}
for d, s in sizes.items():
    folder = os.path.join(res, f'mipmap-{d}')
    os.makedirs(folder, exist_ok=True)
    sq = icon.resize((s, s), Image.LANCZOS)
    sq.save(os.path.join(folder, 'ic_launcher.png'))
    mask = Image.new('L', (s, s), 0)
    from PIL import ImageDraw
    ImageDraw.Draw(mask).ellipse((0, 0, s - 1, s - 1), fill=255)
    rd = Image.new('RGBA', (s, s)); rd.paste(sq, (0, 0), mask)
    rd.save(os.path.join(folder, 'ic_launcher_round.png'))
    # adaptive foreground: logo inside the safe zone (66%) on transparent canvas
    big = fg[d]; inner = int(big * 0.62)
    canvas = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    lg = icon.resize((inner, inner), Image.LANCZOS)
    m2 = Image.new('L', (inner, inner), 0)
    ImageDraw.Draw(m2).ellipse((0, 0, inner - 1, inner - 1), fill=255)
    canvas.paste(lg, ((big - inner) // 2, (big - inner) // 2), m2)
    canvas.save(os.path.join(folder, 'ic_launcher_foreground.png'))
# adaptive icon xml -> red background + logo foreground
any_dir = os.path.join(res, 'mipmap-anydpi-v26'); os.makedirs(any_dir, exist_ok=True)
for n in ('ic_launcher', 'ic_launcher_round'):
    open(os.path.join(any_dir, n + '.xml'), 'w').write(
        '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
        '  <background android:drawable="@color/ic_launcher_background"/>\n'
        '  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
vals = os.path.join(res, 'values'); os.makedirs(vals, exist_ok=True)
open(os.path.join(vals, 'ic_launcher_background.xml'), 'w').write(
    '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#B91C1C</color>\n</resources>\n')

# Manifest permissions (camera for client photos, internet for Google Sheet)
mp = os.path.join(root, 'android/app/src/main/AndroidManifest.xml')
m = open(mp, encoding='utf-8').read()
perms = ['android.permission.INTERNET', 'android.permission.CAMERA']
add = ''.join(f'    <uses-permission android:name="{p}" />\n' for p in perms if p not in m)
add += '    <uses-feature android:name="android.hardware.camera" android:required="false" />\n' if 'hardware.camera' not in m else ''
m = m.replace('</manifest>', add + '</manifest>')
if 'android:screenOrientation' not in m:
    m = m.replace('<activity', '<activity\n            android:screenOrientation="portrait"', 1)
open(mp, 'w', encoding='utf-8').write(m)

# Signing + version
bg = os.path.join(root, 'android/app/build.gradle')
g = open(bg, encoding='utf-8').read()
run = os.environ.get('GITHUB_RUN_NUMBER', '1')
g = re.sub(r'versionCode \d+', f'versionCode {run}', g)
g = re.sub(r'versionName "[^"]*"', 'versionName "1.0.' + run + '"', g)
if 'spiceship.jks' not in g:
    g += '''
android {
    signingConfigs {
        release {
            storeFile file("$rootDir/../keystore/spiceship.jks")
            storePassword "SpiceShip2026Key"
            keyAlias "spiceship"
            keyPassword "SpiceShip2026Key"
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
        }
    }
}
'''
open(bg, 'w', encoding='utf-8').write(g)
print('Android project prepared. versionCode', run)
