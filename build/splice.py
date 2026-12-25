import os
import re

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# ---- the launch switch ----
# False: / is the dashboard and the new home page is the unlisted /home-draft-1.
# True:  / is the new home page, the dashboard moves to /classic, and /classic, /spectate and /br get semester 2's data too.
#        It refuses to build until build/sem2.json has a timetable, so nobody is told they have a free day.
# ?data=sem1 opens semester 1 on the new page either way. To rehearse, without touching public/:
#   LAUNCH_TO=<a folder> LAUNCH_SEM2=<a filled-in copy of sem2.json> python3 build/splice.py
LAUNCH = False
# ---- the waiting page ----
# True: / is build/teaser_template.html (one picture, public/teaser.webp, and a countdown; no words) and /classic, /spectate, /br and /dashboard-app-preview lead to it,
#       so nobody takes Semester 1's classes for Semester 2's. The team's /home-draft-1 and /map-draft-1 stay open, and the waiting
#       page never mentions them. Turning LAUNCH on ends this by itself.
TEASER = True
PUB = os.environ.get('LAUNCH_TO') or BASE + '/public'
if os.environ.get('LAUNCH_TO'): LAUNCH = True
TEASER = TEASER and not LAUNCH
SEM2 = os.environ.get('LAUNCH_SEM2') or BASE + '/build/sem2.json'

