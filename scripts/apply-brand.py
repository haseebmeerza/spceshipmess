"""White-label engine.  Reads brand.json and re-brands the whole app on the build machine.
Nothing in www/ has to be edited by hand for a new restaurant: change brand.json, drop in the logo, run the build."""
import json, os, re, sys, html
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def P(*a): return os.path.join(ROOT, *a)
B = json.load(open(os.environ.get('BRAND_FILE') or P('brand.json'), encoding='utf-8'))

def need(k):
    if not str(B.get(k, '')).strip(): sys.exit('brand.json: "%s" is empty' % k)
    return str(B[k]).strip()
for k in ('slug', 'name', 'full_name', 'address', 'module', 'app_name', 'app_id', 'apk_name', 'city', 'country',
          'country_code', 'currency', 'primary', 'primary_dark', 'logo'):
    need(k)
if not re.fullmatch(r'#[0-9a-fA-F]{6}', B['primary']) or not re.fullmatch(r'#[0-9a-fA-F]{6}', B['primary_dark']):
    sys.exit('brand.json: colours must look like #b91c1c')
if not re.fullmatch(r'[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+', B['app_id']):
    sys.exit('brand.json: app_id must look like com.myrestaurant.messcontrol (lowercase, no spaces)')

# ---------- helpers ----------
def h(s): return html.escape(str(s), quote=True).replace('&#x27;', "&#39;")
def js(s): return str(s).replace('\\', '\\\\').replace("'", "\\'").replace('`', '').replace('${', '')
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, t): open(p, 'w', encoding='utf-8').write(t)
def rep(t, old, new, label, count=None):
    if old not in t: sys.exit('apply-brand: could not find "%s" (%s). The app code changed - update scripts/apply-brand.py' % (label, old[:50]))
    return t.replace(old, new) if count is None else t.replace(old, new, count)
def rrep(t, pat, new, label, flags=0):
    r, n = re.subn(pat, lambda m: new, t, count=1, flags=flags)
    if not n: sys.exit('apply-brand: could not find "%s"' % label)
    return r

A = B['accounts']
for k in ('user_login', 'user_password', 'admin_login', 'admin_password'):
    if A[k] != A[k].lower(): sys.exit('brand.json: accounts.%s must be lowercase (the login screen ignores capitals)' % k)

NAME, FULL, ADDR, MOD = B['name'], B['full_name'], B['address'], B['module']
CITY, COUNTRY, CC, CUR = B['city'], B['country'], B['country_code'], B['currency']
PRIM, DARK = B['primary'].lower(), B['primary_dark'].lower()
PFX = B.get('storage_prefix') or B['slug']
DEV = B.get('developer') or {}
REPO = os.environ.get('GITHUB_REPOSITORY', '')
OLD_PRIM, OLD_DARK = '#b91c1c', '#991b1b'

# ---------- logo ----------
def placeholder_logo(path):
    S = 512
    im = Image.new('RGB', (S, S), 'white'); d = ImageDraw.Draw(im)
    d.ellipse((36, 36, S - 36, S - 36), fill=PRIM)
    d.ellipse((62, 62, S - 62, S - 62), outline='white', width=7)
    ini = ''.join(w[0] for w in NAME.split()[:2]).upper() or '?'
    font = ImageFont.load_default()
    for f in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'):
        if os.path.exists(f): font = ImageFont.truetype(f, 230 if len(ini) < 2 else 190); break
    bb = d.textbbox((0, 0), ini, font=font)
    d.text(((S - (bb[2] - bb[0])) / 2 - bb[0], (S - (bb[3] - bb[1])) / 2 - bb[1]), ini, fill='white', font=font)
    im.save(path)

logo_path = P(B['logo'])
if not os.path.exists(logo_path):
    print('WARNING: %s not found - using an automatic placeholder logo. Upload your logo to that path.' % B['logo'])
    os.makedirs(os.path.dirname(logo_path), exist_ok=True)
    placeholder_logo(logo_path)
os.makedirs(P('resources'), exist_ok=True)
logo = Image.open(logo_path).convert('RGB')
if os.path.abspath(logo_path) != os.path.abspath(P('resources', 'icon.png')):
    logo.save(P('resources', 'icon.png'))        # the Android icon + splash are made from this file
small = logo.copy(); small.thumbnail((320, 320)); small.save(P('www', 'logo.png'), optimize=True)

