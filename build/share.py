"""Lets the new home page run the dashboard's own code instead of a second copy of it.

shared_js()  lifts named functions, and everything they use, out of build/app3.js. The timetable, meals, self-study plan,
             study halls, squads and people on the new page are therefore worked out by the same lines as the dashboard's.
embed()      wraps a whole page's script (Spectate, BR Tools) so it runs unchanged inside a box on the new page: it gets a
             `document` that only sees the box.
A name that disappears from app3.js stops the build, so the two can't drift apart silently."""
import re

def chunks(src):
    """The file's top-level statements, in order: [(names it defines, its text)]."""
    lines = src.split('\n'); starts = [i for i, l in enumerate(lines) if re.match(r'(async function|function|var|window\.|document\.|if\(|setInterval|init\w*\(|\(function|try )', l)]
    out = []
    for a, b in zip(starts, starts[1:] + [len(lines)]):
        body = lines[a:b]
        while body and (not body[-1].strip() or body[-1].startswith('//') or body[-1].startswith('/*') or body[-1].endswith('*/')): body.pop()
        text = re.sub(r'\n/\*.*?(\*/|\Z)', '', '\n'.join(body), flags=re.S); head = body[0]   # section comments between statements
        m = re.match(r'(?:async )?function (\w+)', head); names = [m.group(1)] if m else []
        if head.startswith('var '):
            names = re.findall(r'(?:^var |, )(\w+) = ', re.sub(r"'[^']*'", "''", head)) or [re.match(r'var (\w+)', head).group(1)]
        m = re.match(r"(window\.\w+) = |document\.addEventListener\('([\w:-]+)'", head)
        if m: names = [m.group(1) or 'on ' + m.group(2)]
        out.append((names, text))
    return out

def shared_js(app_js, want, own):
    """want: what the new page calls. own: names it supplies itself (the dashboard's drawing code, mostly)."""
    parts = chunks(app_js); where = {n: i for i, (names, _) in enumerate(parts) for n in names}
    for n in want:
        if n not in where: raise SystemExit('share.py: app3.js no longer has "%s", which the new home page uses' % n)
    todo, take = [where[n] for n in want], set()
    while todo:
        i = todo.pop()
        if i in take: continue
        take.add(i)
        code = re.sub(r'//[^\n]*', '', parts[i][1])
        todo += [where[w] for w in set(re.findall(r'(?<![\w.$])\w+(?![\w$])', re.sub(r'([{,]\s*)\w+(?=\s*:)', r'\1', code))) if w in where and w not in own]
    return '\n'.join(parts[i][1] for i in sorted(take))

def scoped_css(css, extra=''):
    """A sub-page's styles for use inside a box: page-wide and themed rules dropped, the small type made readable."""
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); css = re.sub(r'@import[^;]*;', '', css)
    def walk(s):
        out, i = [], 0
        while True:
            j = s.find('{', i)
            if j < 0: break
            head, depth, k = s[i:j].strip(), 1, j + 1
            while depth and k < len(s): depth += (s[k] == '{') - (s[k] == '}'); k += 1
            body = s[j + 1:k - 1]; i = k
            if head.startswith('@media') or head.startswith('@supports'):
                inner = walk(body)
                if inner: out.append(head + '{' + inner + '}')
            elif head.startswith('@keyframes'): out.append(head + '{' + body + '}')
            elif not head.startswith('@'):
                sel = [x.strip() for x in head.split(',') if x.strip() and not re.search(r'(^|\s)(html|body|:root|header|footer)\b|data-theme|::view-transition|dw-|theme-dot|appfoot', x)]
                if sel: out.append(','.join(sel) + '{' + body.strip() + '}')
        return '\n'.join(out)
    big = lambda m: 'font-size:%gpx' % max(12, round(float(m.group(1)) * 1.18, 1))
    return re.sub(r'font-size:([\d.]+)px', big, walk(css)) + '\n' + extra

def body_html(template):
    """The page's own markup: what sits between its top bar's tabs and its footer."""
    top = re.search(r'<div class="topbar-inner">(.*?)</div>\s*</div>\s*\n<div class="wrap">', template, flags=re.S).group(1)
    top = re.sub(r'<a class="home-btn".*?</a>|<div class="prompt">.*?</div>|<div class="theme-switch".*?</div>|<div class="topbar-spacer"></div>', '', top, flags=re.S)
    rest = re.search(r'\n<div class="wrap">(.*?)<footer', template, flags=re.S).group(1)
    tail = re.search(r'(<div class="toast".*?)\n<script>', template, flags=re.S)
    return '<div class="topbar-inner">' + top + '</div><div class="wrap">' + rest + '</div>' + (tail.group(1) if tail else '')

def embed(*sources):
    """Page scripts as one function (document, window, history, location, ENGINE, MODS). Firebase imports come from MODS."""
    code = '\n'.join(sources)
    code = re.sub(r"import \{([^}]*)\} from '([^']+)';", lambda m: "const {%s} = MODS['%s'];" % (m.group(1), m.group(2)), code)
    if re.search(r'^import ', code, flags=re.M): raise SystemExit('share.py: an import was left in an embedded page')
    return 'function(document, window, history, location, ENGINE, MODS){\n' + code + '\n}'