template = open(BASE + '/build/index_template_dashboard.html', 'r', encoding='utf-8').read()
data_js = open(BASE + '/build/thirty_data.js', 'r', encoding='utf-8').read()
app_js = open(BASE + '/build/app3.js', 'r', encoding='utf-8').read()
# Read-only Firestore listener shared by every student-facing page (main app + spectate) — see its
# own header comment for why it's a separate <script type="module"> rather than sharing scope with
# app3.js/spectate.js. build/br.js (the write-capable authoring tool) does NOT use this file.
live_overlay_js = open(BASE + '/build/live_overlay_bridge.js', 'r', encoding='utf-8').read()
# Creator-only Kaizen cloud bridge (main dashboard only; inert for everyone else) — see its header.
kaizen_bridge_js = open(BASE + '/build/kaizen_bridge.js', 'r', encoding='utf-8').read()
# Shared by the two sub-pages only (/spectate, /br) — the schedule/cohort/room engine, the cohort
# picker built on it, and the themed look (same colour themes + Theme A/B as the dashboard).
engine_js = open(BASE + '/build/engine.js', 'r', encoding='utf-8').read()
import json as _json
_sem2 = {k: v for k, v in _json.load(open(SEM2, 'r', encoding='utf-8')).items() if k[0] != '_'}
if LAUNCH:
    if not any(_sem2['timetable'].values()): raise SystemExit('splice.py: LAUNCH is on, but sem2.json has no timetable yet')
    _all = _json.load(open(BASE + '/build/thirty_data.json', 'r', encoding='utf-8')); _el = _sem2.get('hsElectives') or {}
    _all.update({k: v for k, v in _sem2.items() if k not in ('hsElectives', 'courseNames')}); _all['courseNames'].update(_sem2['courseNames'])
    for _e, _s in _all['roster'].items(): _s.pop('hs113Group', None); _s['hsElective'] = _el.get(_e)
    data_js = 'var THIRTY_DATA = ' + _json.dumps(_all, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n'
picker_js = open(BASE + '/build/picker.js', 'r', encoding='utf-8').read()
monthpick_js = open(BASE + '/build/monthpick.js', 'r', encoding='utf-8').read()
monthpick_css = open(BASE + '/build/monthpick.css', 'r', encoding='utf-8').read()
sub_theme_css = open(BASE + '/build/sub_theme.css', 'r', encoding='utf-8').read()

# Paper Dark is generated from Paper, so the two can never drift apart: every Paper rule is copied with its colours
# mapped by DARK_MAP, then build/paper_dark.css adds the hand-tuned extras. Change Paper's look and Dark follows.
DARK_MAP = {
  '#ffffff':'#241b1f', '#1c1714':'#f4e9e3', '#443b36':'#d5c6bf', '#6a5f58':'#a99a93', '#5c514a':'#b6a79f', '#7a6e66':'#97897f',
  '#e6dfd9':'#3d3034', '#f6f1ec':'#2e2328', '#faf6f2':'#2a2025', '#efe8e2':'#352a2e', '#f3ece6':'#32272c', '#d9cfc7':'#4a3c40',
  '#fbf8f5':'#2a2025', '#f8f8f7':'#1e1619', '#f6f5f3':'#1e1619',
  '#9d174d':'#f9a8c4', '#db2777':'#f472b6', '#f43f5e':'#fb7185', '#e11d48':'#fb7185', '#be123c':'#fda4af', '#b91c1c':'#fca5a5',
  '#7e2a5e':'#e3a6d0', '#8a3b2a':'#e8a98f', '#5f6f2a':'#c5d08a', '#b45309':'#f0b775', '#854d0e':'#e6bf7e', '#c2410c':'#f2a66f', '#92400e':'#e6b37e',
  '#fbe4ec':'#43222f', '#f3c3d3':'#6a3448', '#f8e6dd':'#40291f', '#ecc9b8':'#664233', '#f6e4ee':'#3f2536', '#e9c5d9':'#65385a',
  '#f5f5e8':'#2e3120', '#dfe3bd':'#4b5230', '#eef0d9':'#333822', '#fff1f2':'#43222f', '#fff5f5':'#43222f', '#ffe4e6':'#4f2636',
  '#fecdd3':'#6a3448', '#fee2e2':'#4a2226', '#fef3c7':'#43351a', '#fde68a':'#6b5525', '#f0b6c9':'#7d4459',
  '#fbd5e0':'#4a2435', '#f29ab5':'#7d3552',
  '#c9b9ae':'#4a3c40', '#e6dbd3':'#171114',
  '#166534':'#d4dc9f',
}
def _dark_body(body):
    def one(part):
        part = re.sub(r'#[0-9a-fA-F]{6}\b', lambda m: DARK_MAP.get(m.group(0).lower(), m.group(0)), part)
        part = re.sub(r'rgba\(17,\s*18,\s*19,\s*([.\d]+)\)', lambda m: 'rgba(0,0,0,%.2f)' % min(.9, float(m.group(1)) * 2.4), part)
        # a translucent white surface is still a sheet: only faint highlights stay white
        part = re.sub(r'rgba\(255,\s*255,\s*255,\s*([.\d]+)\)', lambda m: 'rgba(36,27,31,%s)' % m.group(1) if float(m.group(1)) >= .5 else m.group(0), part)
        part = part.replace('rgba(70,48,36,', 'rgba(0,0,0,').replace('rgba(225,29,72,', 'rgba(251,113,133,')
        return part
    return ''.join(p if p.startswith('url("data:') else one(p) for p in re.split(r'(url\("data:[^"]*"\))', body))
def _dark_rules(css):
    out, i = [], 0
    while True:
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].rsplit(';', 1)[-1].strip()
        depth, k = 1, j + 1
        while depth and k < len(css):
            depth += (css[k] == '{') - (css[k] == '}')
            k += 1
        body = css[j + 1:k - 1]
        i = k
        if head.startswith('@media') or head.startswith('@supports'):
            inner = _dark_rules(body)
            if inner: out.append(head + '{' + inner + '}')
        elif not head.startswith('@'):
            sels = [x.strip() for x in head.split(',') if 'data-theme="paper"' in x]
            if sels: out.append(','.join(sels).replace('data-theme="paper"', 'data-theme="paper-dark"') + '{' + _dark_body(body) + '}')
    return '\n'.join(out)
def paper_dark_css(css):
    return _dark_rules(re.sub(r'/\*.*?\*/', '', css, flags=re.S)) + '\n' + paper_dark_extra