# ---------- www/index.html ----------
f = P('www', 'index.html'); t = rd(f)
t = rep(t, '<title>Spice Ship - Mess Control</title>', '<title>%s - %s</title>' % (h(NAME), h(MOD)), 'title')
t = rep(t, 'alt="Spice Ship Logo"', 'alt="%s Logo"' % h(NAME), 'logo alt')
t = rep(t, '<div class="login-title">Spice Ship Restaurant</div>', '<div class="login-title">@@FULL@@</div>', 'login title')
t = rep(t, '<div class="login-sub">Al Rashidia 1, Ajman \u2022 Mess Control</div>', '<div class="login-sub">@@ADDR@@ \u2022 @@MOD@@</div>', 'login sub')
t = rep(t, '<h1>Spice Ship <span>\u2022 Al Rashidia 1, Ajman</span></h1>', '<h1>@@NAME@@ <span>\u2022 @@ADDR@@</span></h1>', 'header')
t = rep(t, 'Thank you for choosing *Spice Ship Restaurant (Al Rashidia 1, Ajman)*!', 'Thank you for choosing *@@FULLJ@@ (@@ADDRJ@@)*!', 'whatsapp text')
t = rep(t, "'971' + cleanPhone.substring(1)", "'@@CC@@' + cleanPhone.substring(1)", 'country code')
t = rep(t, 'placeholder="e.g. Al Rashidia 1"', 'placeholder="e.g. @@LOCEX@@"', 'location placeholder')
t = rep(t, 'placeholder="e.g. 971501234567"', 'placeholder="e.g. @@CC@@501234567"', 'phone placeholder')
t = t.replace('Ajman', '@@CITY@@')                    # prayer headings etc.
t = t.replace('AED', '@@CUR@@')                       # every money label
t = rep(t, '<meta name="theme-color" content="#b91c1c">', '<meta name="theme-color" content="@@PRIM@@">', 'theme colour')
t = rep(t, '--primary: #b91c1c;', '--primary: @@PRIM@@;', 'primary colour')
t = rep(t, '--primary-dark: #991b1b;', '--primary-dark: @@DARK@@;', 'dark colour')
t = rep(t, 'linear-gradient(135deg, #991b1b 0%, #b91c1c 100%)', 'linear-gradient(135deg, @@DARK@@ 0%, @@PRIM@@ 100%)', 'login gradient')
t = rep(t, '.text-red { color: var(--primary); }', '.text-red { color: #b91c1c; }', 'balance red')   # money owed stays red for every brand
acc = "const ACCOUNTS = { '%s': { pass: '%s', role: 'user' }, %s'%s': { pass: '%s', role: 'admin' } };" % (
    js(A['user_login']), js(A['user_password']),
    ''.join("'%s': { pass: '%s', role: 'user' }, " % (js(x), js(A['user_password'])) for x in A.get('user_aliases', [])),
    js(A['admin_login']), js(A['admin_password']))
t = rrep(t, r"const ACCOUNTS = \{[^\n]*\};", acc, 'ACCOUNTS')
if PFX != 'spice_ship': t = t.replace('spice_ship_', PFX + '_')
# logo + look injected exactly like the old pages.yml did
t = rrep(t, r"const LOGO_SRC = '[^']*';", "const LOGO_SRC = 'logo.png';", 'LOGO_SRC')
t = rep(t, '</head>', '<style>.login-logo,.header-logo{object-fit:contain!important;border-radius:8px!important;background:#fff}.login-logo{width:150px!important;height:96px!important}.header-logo{width:48px!important;height:32px!important}</style></head>', 'head', 1)
t = rep(t, '</body>', '<script src="ui-patch.js"></script></body>', 'body', 1)
for k, v in {'@@FULLJ@@': js(FULL), '@@ADDRJ@@': js(ADDR), '@@FULL@@': h(FULL), '@@ADDR@@': h(ADDR), '@@NAME@@': h(NAME), '@@MOD@@': h(MOD),
             '@@CC@@': h(CC), '@@LOCEX@@': h(B.get('location_example') or ADDR), '@@CITY@@': h(CITY), '@@CUR@@': h(CUR),
             '@@PRIM@@': PRIM, '@@DARK@@': DARK}.items():
    t = t.replace(k, v)
wr(f, t)

