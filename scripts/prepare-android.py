"""Run after `npx cap add android`: icons, permissions, signing, version."""
import os, re
from PIL import Image, ImageDraw

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
res = os.path.join(root, 'android/app/src/main/res')
icon = Image.open(os.path.join(root, 'resources/icon.png')).convert('RGB')

sizes = {'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}
fg = {'mdpi': 108, 'hdpi': 162, 'xhdpi': 216, 'xxhdpi': 324, 'xxxhdpi': 432}

def on_white(size, scale):
    """Whole logo (never cropped) centred on a white square."""
    canvas = Image.new('RGB', (size, size), (255, 255, 255))
    inner = int(size * scale)
    lg = icon.resize((inner, inner), Image.LANCZOS)
    canvas.paste(lg, ((size - inner) // 2, (size - inner) // 2))
    return canvas

for d, s in sizes.items():
    folder = os.path.join(res, f'mipmap-{d}')
    os.makedirs(folder, exist_ok=True)
    on_white(s, 1.0).save(os.path.join(folder, 'ic_launcher.png'))
    rd = on_white(s, 0.80).convert('RGBA')
    mask = Image.new('L', (s, s), 0)
    ImageDraw.Draw(mask).ellipse((0, 0, s - 1, s - 1), fill=255)
    rd.putalpha(mask)
    rd.save(os.path.join(folder, 'ic_launcher_round.png'))
    big = fg[d]; inner = int(big * 0.66)
    canvas = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    canvas.paste(icon.resize((inner, inner), Image.LANCZOS), ((big - inner) // 2, (big - inner) // 2))
    canvas.save(os.path.join(folder, 'ic_launcher_foreground.png'))

any_dir = os.path.join(res, 'mipmap-anydpi-v26'); os.makedirs(any_dir, exist_ok=True)
for n in ('ic_launcher', 'ic_launcher_round'):
    with open(os.path.join(any_dir, n + '.xml'), 'w') as f:
        f.write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
                '  <background android:drawable="@color/ic_launcher_background"/>\n'
                '  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>\n</adaptive-icon>\n')
vals = os.path.join(res, 'values'); os.makedirs(vals, exist_ok=True)
with open(os.path.join(vals, 'ic_launcher_background.xml'), 'w') as f:
    f.write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n  <color name="ic_launcher_background">#FFFFFF</color>\n</resources>\n')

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