paper_dark_extra = open(BASE + '/build/paper_dark.css', 'r', encoding='utf-8').read()
import json as _json
# /spectate and /br get the dashboard's footer. Everything is read from the dashboard's own sources (its footer text and
# overrides in app3.js, ROLES in the template, its footer styles), so the three pages cannot drift apart. Person cards
# only exist on the dashboard, so names are plain text here.
def _rules_with(css, token):
    out, i = [], 0
    while True:
        j = css.find('{', i)
        if j < 0: break
        head = css[i:j].rsplit(';', 1)[-1].strip()
        depth, k = 1, j + 1
        while depth and k < len(css):
            depth += (css[k] == '{') - (css[k] == '}')
            k += 1
        body = css[j + 1:k - 1]
        i = k
        if head.startswith('@media') or head.startswith('@supports'):
            inner = _rules_with(body, token)
            if inner: out.append(head + '{' + inner + '}')
        elif not head.startswith('@') and any(t in head for t in token):
            out.append(head + '{' + body + '}')
    return '\n'.join(out)
def site_footer():
    roles = re.search(r'var ROLES = \{(.*?)\n\};', template, flags=re.S).group(1)
    roles = re.sub(r'//[^\n]*', '', roles)
    def role(name):
        m = re.search(name + r"\s*:\s*\[(.*?)\]", roles, flags=re.S)
        return re.findall(r"'([0-9A-Z]+)'", m.group(1)) if m else []
    def pairs(name):
        m = re.search(r'var ' + name + r' = \{(.*?)\}', app_js, flags=re.S)
        return dict(re.findall(r"'?([\w-]+)'?\s*:\s*'([^']*)'", m.group(1))) if m else {}
    short, tags, names = pairs('BRANCH_SHORT_DISPLAY'), pairs('CONTRIBUTOR_TAG_OVERRIDE'), pairs('CONTRIBUTOR_NAME_OVERRIDE')
    data = _json.load(open(BASE + '/build/thirty_data.json', 'r', encoding='utf-8'))
    entries = role('contributor')
    for r in data.get('scheduleVerifications', []):
        if r['verifiedBy'] not in entries: entries.append(r['verifiedBy'])
    creators = role('creator')
    proper = lambda n: re.sub(r"(^|[\s.'-])(\S)", lambda m: m.group(1) + m.group(2).upper(), ' '.join(n.split()).lower())
    people = []
    for e in entries:
        st = data['roster'].get(e)
        if st and e not in creators:
            people.append((names.get(e) or proper(st['name']), tags.get(e) or short.get(st['branch'], st['branch'])))
    people.sort(key=lambda p: p[0])
    rows = ''.join('<div class="contributor-row"><span class="contributor-row-branch">%s</span><span class="contributor-row-heart">&#10084;</span><span class="contributor-name-link">%s</span></div>' % (b, n) for n, b in people)
    grab = lambda cls: re.search(r"'<div class=\"" + cls + r"\">(.*?)</div>'", app_js).group(1).replace("\\'", "'")
    return ('<footer class="appfoot"><div class="foot-credit">Made with <span class="heart">&#10084;</span> by <span class="contributor-name-link">Yatharth Shrivastava</span></div>'
            '<details class="foot-contributors"><summary>&#11088; Contributors <span class="foot-contributors-count">%d</span><span class="foot-contributors-chevron">&#8250;</span></summary>'
            '<div class="foot-contributors-list">%s</div></details>'
            '<details class="foot-more"><summary>Sources &amp; disclaimer</summary><div class="foot-sources">%s</div><div class="foot-disclaimer">%s</div></details></footer>'
            % (len(people), rows, grab('foot-sources'), grab('foot-disclaimer')))
site_footer_html = site_footer()
sub_theme_css += '\n' + _rules_with(re.sub(r'/\*.*?\*/', '', ''.join(re.findall(r'<style[^>]*>(.*?)</style>', template, flags=re.S)), flags=re.S), ['footer.appfoot', '.contributor-name-link'])
sub_theme_css += '\nfooter.appfoot span.contributor-name-link{ cursor:default; text-decoration:none; }\n'
template = template.replace('/*__PAPER_DARK_CSS__*/', paper_dark_css(''.join(re.findall(r'<style[^>]*>(.*?)</style>', template, flags=re.S))))
sub_theme_css += '\n' + paper_dark_css(sub_theme_css)
diwali_css = open(BASE + '/build/diwali.css', 'r', encoding='utf-8').read()
diwali_js = open(BASE + '/build/diwali.js', 'r', encoding='utf-8').read()
template = template.replace('/*__DIWALI_CSS__*/', diwali_css).replace('/*__DIWALI_JS__*/', diwali_js)
sub_theme_css += '\n' + diwali_css
sub_theme_css += '\n' + monthpick_css   # the month picker's styles ride along for /spectate and /br