# ---------- www/ui-patch.js ----------
f = P('www', 'ui-patch.js'); t = rd(f)
t = rep(t, r"'Spice Ship Mess Control \u00B7 '", r"'" + js(NAME + ' ' + MOD) + r" \u00B7 '", 'footer name')
dev = ("'Dev: %s <a href=\"tel:%s\">%s</a>'" % (js(DEV['name']), js(DEV['phone']), js(DEV['phone']))) if DEV.get('name') else "''"
t = rep(t, """'Dev: Haseeb Mirza <a href="tel:+971507256801">+971507256801</a>'""", dev, 'developer credit')
if REPO: t = rrep(t, r"var REPO = '[^']*';", "var REPO = '%s';" % js(REPO), 'REPO')
t = rrep(t, r"var PRICES = \{.*?\n  \};", 'var PRICES = %s;' % json.dumps(B.get('prices') or {}), 'PRICES', re.S)
t = rep(t, "u.value = 'spiceship'; p.value = 'spiceship';", "u.value = '%s'; p.value = '%s';" % (js(A['user_login']), js(A['user_password'])), 'user login fill')
t = rep(t, "u.value = 'admin'; p.value = '';", "u.value = '%s'; p.value = '';" % js(A['admin_login']), 'admin login fill')
t = rep(t, '.lg-switch button.on{background:#b91c1c;border-color:#b91c1c;color:#fff}', '.lg-switch button.on{background:%s;border-color:%s;color:#fff}' % (PRIM, PRIM), 'switch colour')
t = rep(t, '#tab-home{--c:#b91c1c}', '#tab-home{--c:%s}' % PRIM, 'home tab colour')
t = t.replace('Ajman', js(CITY))
t = rep(t, '<small>UAE</small>', '<small>%s</small>' % h(COUNTRY), 'country')
if PFX != 'spice_ship': t = t.replace('spice_login_mode', PFX + '_login_mode').replace('spice_ver_cache', PFX + '_ver_cache')
wr(f, t)

# ---------- www/offline.html ----------
f = P('www', 'offline.html'); t = rd(f)
t = rep(t, '<title>Spice Ship</title>', '<title>%s</title>' % h(NAME), 'offline title')
t = rep(t, 'Spice Ship Mess Control needs internet', '%s %s needs internet' % (h(NAME), h(MOD)), 'offline text')
t = t.replace(OLD_PRIM, PRIM)
if REPO:
    o, r = REPO.split('/'); t = rrep(t, r"location\.href='[^']*'", "location.href='https://%s.github.io/%s/'" % (o.lower(), r), 'retry link')
wr(f, t)

# ---------- www/config.js (Google Sheet link) ----------
sheet = os.environ.get('SHEET_URL') or B.get('sheet_url') or ''
if sheet.strip():
    wr(P('www', 'config.js'), 'window.SPICE_CONFIG = { SHEET_URL: "%s" };\n' % sheet.strip().replace('"', ''))

# ---------- capacitor.config.json ----------
f = P('capacitor.config.json'); c = json.load(open(f))
c['appId'], c['appName'], c['backgroundColor'] = B['app_id'], B['app_name'], PRIM
if REPO:
    o, r = REPO.split('/'); c['server']['url'] = 'https://%s.github.io/%s/' % (o.lower(), r)
json.dump(c, open(f, 'w'), indent=2); open(f, 'a').write('\n')

# ---------- Google Sheet script for this client (copy-paste into the new Sheet) ----------
f = P('apps-script', 'Code.gs')
if os.path.exists(f):
    t = rd(f)
    t = t.replace('Spice Ship Mess Control', '%s %s' % (NAME, MOD))
    t = t.replace('prayer-time-uae/ajman', 'prayer-time-uae/' + re.sub(r'[^a-z0-9]+', '-', CITY.lower()).strip('-'))
    t = t.replace('city=Ajman&country=AE', 'city=%s&country=%s' % (CITY.replace(' ', '%20'), B.get('country_iso', 'AE')))
    t = t.replace("var TZ = 'Asia/Dubai';", "var TZ = '%s';" % js(B.get('timezone', 'Asia/Dubai')))
    os.makedirs(P('build'), exist_ok=True); wr(P('build', 'Code.gs'), t)

# ---------- safety net: old restaurant text left behind? ----------
if NAME != 'Spice Ship':
    left = [n for n in ('index.html', 'ui-patch.js', 'offline.html') if 'Spice Ship' in rd(P('www', n))]
    if left: print('WARNING: old name "Spice Ship" still found in', left)
print('Branded for: %s (%s)' % (FULL, B['app_id']))