# ---- the pieces for /home-draft-1 (build/home.js calls the shared code S and the boxes NATIVE)
OWN = 'state settings els renderTodayPanel renderHeatmapPanel render renderCalendar calState renderHeader renderGroupsPanel quietScroll'.split()
WANT = ('buildDays groupTimeline groupShortNames loadGroups saveGroups searchRoster verifierForStudent brsForStudent personRolesFor personCardHeading contributionSummaryFor '
        'branchNameFromEntry titleCaseFirstName CONTRIBUTOR_NAME_OVERRIDE currentNameAliases setNameAlias isKaizenUser kzGreeting kzHonorific roomStatusNow dayWindowSegments '
        'formatDaySegments timelineBarHtml selfStudyIsActive isExtraItem extrasShown EXTRAS_KEY MESS_ITEMS_KEY messItemsOn ssPrefs ssSetPrefs ssSettingsUI kzSetOn kzWidget kzStart kpStart '
        'kpTouch kzCourse kzRoadmapHref renderCourseChecklist dayBusyMinutes heatLevel toMin overlaySig OVERLAY_CACHE_KEY').split()
ALSO = ['window.__toggleKaizen', 'window.__toggleCourseItem', 'window.__setKaizenPref', 'window.__kzPromo', 'window.__kpLink', 'window.__ssMissed', 'window.__ssCancel', 'window.__ssUnmiss',
        'on thirty:kaizen', 'on thirty:kaizen-status', 'on thirty:kaizen-users', 'on thirty:kaizen-private']
def no_tdx(js):
    """The new version carries no TDX: its link, its panel and its status check are cut out. The dashboard keeps them."""
    for cut, put in ((r"  var isTdxUser = [^\n]*\n", ""), (r"\n[^\n]*\(!isTdxUser \? '' : '<a [^\n]*</a>'\)\+(?=\n)", ""),
                     (r"\+\n    \(!isTdxUser \? '' : '<div class=\"kz-sec kz-tdx\".*?\n    '</div>'\);\n  if\(isTdxUser .*?\n  \}\n(?=\})", ";\n")):
        js, n = re.subn(cut, lambda m: put, js, flags=re.S)
        if n != 1: raise SystemExit('share.py: the TDX part of app3.js has changed; update no_tdx')
    if re.search('tdx', js, re.I): raise SystemExit('share.py: some TDX code is left on the new home page')
    return js
def home_shared(app_js):
    app_js = no_tdx(app_js)
    # Your own elective, when no official list has it, is put on the student by home.js (myElective), one per semester.
    pick = "var currentHsElective = localStorage.getItem(HS_KEY) || '';"
    if app_js.count(pick) != 1: raise SystemExit('share.py: the elective line of app3.js has changed')
    app_js = app_js.replace(pick, "var currentHsElective = '';")
    return ('var SHARED = function(HOOK){\n\'use strict\';\n'
            'var state = { student: null, loginEntry: null, DAYS: [], TODAY: null, activeIdx: 0 }, calState = { open: false }, els = {};\n'
            "var settings = { arrive: '07:45', prep: 75, buffer: 10, sleepTarget: 7.5, winddown: 30 };\n"
            'function renderTodayPanel(){ HOOK.paint(); } function render(){ HOOK.paint(); } function renderGroupsPanel(){ HOOK.paint(); }\n'
            'function renderHeatmapPanel(){} function renderCalendar(){} function renderHeader(){} function quietScroll(){}\n'
            + shared_js(app_js, WANT + ALSO, set(OWN)) +
            '\nreturn { state: state, settings: settings, fresh: function(){ groupDaysCache = {}; }, ' + ', '.join(n + ': ' + n for n in WANT) + ' };\n};')

LOOK = open(__import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/embed.css', encoding='utf-8').read()
def home_embed(read, sub_css):
    import json
    out = {'css': {}, 'html': {}}; run = []
    for k in ('spectate', 'br'):
        t = read(k + '_template.html'); page = re.search(r'<style>(.*?)</style>', t, flags=re.S).group(1)
        css = scoped_css(sub_css + '\n' + page)
        css = re.sub(r'@media \((max|min)-width:\s*(\d+)px\)', r'@container (\1-width:\2px)', css)   # the box's width, not the screen's
        out['css'][k] = css + LOOK; out['html'][k] = body_html(t).replace('No login, nothing to type — tap groups of students. Spectate never needs an entry number.', 'Tap the students you want to see. No entry number needed.')
        run.append(k + ': ' + embed("'use strict';", read('picker.js'), read('monthpick.js'), 'var MonthPick = window.MonthPick;', read(k + '.js')))
    cfg = re.search(r'const firebaseConfig = (\{.*?\n\});', read('br.js'), flags=re.S).group(1)
    return 'var EMBED = ' + json.dumps(out, ensure_ascii=False).replace('</', '<\\/')[:-1] + ', firebase: ' + cfg + ', run: {\n' + ',\n'.join(run) + '\n} };'

def dashboard_bit(template, start, end):
    i = template.index(start); return template[i:template.index(end, i) + len(end)]