# Boot splash shared by the dashboard, /spectate and /br (the dashboard has no page label; the sub pages name themselves
# under the mark).
splash_html = open(BASE + '/build/splash.html', 'r', encoding='utf-8').read()


def with_splash(html, label_html=''):
    if '<!--__SPLASH__-->' not in html:
        raise SystemExit('splice.py: a page is missing the <!--__SPLASH__--> marker — aborting')
    return html.replace('<!--__SPLASH__-->', splash_html.replace('__SPLASH_LABEL_HTML__', label_html).replace('__SPLASH_WIDGETS_JSON__', _json.dumps(SPLASH_WIDGETS, ensure_ascii=False)).replace('__SPLASH_QUOTES_JSON__', _json.dumps(QUOTES, ensure_ascii=False)))


import json as _json
_data = _json.load(open(BASE + '/build/thirty_data.json', 'r', encoding='utf-8'))
# The loader numbers come from the engine itself (build/loader_counts.js), not from a second way of counting the raw data
import subprocess as _sp
_counts = _json.loads(_sp.run(['node', BASE + '/build/loader_counts.js'], check=True, capture_output=True, text=True).stdout)
_n_students = _counts['students']
_groups = ['G%d' % (i + 1) for i in range(_counts['groups'])]   # one dot column per group
_n_rooms = _counts['rooms']
_branches = _counts['branches']                                   # display names, already MCB -> MnC
_n_reps = _counts['reps']
_short = lambda b: b

# Spectate: one dot per (group column x 4 rows), lighting up column by column; counters tick up to the real totals
SPECTATE_WIDGET = ('  <!--bl-load--><div class="bl-load"><div class="bl-dots">'
    + ''.join('<i style="--c:%d;--r:%d"></i>' % (i % len(_groups), i // len(_groups)) for i in range(len(_groups) * 4))
    + '</div><div class="bl-stats"><b style="--to:%d"></b> students &middot; <b style="--to:%d;--d:.4s"></b> groups &middot; <b style="--to:%d;--d:.6s"></b> rooms</div></div><!--/bl-load-->\n'
    % (_n_students, len(_groups), _n_rooms))
# BR Tools: the branch codes appear one by one, then a pulsing line (this loader really is waiting for the Google sign-in)
BR_WIDGET = ('  <!--bl-load--><div class="bl-load"><div class="bl-chips">'
    + ''.join('<i style="--i:%d">%s</i>' % (i, _short(b)) for i, b in enumerate(_branches))
    + '</div><div class="bl-stats bl-status"><u></u><span>restoring sign-in &middot; <b style="--to:%d"></b> branch reps</span></div></div><!--/bl-load-->\n' % _n_reps)
SPLASH_WIDGETS = {'/spectate': SPECTATE_WIDGET.strip('\n'), '/br': BR_WIDGET.strip('\n')}

# Quotes for the dashboard loader. Only ones with well-documented attribution (several popular "quotes" are misattributed —
# e.g. Durant's line is often credited to Aristotle — so those are credited correctly or left out).
QUOTES = [
    ["The important thing is not to stop questioning.", "Albert Einstein"],
    ["Imagination is more important than knowledge.", "Albert Einstein"],
    ["I have no special talents. I am only passionately curious.", "Albert Einstein"],
    ["If I have seen further, it is by standing on the shoulders of giants.", "Isaac Newton"],
    ["Premature optimization is the root of all evil.", "Donald Knuth"],
    ["Talk is cheap. Show me the code.", "Linus Torvalds"],
    ["Simplicity is prerequisite for reliability.", "Edsger W. Dijkstra"],
    ["The best way to predict the future is to invent it.", "Alan Kay"],
    ["A journey of a thousand miles begins with a single step.", "Lao Tzu"],
    ["Fall seven times, stand up eight.", "Japanese proverb"],
    ["We are what we repeatedly do. Excellence, then, is not an act, but a habit.", "Will Durant"],
    ["The only way to do great work is to love what you do.", "Steve Jobs"],
    ["Genius is one percent inspiration and ninety-nine percent perspiration.", "Thomas Edison"],
    ["There is no royal road to geometry.", "Euclid"],
    ["The first principle is that you must not fool yourself — and you are the easiest person to fool.", "Richard Feynman"],
    ["What I cannot create, I do not understand.", "Richard Feynman"],
    ["Science is a way of thinking much more than it is a body of knowledge.", "Carl Sagan"],
    ["Nothing in life is to be feared, it is only to be understood.", "Marie Curie"],
    ["The function of education is to teach one to think intensively and to think critically.", "Martin Luther King Jr."],
    ["Arise, awake, and stop not till the goal is reached.", "Swami Vivekananda"],
    ["You have to dream before your dreams can come true.", "A. P. J. Abdul Kalam"],
    ["Any sufficiently advanced technology is indistinguishable from magic.", "Arthur C. Clarke"],
    ["Debugging is twice as hard as writing the code in the first place.", "Brian Kernighan"],
    ["Mathematics is the queen of the sciences.", "Carl Friedrich Gauss"],
    ["Programs must be written for people to read, and only incidentally for machines to execute.", "Abelson & Sussman"],
]
DASHBOARD_LABEL = '  <div class="bl-quote"></div>\n'   # filled by the splash script with a random quote

SPECTATE_LABEL = '  <div class="bl-sub"><span><b>&#128301;</b> Spectate</span></div>\n' + SPECTATE_WIDGET
BR_LABEL = '  <div class="bl-sub"><span><b>&#128736;&#65039;</b> BR Tools</span></div>\n' + BR_WIDGET


def inject_shared(html, label):
    for ph, val in [('/*__SUB_THEME_CSS__*/', sub_theme_css), ('/*__ENGINE_JS__*/', engine_js), ('/*__PICKER_JS__*/', picker_js), ('/*__MONTHPICK_JS__*/', monthpick_js)]:
        if ph not in html:
            raise SystemExit('splice.py: ' + label + ' is missing ' + ph + ' — aborting')
        html = html.replace(ph, val)
    return html

out = with_splash(template, DASHBOARD_LABEL).replace('/*__THIRTY_DATA__*/', data_js)
out = out.replace('/*__APP_JS__*/', app_js)
out = out.replace('/*__LIVE_OVERLAY_JS__*/', live_overlay_js)
out = out.replace('/*__KAIZEN_BRIDGE_JS__*/', kaizen_bridge_js)
out = out.replace('/*__MONTHPICK_CSS__*/', monthpick_css).replace('/*__MONTHPICK_JS__*/', monthpick_js)
import time as _time
out = out.replace('__DEV_BUILD_TOKEN__', str(int(_time.time())))

if '/*__THIRTY_DATA__*/' in out or '/*__APP_JS__*/' in out or '/*__LIVE_OVERLAY_JS__*/' in out or '/*__KAIZEN_BRIDGE_JS__*/' in out or '/*__MONTHPICK_JS__*/' in out or '/*__MONTHPICK_CSS__*/' in out:
    raise SystemExit('splice.py: a placeholder was not replaced — aborting')

if LAUNCH: out = out.replace('<title>', '<meta name="robots" content="noindex">\n<title>', 1)
if TEASER:
    _start = _sem2['calendar']['classesStart']
    _t = open(BASE + '/build/teaser_template.html', 'r', encoding='utf-8').read()
    _t = _t.replace('__START__', _start)
    # It must not give the new page away: no campus, no 3D code, no drafts.
    if re.search(r'draft-1|campus|WORLD|__START__', _t, re.I): raise SystemExit('splice.py: the waiting page gives something away: ' + re.search(r'draft-1|campus|WORLD|__\w+__', _t, re.I).group(0))
    with open(PUB + '/index.html', 'w', encoding='utf-8') as f: f.write(_t)
    print('wrote', PUB + '/index.html', 'size:', len(_t))
TO_TEASER = '<!DOCTYPE html>\n<html lang="en">\n<meta charset="UTF-8">\n<meta name="robots" content="noindex">\n<title>THIRTY@RPR</title>\n<meta http-equiv="refresh" content="0; url=/">\n<script>location.replace(\'/\');</script>\n<p><a href="/">THIRTY@RPR</a></p>\n</html>\n'
def closed(html, name):   # the page as it was is kept in .built/ (never published) so the tests still check it
    os.makedirs(BASE + '/.built', exist_ok=True)
    with open(BASE + '/.built/' + name, 'w', encoding='utf-8') as f: f.write(html)
    return TO_TEASER
if TEASER: out = closed(out, 'index.html')
for target in ([PUB + '/classic.html'] if LAUNCH else [PUB + '/classic.html', PUB + '/dashboard-app-preview.html'] if TEASER else [PUB + '/index.html', PUB + '/dashboard-app-preview.html']):
    with open(target, 'w', encoding='utf-8') as f:
        f.write(out)
    print('wrote', target, 'size:', len(out))

# Spectate: a separate, unauthenticated, no-login page — its own template/script, but the same
# thirty_data.js blob (already fully client-embedded with no login gate on the data itself, so this
# introduces no new privacy exposure). Kept out of the main app entirely; not linked from it yet.
spectate_template = open(BASE + '/build/spectate_template.html', 'r', encoding='utf-8').read()
spectate_template = spectate_template.replace('/*__DIWALI_JS__*/', diwali_js)
spectate_template = re.sub(r'<footer>.*?</footer>', lambda m: site_footer_html, spectate_template, flags=re.S)
spectate_js = open(BASE + '/build/spectate.js', 'r', encoding='utf-8').read()
spectate_out = with_splash(inject_shared(spectate_template, 'spectate'), SPECTATE_LABEL).replace('/*__THIRTY_DATA__*/', data_js)
spectate_out = spectate_out.replace('/*__SPECTATE_JS__*/', spectate_js)
if '/*__THIRTY_DATA__*/' in spectate_out or '/*__SPECTATE_JS__*/' in spectate_out:
    raise SystemExit('splice.py: a spectate placeholder was not replaced — aborting')
spectate_out = spectate_out.replace('/*__LIVE_OVERLAY_JS__*/', live_overlay_js)
if '/*__LIVE_OVERLAY_JS__*/' in spectate_out:
    raise SystemExit('splice.py: spectate\'s live-overlay placeholder was not replaced — aborting')
if TEASER: spectate_out = closed(spectate_out, 'spectate.html')
spectate_target = PUB + '/spectate.html'
with open(spectate_target, 'w', encoding='utf-8') as f:
    f.write(spectate_out)
print('wrote', spectate_target, 'size:', len(spectate_out))
os.makedirs(PUB + '/spectate', exist_ok=True)
with open(PUB + '/spectate/index.html', 'w', encoding='utf-8') as f:
    f.write(spectate_out)

# /br — Branch Rep live schedule-overlay tool. Its own template/script, own Firestore write access
# (unlike spectate/main app, which only ever read scheduleOverlay); a separate, non-linked page at
# /br the same way /spectate launched non-linked. Reuses thirty_data.js for roster/branchNames/
# batchReps lookups (permission checks, scope pickers) — same no-new-privacy-exposure reasoning as
# spectate's reuse of it.
br_template = open(BASE + '/build/br_template.html', 'r', encoding='utf-8').read()
br_template = br_template.replace('/*__DIWALI_JS__*/', diwali_js)
br_template = re.sub(r'<footer>.*?</footer>', lambda m: site_footer_html, br_template, flags=re.S)
br_js = open(BASE + '/build/br.js', 'r', encoding='utf-8').read()
br_out = with_splash(inject_shared(br_template, '/br'), BR_LABEL).replace('/*__THIRTY_DATA__*/', data_js)
br_out = br_out.replace('/*__BR_JS__*/', br_js)
if '/*__THIRTY_DATA__*/' in br_out or '/*__BR_JS__*/' in br_out:
    raise SystemExit('splice.py: a /br placeholder was not replaced — aborting')
os.makedirs(PUB + '/br', exist_ok=True)
if TEASER: br_out = closed(br_out, 'br.html')
br_target = PUB + '/br/index.html'
with open(br_target, 'w', encoding='utf-8') as f:
    f.write(br_out)
print('wrote', br_target, 'size:', len(br_out))

# /kaizen — creator-only list of Kaizen users (Google sign-in gate; the list itself is the live /kaizenUsers
# collection). Embeds only the roster fields its table shows, from the same roster the dashboard ships.
import json
_d = json.load(open(BASE + '/build/thirty_data.json', 'r', encoding='utf-8'))
_members = sorted({e for c in _d.get('sequentialCourses', []) if c.get('kaizen') for e in c.get('students', [])})
_students = {e: {'name': s.get('name'), 'branch': s.get('branch'), 'division': s.get('division'), 'group': s.get('academicGroup'),
                 'ismp': s.get('ismpGroup'), 'mentor': s.get('mentor'), 'hs': s.get('hsElective')}
             for e, s in _d['roster'].items()}
kz_template = open(BASE + '/build/kaizen_admin_template.html', 'r', encoding='utf-8').read()
kz_out = inject_shared(kz_template, '/kaizen') if '/*__ENGINE_JS__*/' in kz_template else kz_template.replace('/*__SUB_THEME_CSS__*/', sub_theme_css)
kz_out = kz_out.replace('/*__KAIZEN_ROSTER__*/', json.dumps({'students': _students, 'members': _members}, ensure_ascii=False, separators=(',', ':')))
if '/*__' in kz_out:
    raise SystemExit('splice.py: a /kaizen placeholder was not replaced — aborting')
os.makedirs(PUB + '/kaizen', exist_ok=True)
with open(PUB + '/kaizen/index.html', 'w', encoding='utf-8') as f:
    f.write(kz_out)
print('wrote', PUB + '/kaizen/index.html', 'size:', len(kz_out))

# /home-draft-1 — the team's draft of a new home page (every feature as its own app). Not linked from the dashboard yet.
# The people in build/team.json are shown in its Team app and written to CONTRIBUTORS.md, so the two always agree.
_team = json.load(open(BASE + '/build/team.json', 'r', encoding='utf-8'))
_data_people = [[n, b] for b, n in re.findall(r'<span class="contributor-row-branch">(.*?)</span>.*?<span class="contributor-name-link">(.*?)</span>', site_footer_html)]
home_out = open(BASE + '/build/home_template.html', 'r', encoding='utf-8').read()
import share
_read = lambda f: open(BASE + '/build/' + f, 'r', encoding='utf-8').read()
_dash = _read('index_template_dashboard.html')
# Its data is semester 2 only (build/sem2.json over what doesn't change by semester). Semester 1 goes to a file of its own, read only with ?data=sem1.
_new = {k: v for k, v in _sem2.items() if k != 'hsElectives'}
_old = json.load(open(BASE + '/build/thirty_data.json', 'r', encoding='utf-8'))
_old['sequentialCourses'] = []; _old['debug'] = True   # nobody's personal courses, in either semester
_js = lambda d: 'var THIRTY_DATA = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n'
os.makedirs(PUB + '/home', exist_ok=True)
open(PUB + '/home/sem1.js', 'w', encoding='utf-8').write(_js(_old))
_keep = {k: _old[k] for k in ('meta', 'branchNames', 'venueLegend', 'batchReps')}
_keep['roster'] = {e: {k: v for k, v in s.items() if k not in ('hsElective', 'hs113Group')} for e, s in _old['roster'].items()}
_keep['mess'] = dict(_old['mess'], menus=[m for m in _old['mess']['menus'] if m['validTo'] >= _new['calendar']['rangeStart']])
for _e, _c in (_sem2.get('hsElectives') or {}).items(): _keep['roster'][_e]['hsElective'] = _c
home_data_js = _js({**_keep, **_new})
for _ph, _val in [('/*__HOME_CSS__*/', open(BASE + '/build/home.css', 'r', encoding='utf-8').read()),
                  ('/*__THIRTY_DATA__*/', home_data_js), ('/*__ENGINE_JS__*/', engine_js), ('/*__HOME_JS__*/', _read('native.js') + _read('home.js')),
                  ('/*__SHARED_JS__*/', share.home_shared(_read('app3.js'))), ('/*__EMBED_JS__*/', share.home_embed(_read, sub_theme_css)), ('/*__KAIZEN_BRIDGE_JS__*/', _read('kaizen_bridge.js')),
                  ('/*__ROLES__*/', share.dashboard_bit(_dash, 'var ROLES = {', '\n};')), ('/*__FAST_OVERLAY__*/', share.dashboard_bit(_dash, 'window.__overlayFast = (function(){', '\n})();')),
                  ('/*__WORLD_JS__*/', open(BASE + '/build/icons.js', 'r', encoding='utf-8').read() + open(BASE + '/build/stars.js', 'r', encoding='utf-8').read() + open(BASE + '/build/sky.js', 'r', encoding='utf-8').read() + open(BASE + '/build/world.js', 'r', encoding='utf-8').read()),
                  ('/*__TEAM_JSON__*/null', json.dumps({'people': _team['people'], 'data': _data_people}, ensure_ascii=False).replace('</', '<\\/')),
                  ('/*__LIVE_OVERLAY_JS__*/', live_overlay_js)]:
    if _ph not in home_out:
        raise SystemExit('splice.py: the home draft is missing ' + _ph + ' — aborting')
    home_out = home_out.replace(_ph, _val)
if TEASER:   # no old dashboard to fall back on while the waiting page is up
    for _a, _b in [(' <a class="more" href="__CLASSIC__">Classic dashboard</a>', ''), (' and reload, or try the <a href="__CLASSIC__">classic dashboard</a>.', ' and reload.'),
                   ('<h2>Having trouble with this page?</h2><p>The <a href="__CLASSIC__">classic dashboard</a> is lighter and shows the same timetable with the same live changes, so you can use either one.</p>', ''),
                   ('<a class="trouble late" href="__CLASSIC__">Page not loading? Open the classic dashboard</a>', '<a class="trouble late" href="/home-draft-1">Page not loading? Tap to try again</a>')]:
        if home_out.count(_a) != 1: raise SystemExit('splice.py: the home draft has no single ' + _a)
        home_out = home_out.replace(_a, _b)
home_out = home_out.replace('__CLASSIC__', '/classic' if LAUNCH else '/').replace('__MANIFEST__', '/manifest.webmanifest' if LAUNCH else '/manifest-campus.webmanifest')
if LAUNCH:
    for _a, _b in [('<meta name="robots" content="noindex">\n', ''), ('<title>THIRTY@RPR — Home (draft)</title>', '<title>THIRTY@RPR</title>'), ("document.title = 'Home (draft) — THIRTY@RPR'", "document.title = 'THIRTY@RPR'"),
                   ('<span class="draft">draft</span>', '<span class="draft" hidden></span>'), ("document.querySelector('.draft').textContent = 'Sem 1 data'", "{ var _d = document.querySelector('.draft'); _d.hidden = false; _d.textContent = 'Sem 1 data'; }"),
                   ('A draft of the new THIRTY@RPR home page: the campus', 'Your classes at IIT Ropar: the campus')]:
        if home_out.count(_a) != 1: raise SystemExit('splice.py: launching, but the page has no single ' + _a)
        home_out = home_out.replace(_a, _b)
for target in [PUB + '/home-draft-1.html'] + ([PUB + '/index.html'] if LAUNCH else []):   # the draft's address keeps working
    with open(target, 'w', encoding='utf-8') as f:
        f.write(home_out)
    print('wrote', target, 'size:', len(home_out))
_md = ['# Contributors', '', 'Everyone whose idea, design, data or code is in THIRTY@RPR. Written by `build/splice.py` from `build/team.json`, so add new people there.', '']
for _p in _team['people']:
    _md += ['## ' + _p['name'] + (' ([@%s](https://github.com/%s))' % (_p['github'], _p['github']) if _p.get('github') else ''), ''] + ['- ' + d for d in _p['did']] + ['']
_md += ['## Timetable data', '', 'These students shared or checked their branch\'s schedule.', ''] + ['- %s (%s)' % (n, b) for n, b in _data_people] + ['']
with open(BASE + '/CONTRIBUTORS.md', 'w', encoding='utf-8') as f:
    f.write('\n'.join(_md))
